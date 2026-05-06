// components/ui/Button.tsx
import { useTheme } from '@/context/ThemeContext';
import { Pressable, StyleSheet, Text } from 'react-native';

export default function Button({ title, onPress, variant = 'primary' }: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
}) {
  const { colors } = useTheme();

  const bgColor = {
    primary: colors.primary,
    secondary: colors.border,
    danger: colors.danger,
  }[variant];

  const textColor = variant === 'secondary' ? colors.text : '#FFFFFF';

  return (
    <Pressable
      style={[styles.button, { backgroundColor: bgColor }]}
      onPress={onPress}
    >
      <Text style={[styles.text, { color: textColor }]}>
        {title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  text: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 16,
  },
});