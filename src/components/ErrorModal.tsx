import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { AlertCircle, Frown, X } from 'lucide-react';
import { create } from 'zustand';

interface ErrorModalState {
  isOpen: boolean;
  title: string;
  message: string;
  onClose: () => void;
  showError: (title: string, message: string) => void;
  hideError: () => void;
}

export const useErrorModal = create<ErrorModalState>((set) => ({
  isOpen: false,
  title: '',
  message: '',
  onClose: () => set({ isOpen: false }),
  showError: (title: string, message: string) => set({ isOpen: true, title, message }),
  hideError: () => set({ isOpen: false }),
}));

export const ErrorModal = () => {
  const { isOpen, title, message, hideError } = useErrorModal();

  return (
    <Dialog open={isOpen} onOpenChange={hideError}>
      <DialogContent className="max-w-md">
        <DialogHeader className="text-center">
          <div className="mx-auto w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center mb-4">
            <Frown className="w-8 h-8 text-destructive" />
          </div>
          <DialogTitle className="text-xl text-center">{title}</DialogTitle>
          <DialogDescription className="text-center text-base mt-2">
            {message}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="mt-6">
          <Button onClick={hideError} className="w-full" variant="outline">
            Jeg forstår
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

// Helper function to show child-friendly error messages
export const showChildFriendlyError = (errorType: string, originalMessage?: string) => {
  const { showError } = useErrorModal.getState();
  
  const errorMessages: Record<string, { title: string; message: string }> = {
    'not_enough_coins': {
      title: 'Oi, ikke nok coins!',
      message: 'Du har ikke nok SkoleCoin til dette ennå. Fortsett å gjøre ditt beste, så får du snart flere coins! 💪',
    },
    'reward_out_of_stock': {
      title: 'Denne belønningen er tom',
      message: 'Beklager, denne belønningen er utsolgt akkurat nå. Prøv en annen belønning eller vent til læreren legger til flere!',
    },
    'already_redeemed': {
      title: 'Allerede sendt!',
      message: 'Du har allerede bedt om denne belønningen. Vent på at læreren godkjenner den! ⏳',
    },
    'duplicate_pending_request': {
      title: 'Du har allerede sendt denne!',
      message: 'Du har allerede en forespørsel inne for denne belønningen. Vent til læreren har svart før du prøver igjen! 📬',
    },
    'network_error': {
      title: 'Oops, noe gikk galt',
      message: 'Vi klarte ikke å koble til. Prøv igjen om litt! Kanskje internett tok en liten pause? 🌐',
    },
    'generic_error': {
      title: 'Noe gikk galt',
      message: originalMessage || 'Beklager, noe uventet skjedde. Prøv igjen eller spør læreren din om hjelp! 🙋',
    },
  };

  const error = errorMessages[errorType] || errorMessages['generic_error'];
  showError(error.title, error.message);
};
