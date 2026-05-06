// app/focus.tsx
import PomodoroTimer from '@/components/PomodoroTimer';
import { useTheme } from '@/context/ThemeContext';
import { useLocalSearchParams } from 'expo-router';
import { StatusBar, Text, View } from 'react-native';

export default function FocusMode() {
  const { title } = useLocalSearchParams();
  const { colors } = useTheme();

  return (
    <View style={{ flex: 1, backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' }}>
      <StatusBar hidden />
      <Text style={{ fontSize: 32, color: '#FFF', marginBottom: 40, textAlign: 'center' }}>
        {title || 'Modo Focus'}
      </Text>
      <PomodoroTimer onComplete={() => {}} />
    </View>
  );
}