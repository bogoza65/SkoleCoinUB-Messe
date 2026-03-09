import { useState, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  useNotifications, 
  useMarkAsRead,
  useMarkAllAsRead,
  Notification 
} from '@/hooks/useNotifications';
import { ClaimCoinAnimation } from '@/components/ClaimCoinAnimation';
import { CoinIcon } from '@/components/CoinIcon';
import { 
  Bell, 
  Coins, 
  BookOpen, 
  CalendarDays, 
  Gift,
  CheckCircle,
  Loader2,
  Sparkles
} from 'lucide-react';
import { format } from 'date-fns';
import { nb } from 'date-fns/locale';
import { cn } from '@/lib/utils';

const getCategoryLabel = (categoryId: string): string => {
  const categories: Record<string, string> = {
    'homework': '📚 Lekser',
    'behavior': '⭐ Oppførsel',
    'participation': '🙋 Deltakelse',
    'helping': '🤝 Hjelpsomhet',
    'achievement': '🏆 Prestasjon',
    'other': '✨ Annet',
  };
  return categories[categoryId] || '✨ Annet';
};

const notificationTypeConfig: Record<string, { icon: typeof Coins; color: string; bgColor: string; label: string }> = {
  coins_received: {
    icon: Coins,
    color: 'text-gold',
    bgColor: 'bg-gold/10',
    label: 'SkoleCoin',
  },
  assignment_posted: {
    icon: BookOpen,
    color: 'text-blue-500',
    bgColor: 'bg-blue-500/10',
    label: 'Lekse',
  },
  calendar_event: {
    icon: CalendarDays,
    color: 'text-purple-500',
    bgColor: 'bg-purple-500/10',
    label: 'Kalender',
  },
  redemption_approved: {
    icon: Gift,
    color: 'text-green-500',
    bgColor: 'bg-green-500/10',
    label: 'Belønning',
  },
  redemption_rejected: {
    icon: Gift,
    color: 'text-red-500',
    bgColor: 'bg-red-500/10',
    label: 'Belønning',
  },
};

const StudentActivityCenter = () => {
  const { data: notifications = [], isLoading } = useNotifications();
  const markAsReadMutation = useMarkAsRead();
  const markAllAsReadMutation = useMarkAllAsRead();
  
  const [showWelcomeAnimation, setShowWelcomeAnimation] = useState(false);
  const [totalNewCoins, setTotalNewCoins] = useState(0);
  const [hasShownAnimation, setHasShownAnimation] = useState(false);

  const unreadCount = notifications.filter(n => !n.is_read).length;
  const coinNotifications = notifications.filter(n => n.type === 'coins_received');
  const activityNotifications = notifications.filter(n => n.type !== 'coins_received');

  // Calculate new coins since last visit (unread coin notifications)
  const newCoinNotifications = coinNotifications.filter(n => !n.is_read);
  const newCoinsTotal = newCoinNotifications.reduce((sum, n) => sum + (n.metadata?.amount || 0), 0);

  // Show animation on mount if there are new coins
  useEffect(() => {
    if (!isLoading && newCoinsTotal > 0 && !hasShownAnimation) {
      setTotalNewCoins(newCoinsTotal);
      setShowWelcomeAnimation(true);
      setHasShownAnimation(true);
      
      // Auto-mark coin notifications as read (auto-claim)
      newCoinNotifications.forEach(n => {
        markAsReadMutation.mutate(n.id);
      });
    }
  }, [isLoading, newCoinsTotal, hasShownAnimation, newCoinNotifications, markAsReadMutation]);

  const handleAnimationComplete = () => {
    setShowWelcomeAnimation(false);
  };

  const handleMarkAsRead = (notificationId: string) => {
    markAsReadMutation.mutate(notificationId);
  };

  const renderNotificationCard = (notification: Notification) => {
    const config = notificationTypeConfig[notification.type] || notificationTypeConfig.coins_received;
    const Icon = config.icon;
    const isUnread = !notification.is_read;

    return (
      <Card 
        key={notification.id} 
        className={cn(
          'transition-all',
          isUnread && 'border-gold/30 bg-gold/5'
        )}
      >
        <CardContent className="p-4">
          <div className="flex items-start gap-4">
            <div className={cn('w-12 h-12 flex items-center justify-center flex-shrink-0', config.bgColor)}>
              {notification.type === 'coins_received' ? (
                <CoinIcon size="sm" />
              ) : (
                <Icon className={cn('w-6 h-6', config.color)} />
              )}
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold">{notification.title}</span>
                    {isUnread && (
                      <Badge variant="outline" className="bg-gold/10 text-gold border-gold/30 text-xs">
                        Ny
                      </Badge>
                    )}
                  </div>
                  
                  {notification.type === 'coins_received' && notification.metadata?.amount && (
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-2xl font-bold text-gold">
                        +{notification.metadata.amount}
                      </span>
                      <span className="text-sm text-muted-foreground">SkoleCoin</span>
                    </div>
                  )}
                  
                  {/* Show teacher's message/reason */}
                  {notification.message && (
                    <p className="text-sm text-muted-foreground mb-2">{notification.message}</p>
                  )}
                  
                  {/* Show description/reason from metadata */}
                  {notification.type === 'coins_received' && notification.metadata?.description && (
                    <div className="bg-muted/50 p-2 rounded-md mb-2">
                      <p className="text-sm text-foreground italic">
                        "{notification.metadata.description}"
                      </p>
                    </div>
                  )}
                  
                  {/* Show category */}
                  {notification.type === 'coins_received' && notification.metadata?.category && (
                    <Badge variant="outline" className="text-xs">
                      {getCategoryLabel(notification.metadata.category)}
                    </Badge>
                  )}
                  
                  <p className="text-xs text-muted-foreground">
                    {format(new Date(notification.created_at), 'PPp', { locale: nb })}
                  </p>
                </div>

                <div className="flex flex-col gap-2">
                  {notification.type === 'coins_received' ? (
                    <Badge variant="outline" className="bg-green-500/10 text-green-500 border-green-500/30">
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Mottatt
                    </Badge>
                  ) : isUnread ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleMarkAsRead(notification.id)}
                    >
                      Marker lest
                    </Button>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  if (isLoading) {
    return (
      <AppLayout requiredRole="student">
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="w-8 h-8 animate-spin text-gold" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout requiredRole="student">
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
              <Bell className="w-8 h-8 text-gold" />
              Aktivitetssenter
            </h1>
            <p className="text-muted-foreground mt-1">
              Her ser du alt som skjer med dine SkoleCoin og aktiviteter!
            </p>
          </div>
          {unreadCount > 0 && (
            <Button
              variant="outline"
              onClick={() => markAllAsReadMutation.mutate()}
              disabled={markAllAsReadMutation.isPending}
            >
              Marker alle som lest
            </Button>
          )}
        </div>

        {/* Tabs */}
        <Tabs defaultValue="coins" className="space-y-6">
          <TabsList>
            <TabsTrigger value="coins" className="relative">
              <Coins className="w-4 h-4 mr-2" />
              SkoleCoin
            </TabsTrigger>
            <TabsTrigger value="activity" className="relative">
              <Bell className="w-4 h-4 mr-2" />
              Aktivitet
              {activityNotifications.filter(n => !n.is_read).length > 0 && (
                <Badge className="ml-2 bg-gold text-black hover:bg-gold">
                  {activityNotifications.filter(n => !n.is_read).length}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="coins" className="space-y-4">
            {coinNotifications.length === 0 ? (
              <Card>
                <CardContent className="py-16 text-center">
                  <CoinIcon size="xl" className="mx-auto mb-4 opacity-50" />
                  <h3 className="text-lg font-semibold mb-2">Ingen SkoleCoin ennå</h3>
                  <p className="text-muted-foreground">
                    Når læreren gir deg SkoleCoin, kommer de hit! 🎉
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {coinNotifications.map(notification => 
                  renderNotificationCard(notification)
                )}
              </div>
            )}
          </TabsContent>

          <TabsContent value="activity" className="space-y-4">
            {activityNotifications.length === 0 ? (
              <Card>
                <CardContent className="py-16 text-center">
                  <Bell className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                  <h3 className="text-lg font-semibold mb-2">Ingen aktivitet</h3>
                  <p className="text-muted-foreground">
                    Nye lekser og hendelser kommer hit!
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {activityNotifications.map(notification => 
                  renderNotificationCard(notification)
                )}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Welcome animation showing total new coins */}
      <ClaimCoinAnimation
        isVisible={showWelcomeAnimation}
        amount={totalNewCoins}
        onComplete={handleAnimationComplete}
      />
    </AppLayout>
  );
};

export default StudentActivityCenter;