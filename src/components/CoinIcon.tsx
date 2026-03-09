import React from 'react';
import { cn } from '@/lib/utils';
import skolecoinIcon from '@/assets/skolecoin-icon.png';

interface CoinIconProps {
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  className?: string;
  animated?: boolean;
}

const sizeClasses = {
  sm: 'w-8 h-8',
  md: 'w-12 h-12',
  lg: 'w-20 h-20',
  xl: 'w-32 h-32',
  '2xl': 'w-48 h-48',
};

export const CoinIcon: React.FC<CoinIconProps> = ({ 
  size = 'md', 
  className,
  animated = false 
}) => {
  return (
    <img
      src={skolecoinIcon}
      alt="SkoleCoin"
      className={cn(
        'object-contain drop-shadow-lg',
        sizeClasses[size],
        animated && 'animate-float',
        className
      )}
    />
  );
};

interface CoinValueProps {
  value: number;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  showIcon?: boolean;
}

const iconSizes = {
  sm: 'sm' as const,
  md: 'md' as const,
  lg: 'lg' as const,
  xl: 'xl' as const,
};

export const CoinValue: React.FC<CoinValueProps> = ({
  value,
  size = 'md',
  className,
  showIcon = true,
}) => {
  const textSizes = {
    sm: 'text-base',
    md: 'text-lg',
    lg: 'text-2xl',
    xl: 'text-4xl',
  };

  return (
    <div className={cn('flex items-center gap-2', className)}>
      {showIcon && <CoinIcon size={iconSizes[size]} />}
      <span className={cn('font-bold text-gold', textSizes[size])}>
        {value.toLocaleString('nb-NO')}
      </span>
    </div>
  );
};
