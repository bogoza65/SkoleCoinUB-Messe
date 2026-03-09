import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface ChangePasswordParams {
  newPassword: string;
  confirmPassword: string;
}

export const useChangePassword = () => {
  const [isLoading, setIsLoading] = useState(false);

  const changePassword = async ({ newPassword, confirmPassword }: ChangePasswordParams) => {
    if (newPassword !== confirmPassword) {
      toast.error('Passordene stemmer ikke overens');
      return false;
    }

    if (newPassword.length < 6) {
      toast.error('Passordet må være minst 6 tegn');
      return false;
    }

    setIsLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) throw error;

      toast.success('Passord endret!');
      return true;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Kunne ikke endre passord');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  return { changePassword, isLoading };
};
