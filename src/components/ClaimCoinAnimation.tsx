import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import skolecoinIcon from '@/assets/skolecoin-icon.png';
import { useCoinSound } from '@/hooks/useCoinSound';

interface ClaimCoinAnimationProps {
  isVisible: boolean;
  amount: number;
  onComplete: () => void;
  playSoundEffect?: boolean;
}

export const ClaimCoinAnimation = ({ isVisible, amount, onComplete, playSoundEffect = true }: ClaimCoinAnimationProps) => {
  const [phase, setPhase] = useState<'enter' | 'pulse' | 'exit'>('enter');
  const { playChaChing } = useCoinSound();

  useEffect(() => {
    if (isVisible) {
      setPhase('enter');
      
      // Play cha-ching sound when animation starts
      if (playSoundEffect) {
        const soundTimer = setTimeout(() => {
          playChaChing();
        }, 500); // Play sound when coin appears
        
        // Cleanup sound timer
        return () => clearTimeout(soundTimer);
      }
    }
  }, [isVisible, playSoundEffect, playChaChing]);

  useEffect(() => {
    if (isVisible) {
      setPhase('enter');
      
      // Start pulse after entrance
      const pulseTimer = setTimeout(() => {
        setPhase('pulse');
      }, 600);

      // Exit after pulse
      const exitTimer = setTimeout(() => {
        setPhase('exit');
      }, 2000);

      // Complete after exit
      const completeTimer = setTimeout(() => {
        onComplete();
      }, 2500);

      return () => {
        clearTimeout(pulseTimer);
        clearTimeout(exitTimer);
        clearTimeout(completeTimer);
      };
    }
  }, [isVisible, onComplete]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/25 backdrop-blur-md"
        >
          <div className="flex flex-col items-center">
            {/* Coin animation */}
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={
                phase === 'enter'
                  ? { scale: 1, rotate: 0 }
                  : phase === 'pulse'
                  ? { scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }
                  : { scale: 0, rotate: 180, y: -100 }
              }
              transition={
                phase === 'enter'
                  ? { type: 'spring', stiffness: 200, damping: 15 }
                  : phase === 'pulse'
                  ? { duration: 0.6, repeat: 2 }
                  : { duration: 0.4 }
              }
              className="relative"
            >
              {/* Glow effect */}
              <motion.div
                animate={{
                  boxShadow: [
                    '0 0 30px 10px rgba(255, 193, 7, 0.3)',
                    '0 0 60px 20px rgba(255, 193, 7, 0.5)',
                    '0 0 30px 10px rgba(255, 193, 7, 0.3)',
                  ],
                }}
                transition={{ duration: 1, repeat: Infinity }}
                className="absolute inset-0 rounded-full"
              />
              <img
                src={skolecoinIcon}
                alt="SkoleCoin"
                className="w-40 h-40 md:w-56 md:h-56 drop-shadow-2xl relative z-10"
              />
            </motion.div>

            {/* Amount text */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: phase !== 'exit' ? 1 : 0, y: phase !== 'exit' ? 0 : -20 }}
              transition={{ delay: 0.3, duration: 0.4 }}
              className="mt-8 text-center"
            >
              <motion.p
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 0.5, delay: 0.5 }}
                className="text-5xl md:text-7xl font-bold text-gold"
              >
                +{amount}
              </motion.p>
              <p className="text-xl md:text-2xl text-white/80 mt-2">SkoleCoin mottatt!</p>
            </motion.div>

            {/* Sparkle particles */}
            {phase === 'pulse' && (
              <>
                {[...Array(12)].map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{ 
                      opacity: 0, 
                      x: 0, 
                      y: 0,
                      scale: 0 
                    }}
                    animate={{ 
                      opacity: [0, 1, 0], 
                      x: Math.cos((i / 12) * Math.PI * 2) * 150,
                      y: Math.sin((i / 12) * Math.PI * 2) * 150,
                      scale: [0, 1, 0]
                    }}
                    transition={{ 
                      duration: 1,
                      delay: i * 0.05,
                      repeat: 1
                    }}
                    className="absolute w-3 h-3 bg-gold rounded-full"
                    style={{ top: '40%', left: '50%' }}
                  />
                ))}
              </>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
