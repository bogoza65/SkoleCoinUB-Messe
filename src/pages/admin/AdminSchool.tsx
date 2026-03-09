import { useState, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAdminSchool } from '@/hooks/useAdminSchool';
import { Building2, Loader2, Save } from 'lucide-react';

const AdminSchool = () => {
  const { school, isLoading, updateSchool, createSchool, isUpdating, isCreating } = useAdminSchool();
  const [formData, setFormData] = useState({
    name: '',
    address: '',
  });
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (school) {
      setFormData({
        name: school.name,
        address: school.address || '',
      });
    }
  }, [school]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (school) {
      updateSchool(formData, {
        onSuccess: () => setIsEditing(false),
      });
    } else {
      createSchool(formData);
    }
  };

  if (isLoading) {
    return (
      <AppLayout>
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-gold" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Skole</h1>
          <p className="text-muted-foreground">Administrer skolens informasjon</p>
        </div>

        {!school ? (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-gold" />
                Opprett din skole
              </CardTitle>
              <CardDescription>
                Du må opprette en skole før du kan legge til brukere og belønninger.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Skolens navn</label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="F.eks. Sentrum Barneskole"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Adresse</label>
                  <Input
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="F.eks. Skolegata 1, 0001 Oslo"
                  />
                </div>
                <Button type="submit" variant="gold" disabled={isCreating}>
                  {isCreating ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Oppretter...
                    </>
                  ) : (
                    'Opprett skole'
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-full bg-gold/10">
                    <Building2 className="w-6 h-6 text-gold" />
                  </div>
                  <div>
                    <CardTitle>{school.name}</CardTitle>
                    {school.address && (
                      <CardDescription>{school.address}</CardDescription>
                    )}
                  </div>
                </div>
                {!isEditing && (
                  <Button variant="outline" onClick={() => setIsEditing(true)}>
                    Rediger
                  </Button>
                )}
              </div>
            </CardHeader>
            {isEditing && (
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Skolens navn</label>
                    <Input
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Adresse</label>
                    <Input
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button type="submit" variant="gold" disabled={isUpdating}>
                      {isUpdating ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Lagrer...
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4 mr-2" />
                          Lagre endringer
                        </>
                      )}
                    </Button>
                    <Button type="button" variant="outline" onClick={() => {
                      setIsEditing(false);
                      setFormData({ name: school.name, address: school.address || '' });
                    }}>
                      Avbryt
                    </Button>
                  </div>
                </form>
              </CardContent>
            )}
          </Card>
        )}
      </div>
    </AppLayout>
  );
};

export default AdminSchool;
