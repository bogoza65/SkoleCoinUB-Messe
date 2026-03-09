import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import skolecoinIcon from '@/assets/skolecoin-icon.png';
import { useCoinSound } from '@/hooks/useCoinSound';

interface DemoCoinAnimationProps {
  isVisible: boolean;
  amount: number;
  onComplete: () => void;
  studentName?: string;
  hideTitle?: boolean;
  extendedDuration?: boolean;
  hideAmount?: boolean;
  customMessage?: string;
}

export const DemoCoinAnimation = ({ isVisible, amount, onComplete, studentName, hideTitle = false, extendedDuration = false, hideAmount = false, customMessage }: DemoCoinAnimationProps) => {
  const [phase, setPhase] = useState<'enter' | 'celebrate' | 'exit'>('enter');
  const { playChaChing } = useCoinSound();

  const exitTime = extendedDuration ? 5500 : 2800;
  const completeTime = extendedDuration ? 6200 : 3500;

  useEffect(() => {
    if (isVisible) {
      setPhase('enter');
      
      const soundTimer = setTimeout(() => {
        playChaChing();
      }, 500);
      
      const celebrateTimer = setTimeout(() => {
        setPhase('celebrate');
      }, 600);

      const exitTimer = setTimeout(() => {
        setPhase('exit');
      }, exitTime);

      const completeTimer = setTimeout(() => {
        onComplete();
      }, completeTime);

      return () => {
        clearTimeout(soundTimer);
        clearTimeout(celebrateTimer);
        clearTimeout(exitTimer);
        clearTimeout(completeTimer);
      };
    }
  }, [isVisible, onComplete, playChaChing]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden"
        >
          {/* Subtle glassmorphism backdrop */}
          <motion.div 
            className="absolute inset-0 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: "easeInOut" }}
            style={{
              background: 'radial-gradient(ellipse 80% 60% at 50% 42%, rgba(255,193,7,0.08) 0%, rgba(0,0,0,0.25) 60%, rgba(0,0,0,0.30) 100%)',
            }}
          />

          {/* Slow breathing ambient glow */}
          <motion.div
            className="absolute inset-0"
            animate={{ 
              opacity: [0.15, 0.25, 0.15],
            }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            style={{
              background: 'radial-gradient(ellipse 80% 70% at 50% 35%, rgba(255,215,0,0.08) 0%, transparent 60%)',
            }}
          />
          
          {/* Soft outer glow */}
          <motion.div
            className="absolute w-[500px] h-[500px] rounded-full"
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ 
              scale: phase === 'celebrate' ? [1, 1.15, 1.05] : [0.7, 0.85, 0.75], 
              opacity: phase === 'exit' ? 0 : [0.15, 0.3, 0.2] 
            }}
            transition={{ 
              duration: 3, 
              repeat: phase !== 'exit' ? Infinity : 0, 
              ease: "easeInOut",
            }}
            style={{
              background: 'radial-gradient(circle, rgba(255,193,7,0.25) 0%, rgba(255,193,7,0.05) 45%, transparent 70%)',
              filter: 'blur(50px)',
            }}
          />

          <div className="relative flex flex-col items-center">
            {/* Gentle sparkle particles */}
            {phase === 'celebrate' && (
              <>
                {[...Array(20)].map((_, i) => {
                  const angle = (i / 20) * Math.PI * 2;
                  const distance = 100 + Math.random() * 80;
                  return (
                    <motion.div
                      key={i}
                      initial={{ 
                        opacity: 0, 
                        x: 0, 
                        y: 0,
                        scale: 0 
                      }}
                      animate={{ 
                        opacity: [0, 0.9, 0.7, 0], 
                        x: Math.cos(angle) * distance,
                        y: Math.sin(angle) * distance - 30,
                        scale: [0, 1, 0.8, 0]
                      }}
                      transition={{ 
                        duration: 2.2,
                        delay: i * 0.04,
                        ease: [0.22, 1, 0.36, 1]
                      }}
                      className="absolute"
                      style={{ 
                        width: i % 4 === 0 ? '3px' : '5px',
                        height: i % 4 === 0 ? '3px' : '5px',
                        borderRadius: '50%',
                        background: i % 3 === 0 
                          ? 'radial-gradient(circle, #fff 0%, #ffd700 100%)' 
                          : 'radial-gradient(circle, #fffacd 0%, #ffc107 100%)',
                        boxShadow: '0 0 8px rgba(255,215,0,0.6)',
                      }}
                    />
                  );
                })}
              </>
            )}

            {/* Main coin */}
            <motion.div
              initial={{ scale: 0, rotate: -120, y: 60 }}
              animate={
                phase === 'enter'
                  ? { scale: 1, rotate: 0, y: 0 }
                  : phase === 'celebrate'
                  ? { 
                      scale: [1, 1.06, 1.03, 1.04], 
                      rotate: [0, -1.5, 1.5, 0],
                      y: [0, -8, -3, -5]
                    }
                  : { scale: 0.9, y: -60, opacity: 0 }
              }
              transition={
                phase === 'enter'
                  ? { type: 'spring', stiffness: 100, damping: 16, duration: 0.9 }
                  : phase === 'celebrate'
                  ? { duration: 2, ease: "easeInOut", repeat: Infinity }
                  : { duration: 0.7, ease: [0.22, 1, 0.36, 1] }
              }
              className="relative z-10"
            >
              {/* Smooth rotating aura */}
              <motion.div
                className="absolute -inset-8 rounded-full"
                animate={{ 
                  rotate: 360,
                  opacity: phase === 'exit' ? 0 : [0.3, 0.5, 0.3]
                }}
                transition={{ 
                  rotate: { duration: 10, repeat: Infinity, ease: "linear" },
                  opacity: { duration: 3, repeat: Infinity, ease: "easeInOut" }
                }}
                style={{
                  background: 'conic-gradient(from 0deg, transparent, rgba(255,215,0,0.3), transparent, rgba(255,193,7,0.15), transparent)',
                  filter: 'blur(10px)',
                }}
              />
              
              {/* Soft pulsing glow */}
              <motion.div
                animate={{
                  boxShadow: phase === 'celebrate' 
                    ? [
                        '0 0 40px 15px rgba(255, 215, 0, 0.3), 0 0 80px 30px rgba(255, 193, 7, 0.12)',
                        '0 0 60px 25px rgba(255, 215, 0, 0.4), 0 0 120px 45px rgba(255, 193, 7, 0.18)',
                        '0 0 40px 15px rgba(255, 215, 0, 0.3), 0 0 80px 30px rgba(255, 193, 7, 0.12)',
                      ]
                    : '0 0 35px 12px rgba(255, 215, 0, 0.25), 0 0 70px 25px rgba(255, 193, 7, 0.1)',
                }}
                transition={{ duration: 2, repeat: phase === 'celebrate' ? Infinity : 0, ease: "easeInOut" }}
                className="absolute inset-0 rounded-full"
              />
              
              <motion.img
                src={skolecoinIcon}
                alt="SkoleCoin"
                className="w-36 h-36 md:w-48 md:h-48 relative z-10"
                style={{
                  filter: 'drop-shadow(0 0 20px rgba(255,215,0,0.4)) drop-shadow(0 0 40px rgba(255,193,7,0.2))',
                }}
                animate={phase === 'celebrate' ? { 
                  filter: [
                    'drop-shadow(0 0 20px rgba(255,215,0,0.4)) drop-shadow(0 0 40px rgba(255,193,7,0.2)) brightness(1)',
                    'drop-shadow(0 0 35px rgba(255,215,0,0.55)) drop-shadow(0 0 55px rgba(255,193,7,0.3)) brightness(1.1)',
                    'drop-shadow(0 0 20px rgba(255,215,0,0.4)) drop-shadow(0 0 40px rgba(255,193,7,0.2)) brightness(1)',
                  ]
                } : {}}
                transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
              />
            </motion.div>

            {/* Amount and text */}
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.9 }}
              animate={{ 
                opacity: phase !== 'exit' ? 1 : 0, 
                y: phase !== 'exit' ? 0 : -30,
                scale: phase !== 'exit' ? 1 : 0.9
              }}
              transition={{ delay: 0.4, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="mt-8 text-center relative z-10"
            >
              {!hideAmount && (
                <motion.div
                  animate={phase === 'celebrate' ? { 
                    scale: [1, 1.04, 1],
                  } : {}}
                  transition={{ duration: 1, delay: 0.2 }}
                  className="relative"
                >
                  <div className="absolute inset-0 blur-3xl bg-gradient-to-r from-yellow-500/30 via-gold/40 to-yellow-500/30 rounded-full scale-150" />
                  
                  <p 
                    className="text-6xl md:text-7xl font-black relative"
                    style={{
                      background: 'linear-gradient(175deg, #fff 0%, #ffd700 35%, #ffb700 65%, #ff9500 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      filter: 'drop-shadow(0 3px 15px rgba(255,193,7,0.4))',
                    }}
                  >
                    +{amount}
                  </p>
                </motion.div>
              )}
              
              {!hideTitle && (
                <motion.p 
                  className="text-xl md:text-2xl text-white/85 mt-3 font-medium tracking-wide"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.65, duration: 0.5 }}
                  style={{
                    textShadow: '0 0 20px rgba(255,215,0,0.2)',
                  }}
                >
                  SkoleCoin mottatt! 🎉
                </motion.p>
              )}

              {customMessage && (
                <motion.p 
                  className="text-2xl md:text-3xl font-bold mt-6 tracking-tight"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.75, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    background: 'linear-gradient(175deg, #ffffff 0%, #ffeeb3 50%, #ffd700 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    filter: 'drop-shadow(0 2px 12px rgba(255,215,0,0.3))',
                  }}
                >
                  {customMessage}
                </motion.p>
              )}
              
              {studentName && (
                <motion.p 
                  className="text-base text-white/45 mt-2 font-medium tracking-wide"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.85, duration: 0.4 }}
                >
                  {studentName}
                </motion.p>
              )}
            </motion.div>

            {/* Elegant confetti */}
            {phase === 'celebrate' && (
              <>
                {[...Array(14)].map((_, i) => (
                  <motion.div
                    key={`confetti-${i}`}
                    initial={{ 
                      opacity: 0, 
                      x: 0, 
                      y: 0,
                      rotate: 0,
                      scale: 0
                    }}
                    animate={{ 
                      opacity: [0, 0.8, 0.6, 0], 
                      x: (Math.random() - 0.5) * 350,
                      y: -120 - Math.random() * 200,
                      rotate: Math.random() * 540 - 270,
                      scale: [0, 1, 0.7, 0]
                    }}
                    transition={{ 
                      duration: 2.4,
                      delay: 0.1 + i * 0.05,
                      ease: [0.22, 1, 0.36, 1]
                    }}
                    className="absolute"
                    style={{ 
                      width: `${6 + Math.random() * 6}px`,
                      height: `${6 + Math.random() * 6}px`,
                      background: ['#ffd700', '#ffb700', '#fff', '#ffeeb3', '#ff9500', '#fffacd'][i % 6],
                      borderRadius: i % 3 === 0 ? '50%' : i % 3 === 1 ? '2px' : '0',
                      boxShadow: '0 0 6px rgba(255,215,0,0.3)',
                    }}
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
