import { useState, useEffect } from 'react';
import { useTradeFairDemoStore, DEMO_CATEGORIES, DEMO_STUDENT_NAME } from '@/stores/tradeFairDemoStore';
import { ThemedBackground } from '@/components/themes/ThemedBackground';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { 
  ArrowLeft, 
  Wallet, 
  Bell, 
  Gift, 
  Settings,
  TrendingUp,
  Check,
  Sparkles,
  Palette,
  MessageCircle
} from 'lucide-react';
import { CoinIcon } from '@/components/CoinIcon';
import { format } from 'date-fns';
import { nb } from 'date-fns/locale';
import { motion, AnimatePresence } from 'framer-motion';
import { useThemeStore, themes, ThemeId } from '@/stores/themeStore';
import classroomBg from '@/assets/themes/classroom-bg.png';
import spaceBg from '@/assets/themes/space-bg.png';
import oceanBg from '@/assets/themes/ocean-bg.png';
import fridaAvatar from '@/assets/frida-avatar.png';
import { cn } from '@/lib/utils';
import skolecoinTextLogo from '@/assets/skolecoin-text-new.png';
import { DemoCoinAnimation } from '@/components/DemoCoinAnimation';

type StudentTab = 'wallet' | 'activity' | 'rewards' | 'settings' | 'frida';

export const TradeFairStudent = () => {
  const { 
    students,
    getStudentBalance, 
    getStudentTransactions, 
    getStudentRedemptions,
    rewards,
    redeemReward,
    setDemoRole,
    pendingCoinNotification,
    clearPendingCoinNotification
  } = useTradeFairDemoStore();
  
  const { selectedTheme, setTheme } = useThemeStore();
  const [activeTab, setActiveTab] = useState<StudentTab>('wallet');
  const [redeemDialogOpen, setRedeemDialogOpen] = useState(false);
  const [selectedReward, setSelectedReward] = useState<typeof rewards[0] | null>(null);
  const [redeemSuccess, setRedeemSuccess] = useState(false);
  const [showCoinAnimation, setShowCoinAnimation] = useState(false);
  const [coinAnimationData, setCoinAnimationData] = useState<{ amount: number; studentName: string } | null>(null);
  
  // Frida chat state
  const [fridaMessages, setFridaMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([
    { role: 'assistant', content: 'Hei! 👋 Jeg er Frida, din skoleassistent! Jeg kan hjelpe deg med spørsmål om SkoleCoin, timeplan og lekser. Hva lurer du på?' }
  ]);
  const [fridaInput, setFridaInput] = useState('');
  const [fridaLoading, setFridaLoading] = useState(false);
  
  const balance = getStudentBalance();
  const transactions = getStudentTransactions();
  const redemptions = getStudentRedemptions();
  
  const student = students.find(s => s.id === 'tf-student-1');

  // Check for pending coin notification
  useEffect(() => {
    if (pendingCoinNotification) {
      setCoinAnimationData(pendingCoinNotification);
      setShowCoinAnimation(true);
    }
  }, [pendingCoinNotification]);

  const handleCoinAnimationComplete = () => {
    setShowCoinAnimation(false);
    setCoinAnimationData(null);
    clearPendingCoinNotification();
  };

  const handleRedeemClick = (reward: typeof rewards[0]) => {
    setSelectedReward(reward);
    setRedeemDialogOpen(true);
  };

  const handleConfirmRedeem = () => {
    if (!selectedReward) return;
    
    const success = redeemReward(selectedReward.id);
    if (success) {
      setRedeemSuccess(true);
      setTimeout(() => {
        setRedeemSuccess(false);
        setRedeemDialogOpen(false);
        setSelectedReward(null);
      }, 1500);
    }
  };

  const handleFridaSend = async () => {
    if (!fridaInput.trim() || fridaLoading) return;
    
    const userMessage = fridaInput.trim();
    setFridaMessages(prev => [...prev, { role: 'user' as const, content: userMessage }]);
    setFridaInput('');
    setFridaLoading(true);
    
    try {
      // Call the real Frida AI with demo mode header
      const allMessages = fridaMessages
        .filter((_, i) => i !== 0) // Skip initial greeting
        .concat([{ role: 'user' as const, content: userMessage }])
        .map(m => ({ role: m.role, content: m.content }));
      
      // Get assignments from shared demo store
      const demoAssignments = useTradeFairDemoStore.getState().assignments;
      
      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/frida-chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          'X-Demo-Mode': 'true',
        },
        body: JSON.stringify({ 
          messages: allMessages,
          studentContext: {
            name: student?.name || 'Demo elev',
            balance: balance,
            totalEarned: transactions.reduce((sum, t) => sum + (t.amount > 0 ? t.amount : 0), 0),
            totalSpent: transactions.reduce((sum, t) => sum + (t.amount < 0 ? Math.abs(t.amount) : 0), 0),
            recentTransactions: transactions.slice(0, 5).map(t => ({
              amount: t.amount,
              description: t.description,
              date: t.createdAt,
            })),
            assignments: demoAssignments.map(a => ({
              title: a.title,
              subject: a.subject,
              description: a.description,
              dueDate: a.dueDate,
            })),
          }
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get response');
      }

      if (!response.body) throw new Error('No response body');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let assistantContent = '';
      let textBuffer = '';

      // Add placeholder message
      setFridaMessages(prev => [...prev, { role: 'assistant' as const, content: '' }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        textBuffer += decoder.decode(value, { stream: true });
        const lines = textBuffer.split('\n');
        textBuffer = lines.pop() || '';
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') continue;
            try {
              const parsed = JSON.parse(data);
              const content = parsed.choices?.[0]?.delta?.content || '';
              if (content) {
                assistantContent += content;
                setFridaMessages(prev => {
                  const newMessages = [...prev];
                  newMessages[newMessages.length - 1] = { role: 'assistant', content: assistantContent };
                  return newMessages;
                });
              }
            } catch {
              // Skip invalid JSON
            }
          }
        }
      }
    } catch (error) {
      console.error('Frida error:', error);
      // Fallback to simulated response
      const response = 'Beklager, jeg hadde et lite problem. 🤔 Prøv å spørre igjen!';
      setFridaMessages(prev => [...prev, { role: 'assistant' as const, content: response }]);
    } finally {
      setFridaLoading(false);
    }
  };

  const getThemePreview = (id: ThemeId) => {
    switch (id) {
      case 'classroom': return classroomBg;
      case 'space': return spaceBg;
      case 'ocean': return oceanBg;
      default: return null;
    }
  };

  const getCategoryEmoji = (category: string) => {
    return DEMO_CATEGORIES.find(c => c.id === category)?.emoji || '✨';
  };

  return (
    <div className="min-h-screen bg-background">
      <ThemedBackground />
      
      {/* Header */}
      <header className="border-b bg-card/95 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => setDemoRole('select')}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <img src={skolecoinTextLogo} alt="SkoleCoin" className="h-5" />
          </div>
          <div className="flex items-center gap-3">
            <Badge variant="outline" className="bg-primary/10 text-primary border-primary/30">
              Elev Demo
            </Badge>
            <div className="flex items-center gap-2 bg-gold/10 px-3 py-1.5 rounded-full">
              <CoinIcon size="sm" />
              <span className="font-bold text-gold">{balance}</span>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 max-w-2xl relative z-10">
        {/* Student Info */}
        <div className="flex items-center gap-4 mb-6 bg-card/95 backdrop-blur-sm rounded-xl p-4">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center text-4xl">
            {student?.avatar || '👧'}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">{DEMO_STUDENT_NAME}</h1>
            <p className="text-muted-foreground">Klasse 5A</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as StudentTab)}>
          <TabsList className="grid w-full grid-cols-5 mb-6">
            <TabsTrigger value="wallet">
              <Wallet className="w-4 h-4" />
            </TabsTrigger>
            <TabsTrigger value="activity">
              <Bell className="w-4 h-4" />
            </TabsTrigger>
            <TabsTrigger value="rewards">
              <Gift className="w-4 h-4" />
            </TabsTrigger>
            <TabsTrigger value="frida">
              <MessageCircle className="w-4 h-4" />
            </TabsTrigger>
            <TabsTrigger value="settings">
              <Settings className="w-4 h-4" />
            </TabsTrigger>
          </TabsList>

          {/* Wallet Tab */}
          <TabsContent value="wallet" className="space-y-6">
            <div className="text-center mb-6 bg-card/95 backdrop-blur-sm rounded-xl p-4">
              <h2 className="text-2xl font-bold flex items-center justify-center gap-2 text-foreground">
                <Wallet className="w-6 h-6 text-gold" />
                Lommebok
              </h2>
              <p className="text-muted-foreground">
                Din SkoleCoin-saldo og historikk
              </p>
            </div>

            <Card variant="gold" className="relative overflow-hidden">
              <CardContent className="p-6 text-center">
                <p className="text-sm text-muted-foreground mb-3">Din saldo</p>
                <div className="flex items-center justify-center gap-4 mb-2">
                  <CoinIcon size="xl" />
                  <p className="text-4xl font-bold text-gold">{balance}</p>
                </div>
                <p className="text-muted-foreground">SkoleCoin</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-success" />
                  Historikk
                </CardTitle>
              </CardHeader>
              <CardContent>
                {transactions.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">
                    Ingen transaksjoner ennå
                  </p>
                ) : (
                  <div className="space-y-3">
                    {transactions.map((tx) => (
                      <div key={tx.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{getCategoryEmoji(tx.category)}</span>
                          <div>
                            <p className="font-medium">{tx.description}</p>
                            <p className="text-xs text-muted-foreground">
                              {tx.awardedBy} • {format(new Date(tx.createdAt), 'PPp', { locale: nb })}
                            </p>
                          </div>
                        </div>
                        <span className="font-bold text-success">+{tx.amount}</span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Activity Tab */}
          <TabsContent value="activity" className="space-y-6">
            <div className="text-center mb-6 bg-card/95 backdrop-blur-sm rounded-xl p-4">
              <h2 className="text-2xl font-bold flex items-center justify-center gap-2 text-foreground">
                <Bell className="w-6 h-6 text-gold" />
                Aktivitetssenter
              </h2>
              <p className="text-muted-foreground">
                Se alle dine SkoleCoin-aktiviteter!
              </p>
            </div>

            {transactions.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <CoinIcon size="xl" className="mx-auto mb-4 opacity-50" />
                  <p className="text-muted-foreground">
                    Ingen aktivitet ennå - få læreren til å gi deg coins!
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {transactions.map((tx, index) => (
                  <motion.div
                    key={tx.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card className="border-gold/30 bg-gold/5">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 bg-gold/10 rounded-lg flex items-center justify-center">
                            <CoinIcon size="sm" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-semibold">Du fikk coins!</span>
                              <Badge variant="outline" className="bg-gold/10 text-gold border-gold/30 text-xs">
                                Ny
                              </Badge>
                            </div>
                            <div className="flex items-center gap-2 mb-2">
                              <span className="text-2xl font-bold text-gold">+{tx.amount}</span>
                              <span className="text-sm text-muted-foreground">SkoleCoin</span>
                            </div>
                            <div className="bg-muted/50 p-2 rounded-md mb-2">
                              <p className="text-sm italic">"{tx.description}"</p>
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {format(new Date(tx.createdAt), 'PPp', { locale: nb })}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Rewards Tab */}
          <TabsContent value="rewards" className="space-y-6">
            <div className="text-center mb-6 bg-card/95 backdrop-blur-sm rounded-xl p-4">
              <h2 className="text-2xl font-bold flex items-center justify-center gap-2 text-foreground">
                <Gift className="w-6 h-6 text-gold" />
                Belønninger
              </h2>
              <p className="text-muted-foreground">
                Bruk coins på kule belønninger!
              </p>
            </div>

            {/* Active redemptions */}
            {redemptions.length > 0 && (
              <Card className="bg-success/5 border-success/30">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Check className="w-4 h-4 text-success" />
                    Dine belønninger
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {redemptions.map((r) => (
                      <div key={r.id} className="flex items-center justify-between p-2 bg-white/50 rounded-lg">
                        <span className="font-medium">{r.rewardName}</span>
                        <Badge variant="outline" className="bg-success/10 text-success">
                          Klar til bruk!
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Available rewards */}
            <div className="grid gap-4">
              {rewards.map((reward) => {
                const canAfford = balance >= reward.cost;
                return (
                  <Card key={reward.id} className={cn(!canAfford && 'opacity-60')}>
                    <CardContent className="p-4 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-muted rounded-lg flex items-center justify-center text-3xl">
                          {reward.emoji}
                        </div>
                        <div>
                          <h3 className="font-semibold">{reward.name}</h3>
                          <p className="text-sm text-muted-foreground">{reward.description}</p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <div className="flex items-center gap-1">
                          <CoinIcon size="sm" />
                          <span className="font-bold">{reward.cost}</span>
                        </div>
                        <Button
                          variant={canAfford ? 'gold' : 'outline'}
                          size="sm"
                          disabled={!canAfford}
                          onClick={() => handleRedeemClick(reward)}
                        >
                          {canAfford ? 'Løs inn' : 'For lite coins'}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          {/* Frida Chat Tab */}
          <TabsContent value="frida" className="space-y-6">
            <div className="text-center mb-6 bg-card/95 backdrop-blur-sm rounded-xl p-4">
              <h2 className="text-2xl font-bold flex items-center justify-center gap-2 text-foreground">
                <MessageCircle className="w-6 h-6 text-gold" />
                Frida
              </h2>
              <p className="text-muted-foreground">
                Din personlige skoleassistent
              </p>
            </div>

            <Card className="h-[450px] flex flex-col">
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {fridaMessages.map((message, i) => (
                  <div
                    key={i}
                    className={cn(
                      'flex gap-3',
                      message.role === 'user' ? 'flex-row-reverse' : ''
                    )}
                  >
                    {message.role === 'user' ? (
                      <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm">
                        👧
                      </div>
                    ) : (
                      <img src={fridaAvatar} alt="Frida" className="w-8 h-8 rounded-full" />
                    )}
                    <div
                      className={cn(
                        'max-w-[80%] rounded-2xl px-4 py-2.5',
                        message.role === 'user'
                          ? 'bg-primary text-primary-foreground rounded-tr-md'
                          : 'bg-muted rounded-tl-md'
                      )}
                    >
                      <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                    </div>
                  </div>
                ))}
                {fridaLoading && (
                  <div className="flex gap-3">
                    <img src={fridaAvatar} alt="Frida" className="w-8 h-8 rounded-full" />
                    <div className="bg-muted rounded-2xl rounded-tl-md px-4 py-2.5">
                      <div className="flex gap-1">
                        <span className="w-2 h-2 bg-foreground/30 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                        <span className="w-2 h-2 bg-foreground/30 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                        <span className="w-2 h-2 bg-foreground/30 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="p-4 border-t">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={fridaInput}
                    onChange={(e) => setFridaInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleFridaSend()}
                    placeholder="Skriv til Frida..."
                    className="flex-1 px-3 py-2 border rounded-lg text-sm"
                    disabled={fridaLoading}
                  />
                  <Button onClick={handleFridaSend} disabled={fridaLoading || !fridaInput.trim()}>
                    Send
                  </Button>
                </div>
                <p className="text-[10px] text-muted-foreground mt-2 text-center">
                  Frida er kunstig intelligens og kan ta feil
                </p>
              </div>
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-6">
            <div className="text-center mb-6 bg-card/95 backdrop-blur-sm rounded-xl p-4">
              <h2 className="text-2xl font-bold flex items-center justify-center gap-2 text-foreground">
                <Palette className="w-6 h-6 text-gold" />
                Innstillinger
              </h2>
              <p className="text-muted-foreground">
                Tilpass din SkoleCoin-opplevelse
              </p>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Bakgrunnstema</CardTitle>
                <CardDescription>
                  Velg et tema som gjør appen enda morsommere!
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  {themes.map((theme) => {
                    const preview = getThemePreview(theme.id);
                    const isSelected = selectedTheme === theme.id;
                    
                    return (
                      <button
                        key={theme.id}
                        onClick={() => setTheme(theme.id)}
                        className={cn(
                          'relative rounded-xl overflow-hidden border-2 transition-all',
                          isSelected 
                            ? 'border-gold ring-2 ring-gold/30' 
                            : 'border-border hover:border-gold/50'
                        )}
                      >
                        <div className="h-20 relative overflow-hidden">
                          {preview ? (
                            <img src={preview} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-b from-background to-muted flex items-center justify-center">
                              <span className="text-3xl">{theme.preview}</span>
                            </div>
                          )}
                          {isSelected && (
                            <div className="absolute top-2 right-2 w-6 h-6 bg-gold rounded-full flex items-center justify-center">
                              <Check className="w-4 h-4 text-black" />
                            </div>
                          )}
                        </div>
                        <div className="p-3 bg-card">
                          <p className="font-medium text-sm">{theme.name}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      {/* Redeem Dialog */}
      <Dialog open={redeemDialogOpen} onOpenChange={setRedeemDialogOpen}>
        <DialogContent>
          <AnimatePresence mode="wait">
            {redeemSuccess ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-8"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 10 }}
                  className="w-20 h-20 mx-auto bg-success/10 rounded-full flex items-center justify-center mb-4"
                >
                  <Check className="w-10 h-10 text-success" />
                </motion.div>
                <h3 className="text-xl font-bold mb-2">Gratulerer! 🎉</h3>
                <p className="text-muted-foreground">
                  {selectedReward?.name} er din!
                </p>
              </motion.div>
            ) : (
              <>
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-3">
                    <span className="text-3xl">{selectedReward?.emoji}</span>
                    {selectedReward?.name}
                  </DialogTitle>
                  <DialogDescription>
                    {selectedReward?.description}
                  </DialogDescription>
                </DialogHeader>
                <div className="py-6 text-center">
                  <div className="flex items-center justify-center gap-2 mb-4">
                    <CoinIcon size="md" />
                    <span className="text-3xl font-bold">{selectedReward?.cost}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Du har {balance} coins
                  </p>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setRedeemDialogOpen(false)}>
                    Avbryt
                  </Button>
                  <Button variant="gold" onClick={handleConfirmRedeem}>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Løs inn!
                  </Button>
                </DialogFooter>
              </>
            )}
          </AnimatePresence>
        </DialogContent>
      </Dialog>

      {/* Coin received animation */}
      <DemoCoinAnimation
        isVisible={showCoinAnimation}
        amount={coinAnimationData?.amount || 10}
        onComplete={handleCoinAnimationComplete}
        studentName={coinAnimationData?.studentName}
      />
    </div>
  );
};
