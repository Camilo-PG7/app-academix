// components/PomodoroTimer.tsx
import { useTheme } from '@/context/ThemeContext';
import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function PomodoroTimer({ onComplete }: { onComplete: () => void }) {
  const [minutes, setMinutes] = useState(25);
  const [seconds, setSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const { colors } = useTheme();

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      if (seconds === 0) {
        if (minutes === 0) {
          setIsRunning(false);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          onComplete();
          return;
        }
        setMinutes(m => m - 1);
        setSeconds(59);
      } else {
        setSeconds(s => s - 1);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, minutes, seconds, onComplete]);

  const resetTimer = () => {
    setMinutes(25);
    setSeconds(0);
    setIsRunning(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.timerContainer}>
        <Text style={[styles.timer, { color: colors.text }]}>
          {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
        </Text>
      </View>

      <View style={styles.buttonRow}>
        <Pressable
          style={[
            styles.button,
            { backgroundColor: isRunning ? '#EF4444' : '#10B981' }
          ]}
          onPress={() => setIsRunning(!isRunning)}
        >
          <Text style={styles.buttonText}>
            {isRunning ? 'Pausar' : 'Iniciar'}
          </Text>
        </Pressable>

        <Pressable
          style={[styles.button, { backgroundColor: colors.border }]}
          onPress={resetTimer}
        >
          <Text style={[styles.buttonText, { color: colors.textSecondary }]}>
            Reiniciar
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

// AÑADIDO: StyleSheet.create
const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    padding: 24,
  },
  timerContainer: {
    marginBottom: 24,
  },
  timer: {
    fontSize: 64,
    fontFamily: 'Inter-Bold',
    letterSpacing: 2,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 16,
  },
  button: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    minWidth: 100,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
  },
});