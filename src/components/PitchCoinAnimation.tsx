import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import skolecoinIcon from '@/assets/skolecoin-icon.png';
import { useCoinSound } from '@/hooks/useCoinSound';

interface PitchCoinAnimationProps {
  isVisible: boolean;
  onComplete: () => void;
}

// Premium easing curves as tuples for Framer Motion
const smoothOut: [number, number, number, number] = [0.16, 1, 0.3, 1]; // For coin entrance
const smoothInOut: [number, number, number, number] = [0.22, 1, 0.36, 1]; // For text

export const PitchCoinAnimation = ({ isVisible, onComplete }: PitchCoinAnimationProps) => {
  const [phase, setPhase] = useState<'black' | 'coin' | 'glow' | 'text' | 'particles' | 'shine' | 'outro'>('black');
  const { playChaChing } = useCoinSound();

  useEffect(() => {
    if (isVisible) {
      setPhase('black');
      
      // Timeline: 0.0s - 0.6s: Black screen
      const coinTimer = setTimeout(() => setPhase('coin'), 600);
      
      // 0.6s: Play sound when coin starts appearing
      const soundTimer = setTimeout(() => playChaChing(), 800);
      
      // 1.3s: Glow builds up
      const glowTimer = setTimeout(() => setPhase('glow'), 1300);
      
      // 1.6s: Text comes in
      const textTimer = setTimeout(() => setPhase('text'), 1600);
      
      // 2.0s: Particles fall
      const particlesTimer = setTimeout(() => setPhase('particles'), 2000);
      
      // 3.2s: Shine sweep
      const shineTimer = setTimeout(() => setPhase('shine'), 3200);
      
      // 4.0s: Smooth outro
      const outroTimer = setTimeout(() => setPhase('outro'), 4000);
      
      // 5.0s: Complete
      const completeTimer = setTimeout(() => onComplete(), 5000);

      return () => {
        clearTimeout(coinTimer);
        clearTimeout(soundTimer);
        clearTimeout(glowTimer);
        clearTimeout(textTimer);
        clearTimeout(particlesTimer);
        clearTimeout(shineTimer);
        clearTimeout(outroTimer);
        clearTimeout(completeTimer);
      };
    }
  }, [isVisible, onComplete, playChaChing]);

  const showCoin = phase !== 'black';
  const showGlow = phase !== 'black' && phase !== 'coin';
  const showText = phase !== 'black' && phase !== 'coin' && phase !== 'glow';
  const showParticles = phase === 'particles' || phase === 'shine' || phase === 'outro';
  const showShine = phase === 'shine' || phase === 'outro';
  const isOutro = phase === 'outro';

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden"
        >
          {/* Pure black background with subtle vignette */}
          <div 
            className="absolute inset-0"
            style={{
              background: 'radial-gradient(ellipse 70% 70% at 50% 50%, #000 0%, #000 60%, rgba(0,0,0,1) 100%)',
            }}
          />
          
          {/* Subtle vignette overlay */}
          <div 
            className="absolute inset-0 pointer-events-none"
            style={{
              background: 'radial-gradient(ellipse 100% 100% at 50% 50%, transparent 30%, rgba(0,0,0,0.4) 100%)',
            }}
          />

          {/* Main glow that builds up (1.3s - 1.9s) */}
          <motion.div
            className="absolute w-[500px] h-[500px] rounded-full"
            initial={{ opacity: 0, filter: 'blur(30px)' }}
            animate={{ 
              opacity: showGlow && !isOutro ? 1 : 0, 
              filter: showGlow ? 'blur(60px)' : 'blur(30px)',
            }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            style={{
              background: 'radial-gradient(circle, rgba(255,193,7,0.4) 0%, rgba(255,193,7,0.1) 40%, transparent 70%)',
            }}
          />

          <div className="relative flex flex-col items-center">
            {/* Main coin (0.6s - 1.3s entry) */}
            <motion.div
              initial={{ opacity: 0, scale: 0.6, y: 30, filter: 'blur(10px)' }}
              animate={
                isOutro
                  ? { opacity: 0, scale: 1.12, y: 0, filter: 'blur(4px)' }
                  : showCoin
                  ? { opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }
                  : { opacity: 0, scale: 0.6, y: 30, filter: 'blur(10px)' }
              }
              transition={
                isOutro
                  ? { duration: 0.8, ease: 'easeInOut' }
                  : { duration: 0.9, ease: smoothOut }
              }
              className="relative z-10"
            >
              {/* Subtle float animation after landing */}
              <motion.div
                animate={showCoin && !isOutro ? { y: [0, -6, 0] } : { y: 0 }}
                transition={{ 
                  duration: 2.8, 
                  repeat: Infinity, 
                  ease: 'easeInOut',
                  delay: 0.9 // Start after entrance
                }}
              >
                {/* Pulsing glow behind coin */}
                <motion.div
                  className="absolute -inset-8 rounded-full"
                  initial={{ opacity: 0 }}
                  animate={{ 
                    opacity: showGlow && !isOutro ? [0.3, 0.6, 0.3] : 0,
                  }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                  style={{
                    background: 'radial-gradient(circle, rgba(255,215,0,0.5) 0%, rgba(255,193,7,0.2) 50%, transparent 70%)',
                    filter: 'blur(20px)',
                  }}
                />
                
                {/* Shine sweep overlay (3.2s - 4.0s) */}
                <motion.div
                  className="absolute inset-0 rounded-full overflow-hidden z-20"
                  style={{ width: '176px', height: '176px' }}
                >
                  <motion.div
                    initial={{ x: '-150%', opacity: 0 }}
                    animate={showShine ? { x: '150%', opacity: [0, 0.6, 0] } : { x: '-150%', opacity: 0 }}
                    transition={{ duration: 0.6, ease: 'easeInOut' }}
                    className="absolute inset-0"
                    style={{
                      background: 'linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.8) 50%, transparent 60%)',
                      width: '100%',
                      height: '100%',
                    }}
                  />
                </motion.div>

                <motion.img
                  src={skolecoinIcon}
                  alt="SkoleCoin"
                  className="w-44 h-44 relative z-10"
                  style={{
                    filter: 'drop-shadow(0 0 30px rgba(255,215,0,0.4)) drop-shadow(0 0 60px rgba(255,193,7,0.2))',
                  }}
                />
              </motion.div>
            </motion.div>

            {/* Text section (1.6s - 2.3s) */}
            <motion.div
              initial={{ opacity: 0, y: 12, filter: 'blur(6px)' }}
              animate={
                isOutro
                  ? { opacity: 0, y: 0, filter: 'blur(0px)' }
                  : showText
                  ? { opacity: 1, y: 0, filter: 'blur(0px)' }
                  : { opacity: 0, y: 12, filter: 'blur(6px)' }
              }
              transition={
                isOutro
                  ? { duration: 0.5, ease: 'easeOut' }
                  : { duration: 0.6, ease: smoothInOut }
              }
              className="mt-10 text-center relative z-10"
            >
              <p className="text-2xl md:text-3xl font-semibold text-white/90 tracking-wide">
                Du har mottatt{' '}
                <span
                  style={{
                    background: 'linear-gradient(180deg, #ffd700 0%, #ffb700 50%, #ff9500 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    filter: 'drop-shadow(0 2px 10px rgba(255,193,7,0.4))',
                  }}
                >
                  10 SkoleCoins
                </span>
                !
              </p>
            </motion.div>

            {/* Falling particles/confetti (2.0s - 3.2s) */}
            {showParticles && (
              <>
                {[...Array(35)].map((_, i) => {
                  const isCircle = Math.random() > 0.5;
                  const size = 4 + Math.random() * 6;
                  const startX = (Math.random() - 0.5) * 200;
                  const drift = (Math.random() - 0.5) * 100;
                  const fallDuration = 1.0 + Math.random() * 0.8;
                  const delay = i * 0.03;
                  
                  return (
                    <motion.div
                      key={`particle-${i}`}
                      initial={{ 
                        opacity: 0, 
                        x: startX, 
                        y: -50,
                        rotate: 0,
                      }}
                      animate={{ 
                        opacity: [0, 1, 1, 0], 
                        x: startX + drift,
                        y: 250 + Math.random() * 100,
                        rotate: Math.random() * 360,
                      }}
                      transition={{ 
                        duration: fallDuration,
                        delay: delay,
                        ease: 'easeIn',
                        opacity: { 
                          duration: fallDuration,
                          times: [0, 0.1, 0.7, 1]
                        }
                      }}
                      className="absolute"
                      style={{ 
                        width: `${size}px`,
                        height: `${size}px`,
                        background: ['#ffd700', '#ffb700', '#fff', '#ffeeb3', '#ff9500'][i % 5],
                        borderRadius: isCircle ? '50%' : '2px',
                        boxShadow: '0 0 6px rgba(255,215,0,0.3)',
                        top: 0,
                      }}
                    />
                  );
                })}
              </>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
