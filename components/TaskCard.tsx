// components/TaskCard.tsx
import { useTheme } from '@/context/ThemeContext';
import { Check, Trash2 } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

interface Task {
  id: string;
  title: string;
  priority: 'urgent' | 'important' | 'optional';
  due: string;
}

interface TaskCardProps {
  task: Task;
  onComplete: () => void;
  onDelete?: () => void;
}

function PriorityDot({ level }: { level: 'urgent' | 'important' | 'optional' }) {
  const color = level === 'urgent' ? '#EF4444' : level === 'important' ? '#F59E0B' : '#94A3B8';
  return <View style={[styles.dot, { backgroundColor: color }]} />;
}

export default function TaskCard({ task, onComplete, onDelete }: TaskCardProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const renderRightActions = () => {
    return (
      <View style={styles.swipeActions}>
        <Pressable onPress={onComplete} style={[styles.swipeButton, styles.completeButton]}>
          <Check color="#fff" size={18} />
          <Text style={styles.swipeButtonText}>Hecho</Text>
        </Pressable>

        <Pressable onPress={onDelete || onComplete} style={[styles.swipeButton, styles.deleteButton]}>
          <Trash2 color="#fff" size={18} />
          <Text style={styles.swipeButtonText}>Eliminar</Text>
        </Pressable>
      </View>
    );
  };

  return (
    <Animated.View entering={FadeIn} exiting={FadeOut}>
      <Swipeable renderRightActions={renderRightActions}>
        <Pressable
          style={[
            styles.card,
            {
              backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
              borderColor: isDark ? '#334155' : '#E2E8F0',
            },
          ]}
          android_ripple={{ color: isDark ? '#334155' : '#E2E8F0' }}
        >
          <View style={styles.content}>
            <PriorityDot level={task.priority} />
            <View style={styles.textContainer}>
              <Text style={[styles.title, { color: isDark ? '#F1F5F9' : '#1E293B' }]}>{task.title}</Text>
              <Text style={[styles.due, { color: isDark ? '#94A3B8' : '#64748B' }]}>{task.due}</Text>
            </View>
          </View>
        </Pressable>
      </Swipeable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 8,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 14,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    marginBottom: 4,
  },
  due: {
    fontSize: 13,
    fontFamily: 'Inter-Regular',
  },
  swipeActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  swipeButton: {
    width: 76,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    gap: 4,
  },
  completeButton: {
    backgroundColor: '#10B981',
  },
  deleteButton: {
    backgroundColor: '#EF4444',
  },
  swipeButtonText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontFamily: 'Inter-SemiBold',
  },
});