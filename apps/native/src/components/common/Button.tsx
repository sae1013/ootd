import { Pressable, Text, ActivityIndicator } from 'react-native';
import { ReactNode } from 'react';

interface ButtonProps {
  children: ReactNode;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
}

const variantClasses = {
  primary: 'bg-primary',
  secondary: 'bg-surface-alt border border-border',
  ghost: 'bg-transparent',
};

const textClasses = {
  primary: 'text-white',
  secondary: 'text-text-primary',
  ghost: 'text-text-primary',
};

export function Button({
  children,
  onPress,
  variant = 'primary',
  loading,
  disabled,
  fullWidth,
}: ButtonProps) {
  const isDisabled = disabled || loading;
  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      className={`${variantClasses[variant]} ${fullWidth ? 'w-full' : ''} h-14 rounded-pill items-center justify-center ${isDisabled ? 'opacity-50' : ''}`}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'primary' ? '#fff' : '#1F1F1F'} />
      ) : (
        <Text className={`${textClasses[variant]} text-base font-semibold`}>
          {children}
        </Text>
      )}
    </Pressable>
  );
}
