import { motion, AnimatePresence } from 'framer-motion';
import { Gift, PartyPopper, Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useEffect, useState, useCallback } from 'react';

interface GoalCelebrationProps {
  show: boolean;
  rewardName: string;
  onClose: () => void;
}

// Confetti particle component
const Confetti = ({ delay, x }: { delay: number; x: number }) => {
  const colors = [
    'hsl(var(--gold))',
    'hsl(var(--primary))',
    'hsl(var(--success))',
    '#FF6B6B',
    '#4ECDC4',
    '#FFE66D',
  ];
  const color = colors[Math.floor(Math.random() * colors.length)];
  const size = 6 + Math.random() * 8;
  const rotation = Math.random() * 360;

  return (
    <motion.div
      className="absolute rounded-sm"
      style={{
        width: size,
        height: size * 0.6,
        backgroundColor: color,
        left: `${x}%`,
        top: '-5%',
      }}
      initial={{ y: 0, opacity: 1, rotate: 0, scale: 1 }}
      animate={{
        y: ['0vh', '100vh'],
        opacity: [1, 1, 0.8, 0],
        rotate: [rotation, rotation + 720],
        x: [0, (Math.random() - 0.5) * 200],
        scale: [1, 0.5],
      }}
      transition={{
        duration: 3 + Math.random() * 2,
        delay: delay,
        ease: 'easeIn',
      }}
    />
  );
};

const GoalCelebration = ({ show, rewardName, onClose }: GoalCelebrationProps) => {
  const [confettiPieces, setConfettiPieces] = useState<Array<{ id: number; delay: number; x: number }>>([]);

  useEffect(() => {
    if (show) {
      const pieces = Array.from({ length: 60 }, (_, i) => ({
        id: i,
        delay: Math.random() * 1.5,
        x: Math.random() * 100,
      }));
      setConfettiPieces(pieces);
    }
  }, [show]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-background/80 backdrop-blur-md"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          {/* Confetti */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {confettiPieces.map((piece) => (
              <Confetti key={piece.id} delay={piece.delay} x={piece.x} />
            ))}
          </div>

          {/* Main card */}
          <motion.div
            className="relative z-10 bg-card border-2 border-gold/50 rounded-2xl p-8 mx-4 max-w-sm w-full text-center shadow-2xl"
            initial={{ scale: 0, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.2 }}
          >
            {/* Close button */}
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-3 right-3 text-muted-foreground"
              onClick={onClose}
            >
              <X className="w-4 h-4" />
            </Button>

            {/* Trophy / gift icon */}
            <motion.div
              className="mx-auto mb-4 w-20 h-20 rounded-full bg-gold/15 flex items-center justify-center"
              animate={{
                scale: [1, 1.15, 1],
                boxShadow: [
                  '0 0 0 0 hsl(var(--gold) / 0.3)',
                  '0 0 0 20px hsl(var(--gold) / 0)',
                  '0 0 0 0 hsl(var(--gold) / 0)',
                ],
              }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
            >
              <motion.div
                animate={{ rotate: [0, -10, 10, -10, 0] }}
                transition={{ duration: 0.6, delay: 0.5 }}
              >
                <Gift className="w-10 h-10 text-gold" />
              </motion.div>
            </motion.div>

            {/* Emoji burst */}
            <motion.div
              className="text-4xl mb-2"
              initial={{ scale: 0 }}
              animate={{ scale: [0, 1.4, 1] }}
              transition={{ delay: 0.4, duration: 0.5 }}
            >
              🎉🏆🎉
            </motion.div>

            {/* Title */}
            <motion.h2
              className="text-2xl font-extrabold text-foreground mb-2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              Gratulerer!
            </motion.h2>

            {/* Description */}
            <motion.p
              className="text-muted-foreground mb-1"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.75 }}
            >
              Klassen har nådd målet!
            </motion.p>

            <motion.div
              className="inline-flex items-center gap-2 bg-gold/10 border border-gold/30 rounded-xl px-4 py-2 mb-6"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.9 }}
            >
              <Sparkles className="w-4 h-4 text-gold" />
              <span className="font-bold text-gold">{rewardName}</span>
              <Sparkles className="w-4 h-4 text-gold" />
            </motion.div>

            <motion.p
              className="text-sm text-muted-foreground mb-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
            >
              Læreren vil gi dere belønningen snart! 🥳
            </motion.p>

            {/* CTA */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.1 }}
            >
              <Button
                onClick={onClose}
                className="bg-gold hover:bg-gold/90 text-white font-bold px-8 gap-2"
              >
                <PartyPopper className="w-4 h-4" />
                Fantastisk!
              </Button>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default GoalCelebration;
