import { useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useClassrooms } from '@/hooks/useClassrooms';
import { useRewards } from '@/hooks/useRewards';
import { useClassroomWallet } from '@/hooks/useClassroomWallet';
import { useRedeemClassroomReward, useClassroomRedemptions } from '@/hooks/useClassroomRedemptions';
import { useChangePassword } from '@/hooks/useChangePassword';
import { 
  useClassroomRewards, 
  useCreateClassroomReward, 
  useUpdateClassroomReward, 
  useDeleteClassroomReward,
  useRedeemClassroomClassReward 
} from '@/hooks/useClassroomRewards';
import { Bot, Users, Settings, Loader2, Gift, Coins, ChevronDown, ChevronUp, CheckCircle, Plus, Pencil, Trash2, Star, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { CoinIcon } from '@/components/CoinIcon';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { format } from 'date-fns';
import { nb } from 'date-fns/locale';

interface RewardFormData {
  name: string;
  description: string;
  cost: number;
  stock: number | null;
}

const TeacherSettings = () => {
  const { classrooms, isLoading, updateClassroom, isUpdating } = useClassrooms();
  const { data: rewards = [], isLoading: rewardsLoading } = useRewards();
  const { changePassword, isLoading: isChangingPassword } = useChangePassword();
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [confirmReward, setConfirmReward] = useState<{ classroomId: string; rewardId: string; rewardName: string; cost: number; isClassReward?: boolean } | null>(null);
  const [expandedClassroom, setExpandedClassroom] = useState<string | null>(null);
  const [passwordForm, setPasswordForm] = useState({ newPassword: '', confirmPassword: '' });

  // Reward form state
  const [showRewardDialog, setShowRewardDialog] = useState(false);
  const [editingReward, setEditingReward] = useState<{ id: string; classroomId: string } | null>(null);
  const [rewardFormClassroomId, setRewardFormClassroomId] = useState<string | null>(null);
  const [rewardForm, setRewardForm] = useState<RewardFormData>({ name: '', description: '', cost: 50, stock: null });
  const [deleteRewardConfirm, setDeleteRewardConfirm] = useState<{ id: string; classroomId: string; name: string } | null>(null);

  // Get wallet and rewards for selected/expanded classroom
  const { data: classroomWallet } = useClassroomWallet(expandedClassroom || undefined);
  const { data: classroomRedemptions } = useClassroomRedemptions(expandedClassroom || undefined);
  const { data: classroomRewards = [] } = useClassroomRewards(expandedClassroom || undefined);
  
  const redeemMutation = useRedeemClassroomReward();
  const redeemClassRewardMutation = useRedeemClassroomClassReward();
  const createRewardMutation = useCreateClassroomReward();
  const updateRewardMutation = useUpdateClassroomReward();
  const deleteRewardMutation = useDeleteClassroomReward();

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await changePassword(passwordForm);
    if (success) {
      setPasswordForm({ newPassword: '', confirmPassword: '' });
    }
  };

  const handleFridaToggle = async (classroomId: string, enabled: boolean) => {
    setUpdatingId(classroomId);
    updateClassroom(
      { id: classroomId, fridaEnabled: enabled },
      {
        onSuccess: () => {
          toast.success(enabled ? 'Frida aktivert for klassen' : 'Frida deaktivert for klassen');
          setUpdatingId(null);
        },
        onError: () => {
          setUpdatingId(null);
        },
      }
    );
  };

  const handleRedeemReward = (classroomId: string, rewardId: string, rewardName: string, cost: number, isClassReward = false) => {
    setConfirmReward({ classroomId, rewardId, rewardName, cost, isClassReward });
  };

  const confirmRedemption = () => {
    if (!confirmReward) return;
    
    if (confirmReward.isClassReward) {
      redeemClassRewardMutation.mutate(
        { classroomId: confirmReward.classroomId, rewardId: confirmReward.rewardId },
        {
          onSettled: () => {
            setConfirmReward(null);
          },
        }
      );
    } else {
      redeemMutation.mutate(
        { classroomId: confirmReward.classroomId, rewardId: confirmReward.rewardId },
        {
          onSettled: () => {
            setConfirmReward(null);
          },
        }
      );
    }
  };

  const toggleClassroom = (classroomId: string) => {
    setExpandedClassroom(expandedClassroom === classroomId ? null : classroomId);
  };

  // Reward CRUD handlers
  const openAddRewardDialog = (classroomId: string) => {
    setRewardFormClassroomId(classroomId);
    setEditingReward(null);
    setRewardForm({ name: '', description: '', cost: 50, stock: null });
    setShowRewardDialog(true);
  };

  const openEditRewardDialog = (reward: { id: string; classroom_id: string; name: string; description: string | null; cost: number; stock: number | null }) => {
    setRewardFormClassroomId(reward.classroom_id);
    setEditingReward({ id: reward.id, classroomId: reward.classroom_id });
    setRewardForm({
      name: reward.name,
      description: reward.description || '',
      cost: reward.cost,
      stock: reward.stock,
    });
    setShowRewardDialog(true);
  };

  const handleSaveReward = () => {
    if (!rewardFormClassroomId || !rewardForm.name.trim() || rewardForm.cost <= 0) {
      toast.error('Fyll ut alle påkrevde felt');
      return;
    }

    if (editingReward) {
      updateRewardMutation.mutate(
        {
          id: editingReward.id,
          classroomId: editingReward.classroomId,
          name: rewardForm.name.trim(),
          description: rewardForm.description.trim() || null,
          cost: rewardForm.cost,
          stock: rewardForm.stock,
        },
        {
          onSuccess: () => {
            setShowRewardDialog(false);
          },
        }
      );
    } else {
      createRewardMutation.mutate(
        {
          classroomId: rewardFormClassroomId,
          name: rewardForm.name.trim(),
          description: rewardForm.description.trim() || undefined,
          cost: rewardForm.cost,
          stock: rewardForm.stock,
        },
        {
          onSuccess: () => {
            setShowRewardDialog(false);
          },
        }
      );
    }
  };

  const confirmDeleteReward = () => {
    if (!deleteRewardConfirm) return;
    
    deleteRewardMutation.mutate(
      { id: deleteRewardConfirm.id, classroomId: deleteRewardConfirm.classroomId },
      {
        onSettled: () => {
          setDeleteRewardConfirm(null);
        },
      }
    );
  };

  const isRedemptionPending = redeemMutation.isPending || redeemClassRewardMutation.isPending;
  const isSavingReward = createRewardMutation.isPending || updateRewardMutation.isPending;

  return (
    <AppLayout requiredRole="teacher">
      <div className="space-y-8 max-w-3xl">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
            <Settings className="w-8 h-8 text-gold" />
            Innstillinger
          </h1>
          <p className="text-muted-foreground mt-1">
            Administrer innstillinger for dine klasser
          </p>
        </div>

        {/* Password Change */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="w-5 h-5 text-gold" />
              Endre passord
            </CardTitle>
            <CardDescription>
              Oppdater passordet ditt for å holde kontoen sikker
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="newPassword">Nytt passord</Label>
                <Input
                  id="newPassword"
                  type="password"
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                  placeholder="Minst 6 tegn"
                  required
                  minLength={6}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Bekreft nytt passord</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                  placeholder="Gjenta passordet"
                  required
                  minLength={6}
                />
              </div>
              <Button type="submit" variant="gold" disabled={isChangingPassword}>
                {isChangingPassword ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Endrer...
                  </>
                ) : (
                  'Endre passord'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Frida Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bot className="w-5 h-5 text-gold" />
              Frida AI-assistent
            </CardTitle>
            <CardDescription>
              Skru Frida av eller på for spesifikke klasser. Når Frida er av, vil ikke elevene i klassen kunne bruke AI-assistenten.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-gold" />
              </div>
            ) : classrooms.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p className="font-medium">Ingen klasser enda</p>
                <p className="text-sm">Kontakt administrator for å bli tilordnet en klasse.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {classrooms.map((classroom) => (
                  <div
                    key={classroom.id}
                    className="flex items-center justify-between p-4 border border-border hover:border-gold/30 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-primary/10 flex items-center justify-center">
                        <Users className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">{classroom.name}</p>
                        <Badge variant="outline" className="mt-1 text-xs">
                          {classroom.classCode}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {updatingId === classroom.id && (
                        <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                      )}
                      <Label htmlFor={`frida-${classroom.id}`} className="text-sm text-muted-foreground">
                        {classroom.fridaEnabled ? 'På' : 'Av'}
                      </Label>
                      <Switch
                        id={`frida-${classroom.id}`}
                        checked={classroom.fridaEnabled}
                        onCheckedChange={(checked) => handleFridaToggle(classroom.id, checked)}
                        disabled={isUpdating || updatingId === classroom.id}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Classroom Treasury Rewards */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Gift className="w-5 h-5 text-gold" />
              Klassekasse-premier
            </CardTitle>
            <CardDescription>
              Administrer og kjøp premier for hele klassen med klassekassens coins.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading || rewardsLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-gold" />
              </div>
            ) : classrooms.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p className="font-medium">Ingen klasser enda</p>
                <p className="text-sm">Kontakt administrator for å bli tilordnet en klasse.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {classrooms.map((classroom) => {
                  const isExpanded = expandedClassroom === classroom.id;
                  const walletBalance = isExpanded ? (classroomWallet?.balance ?? 0) : 0;
                  
                  return (
                    <div
                      key={classroom.id}
                      className="border border-border hover:border-gold/30 transition-colors"
                    >
                      {/* Classroom Header - Clickable */}
                      <button
                        onClick={() => toggleClassroom(classroom.id)}
                        className="w-full flex items-center justify-between p-4 text-left"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-primary/10 flex items-center justify-center">
                            <Users className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <p className="font-medium">{classroom.name}</p>
                            <Badge variant="outline" className="mt-1 text-xs">
                              {classroom.classCode}
                            </Badge>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          {isExpanded ? (
                            <ChevronUp className="w-5 h-5 text-muted-foreground" />
                          ) : (
                            <ChevronDown className="w-5 h-5 text-muted-foreground" />
                          )}
                        </div>
                      </button>

                      {/* Expanded Content */}
                      {isExpanded && (
                        <div className="border-t border-border p-4 space-y-6">
                          {/* Balance Display */}
                          <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                            <span className="text-sm font-medium">Klassekasse-saldo</span>
                            <div className="flex items-center gap-2">
                              <CoinIcon size="sm" />
                              <span className="font-bold text-lg">{walletBalance}</span>
                            </div>
                          </div>

                          {/* Class-specific Rewards (Teacher-created) */}
                          <div>
                            <div className="flex items-center justify-between mb-3">
                              <h4 className="text-sm font-medium flex items-center gap-2">
                                <Star className="w-4 h-4 text-gold" />
                                Klassens egne premier
                              </h4>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => openAddRewardDialog(classroom.id)}
                              >
                                <Plus className="w-4 h-4 mr-1" />
                                Legg til
                              </Button>
                            </div>
                            {classroomRewards.length === 0 ? (
                              <p className="text-sm text-muted-foreground text-center py-4 bg-muted/30 rounded-lg">
                                Ingen egne premier enda. Klikk "Legg til" for å opprette.
                              </p>
                            ) : (
                              <div className="space-y-2">
                                {classroomRewards.map((reward) => {
                                  const canAfford = walletBalance >= reward.cost;
                                  const isOutOfStock = reward.stock !== null && reward.stock <= 0;
                                  
                                  return (
                                    <div
                                      key={reward.id}
                                      className={`flex items-center justify-between p-3 border rounded-lg ${
                                        canAfford && !isOutOfStock ? 'border-gold/30 bg-gold/5' : 'border-border opacity-60'
                                      }`}
                                    >
                                      <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                          <p className="font-medium text-sm truncate">{reward.name}</p>
                                          {reward.stock !== null && (
                                            <Badge variant="secondary" className="text-xs shrink-0">
                                              {reward.stock} igjen
                                            </Badge>
                                          )}
                                        </div>
                                        {reward.description && (
                                          <p className="text-xs text-muted-foreground truncate">{reward.description}</p>
                                        )}
                                        {isOutOfStock && (
                                          <Badge variant="destructive" className="mt-1 text-xs">Utsolgt</Badge>
                                        )}
                                      </div>
                                      <div className="flex items-center gap-2 ml-2">
                                        <div className="flex items-center gap-1">
                                          <CoinIcon size="sm" />
                                          <span className="font-medium">{reward.cost}</span>
                                        </div>
                                        <Button
                                          size="icon"
                                          variant="ghost"
                                          className="h-8 w-8"
                                          onClick={() => openEditRewardDialog(reward)}
                                        >
                                          <Pencil className="w-4 h-4" />
                                        </Button>
                                        <Button
                                          size="icon"
                                          variant="ghost"
                                          className="h-8 w-8 text-destructive hover:text-destructive"
                                          onClick={() => setDeleteRewardConfirm({ id: reward.id, classroomId: reward.classroom_id, name: reward.name })}
                                        >
                                          <Trash2 className="w-4 h-4" />
                                        </Button>
                                        <Button
                                          size="sm"
                                          variant={canAfford && !isOutOfStock ? "default" : "outline"}
                                          disabled={!canAfford || isOutOfStock || isRedemptionPending}
                                          onClick={() => handleRedeemReward(classroom.id, reward.id, reward.name, reward.cost, true)}
                                        >
                                          {isRedemptionPending ? (
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                          ) : (
                                            'Løs inn'
                                          )}
                                        </Button>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>

                          {/* Admin Rewards */}
                          <div>
                            <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                              <Gift className="w-4 h-4 text-muted-foreground" />
                              Skole-premier (fra admin)
                            </h4>
                            {rewards.length === 0 ? (
                              <p className="text-sm text-muted-foreground text-center py-4 bg-muted/30 rounded-lg">
                                Ingen skole-premier tilgjengelig.
                              </p>
                            ) : (
                              <div className="space-y-2">
                                {rewards.map((reward) => {
                                  const canAfford = walletBalance >= reward.cost;
                                  const isOutOfStock = reward.stock !== null && reward.stock <= 0;
                                  
                                  return (
                                    <div
                                      key={reward.id}
                                      className={`flex items-center justify-between p-3 border rounded-lg ${
                                        canAfford && !isOutOfStock ? 'border-gold/30 bg-gold/5' : 'border-border opacity-60'
                                      }`}
                                    >
                                      <div className="flex-1">
                                        <p className="font-medium text-sm">{reward.name}</p>
                                        {reward.description && (
                                          <p className="text-xs text-muted-foreground">{reward.description}</p>
                                        )}
                                        {isOutOfStock && (
                                          <Badge variant="destructive" className="mt-1 text-xs">Utsolgt</Badge>
                                        )}
                                      </div>
                                      <div className="flex items-center gap-3">
                                        <div className="flex items-center gap-1">
                                          <CoinIcon size="sm" />
                                          <span className="font-medium">{reward.cost}</span>
                                        </div>
                                        <Button
                                          size="sm"
                                          variant={canAfford && !isOutOfStock ? "default" : "outline"}
                                          disabled={!canAfford || isOutOfStock || isRedemptionPending}
                                          onClick={() => handleRedeemReward(classroom.id, reward.id, reward.name, reward.cost, false)}
                                        >
                                          {isRedemptionPending ? (
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                          ) : (
                                            'Løs inn'
                                          )}
                                        </Button>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>

                          {/* Recent Redemptions */}
                          {classroomRedemptions && classroomRedemptions.length > 0 && (
                            <div>
                              <h4 className="text-sm font-medium mb-3">Siste innløsninger</h4>
                              <div className="space-y-2">
                                {classroomRedemptions.slice(0, 3).map((redemption) => (
                                  <div
                                    key={redemption.id}
                                    className="flex items-center justify-between p-2 bg-muted/30 rounded text-sm"
                                  >
                                    <div className="flex items-center gap-2">
                                      <CheckCircle className="w-4 h-4 text-green-500" />
                                      <span>{redemption.reward?.name || 'Ukjent premie'}</span>
                                    </div>
                                    <span className="text-xs text-muted-foreground">
                                      {format(new Date(redemption.created_at), 'd. MMM yyyy', { locale: nb })}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Redemption Confirmation Dialog */}
      <AlertDialog open={!!confirmReward} onOpenChange={() => setConfirmReward(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Bekreft innløsning</AlertDialogTitle>
            <AlertDialogDescription>
              Vil du bruke <strong>{confirmReward?.cost}</strong> coins fra klassekassen for å innløse <strong>{confirmReward?.rewardName}</strong>?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Avbryt</AlertDialogCancel>
            <AlertDialogAction onClick={confirmRedemption} disabled={isRedemptionPending}>
              {isRedemptionPending ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <Coins className="w-4 h-4 mr-2" />
              )}
              Løs inn
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Reward Form Dialog */}
      <Dialog open={showRewardDialog} onOpenChange={setShowRewardDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingReward ? 'Rediger premie' : 'Legg til ny premie'}</DialogTitle>
            <DialogDescription>
              {editingReward ? 'Oppdater premiens detaljer.' : 'Opprett en ny premie som kan kjøpes med klassekassens coins.'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="reward-name">Navn *</Label>
              <Input
                id="reward-name"
                value={rewardForm.name}
                onChange={(e) => setRewardForm(prev => ({ ...prev, name: e.target.value }))}
                placeholder="F.eks. Film i timen"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="reward-description">Beskrivelse</Label>
              <Textarea
                id="reward-description"
                value={rewardForm.description}
                onChange={(e) => setRewardForm(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Valgfri beskrivelse av premien"
                rows={2}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="reward-cost">Pris (coins) *</Label>
                <Input
                  id="reward-cost"
                  type="number"
                  min={1}
                  value={rewardForm.cost}
                  onChange={(e) => setRewardForm(prev => ({ ...prev, cost: parseInt(e.target.value) || 0 }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reward-stock">Antall (blank = ubegrenset)</Label>
                <Input
                  id="reward-stock"
                  type="number"
                  min={0}
                  value={rewardForm.stock ?? ''}
                  onChange={(e) => setRewardForm(prev => ({ ...prev, stock: e.target.value ? parseInt(e.target.value) : null }))}
                  placeholder="∞"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRewardDialog(false)}>
              Avbryt
            </Button>
            <Button onClick={handleSaveReward} disabled={isSavingReward}>
              {isSavingReward ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : null}
              {editingReward ? 'Lagre endringer' : 'Opprett premie'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Reward Confirmation Dialog */}
      <AlertDialog open={!!deleteRewardConfirm} onOpenChange={() => setDeleteRewardConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Slett premie</AlertDialogTitle>
            <AlertDialogDescription>
              Er du sikker på at du vil slette premien <strong>{deleteRewardConfirm?.name}</strong>? Denne handlingen kan ikke angres.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Avbryt</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDeleteReward} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              {deleteRewardMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <Trash2 className="w-4 h-4 mr-2" />
              )}
              Slett
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppLayout>
  );
};

export default TeacherSettings;
