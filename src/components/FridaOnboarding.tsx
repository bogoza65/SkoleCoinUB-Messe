import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { CoinIcon } from '@/components/CoinIcon';
import fridaAvatar from '@/assets/frida-avatar.png';
import { useOnboardingStore } from '@/stores/onboardingStore';
import { ChevronRight, ChevronLeft, Gift, Sparkles, Star } from 'lucide-react';

interface OnboardingStep {
  title: string;
  message: string;
  icon: React.ReactNode;
}

const steps: OnboardingStep[] = [
  {
    title: 'Velkommen til SkoleCoin! 🎉',
    message: 'Hei! Jeg heter Frida, og jeg skal hjelpe deg å forstå hvordan SkoleCoin fungerer. Klar for å lære?',
    icon: <Sparkles className="w-12 h-12 text-gold" />,
  },
  {
    title: 'Tjen coins! 💰',
    message: 'Du kan tjene SkoleCoin ved å gjøre lekser, hjelpe andre, delta i timen og vise god oppførsel. Jo mer du jobber, jo flere coins får du!',
    icon: <CoinIcon size="lg" />,
  },
  {
    title: 'Bruk dine coins! 🎁',
    message: 'Når du har samlet nok coins, kan du veksle dem inn mot kule belønninger! Kanskje en ekstra friminutt, eller noe annet gøy?',
    icon: <Gift className="w-12 h-12 text-primary" />,
  },
  {
    title: 'Du er klar! ⭐',
    message: 'Nå vet du alt du trenger! Husk at du alltid kan snakke med meg hvis du lurer på noe. Lykke til!',
    icon: <Star className="w-12 h-12 text-gold" />,
  },
];

interface FridaOnboardingProps {
  onComplete?: () => void;
}

export const FridaOnboarding = ({ onComplete }: FridaOnboardingProps) => {
  const [currentStep, setCurrentStep] = useState(0);
  const { completeOnboarding, hasCompletedOnboarding } = useOnboardingStore();

  if (hasCompletedOnboarding) {
    return null;
  }

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      completeOnboarding();
      onComplete?.();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSkip = () => {
    completeOnboarding();
    onComplete?.();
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
        className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden"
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
        <div className="p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="text-center"
            >
              {/* Icon */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
                className="flex justify-center mb-6"
              >
                {step.icon}
              </motion.div>

              {/* Title */}
              <h2 className="text-2xl font-bold text-foreground mb-4">
                {step.title}
              </h2>

              {/* Frida speech bubble */}
              <div className="flex items-start gap-4 bg-muted/50 rounded-2xl p-4">
                <img 
                  src={fridaAvatar} 
                  alt="Frida" 
                  className="w-16 h-16 rounded-full flex-shrink-0 border-2 border-gold shadow-lg"
                />
                <div className="flex-1 text-left">
                  <p className="text-foreground leading-relaxed">
                    {step.message}
                  </p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Navigation */}
        <div className="px-8 pb-8 flex items-center justify-between">
          <div>
            {currentStep > 0 ? (
              <Button variant="ghost" onClick={handlePrev}>
                <ChevronLeft className="w-4 h-4 mr-1" />
                Tilbake
              </Button>
            ) : (
              <Button variant="ghost" onClick={handleSkip} className="text-muted-foreground">
                Hopp over
              </Button>
            )}
          </div>
          
          <Button onClick={handleNext} variant="hero" size="lg">
            {isLastStep ? (
              <>
                <Sparkles className="w-4 h-4 mr-2" />
                La oss begynne!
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
