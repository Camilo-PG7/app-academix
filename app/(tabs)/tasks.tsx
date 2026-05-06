// app/(tabs)/tasks.tsx
import { useTheme } from '@/context/ThemeContext';
import { useAchievements } from '@/hooks/useAchievements';
import { useTasks } from '@/hooks/useTasks';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Audio } from 'expo-av';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Flame,
  Plus,
  Search,
  Trophy,
  X,
  Zap,
} from 'lucide-react-native';
import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

type FilterType = 'all' | 'urgent' | 'important' | 'optional';

interface Task {
  id: string;
  title: string;
  priority: 'urgent' | 'important' | 'optional';
  due: string;
  completed?: boolean;
}

const XP_PER_TASK = { urgent: 50, important: 30, optional: 15 };
const XP_PER_LEVEL = 300;

export default function Tasks() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  // Hooks correctos
  const { tasks, addTask, completeTask, editTask, deleteTask, loadTasks } = useTasks();
  const { achievements, tasksCompleted, streak, courses } = useAchievements();

  // Stats locales (XP, nivel, medallas) + sincronización con hook
  const [stats, setStats] = useState({
    xp: 0,
    level: 1,
    medals: [] as string[],
  });

  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskPriority, setTaskPriority] = useState<'urgent' | 'important' | 'optional'>('important');
  const [taskDue, setTaskDue] = useState('');

  const xpProgress = useSharedValue(0);
  const levelScale = useSharedValue(1);
  const medalOpacity = useSharedValue(0);

  // Cargar stats locales (XP, nivel, medallas)
  const loadStats = useCallback(async () => {
    try {
      const saved = await AsyncStorage.getItem('userStats');
      if (saved) {
        const parsed = JSON.parse(saved);
        setStats({
          xp: parsed.xp || 0,
          level: parsed.level || 1,
          medals: parsed.medals || [],
        });
      }
    } catch (e) {
      console.error('Error loading stats:', e);
    }
  }, []);

  // Guardar stats locales
  const saveStats = async (newStats: typeof stats) => {
    try {
      await AsyncStorage.setItem('userStats', JSON.stringify(newStats));
    } catch (e) {
      console.error('Error saving stats:', e);
    }
  };

  useEffect(() => {
    loadTasks();
    loadStats();
  }, [loadTasks, loadStats]);

  // Animación de barra de XP
  useEffect(() => {
    const xpInLevel = stats.xp % XP_PER_LEVEL;
    xpProgress.value = withTiming(xpInLevel / XP_PER_LEVEL, { duration: 800 });
  }, [stats.xp]);

  // COMPLETAR TAREA
  const handleComplete = async (taskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task || task.completed) return;

    const xpGain = XP_PER_TASK[task.priority];
    const newXp = stats.xp + xpGain;
    const newLevel = Math.floor(newXp / XP_PER_LEVEL) + 1;
    const wasLevelUp = newLevel > stats.level;

    const newMedals = [...stats.medals];
    const totalCompleted = tasksCompleted + 1;

    if (totalCompleted >= 1 && !newMedals.includes('first')) newMedals.push('first');
    if (totalCompleted >= 7 && !newMedals.includes('week')) newMedals.push('week');
    if (totalCompleted >= 100 && !newMedals.includes('hero')) newMedals.push('hero');

    const updatedStats = {
      xp: newXp,
      level: newLevel,
      medals: newMedals,
    };

    setStats(updatedStats);
    await saveStats(updatedStats);

    // Marca tarea como completada → logros se actualizan automáticamente
    await completeTask(taskId);

    // Efectos
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    try {
      const { sound } = await Audio.Sound.createAsync(
        require('@/assets/success.wav'),
        { shouldPlay: true }
      );
      setTimeout(() => sound.unloadAsync(), 3000);
    } catch (e) {}

    if (wasLevelUp) {
      levelScale.value = withSequence(withTiming(1.3, { duration: 200 }), withSpring(1));
    }
    if (newMedals.length > stats.medals.length) {
      medalOpacity.value = withSequence(withTiming(1, { duration: 300 }), withTiming(0, { duration: 1500 }));
    }
  };

  const openModal = (task?: Task) => {
    if (task) {
      setEditingTask(task);
      setTaskTitle(task.title);
      setTaskPriority(task.priority);
      setTaskDue(task.due);
    } else {
      setEditingTask(null);
      setTaskTitle('');
      setTaskPriority('important');
      setTaskDue('');
    }
    setModalVisible(true);
  };

  const saveTask = () => {
    if (!taskTitle.trim()) {
      Alert.alert('Error', 'El título no puede estar vacío');
      return;
    }

    if (editingTask) {
      editTask(editingTask.id, {
        title: taskTitle,
        priority: taskPriority,
        due: taskDue || 'Sin fecha',
      });
    } else {
      addTask({
        id: Date.now().toString(),
        title: taskTitle,
        priority: taskPriority,
        due: taskDue || 'Sin fecha',
      });
    }

    setModalVisible(false);
    setTaskTitle('');
    setTaskPriority('important');
    setTaskDue('');
  };

  const handleDelete = (taskId: string) => {
    Alert.alert('Eliminar', '¿Estás seguro?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => deleteTask(taskId) },
    ]);
  };

  const filteredTasks = tasks
    .filter(task => !task.completed)
    .filter(task => {
      const matchesFilter = activeFilter === 'all' || task.priority === activeFilter;
      const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesFilter && matchesSearch;
    });

  const xpInLevel = stats.xp % XP_PER_LEVEL;
  const xpToNext = XP_PER_LEVEL - xpInLevel;

  const progressStyle = useAnimatedStyle(() => ({
    width: `${(xpInLevel / XP_PER_LEVEL) * 100}%`,
  }));

  const levelStyle = useAnimatedStyle(() => ({
    transform: [{ scale: levelScale.value }],
  }));

  const medalStyle = useAnimatedStyle(() => ({
    opacity: medalOpacity.value,
  }));

  const getPriorityColor = (p: 'urgent' | 'important' | 'optional'): string => {
    return p === 'urgent' ? '#EF4444' : p === 'important' ? '#F59E0B' : '#94A3B8';
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDark ? '#0F172A' : '#F8FAFC' }]} edges={['top']}>
      {/* HEADER */}
      <View style={styles.header}>
        <Animated.View entering={FadeInDown.delay(100).springify()}>
          <View style={styles.levelRow}>
            <Animated.View style={levelStyle}>
              <View style={styles.levelBadge}>
                <Text style={styles.levelText}>{stats.level}</Text>
              </View>
            </Animated.View>
            <View>
              <Text style={[styles.title, { color: isDark ? '#F1F5F9' : '#1E293B' }]}>Mis tareas</Text>
              <Text style={[styles.subtitle, { color: isDark ? '#94A3B8' : '#64748B' }]}>
                {stats.xp} XP • Racha: {streak}{' '}
                {streak > 0 && <Flame color="#F59E0B" size={16} fill="#F59E0B" />}
              </Text>
            </View>
          </View>

          <View style={styles.xpContainer}>
            <View style={[styles.xpBar, { backgroundColor: isDark ? '#334155' : '#E2E8F0' }]}>
              <Animated.View style={[styles.xpFill, progressStyle]} />
            </View>
            <Text style={[styles.xpText, { color: isDark ? '#94A3B8' : '#64748B' }]}>{xpToNext} XP para nivel {stats.level + 1}</Text>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(200).springify()} style={[
          styles.searchContainer,
          { backgroundColor: isDark ? '#1E293B' : '#FFFFFF' }
        ]}>
          <Search color={isDark ? '#94A3B8' : '#64748B'} size={20} />
          <TextInput
            style={[styles.searchInput, { color: isDark ? '#F1F5F9' : '#1E293B' }]}
            placeholder="Buscar tareas..."
            placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => setSearchQuery('')}>
              <X color={isDark ? '#94A3B8' : '#64748B'} size={20} />
            </Pressable>
          )}
        </Animated.View>
      </View>

      {/* FILTROS */}
      <Animated.View entering={FadeInDown.delay(300).springify()} style={styles.filtersContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtersScroll}>
          {(['all', 'urgent', 'important', 'optional'] as FilterType[]).map((filter, i) => {
            const count = tasks.filter(t => !t.completed && (filter === 'all' || t.priority === filter)).length;
            const color = filter === 'urgent' ? '#EF4444' : filter === 'important' ? '#F59E0B' : filter === 'optional' ? '#94A3B8' : '#2563EB';
            return (
              <Animated.View key={filter} entering={FadeInDown.delay(350 + i * 50).springify()}>
                <Pressable
                  onPress={() => setActiveFilter(filter)}
                  style={[styles.filterChip, activeFilter === filter && styles.filterChipActive]}
                >
                  <LinearGradient
                    colors={activeFilter === filter ? [color, color + 'DD'] : [isDark ? '#1E293B' : '#FFFFFF', isDark ? '#334155' : '#F8FAFC']}
                    style={styles.filterGradient}
                  >
                    <Text style={[
                      styles.filterText,
                      activeFilter === filter && styles.filterTextActive,
                      { color: activeFilter === filter ? '#FFFFFF' : (isDark ? '#94A3B8' : '#64748B') }
                    ]}>
                      {filter === 'all' ? 'Todas' : filter === 'urgent' ? 'Urgentes' : filter === 'important' ? 'Importantes' : 'Opcionales'}
                    </Text>
                    <View style={[
                      styles.countBadge,
                      { backgroundColor: activeFilter === filter ? '#FFFFFF' : (isDark ? '#334155' : '#FFFFFF') }
                    ]}>
                      <Text style={[
                        styles.countText,
                        { color: activeFilter === filter ? '#1E293B' : (isDark ? '#F1F5F9' : '#1E293B') }
                      ]}>{count}</Text>
                    </View>
                  </LinearGradient>
                </Pressable>
              </Animated.View>
            );
          })}
        </ScrollView>
      </Animated.View>

      {/* LISTA DE TAREAS */}
      <FlatList
        data={filteredTasks}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={
          <Animated.View entering={FadeIn} style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>Brillante</Text>
            <Text style={[styles.emptyTitle, { color: isDark ? '#F1F5F9' : '#1E293B' }]}>¡Todo listo!</Text>
            <Text style={[styles.emptyText, { color: isDark ? '#94A3B8' : '#64748B' }]}>Agrega una tarea para ganar XP</Text>
          </Animated.View>
        }
        renderItem={({ item, index }) => (
          <Animated.View entering={FadeIn.delay(400 + index * 50)}>
            <View style={[
              styles.taskWrapper,
              { backgroundColor: isDark ? '#1E293B' : '#FFFFFF' }
            ]}>
              <Pressable onPress={() => handleComplete(item.id)} style={styles.completeButton}>
                <LinearGradient colors={['#10B981', '#059669']} style={styles.completeGradient}>
                  <Zap color="#FFFFFF" size={16} />
                </LinearGradient>
              </Pressable>
              <Pressable onLongPress={() => openModal(item)} style={styles.taskContent}>
                <Text style={[styles.taskTitle, { color: isDark ? '#F1F5F9' : '#1E293B' }]}>{item.title}</Text>
                <View style={styles.taskMeta}>
                  <Text style={[styles.taskDue, { color: isDark ? '#94A3B8' : '#64748B' }]}>{item.due}</Text>
                  <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(item.priority) + '20' }]}>
                    <Text style={[styles.priorityText, { color: getPriorityColor(item.priority) }]}>
                      +{XP_PER_TASK[item.priority]} XP
                    </Text>
                  </View>
                </View>
              </Pressable>
              <Pressable onPress={() => handleDelete(item.id)} style={styles.deleteButton}>
                <X color={isDark ? '#94A3B8' : '#94A3B8'} size={20} />
              </Pressable>
            </View>
          </Animated.View>
        )}
      />

      {/* FAB */}
      <Pressable onPress={() => openModal()} style={styles.fab}>
        <LinearGradient colors={['#2563EB', '#1D4ED8']} style={styles.fabGradient}>
          <Plus color="#FFFFFF" size={28} strokeWidth={3} />
        </LinearGradient>
      </Pressable>

      {/* TOAST MEDALLA */}
      <Animated.View style={[styles.medalToast, medalStyle]}>
        <LinearGradient colors={['#F59E0B', '#D97706']} style={styles.medalGradient}>
          <Trophy color="#FFFFFF" size={24} fill="#FFFFFF" />
          <Text style={styles.medalText}>¡Medalla desbloqueada!</Text>
        </LinearGradient>
      </Animated.View>

      {/* MODAL */}
      <Modal visible={modalVisible} transparent animationType="fade" onRequestClose={() => setModalVisible(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setModalVisible(false)}>
          <Animated.View entering={FadeInDown.springify()} style={[
            styles.modalContent,
            { backgroundColor: isDark ? '#1E293B' : '#FFFFFF' }
          ]}>
            <Pressable onPress={e => e.stopPropagation()}>
              <Text style={[styles.modalTitle, { color: isDark ? '#F1F5F9' : '#1E293B' }]}>{editingTask ? 'Editar' : 'Nueva'} Tarea</Text>
              <TextInput
                style={[
                  styles.input,
                  { borderColor: isDark ? '#334155' : '#E2E8F0', color: isDark ? '#F1F5F9' : '#1E293B' }
                ]}
                placeholder="Título"
                placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                value={taskTitle}
                onChangeText={setTaskTitle}
                autoFocus
              />
              <TextInput
                style={[
                  styles.input,
                  { borderColor: isDark ? '#334155' : '#E2E8F0', color: isDark ? '#F1F5F9' : '#1E293B' }
                ]}
                placeholder="Fecha (ej: Mañana)"
                placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                value={taskDue}
                onChangeText={setTaskDue}
              />
              <Text style={[styles.priorityLabel, { color: isDark ? '#94A3B8' : '#64748B' }]}>Prioridad (XP)</Text>
              <View style={styles.priorityButtons}>
                {(['urgent', 'important', 'optional'] as const).map(p => (
                  <Pressable
                    key={p}
                    style={[
                      styles.priorityButton,
                      taskPriority === p && styles.priorityButtonActive,
                      { backgroundColor: taskPriority === p ? getPriorityColor(p) : (isDark ? '#334155' : '#F1F5F9') },
                    ]}
                    onPress={() => setTaskPriority(p)}
                  >
                    <Text style={[
                      styles.priorityButtonText,
                      taskPriority === p && { color: '#FFF' },
                      { color: taskPriority === p ? '#FFF' : (isDark ? '#94A3B8' : '#64748B') }
                    ]}>
                      {p === 'urgent' ? 'Urgente (+50 XP)' : p === 'important' ? 'Importante (+30 XP)' : 'Opcional (+15 XP)'}
                    </Text>
                  </Pressable>
                ))}
              </View>
              <View style={styles.modalButtons}>
                <Pressable style={styles.cancelButton} onPress={() => setModalVisible(false)}>
                  <Text style={[styles.cancelText, { color: isDark ? '#94A3B8' : '#64748B' }]}>Cancelar</Text>
                </Pressable>
                <Pressable style={styles.saveButton} onPress={saveTask}>
                  <LinearGradient colors={['#2563EB', '#1D4ED8']} style={styles.saveGradient}>
                    <Text style={styles.saveText}>Guardar</Text>
                  </LinearGradient>
                </Pressable>
              </View>
            </Pressable>
          </Animated.View>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

// ESTILOS (SIN CAMBIOS)
const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 16 },
  levelRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 8 },
  levelBadge: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#2563EB', alignItems: 'center', justifyContent: 'center' },
  levelText: { fontSize: 18, fontFamily: 'Inter-Bold', color: '#FFFFFF' },
  title: { fontSize: 32, fontFamily: 'Inter-Bold' },
  subtitle: { fontSize: 15, fontFamily: 'Inter-Medium', flexDirection: 'row', alignItems: 'center', gap: 6 },
  xpContainer: { marginTop: 12 },
  xpBar: { height: 8, borderRadius: 4, overflow: 'hidden' },
  xpFill: { height: '100%', backgroundColor: '#10B981', borderRadius: 4 },
  xpText: { fontSize: 13, marginTop: 6, fontFamily: 'Inter-Medium' },
  searchContainer: { flexDirection: 'row', alignItems: 'center', borderRadius: 16, paddingHorizontal: 16, paddingVertical: 12, gap: 12, marginTop: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  searchInput: { flex: 1, fontSize: 16, fontFamily: 'Inter-Medium' },
  filtersContainer: { paddingVertical: 16 },
  filtersScroll: { paddingHorizontal: 20, gap: 10 },
  filterChip: { borderRadius: 16, overflow: 'hidden' },
  filterChipActive: { shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 8, elevation: 4 },
  filterGradient: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 10, paddingHorizontal: 16 },
  filterText: { fontSize: 14, fontFamily: 'Inter-SemiBold' },
  filterTextActive: { color: '#FFFFFF' },
  countBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10, minWidth: 24, alignItems: 'center' },
  countText: { fontSize: 12, fontFamily: 'Inter-Bold' },
  list: { paddingHorizontal: 20, paddingBottom: 100 },
  separator: { height: 12 },
  taskWrapper: { flexDirection: 'row', alignItems: 'center', borderRadius: 20, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3 },
  completeButton: { marginRight: 12 },
  completeGradient: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  taskContent: { flex: 1 },
  taskTitle: { fontSize: 16, fontFamily: 'Inter-SemiBold', marginBottom: 6 },
  taskMeta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  taskDue: { fontSize: 13, fontFamily: 'Inter-Medium' },
  priorityBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  priorityText: { fontSize: 11, fontFamily: 'Inter-Bold' },
  deleteButton: { padding: 8 },
  fab: { position: 'absolute', bottom: 24, right: 20, width: 64, height: 64, borderRadius: 32, shadowColor: '#2563EB', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.4, shadowRadius: 12, elevation: 12 },
  fabGradient: { width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center' },
  emptyState: { alignItems: 'center', paddingVertical: 60 },
  emptyEmoji: { fontSize: 64, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontFamily: 'Inter-Bold', marginBottom: 8 },
  emptyText: { fontSize: 15, fontFamily: 'Inter-Regular', textAlign: 'center' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalContent: { borderRadius: 24, padding: 24, width: '100%', maxWidth: 400, shadowColor: '#000', shadowOffset: { width: 0, height: 20 }, shadowOpacity: 0.3, shadowRadius: 30, elevation: 10 },
  modalTitle: { fontSize: 24, fontFamily: 'Inter-Bold', marginBottom: 20 },
  input: { borderWidth: 2, borderRadius: 16, padding: 16, fontSize: 16, fontFamily: 'Inter-Medium', marginBottom: 12 },
  priorityLabel: { fontSize: 14, fontFamily: 'Inter-SemiBold', marginBottom: 12, marginTop: 8 },
  priorityButtons: { gap: 10, marginBottom: 24 },
  priorityButton: { padding: 16, borderRadius: 12, alignItems: 'center' },
  priorityButtonActive: { shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 8, elevation: 4 },
  priorityButtonText: { fontSize: 15, fontFamily: 'Inter-SemiBold' },
  modalButtons: { flexDirection: 'row', gap: 12 },
  cancelButton: { flex: 1, padding: 16, borderRadius: 12, backgroundColor: '#F1F5F9', alignItems: 'center' },
  cancelText: { fontSize: 16, fontFamily: 'Inter-SemiBold' },
  saveButton: { flex: 1, borderRadius: 12, overflow: 'hidden' },
  saveGradient: { padding: 16, alignItems: 'center' },
  saveText: { fontSize: 16, fontFamily: 'Inter-Bold', color: '#FFFFFF' },
  medalToast: { position: 'absolute', top: 100, left: 20, right: 20, alignItems: 'center' },
  medalGradient: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 16, paddingHorizontal: 24, borderRadius: 20, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 12, elevation: 8 },
  medalText: { fontSize: 16, fontFamily: 'Inter-Bold', color: '#FFFFFF' },
});