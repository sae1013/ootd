import { View, ViewProps } from 'react-native';
import { ReactNode } from 'react';

interface CardProps extends ViewProps {
  children: ReactNode;
}

export function Card({ children, className, ...rest }: CardProps & { className?: string }) {
  return (
    <View
      className={`bg-surface rounded-2xl p-4 ${className ?? ''}`}
      {...rest}
    >
      {children}
    </View>
  );
}
