// components/Medal.tsx
import { Trophy } from 'lucide-react-native';
import { Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

interface MedalProps {
  title: string;
  description: string;
  color: string;
  unlocked: boolean;
  delay?: number;
}

export default function Medal({ title, description, color, unlocked, delay = 0 }: MedalProps) {
  return (
    <Animated.View entering={FadeInDown.delay(delay).springify()}>
      <View style={{
        alignItems: 'center',
        padding: 12,
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
        elevation: 3,
        opacity: unlocked ? 1 : 0.6
      }}>
        <View style={{
          width: 56,
          height: 56,
          borderRadius: 16,
          backgroundColor: unlocked ? color : '#CBD5E1',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 8
        }}>
          <Trophy color="#FFFFFF" size={28} fill={unlocked ? "#FFFFFF" : "transparent"} />
        </View>
        <Text style={{
          fontSize: 13,
          fontFamily: 'Inter-Bold',
          color: '#1E293B',
          textAlign: 'center',
          marginBottom: 4
        }}>
          {title}
        </Text>
        <Text style={{
          fontSize: 10,
          fontFamily: 'Inter-Medium',
          color: '#64748B',
          textAlign: 'center'
        }}>
          {description}
        </Text>
      </View>
    </Animated.View>
  );
}