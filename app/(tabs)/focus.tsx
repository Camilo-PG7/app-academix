// app/(tabs)/focus.tsx
import PomodoroTimer from '@/components/PomodoroTimer';
import { useTheme } from '@/context/ThemeContext';
import { Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

export default function Focus() {
  const { colors } = useTheme();

  const handleComplete = () => {
    alert('¡Pomodoro completado! +25 XP');
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
      <Animated.View entering={FadeInDown.springify()}>
        <Text style={{ color: colors.text, fontSize: 28, fontFamily: 'Inter-Bold', marginBottom: 40 }}>
          Modo Focus
        </Text>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(200).springify()}>
        <PomodoroTimer onComplete={handleComplete} />
      </Animated.View>
    </View>
  );
}