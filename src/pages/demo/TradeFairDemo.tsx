import { useState } from 'react';
import { useTradeFairDemoStore } from '@/stores/tradeFairDemoStore';
import { ThemedBackground } from '@/components/themes/ThemedBackground';
import { TradeFairTeacher } from './TradeFairTeacher';
import { TradeFairStudent } from './TradeFairStudent';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { GraduationCap, Users, RotateCcw } from 'lucide-react';
import { CoinIcon } from '@/components/CoinIcon';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { DemoOnboarding } from '@/components/DemoOnboarding';
import skolecoinTextLogo from '@/assets/skolecoin-text-new.png';
import { SEOHead } from '@/components/SEOHead';

const TradeFairDemo = () => {
  const { demoRole, setDemoRole, resetDemo } = useTradeFairDemoStore();
  const { user } = useAuth();
  const [showOnboarding, setShowOnboarding] = useState(true);
  
  // Check if super admin (by email)
  const isSuperAdmin = user?.email === 'runar@msn.com' || user?.email === 'super@admin.no';
  
  const handleReset = () => {
    resetDemo();
    setShowOnboarding(true);
  };

  return (
    <>
      <SEOHead 
        title="Demo | SkoleCoin"
        description="Prøv SkoleCoin i demomodus. Se hvordan lærere gir coins og elever mottar belønninger i skolens digitale belønningssystem."
      />
      <div className="min-h-screen bg-background">
        <ThemedBackground />
      
      {/* Frida Onboarding Modal */}
      <AnimatePresence>
        {demoRole === 'select' && showOnboarding && (
          <DemoOnboarding onComplete={() => setShowOnboarding(false)} />
        )}
      </AnimatePresence>
      
      <AnimatePresence mode="wait" initial={false}>
        {demoRole === 'select' && (
          <motion.div
            key="select"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35, ease: "easeInOut" }}
            className="min-h-screen flex flex-col"
          >
            {/* Header */}
            <header className="border-b bg-background/80 backdrop-blur-sm sticky top-0 z-50">
              <div className="container mx-auto px-4 py-3 flex items-center justify-between">
                <img src={skolecoinTextLogo} alt="SkoleCoin" className="h-6" />
                {isSuperAdmin && (
                  <Button variant="outline" size="sm" onClick={handleReset}>
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Nullstill demo
                  </Button>
                )}
              </div>
            </header>

            {/* Role Selection */}
            <main className="flex-1 flex items-start justify-center p-4 pt-8">
              <div className="max-w-md w-full space-y-4">
                {/* Trade fair banner */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-gold/10 border border-gold/30 rounded-xl px-4 py-2 text-center"
                >
                  <p className="text-gold font-semibold text-base">
                    🎪 Se fullversjon på stand!
                  </p>
                </motion.div>

                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-center space-y-1"
                >
                  <h1 className="text-xl font-bold text-foreground">
                    Velg din rolle
                  </h1>
                </motion.div>

                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="grid grid-cols-2 gap-4"
                >
                  {/* Teacher Card */}
                  <Card 
                    className="cursor-pointer transition-all hover:scale-[1.02] hover:border-gold/50 hover:shadow-lg"
                    onClick={() => setDemoRole('teacher')}
                  >
                    <CardContent className="p-6 text-center">
                      <div className="w-16 h-16 mx-auto bg-gradient-to-br from-gold/20 to-gold/5 rounded-full flex items-center justify-center mb-3">
                        <GraduationCap className="w-8 h-8 text-gold" />
                      </div>
                      <h3 className="font-bold text-lg mb-1">Lærer</h3>
                      <p className="text-sm text-muted-foreground">
                        Gi coins
                      </p>
                    </CardContent>
                  </Card>

                  {/* Student Card */}
                  <Card 
                    className="cursor-pointer transition-all hover:scale-[1.02] hover:border-gold/50 hover:shadow-lg"
                    onClick={() => setDemoRole('student')}
                  >
                    <CardContent className="p-6 text-center">
                      <div className="w-16 h-16 mx-auto bg-gradient-to-br from-primary/20 to-primary/5 rounded-full flex items-center justify-center mb-3">
                        <Users className="w-8 h-8 text-primary" />
                      </div>
                      <h3 className="font-bold text-lg mb-1">Elev</h3>
                      <p className="text-sm text-muted-foreground">
                        Motta coins
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              </div>
            </main>
          </motion.div>
        )}

        {demoRole === 'teacher' && (
          <motion.div
            key="teacher"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.35, ease: "easeInOut" }}
          >
            <TradeFairTeacher />
          </motion.div>
        )}

        {demoRole === 'student' && (
          <motion.div
            key="student"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.35, ease: "easeInOut" }}
          >
            <TradeFairStudent />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
    </>
  );
};

export default TradeFairDemo;
