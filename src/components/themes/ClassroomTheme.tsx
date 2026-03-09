import React from 'react';
import { motion } from 'framer-motion';
import classroomBg from '@/assets/themes/classroom-bg.png';

export const ClassroomTheme: React.FC = () => {
  return (
    <div className="absolute inset-0">
      {/* Background image with reduced opacity */}
      <img 
        src={classroomBg} 
        alt="" 
        className="absolute inset-0 w-full h-full object-cover opacity-40"
      />
      
      {/* Subtle animated overlay elements */}
      <div className="absolute inset-0">
        {/* Floating dust particles in sunlight */}
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-amber-200/40 rounded-full"
            style={{
              left: `${60 + Math.random() * 30}%`,
              top: `${20 + Math.random() * 40}%`,
            }}
            animate={{
              y: [0, -20, 0],
              opacity: [0.2, 0.5, 0.2],
            }}
            transition={{
              duration: 4 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 3,
              ease: "easeInOut",
            }}
          />
        ))}

        {/* Subtle clock hand movement indicator */}
        <motion.div
          className="absolute top-[8%] left-[12%] w-2 h-2 bg-white/20 rounded-full"
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>
    </div>
  );
};
