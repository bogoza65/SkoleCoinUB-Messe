import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useClassrooms } from '@/hooks/useClassrooms';
import { Loader2 } from 'lucide-react';

interface JoinClassroomDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const JoinClassroomDialog = ({ open, onOpenChange }: JoinClassroomDialogProps) => {
  const [classCode, setClassCode] = useState('');
  const { joinClassroom, isJoining } = useClassrooms();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (classCode.length < 6) return;
    
    joinClassroom(classCode, {
      onSuccess: () => {
        setClassCode('');
        onOpenChange(false);
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Bli med i en klasse</DialogTitle>
          <DialogDescription>
            Skriv inn klassekoden du har fått fra læreren din.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Klassekode</label>
            <Input
              value={classCode}
              onChange={(e) => setClassCode(e.target.value.toUpperCase())}
              placeholder="F.eks. ABC123"
              maxLength={6}
              className="text-center text-2xl font-mono tracking-widest"
              required
            />
          </div>
          <Button type="submit" variant="gold" className="w-full" disabled={isJoining || classCode.length < 6}>
            {isJoining ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Bli med...
              </>
            ) : (
              'Bli med i klassen'
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};
