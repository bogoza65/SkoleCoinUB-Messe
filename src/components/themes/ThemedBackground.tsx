import React from 'react';
import { useThemeStore } from '@/stores/themeStore';
import { ClassroomTheme } from './ClassroomTheme';
import { SpaceTheme } from './SpaceTheme';
import { OceanTheme } from './OceanTheme';

export const ThemedBackground: React.FC = () => {
  const { selectedTheme } = useThemeStore();

  if (selectedTheme === 'default') {
    return null;
  }

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {selectedTheme === 'classroom' && <ClassroomTheme />}
      {selectedTheme === 'space' && <SpaceTheme />}
      {selectedTheme === 'ocean' && <OceanTheme />}
      {/* Light readability overlay */}
      <div className="absolute inset-0 bg-background/50" />
    </div>
  );
};
