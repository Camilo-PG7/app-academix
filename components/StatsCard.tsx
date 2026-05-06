// components/StatsCard.tsx
import { useTheme } from '@/context/ThemeContext';
import { LucideIcon } from 'lucide-react-native';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

interface StatsCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  color: string;
  delay?: number;
  style?: ViewStyle;
}

export default function StatsCard({ icon: Icon, label, value, color, delay = 0, style }: StatsCardProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <Animated.View 
      entering={FadeInDown.delay(delay).springify()} 
      style={[
        styles.card,
        {
          backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
          borderColor: isDark ? '#334155' : '#E2E8F0',
          shadowColor: isDark ? '#000' : '#000',
          shadowOpacity: isDark ? 0.3 : 0.08,
        },
        style
      ]}
    >
      <View style={[styles.iconContainer, { backgroundColor: color + '20' }]}>
        <Icon color={color} size={20} />
      </View>
      <View style={styles.textContainer}>
        <Text style={[styles.label, { color: isDark ? '#94A3B8' : '#64748B' }]}>{label}</Text>
        <Text style={[styles.value, { color: isDark ? '#F1F5F9' : '#1E293B' }]}>{value}</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 12,
    elevation: 8,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  textContainer: {
    flex: 1,
  },
  label: {
    fontSize: 13,
    fontFamily: 'Inter-Medium',
    marginBottom: 2,
  },
  value: {
    fontSize: 22,
    fontFamily: 'Inter-Bold',
  },
});