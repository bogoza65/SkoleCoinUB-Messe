import AppLayout from '@/components/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useThemeStore, themes, ThemeId } from '@/stores/themeStore';
import { cn } from '@/lib/utils';
import { Check, Palette } from 'lucide-react';
import { motion } from 'framer-motion';
import classroomBg from '@/assets/themes/classroom-bg.png';
import spaceBg from '@/assets/themes/space-bg.png';
import oceanBg from '@/assets/themes/ocean-bg.png';

const ThemePreviewCard = ({ 
  theme, 
  isSelected, 
  onSelect 
}: { 
  theme: typeof themes[0]; 
  isSelected: boolean; 
  onSelect: () => void;
}) => {
  const getPreviewContent = (id: ThemeId) => {
    switch (id) {
      case 'classroom':
        return <img src={classroomBg} alt="" className="absolute inset-0 w-full h-full object-cover" />;
      case 'space':
        return <img src={spaceBg} alt="" className="absolute inset-0 w-full h-full object-cover" />;
      case 'ocean':
        return <img src={oceanBg} alt="" className="absolute inset-0 w-full h-full object-cover" />;
      default:
        return (
          <div className="absolute inset-0 bg-gradient-to-b from-background to-muted flex items-center justify-center">
            <span className="text-4xl">{theme.preview}</span>
          </div>
        );
    }
  };

  return (
    <motion.button
      onClick={onSelect}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={cn(
        'relative w-full text-left rounded-xl overflow-hidden transition-all duration-200',
        'border-2',
        isSelected 
          ? 'border-gold ring-2 ring-gold/30' 
          : 'border-border hover:border-gold/50'
      )}
    >
      {/* Preview area */}
      <div className="h-32 relative overflow-hidden rounded-t-lg">
        {getPreviewContent(theme.id)}
        
        {/* Selected checkmark */}
        {isSelected && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute top-2 right-2 w-6 h-6 bg-gold rounded-full flex items-center justify-center z-10"
          >
            <Check className="w-4 h-4 text-black" />
          </motion.div>
        )}
      </div>

      {/* Info area */}
      <div className="p-4 bg-card">
        <h3 className="font-semibold text-foreground">{theme.name}</h3>
        <p className="text-sm text-muted-foreground mt-1">{theme.description}</p>
      </div>
    </motion.button>
  );
};

const StudentSettings = () => {
  const { selectedTheme, setTheme } = useThemeStore();

  return (
    <AppLayout requiredRole="student">
      <div className="space-y-6 max-w-4xl mx-auto">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Innstillinger</h1>
          <p className="text-muted-foreground">Tilpass din SkoleCoin-opplevelse</p>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Palette className="w-5 h-5 text-gold" />
              <CardTitle>Bakgrunnstema</CardTitle>
            </div>
            <CardDescription>
              Velg et tema som gjør SkoleCoin enda morsommere! Temaet legger til små animasjoner i bakgrunnen.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {themes.map((theme) => (
                <ThemePreviewCard
                  key={theme.id}
                  theme={theme}
                  isSelected={selectedTheme === theme.id}
                  onSelect={() => setTheme(theme.id)}
                />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
};

export default StudentSettings;
