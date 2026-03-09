import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, Sparkles, RefreshCw, TrendingUp, TrendingDown, Minus, Activity, BarChart3, Target, Zap, Lightbulb } from 'lucide-react';
import fridaAvatar from '@/assets/frida-avatar.png';

interface Transaction {
  amount: number;
  category: string | null;
  created_at: string;
  description: string;
}

interface Redemption {
  status: string;
  created_at: string;
  reviewed_at: string | null;
  used_at: string | null;
  reward?: {
    name: string;
    cost: number;
  };
}

interface Props {
  studentName: string;
  transactions: Transaction[];
  redemptions: Redemption[];
  balance?: number;
}

const getCategoryLabel = (category: string | null): string => {
  const labels: Record<string, string> = {
    homework: 'Lekser',
    behavior: 'Oppførsel',
    good_behavior: 'Oppførsel',
    participation: 'Deltakelse',
    helping: 'Hjelpsomhet',
    achievement: 'Prestasjon',
    test_good: 'Prøve',
    academic: 'Faglig',
    other: 'Annet',
  };
  return category ? labels[category] || category : 'Ukjent';
};

const getCategoryColor = (category: string): string => {
  const colors: Record<string, string> = {
    Lekser: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
    Oppførsel: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
    Deltakelse: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
    Hjelpsomhet: 'bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-300',
    Prestasjon: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
    Prøve: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300',
    Faglig: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-300',
    Annet: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300',
    Ukjent: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300',
  };
  return colors[category] || colors['Ukjent'];
};

const getFirstName = (fullName: string): string => {
  return fullName.split(' ')[0];
};

type MomentumLevel = 'Høy' | 'Medium' | 'Lav';
type StabilityLevel = 'Høy' | 'Medium' | 'Lav';

interface SummaryData {
  // Status
  totalCoins: number;
  totalTransactions: number;
  avgPerTransaction: number;
  activeDays: number;
  
  // Trend
  coinsChange: number;
  coinsChangePercent: number;
  transactionsChange: number;
  momentum: MomentumLevel;
  
  // Stability
  stability: StabilityLevel;
  stabilityNote: string;
  
  // Categories
  topCategories: { name: string; count: number; percent: number }[];
  
  // What works
  bestCategories: string[];
  
  // Next steps
  suggestions: string[];
}

export const FridaStudentSummary = ({ studentName, transactions, redemptions, balance }: Props) => {
  const [isGenerated, setIsGenerated] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [days, setDays] = useState(14);

  const firstName = getFirstName(studentName);

  const summaryData = useMemo((): SummaryData => {
    const now = Date.now();
    const periodMs = days * 24 * 60 * 60 * 1000;
    const cutoffDate = new Date(now - periodMs);
    const previousPeriodStart = new Date(now - periodMs * 2);

    // Filter transactions
    const allEarned = transactions.filter(t => t.amount > 0);
    const recentTransactions = allEarned.filter(t => new Date(t.created_at) >= cutoffDate);
    const previousTransactions = allEarned.filter(t => {
      const date = new Date(t.created_at);
      return date >= previousPeriodStart && date < cutoffDate;
    });

    // === STATUS ===
    const totalCoins = recentTransactions.reduce((sum, t) => sum + t.amount, 0);
    const totalTransactions = recentTransactions.length;
    const avgPerTransaction = totalTransactions > 0 ? Math.round(totalCoins / totalTransactions) : 0;
    
    const uniqueDays = new Set(
      recentTransactions.map(t => new Date(t.created_at).toDateString())
    ).size;

    // === TREND ===
    const previousCoins = previousTransactions.reduce((sum, t) => sum + t.amount, 0);
    const previousCount = previousTransactions.length;
    
    const coinsChange = totalCoins - previousCoins;
    const coinsChangePercent = previousCoins > 0 ? Math.round(((totalCoins - previousCoins) / previousCoins) * 100) : (totalCoins > 0 ? 100 : 0);
    const transactionsChange = totalTransactions - previousCount;
    
    let momentum: MomentumLevel = 'Medium';
    if (coinsChangePercent >= 30 && totalTransactions >= 3) {
      momentum = 'Høy';
    } else if (coinsChangePercent <= -30 || totalTransactions <= 1) {
      momentum = 'Lav';
    }

    // === STABILITY ===
    let stability: StabilityLevel = 'Medium';
    let stabilityNote = '';
    
    if (totalTransactions >= 3) {
      const daysPerTransaction = uniqueDays / totalTransactions;
      if (daysPerTransaction >= 0.5) {
        stability = 'Høy';
        stabilityNote = `Spredt over ${uniqueDays} dager`;
      } else if (uniqueDays <= 2) {
        stability = 'Lav';
        stabilityNote = `${totalTransactions} tildelinger på ${uniqueDays} dag${uniqueDays > 1 ? 'er' : ''}`;
      } else {
        stabilityNote = `${uniqueDays} aktive dager`;
      }
    } else if (totalTransactions > 0) {
      stability = 'Lav';
      stabilityNote = 'For få tildelinger til å vurdere';
    } else {
      stability = 'Lav';
      stabilityNote = 'Ingen aktivitet';
    }

    // === CATEGORIES ===
    const categoryMap: Record<string, number> = {};
    recentTransactions.forEach(t => {
      const cat = getCategoryLabel(t.category);
      categoryMap[cat] = (categoryMap[cat] || 0) + 1;
    });
    
    const sortedCategories = Object.entries(categoryMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([name, count]) => ({
        name,
        count,
        percent: totalTransactions > 0 ? Math.round((count / totalTransactions) * 100) : 0,
      }));

    // === WHAT WORKS ===
    const bestCategories = sortedCategories.slice(0, 2).map(c => c.name);

    // === SUGGESTIONS ===
    const suggestions: string[] = [];
    const pendingRequests = redemptions.filter(r => r.status === 'pending');
    const unusedRewards = redemptions.filter(r => r.status === 'approved' && !r.used_at);
    
    // Calculate days since last coin
    let daysSinceLastCoin = 999;
    if (allEarned.length > 0) {
      const lastTransaction = [...allEarned].sort((a, b) => 
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )[0];
      daysSinceLastCoin = Math.floor((now - new Date(lastTransaction.created_at).getTime()) / (1000 * 60 * 60 * 24));
    }

    // Priority 1: Pending requests
    if (pendingRequests.length > 0) {
      suggestions.push(`Behandle ${pendingRequests.length} ventende innløsningsforespørsel${pendingRequests.length > 1 ? 'er' : ''}`);
    }

    // Priority 2: Long time since last coin
    if (daysSinceLastCoin > 7 && daysSinceLastCoin < 999) {
      suggestions.push(`Gi 1 coin innen 48t for å forsterke vanen`);
    }

    // Priority 3: Low stability
    if (stability === 'Lav' && totalTransactions >= 2) {
      suggestions.push(`Spre belønningen over minst 3 dager denne uka`);
    }

    // Priority 4: Best category focus
    if (bestCategories.length > 0 && momentum !== 'Høy') {
      suggestions.push(`Fokuser på "${bestCategories[0].toLowerCase()}" siden det gir best effekt`);
    }

    // Priority 5: Unused rewards
    if (unusedRewards.length >= 2) {
      suggestions.push(`Minn ${firstName} på ${unusedRewards.length} ubrukte belønninger`);
    }

    // Priority 6: Low momentum
    if (momentum === 'Lav' && !suggestions.some(s => s.includes('coin'))) {
      suggestions.push(`Anerkjenn ${firstName}s neste innsats for å starte en positiv trend`);
    }

    // Priority 7: High momentum - keep going!
    if (momentum === 'Høy' && suggestions.length < 2) {
      suggestions.push(`Fortsett å bygge på den positive trenden!`);
    }

    // Default suggestion
    if (suggestions.length === 0) {
      suggestions.push(`Følg med på ${firstName}s utvikling den neste uken`);
    }

    return {
      totalCoins,
      totalTransactions,
      avgPerTransaction,
      activeDays: uniqueDays,
      coinsChange,
      coinsChangePercent,
      transactionsChange,
      momentum,
      stability,
      stabilityNote,
      topCategories: sortedCategories,
      bestCategories,
      suggestions: suggestions.slice(0, 3),
    };
  }, [transactions, redemptions, days, firstName]);

  const generateSummary = async () => {
    setIsLoading(true);
    await new Promise(r => setTimeout(r, 400));
    setIsGenerated(true);
    setIsLoading(false);
  };

  const handleDaysChange = (newDays: number) => {
    setDays(newDays);
  };

  const getMomentumColor = (momentum: MomentumLevel) => {
    switch (momentum) {
      case 'Høy': return 'text-green-600 dark:text-green-400';
      case 'Medium': return 'text-amber-600 dark:text-amber-400';
      case 'Lav': return 'text-red-600 dark:text-red-400';
    }
  };

  const getStabilityColor = (stability: StabilityLevel) => {
    switch (stability) {
      case 'Høy': return 'text-green-600 dark:text-green-400';
      case 'Medium': return 'text-amber-600 dark:text-amber-400';
      case 'Lav': return 'text-red-600 dark:text-red-400';
    }
  };

  return (
    <Card className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20 border-purple-200 dark:border-purple-800">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-sm">
            <img src={fridaAvatar} alt="Frida" className="w-6 h-6 rounded-full" />
            <Sparkles className="w-4 h-4 text-purple-500" />
            Frida AI-sammendrag
          </CardTitle>
          <div className="flex items-center gap-2">
            {[7, 14, 30].map(d => (
              <Badge 
                key={d}
                variant={days === d ? 'default' : 'outline'}
                className="cursor-pointer text-xs"
                onClick={() => handleDaysChange(d)}
              >
                {d}d
              </Badge>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {!isGenerated && !isLoading && (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              La Frida analysere {firstName}s aktivitet og gi handlingsrettede innsikter
            </p>
            <Button
              size="sm"
              onClick={generateSummary}
              className="bg-purple-600 hover:bg-purple-700"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              Generer sammendrag
            </Button>
          </div>
        )}

        {isLoading && (
          <div className="flex items-center gap-2 py-4">
            <Loader2 className="w-4 h-4 animate-spin text-purple-500" />
            <span className="text-sm text-muted-foreground">Frida analyserer...</span>
          </div>
        )}

        {isGenerated && (
          <div className="space-y-4">
            {/* A) Status */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-purple-700 dark:text-purple-300 uppercase tracking-wide">
                <Activity className="w-3.5 h-3.5" />
                Status
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div className="bg-white/60 dark:bg-white/5 rounded px-3 py-2 text-center">
                  <div className="text-lg font-bold text-foreground">{balance != null ? balance : summaryData.totalCoins}</div>
                  <div className="text-[10px] text-muted-foreground">Saldo</div>
                </div>
                <div className="bg-white/60 dark:bg-white/5 rounded px-3 py-2 text-center">
                  <div className="text-lg font-bold text-foreground">{summaryData.totalTransactions}</div>
                  <div className="text-[10px] text-muted-foreground">Tildelinger</div>
                </div>
                <div className="bg-white/60 dark:bg-white/5 rounded px-3 py-2 text-center">
                  <div className="text-lg font-bold text-foreground">{summaryData.avgPerTransaction}</div>
                  <div className="text-[10px] text-muted-foreground">Snitt/tildeling</div>
                </div>
                <div className="bg-white/60 dark:bg-white/5 rounded px-3 py-2 text-center">
                  <div className="text-lg font-bold text-foreground">{summaryData.activeDays}</div>
                  <div className="text-[10px] text-muted-foreground">Aktive dager</div>
                </div>
              </div>
            </div>

            {/* B) Trend */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-purple-700 dark:text-purple-300 uppercase tracking-wide">
                <BarChart3 className="w-3.5 h-3.5" />
                Trend
              </div>
              <div className="bg-white/60 dark:bg-white/5 rounded p-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-4 text-sm">
                    <div className="flex items-center gap-1">
                      {summaryData.coinsChange >= 0 ? (
                        <TrendingUp className="w-4 h-4 text-green-500" />
                      ) : (
                        <TrendingDown className="w-4 h-4 text-red-500" />
                      )}
                      <span className={summaryData.coinsChange >= 0 ? 'text-green-600' : 'text-red-600'}>
                        {summaryData.coinsChange >= 0 ? '+' : ''}{summaryData.coinsChangePercent}% coins
                      </span>
                    </div>
                    <div className="text-muted-foreground">
                      {summaryData.transactionsChange >= 0 ? '+' : ''}{summaryData.transactionsChange} tildelinger
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">Momentum:</span>
                    <span className={`text-sm font-semibold ${getMomentumColor(summaryData.momentum)}`}>
                      {summaryData.momentum}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* C) Stabilitet */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-purple-700 dark:text-purple-300 uppercase tracking-wide">
                <Target className="w-3.5 h-3.5" />
                Stabilitet
              </div>
              <div className="bg-white/60 dark:bg-white/5 rounded p-3 flex items-center justify-between">
                <span className={`font-semibold ${getStabilityColor(summaryData.stability)}`}>
                  {summaryData.stability}
                </span>
                <span className="text-sm text-muted-foreground">{summaryData.stabilityNote}</span>
              </div>
            </div>

            {/* D) Fordeling per kategori */}
            {summaryData.topCategories.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-purple-700 dark:text-purple-300 uppercase tracking-wide">
                  <BarChart3 className="w-3.5 h-3.5" />
                  Fordeling
                </div>
                <div className="flex flex-wrap gap-2">
                  {summaryData.topCategories.map((cat, i) => (
                    <Badge key={i} className={`${getCategoryColor(cat.name)} border-0`}>
                      {cat.name}: {cat.count}× ({cat.percent}%)
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* E) Hva som funker */}
            {summaryData.bestCategories.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-purple-700 dark:text-purple-300 uppercase tracking-wide">
                  <Zap className="w-3.5 h-3.5" />
                  Hva som funker
                </div>
                <p className="text-sm text-foreground bg-white/60 dark:bg-white/5 rounded p-3">
                  {firstName} responderer best på: <span className="font-medium">{summaryData.bestCategories.join(', ')}</span>
                </p>
              </div>
            )}

            {/* F) Neste steg */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-purple-700 dark:text-purple-300 uppercase tracking-wide">
                <Lightbulb className="w-3.5 h-3.5" />
                Neste steg
              </div>
              <div className="space-y-1.5">
                {summaryData.suggestions.map((suggestion, i) => (
                  <div 
                    key={i} 
                    className="text-sm text-foreground bg-purple-100/50 dark:bg-purple-900/20 rounded px-3 py-2 flex items-start gap-2"
                  >
                    <span className="text-purple-600 dark:text-purple-400 font-bold text-xs mt-0.5">{i + 1}.</span>
                    <span>{suggestion}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Refresh button */}
            <div className="pt-2 border-t border-purple-200 dark:border-purple-800">
              <Button
                variant="ghost"
                size="sm"
                onClick={generateSummary}
                className="text-purple-600 hover:text-purple-700"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Oppdater
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
