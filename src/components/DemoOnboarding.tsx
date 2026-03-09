import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { CoinIcon } from '@/components/CoinIcon';
import fridaAvatar from '@/assets/frida-avatar.png';
import { ChevronRight, GraduationCap, Users, Sparkles } from 'lucide-react';

interface DemoOnboardingProps {
  onComplete: () => void;
}

const steps = [
  {
    title: 'Hei! 👋',
    message: 'Velkommen til SkoleCoin! Jeg er Frida, og jeg skal vise deg hvordan systemet fungerer.',
  },
  {
    title: 'Velg en rolle',
    message: 'Du kan prøve som lærer eller elev. Som lærer gir du coins – som elev får du dem!',
  },
  {
    title: 'Klar? 🚀',
    message: 'Trykk på en av knappene for å starte. Ha det gøy!',
  },
];

export const DemoOnboarding = ({ onComplete }: DemoOnboardingProps) => {
  const [currentStep, setCurrentStep] = useState(0);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete();
    }
  };

  const step = steps[currentStep];
  const isLastStep = currentStep === steps.length - 1;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="bg-white rounded-2xl shadow-2xl max-w-sm w-full overflow-hidden"
      >
        {/* Progress dots */}
        <div className="flex justify-center gap-2 pt-6">
          {steps.map((_, index) => (
            <motion.div
              key={index}
              className={`h-2 rounded-full transition-all ${
                index === currentStep 
                  ? 'w-8 bg-gold' 
                  : index < currentStep 
                  ? 'w-2 bg-gold/50' 
                  : 'w-2 bg-muted'
              }`}
              animate={{ scale: index === currentStep ? 1.1 : 1 }}
            />
          ))}
        </div>

        {/* Content */}
        <div className="p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="text-center"
            >
              {/* Frida avatar */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
                className="flex justify-center mb-4"
              >
                <img 
                  src={fridaAvatar} 
                  alt="Frida" 
                  className="w-20 h-20 rounded-full border-4 border-gold shadow-lg"
                />
              </motion.div>

              {/* Title */}
              <h2 className="text-xl font-bold text-foreground mb-3">
                {step.title}
              </h2>

              {/* Message */}
              <p className="text-muted-foreground leading-relaxed mb-6">
                {step.message}
              </p>

              {/* Visual hint for step 2 */}
              {currentStep === 1 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex justify-center gap-4 mb-4"
                >
                  <div className="flex flex-col items-center gap-1">
                    <div className="w-12 h-12 bg-gold/20 rounded-full flex items-center justify-center">
                      <GraduationCap className="w-6 h-6 text-gold" />
                    </div>
                    <span className="text-xs text-muted-foreground">Lærer</span>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center">
                      <Users className="w-6 h-6 text-primary" />
                    </div>
                    <span className="text-xs text-muted-foreground">Elev</span>
                  </div>
                </motion.div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Navigation */}
        <div className="px-6 pb-6">
          <Button onClick={handleNext} variant="hero" size="lg" className="w-full">
            {isLastStep ? (
              <>
                <Sparkles className="w-4 h-4 mr-2" />
                Start demo!
              </>
            ) : (
              <>
                Neste
                <ChevronRight className="w-4 h-4 ml-1" />
              </>
            )}
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
};
