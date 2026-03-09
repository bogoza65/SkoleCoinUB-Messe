import { useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CoinIcon } from '@/components/CoinIcon';
import { useClassrooms } from '@/hooks/useClassrooms';
import { useClassroomRewards, useCreateClassroomReward, useUpdateClassroomReward, useDeleteClassroomReward } from '@/hooks/useClassroomRewards';
import { Plus, Gift, Pencil, Trash2, Loader2, Users } from 'lucide-react';

const TeacherRewards = () => {
  const { classrooms, isLoading: classroomsLoading } = useClassrooms();
  const [selectedClassroomId, setSelectedClassroomId] = useState<string>('');
  const { data: rewards = [], isLoading: rewardsLoading } = useClassroomRewards(selectedClassroomId || undefined);
  const createReward = useCreateClassroomReward();
  const updateReward = useUpdateClassroomReward();
  const deleteReward = useDeleteClassroomReward();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingReward, setEditingReward] = useState<{ id: string; classroomId: string } | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    cost: 50,
    stock: null as number | null,
  });

  // Auto-select first classroom
  if (!selectedClassroomId && classrooms.length > 0) {
    setSelectedClassroomId(classrooms[0].id);
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClassroomId) return;

    if (editingReward) {
      updateReward.mutate({
        id: editingReward.id,
        classroomId: editingReward.classroomId,
        name: formData.name,
        description: formData.description || null,
        cost: formData.cost,
        stock: formData.stock,
      });
      setEditingReward(null);
    } else {
      createReward.mutate({
        classroomId: selectedClassroomId,
        name: formData.name,
        description: formData.description || undefined,
        cost: formData.cost,
        stock: formData.stock,
      });
    }
    setIsDialogOpen(false);
    setFormData({ name: '', description: '', cost: 50, stock: null });
  };

  const handleEdit = (reward: typeof rewards[0]) => {
    setEditingReward({ id: reward.id, classroomId: reward.classroom_id });
    setFormData({
      name: reward.name,
      description: reward.description || '',
      cost: reward.cost,
      stock: reward.stock,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (reward: typeof rewards[0]) => {
    if (confirm('Er du sikker på at du vil slette denne belønningen?')) {
      deleteReward.mutate({ id: reward.id, classroomId: reward.classroom_id });
    }
  };

  const isLoading = classroomsLoading || rewardsLoading;

  return (
    <AppLayout requiredRole="teacher">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Klassebelønninger</h1>
            <p className="text-muted-foreground mt-1">Opprett og administrer belønninger for klassekassen</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={(open) => {
            setIsDialogOpen(open);
            if (!open) {
              setEditingReward(null);
              setFormData({ name: '', description: '', cost: 50, stock: null });
            }
          }}>
            <DialogTrigger asChild>
              <Button variant="gold" disabled={!selectedClassroomId}>
                <Plus className="w-4 h-4 mr-2" />
                Ny belønning
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingReward ? 'Rediger belønning' : 'Opprett ny klassebelønning'}</DialogTitle>
                <DialogDescription>
                  {editingReward ? 'Oppdater informasjonen for belønningen.' : 'Denne belønningen kan kjøpes med klassekassens coins.'}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Navn</label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="F.eks. Klassefilm"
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
                <Button type="submit" variant="gold" className="w-full" disabled={createReward.isPending || updateReward.isPending}>
                  {(createReward.isPending || updateReward.isPending) ? (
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

        {/* Classroom selector */}
        {classrooms.length > 1 && (
          <div className="flex items-center gap-3">
            <Users className="w-5 h-5 text-muted-foreground" />
            <Select value={selectedClassroomId} onValueChange={setSelectedClassroomId}>
              <SelectTrigger className="w-64">
                <SelectValue placeholder="Velg klasse" />
              </SelectTrigger>
              <SelectContent>
                {classrooms.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {classrooms.length === 1 && (
          <Badge variant="outline" className="text-sm py-1.5 px-3 gap-2">
            <Users className="w-4 h-4" />
            {classrooms[0].name}
          </Badge>
        )}

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-gold" />
          </div>
        ) : classrooms.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Users className="w-12 h-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">Ingen klasser enda</p>
              <p className="text-sm text-muted-foreground">Kontakt administrator for å bli tilordnet en klasse.</p>
            </CardContent>
          </Card>
        ) : rewards.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Gift className="w-12 h-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">Ingen belønninger ennå</p>
              <p className="text-sm text-muted-foreground mb-4">Opprett belønninger som klassen kan spare til med klassekassen</p>
              <Button variant="gold" onClick={() => setIsDialogOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Opprett din første belønning
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {rewards.map((reward) => (
              <Card key={reward.id} className={!reward.is_active ? 'opacity-60' : ''}>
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
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(reward)}>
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
                    {reward.stock !== null && (
                      <span className="text-sm text-muted-foreground">
                        {reward.stock} på lager
                      </span>
                    )}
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

export default TeacherRewards;
