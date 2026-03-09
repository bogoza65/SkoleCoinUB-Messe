import React from 'react';
import { motion } from 'framer-motion';
import oceanBg from '@/assets/themes/ocean-bg.png';

const Bubble: React.FC<{ delay: number; size: number; left: string; duration: number }> = ({ 
  delay, size, left, duration 
}) => (
  <motion.div
    className="absolute bottom-0 bg-white/30 rounded-full"
    style={{ left, width: size, height: size }}
    animate={{ 
      y: [0, -600],
      x: [0, Math.random() * 30 - 15],
      opacity: [0, 0.4, 0],
    }}
    transition={{ 
      duration, 
      repeat: Infinity, 
      delay,
      ease: "easeOut",
    }}
  />
);

export const OceanTheme: React.FC = () => {
  const bubbles = Array.from({ length: 12 }, (_, i) => ({
    id: i,
    delay: Math.random() * 8,
    size: 4 + Math.random() * 10,
    left: `${Math.random() * 100}%`,
    duration: 6 + Math.random() * 4,
  }));

  return (
    <div className="absolute inset-0">
      {/* Background image with reduced opacity */}
      <img 
        src={oceanBg} 
        alt="" 
        className="absolute inset-0 w-full h-full object-cover opacity-45"
      />
      
      {/* Animated overlay elements */}
      <div className="absolute inset-0">
        {/* Rising bubbles */}
        {bubbles.map((bubble) => (
          <Bubble key={bubble.id} {...bubble} />
        ))}

        {/* Light rays shimmer */}
        <motion.div
          className="absolute top-0 left-1/3 w-20 h-40 bg-gradient-to-b from-white/10 to-transparent rotate-12 blur-sm"
          animate={{ opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute top-0 right-1/3 w-16 h-32 bg-gradient-to-b from-white/8 to-transparent -rotate-6 blur-sm"
          animate={{ opacity: [0.2, 0.4, 0.2] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        />

        {/* Subtle wave motion at top */}
        <motion.div
          className="absolute top-0 left-0 right-0 h-8 bg-gradient-to-b from-cyan-200/10 to-transparent"
          animate={{ y: [0, 3, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>
    </div>
  );
};
