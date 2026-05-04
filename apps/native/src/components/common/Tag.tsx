import { Text, View } from 'react-native';

interface TagProps {
  children: React.ReactNode;
  variant?: 'default' | 'filled';
}

export function Tag({ children, variant = 'default' }: TagProps) {
  return (
    <View
      className={`px-3 py-1.5 rounded-pill ${
        variant === 'filled' ? 'bg-primary' : 'bg-surface-alt'
      }`}
    >
      <Text
        className={`text-xs ${
          variant === 'filled' ? 'text-white' : 'text-text-secondary'
        }`}
      >
        {children}
      </Text>
    </View>
  );
}
