import { useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { CoinIcon } from '@/components/CoinIcon';
import { useAdminRewards } from '@/hooks/useAdminRewards';
import { Plus, Gift, Pencil, Trash2, Loader2 } from 'lucide-react';

const AdminRewards = () => {
  const { rewards, isLoading, createReward, updateReward, deleteReward, isCreating } = useAdminRewards();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingReward, setEditingReward] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    cost: 50,
    stock: null as number | null,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingReward) {
      updateReward({ id: editingReward, ...formData });
      setEditingReward(null);
    } else {
      createReward(formData);
    }
    setIsDialogOpen(false);
    setFormData({ name: '', description: '', cost: 50, stock: null });
  };

  const handleEdit = (reward: typeof rewards[0]) => {
    setEditingReward(reward.id);
    setFormData({
      name: reward.name,
      description: reward.description || '',
      cost: reward.cost,
      stock: reward.stock,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Er du sikker på at du vil slette denne belønningen?')) {
      deleteReward(id);
    }
  };

  const handleToggleActive = (id: string, isActive: boolean) => {
    updateReward({ id, isActive: !isActive });
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Belønninger</h1>
            <p className="text-muted-foreground">Administrer belønninger i butikken</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={(open) => {
            setIsDialogOpen(open);
            if (!open) {
              setEditingReward(null);
              setFormData({ name: '', description: '', cost: 50, stock: null });
            }
          }}>
            <DialogTrigger asChild>
              <Button variant="gold">
                <Plus className="w-4 h-4 mr-2" />
                Ny belønning
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingReward ? 'Rediger belønning' : 'Opprett ny belønning'}</DialogTitle>
                <DialogDescription>
                  {editingReward ? 'Oppdater informasjonen for belønningen.' : 'Fyll ut informasjonen for å opprette en ny belønning.'}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Navn</label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="F.eks. Friminutt-pass"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Beskrivelse</label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Beskriv belønningen..."
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Pris (coins)</label>
                    <Input
                      type="number"
                      value={formData.cost}
                      onChange={(e) => setFormData({ ...formData, cost: parseInt(e.target.value) || 0 })}
                      min={1}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Antall (valgfritt)</label>
                    <Input
                      type="number"
                      value={formData.stock ?? ''}
                      onChange={(e) => setFormData({ ...formData, stock: e.target.value ? parseInt(e.target.value) : null })}
                      placeholder="Ubegrenset"
                      min={0}
                    />
                  </div>
                </div>
                <Button type="submit" variant="gold" className="w-full" disabled={isCreating}>
                  {isCreating ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Lagrer...
                    </>
                  ) : editingReward ? (
                    'Oppdater belønning'
                  ) : (
                    'Opprett belønning'
                  )}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-gold" />
          </div>
        ) : rewards.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Gift className="w-12 h-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">Ingen belønninger ennå</p>
              <Button variant="gold" className="mt-4" onClick={() => setIsDialogOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Opprett din første belønning
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {rewards.map((reward) => (
              <Card key={reward.id} className={!reward.isActive ? 'opacity-60' : ''}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{reward.name}</CardTitle>
                      {reward.description && (
                        <CardDescription className="mt-1">{reward.description}</CardDescription>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="icon" onClick={() => handleEdit(reward)}>
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(reward.id)}>
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CoinIcon size="sm" />
                      <span className="font-bold text-gold">{reward.cost}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      {reward.stock !== null && (
                        <span className="text-sm text-muted-foreground">
                          {reward.stock} på lager
                        </span>
                      )}
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">Aktiv</span>
                        <Switch
                          checked={reward.isActive}
                          onCheckedChange={() => handleToggleActive(reward.id, reward.isActive)}
                        />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default AdminRewards;
