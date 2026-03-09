import { Dialog, DialogContent } from '@/components/ui/dialog';
import { format } from 'date-fns';
import { nb } from 'date-fns/locale';
import skolecoinIcon from '@/assets/skolecoin-icon.png';
import { motion } from 'framer-motion';
import { CheckCircle } from 'lucide-react';

interface RewardTicketProps {
  isOpen: boolean;
  onClose: () => void;
  reward: {
    name: string;
    description: string | null;
    cost: number;
    approvedAt: string;
  };
  studentName?: string;
}

export const RewardTicket = ({ isOpen, onClose, reward, studentName }: RewardTicketProps) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-sm p-0 overflow-hidden bg-transparent border-0">
        <div className="relative bg-gradient-to-b from-card to-card/95 border-2 border-gold rounded-xl overflow-hidden shadow-xl">
          {/* Perforated edge effect */}
          <div className="absolute left-0 top-0 bottom-0 w-3 flex flex-col justify-around">
            {[...Array(10)].map((_, i) => (
              <div key={i} className="w-3 h-3 bg-background rounded-full -ml-1.5" />
            ))}
          </div>
          
          {/* Main ticket content */}
          <div className="pl-5 pr-4 py-5">
            {/* Header */}
            <div className="text-center mb-4">
              <div className="inline-flex items-center gap-1.5 bg-gold/20 px-3 py-1 rounded-full mb-2">
                <CheckCircle className="w-3.5 h-3.5 text-gold" />
                <span className="text-xs font-bold text-gold uppercase tracking-wide">
                  Gyldig Bevis
                </span>
              </div>
              <h2 className="text-xl font-bold text-foreground leading-tight">
                {reward.name}
              </h2>
            </div>

            {/* Divider */}
            <div className="flex items-center gap-2 my-3">
              <div className="flex-1 border-t border-dashed border-border" />
              <motion.img 
                src={skolecoinIcon} 
                alt="SkoleCoin" 
                className="w-5 h-5"
                animate={{ rotate: 360 }}
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
              />
              <div className="flex-1 border-t border-dashed border-border" />
            </div>

            {/* Details */}
            <div className="space-y-2 mb-4">
              {reward.description && (
                <div className="bg-muted/30 rounded-lg p-2.5">
                  <p className="text-sm text-muted-foreground leading-relaxed">{reward.description}</p>
                </div>
              )}
              
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="bg-gold/5 rounded-lg p-2.5">
                  <p className="text-xs text-muted-foreground mb-0.5">Kostnad</p>
                  <p className="font-bold text-gold">{reward.cost} coins</p>
                </div>
                
                <div className="bg-muted/30 rounded-lg p-2.5">
                  <p className="text-xs text-muted-foreground mb-0.5">Godkjent</p>
                  <p className="font-medium text-foreground text-xs">
                    {format(new Date(reward.approvedAt), 'd. MMM yyyy', { locale: nb })}
                  </p>
                </div>
              </div>

              {studentName && (
                <div className="bg-muted/30 rounded-lg p-2.5">
                  <p className="text-xs text-muted-foreground mb-0.5">Elev</p>
                  <p className="font-medium text-foreground">{studentName}</p>
                </div>
              )}
            </div>

            {/* Status footer */}
            <div className="text-center pt-2 border-t border-border">
              <p className="text-xs text-muted-foreground">
                Vis dette til læreren for å bruke belønningen
              </p>
            </div>
          </div>

          {/* Spinning coin in corner for anti-screenshot */}
          <motion.div 
            className="absolute bottom-3 right-3"
            animate={{ rotate: 360 }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
          >
            <motion.img 
              src={skolecoinIcon} 
              alt="SkoleCoin" 
              className="w-10 h-10 drop-shadow-md"
              animate={{ 
                scale: [1, 1.15, 1],
              }}
              transition={{ 
                duration: 1.5, 
                repeat: Infinity, 
                ease: "easeInOut" 
              }}
            />
          </motion.div>
        </div>
      </DialogContent>
    </Dialog>
  );
};