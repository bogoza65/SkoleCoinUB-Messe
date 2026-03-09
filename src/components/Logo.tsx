import React from 'react';
import { cn } from '@/lib/utils';
import skolecoinIcon from '@/assets/skolecoin-icon.png';
import skolecoinLogoText from '@/assets/skolecoin-logo-text.png';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  showText?: boolean;
  variant?: 'icon' | 'full'; // 'full' shows the logo with integrated text image
}

const sizeClasses = {
  sm: 'w-8 h-8',
  md: 'w-12 h-12',
  lg: 'w-16 h-16',
  xl: 'w-24 h-24',
};

const fullLogoSizes = {
  sm: 'h-12',
  md: 'h-16',
  lg: 'h-24',
  xl: 'h-32',
};

export const Logo: React.FC<LogoProps> = ({ 
  size = 'md', 
  className,
  showText = true,
  variant = 'icon',
}) => {
  // Full variant uses the logo with integrated text
  if (variant === 'full') {
    return (
      <img 
        src={skolecoinLogoText} 
        alt="SkoleCoin" 
        className={cn(fullLogoSizes[size], 'object-contain', className)}
      />
    );
  }

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <img 
        src={skolecoinIcon} 
        alt="SkoleCoin logo" 
        className={cn(sizeClasses[size], 'object-contain')}
      />
      {showText && (
        <span className={cn(
          'font-bold text-foreground',
          size === 'sm' && 'text-lg',
          size === 'md' && 'text-xl',
          size === 'lg' && 'text-2xl',
          size === 'xl' && 'text-3xl',
        )}>
          Skole<span className="text-gold">Coin</span>
        </span>
      )}
    </div>
  );
};
