import React from 'react';
import { motion } from 'framer-motion';
import spaceBg from '@/assets/themes/space-bg.png';

const TwinklingStar: React.FC<{ delay: number; left: string; top: string }> = ({ 
  delay, left, top 
}) => (
  <motion.div
    className="absolute w-1 h-1 bg-white rounded-full"
    style={{ left, top }}
    animate={{ opacity: [0.3, 0.8, 0.3], scale: [1, 1.3, 1] }}
    transition={{ duration: 2 + Math.random() * 2, repeat: Infinity, delay }}
  />
);

export const SpaceTheme: React.FC = () => {
  const stars = Array.from({ length: 15 }, (_, i) => ({
    id: i,
    delay: Math.random() * 3,
    left: `${Math.random() * 100}%`,
    top: `${Math.random() * 60}%`,
  }));

  return (
    <div className="absolute inset-0">
      {/* Background image with reduced opacity */}
      <img 
        src={spaceBg} 
        alt="" 
        className="absolute inset-0 w-full h-full object-cover opacity-50"
      />
      
      {/* Animated overlay elements */}
      <div className="absolute inset-0">
        {/* Twinkling stars */}
        {stars.map((star) => (
          <TwinklingStar key={star.id} {...star} />
        ))}

        {/* Shooting star */}
        <motion.div
          className="absolute w-1 h-1 bg-white rounded-full"
          style={{ boxShadow: '0 0 4px 2px rgba(255,255,255,0.5)' }}
          initial={{ top: '15%', left: '75%', opacity: 0 }}
          animate={{ 
            top: ['15%', '45%'],
            left: ['75%', '35%'],
            opacity: [0, 0.8, 0],
          }}
          transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 10, ease: "easeOut" }}
        />

        {/* Subtle planet glow */}
        <motion.div
          className="absolute top-[15%] left-[10%] w-16 h-16 bg-orange-400/10 rounded-full blur-xl"
          animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>
    </div>
  );
};
