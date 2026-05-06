// components/ProgressCircle.tsx
import { useTheme } from '@/context/ThemeContext';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface ProgressCircleProps {
  size?: number;
  strokeWidth?: number;
  progress: number;
  color?: string;
}

export default function ProgressCircle({
  size = 80,
  strokeWidth = 8,
  progress = 0,
  color = '#10B981'
}: ProgressCircleProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const radius = (size - strokeWidth) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * radius;

  const animatedProgress = useSharedValue(0);

  useEffect(() => {
    animatedProgress.value = withTiming(progress, { duration: 1000 });
  }, [progress]);

  const animatedProps = useAnimatedProps(() => {
    const offset = circumference - (animatedProgress.value / 100) * circumference;
    return {
      strokeDashoffset: offset,
    };
  });

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        {/* Fondo del círculo */}
        <Circle
          cx={cx}
          cy={cy}
          r={radius}
          stroke={isDark ? '#334155' : '#E2E8F0'}
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* Barra de progreso */}
        <AnimatedCircle
          cx={cx}
          cy={cy}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeLinecap="round"
          transform={`rotate(-90 ${cx} ${cy})`}
          animatedProps={animatedProps}
        />
      </Svg>

      {/* Texto central */}
      <View style={styles.centerText}>
        <Text style={[
          styles.percentage,
          { 
            fontFamily: 'Inter-Bold',
            color: isDark ? '#F1F5F9' : '#1E293B'
          }
        ]}>
          {Math.round(progress)}%
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  centerText: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  percentage: {
    fontSize: 16,
  },
});