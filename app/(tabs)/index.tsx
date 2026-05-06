// app/(tabs)/index.tsx
import ProgressCircle from '@/components/ProgressCircle';
import StatsCard from '@/components/StatsCard';
import TaskCard from '@/components/TaskCard';
import { useTheme } from '@/context/ThemeContext';
import { useAchievements } from '@/hooks/useAchievements';
import { useCourses } from '@/hooks/useCourses';
import { useTasks } from '@/hooks/useTasks';
import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  BookOpen,
  Clock,
  Edit2,
  Play,
  Plus,
  Sparkles,
  Target,
  Trash2,
  TrendingUp,
  X,
  Zap,
} from 'lucide-react-native';
import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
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
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function Dashboard() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const { tasks, allTasks, addTask, completeTask, loadTasks } = useTasks();
  const { streak, tasksCompleted } = useAchievements();
  const { courses, activeCourses, addProgress, updateCourse, deleteCourse } = useCourses();

  const [showCourses, setShowCourses] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editCourseModalVisible, setEditCourseModalVisible] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<any>(null);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<'urgent' | 'important' | 'optional'>('important');
  const [editTitle, setEditTitle] = useState('');
  const [editInstructor, setEditInstructor] = useState('');

  const sparkleScale = useSharedValue(1);

  useFocusEffect(
    useCallback(() => {
      loadTasks();
    }, [loadTasks])
  );

  useEffect(() => {
    sparkleScale.value = withRepeat(
      withSequence(
        withTiming(1.2, { duration: 1000 }),
        withTiming(1, { duration: 1000 })
      ),
      -1,
      false
    );
  }, []);

  // Calcular métricas en tiempo real basándose en TODAS las tareas (incluyendo completadas)
  const today = new Date().toDateString();
  const todayTasks = allTasks.filter(t => {
    const taskDate = new Date(t.due || today).toDateString();
    return taskDate === today;
  });
  
  const completedTasksToday = todayTasks.filter(t => t.completed).length;
  const pendingToday = todayTasks.filter(t => !t.completed).length;
  const totalToday = todayTasks.length;
  
  const weekProgress = totalToday > 0
    ? Math.min(Math.round((completedTasksToday / totalToday) * 100), 100)
    : 0;
  
  const urgentCount = todayTasks.filter(t => t.priority === 'urgent' && !t.completed).length;
  const studyHours = Math.floor(tasksCompleted / 5);
  const hoursText = studyHours > 0 ? `${studyHours}h` : '0h';

  const handleComplete = async (taskId: string) => {
    const task = allTasks.find(t => t.id === taskId);
    if (!task || task.completed) return;
    await completeTask(taskId);
  };

  const handleAddTask = () => {
    if (!newTaskTitle.trim()) {
      Alert.alert('Error', 'El título no puede estar vacío');
      return;
    }

    addTask({
      id: Date.now().toString(),
      title: newTaskTitle,
      priority: newTaskPriority,
      due: new Date().toDateString(),
    });

    setNewTaskTitle('');
    setModalVisible(false);
  };

  const handleStudyCourse = (courseTitle: string) => {
    addTask({
      id: Date.now().toString(),
      title: `Estudiar ${courseTitle}`,
      priority: 'important' as const,
      due: new Date().toDateString(),
    });
    Alert.alert('Éxito', `Tarea para ${courseTitle} creada`);
  };

  const handleEditCourse = (course: any) => {
    setSelectedCourse(course);
    setEditTitle(course.title);
    setEditInstructor(course.instructor || '');
    setEditCourseModalVisible(true);
  };

  const saveEditedCourse = () => {
    if (!editTitle.trim()) {
      Alert.alert('Error', 'El título del curso no puede estar vacío');
      return;
    }

    updateCourse(selectedCourse.id, {
      title: editTitle,
      instructor: editInstructor,
    });

    setEditCourseModalVisible(false);
    setSelectedCourse(null);
  };

  const handleDeleteCourse = (courseId: string) => {
    Alert.alert(
      'Eliminar Curso',
      '¿Estás seguro de eliminar este curso? Esta acción no se puede deshacer.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => {
            deleteCourse(courseId);
            Alert.alert('Eliminado', 'El curso ha sido eliminado.');
          },
        },
      ]
    );
  };

  const sparkleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: sparkleScale.value }],
  }));

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDark ? '#0F172A' : '#F8FAFC' }]} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <LinearGradient
          colors={['#1E40AF', '#2563EB', '#3B82F6']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <Animated.View entering={FadeInDown.delay(100).springify()}>
            <View style={styles.greetingRow}>
              <Text style={styles.greeting}>Hola, Camilo</Text>
              <Animated.View style={sparkleStyle}>
                <Sparkles color="#FDE047" size={28} fill="#FDE047" />
              </Animated.View>
            </View>
            <Text style={styles.subtitle}>Has completado {completedTasksToday} tareas hoy</Text>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(200).springify()} style={styles.progressCard}>
            <LinearGradient colors={isDark ? ['#1E293B', '#334155'] : ['#FFFFFF', '#F8FAFC']} style={styles.progressGradient}>
              <View style={styles.progressContent}>
                <View style={styles.progressLeft}>
                  <Text style={[styles.progressLabel, { color: isDark ? '#94A3B8' : '#64748B' }]}>Progreso semanal</Text>
                  <Text style={[styles.progressValue, { color: isDark ? '#F1F5F9' : '#1E293B' }]}>{weekProgress}%</Text>
                  <View style={styles.progressBar}>
                    <Animated.View
                      entering={FadeInDown.delay(400).springify()}
                      style={[styles.progressFill, { width: `${weekProgress}%` }]}
                    />
                  </View>
                </View>
                <ProgressCircle size={100} strokeWidth={12} progress={weekProgress} color="#10B981" />
              </View>

              {urgentCount > 0 && (
                <View style={styles.urgentBadge}>
                  <Zap color="#FFFFFF" size={16} fill="#FFFFFF" />
                  <Text style={styles.urgentText}>{urgentCount} tareas urgentes</Text>
                </View>
              )}
            </LinearGradient>
          </Animated.View>
        </LinearGradient>

        <View style={styles.content}>
          <View style={styles.statsGrid}>
            <StatsCard icon={Clock} label="Horas estudio" value={hoursText} color="#2563EB" delay={300} style={styles.statCard} />

            <Pressable onPress={() => setShowCourses(true)} style={styles.statCard}>
              <StatsCard icon={BookOpen} label="Cursos activos" value={activeCourses.toString()} color="#8B5CF6" delay={350} />
            </Pressable>

            <StatsCard icon={Target} label="Completadas" value={tasksCompleted} color="#10B981" delay={400} style={styles.statCard} />
            <StatsCard icon={TrendingUp} label="Racha actual" value={`${streak} días`} color="#F59E0B" delay={450} style={styles.statCard} />
          </View>

          {showCourses && (
            <Animated.View entering={FadeInUp.springify()} style={styles.coursesSection}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: isDark ? '#F1F5F9' : '#1E293B' }]}>Mis Cursos</Text>
                <Pressable onPress={() => setShowCourses(false)}>
                  <X color={isDark ? '#94A3B8' : '#64748B'} size={24} />
                </Pressable>
              </View>

              {courses.map((course, index) => (
                <Animated.View
                  key={course.id}
                  entering={FadeInUp.delay(100 + index * 50).springify()}
                  style={[styles.courseItem, { backgroundColor: isDark ? '#1E293B' : '#FFFFFF' }]}
                >
                  <View style={[styles.courseColorDot, { backgroundColor: course.color }]} />
                  <View style={styles.courseInfo}>
                    <Text style={[styles.courseTitle, { color: isDark ? '#F1F5F9' : '#1E293B' }]}>{course.title}</Text>
                    <Text style={[styles.courseDesc, { color: isDark ? '#94A3B8' : '#64748B' }]}>{course.instructor}</Text>
                    <View style={styles.courseProgressContainer}>
                      <View style={[styles.courseProgressFill, { width: `${course.progress}%`, backgroundColor: course.color }]} />
                    </View>
                    <Text style={[styles.courseProgressText, { color: isDark ? '#94A3B8' : '#64748B' }]}>
                      {course.progress}% completado
                    </Text>
                  </View>
                  <View style={styles.courseActions}>
                    <Pressable onPress={() => handleEditCourse(course)} style={styles.editButton}>
                      <Edit2 color={isDark ? '#94A3B8' : '#64748B'} size={20} />
                    </Pressable>
                    <Pressable onPress={() => handleStudyCourse(course.title)} style={styles.studyButton}>
                      <Play color={course.color} size={20} />
                    </Pressable>
                    <Pressable onPress={() => handleDeleteCourse(course.id)} style={styles.deleteButton}>
                      <Trash2 color="#EF4444" size={20} />
                    </Pressable>
                  </View>
                </Animated.View>
              ))}
            </Animated.View>
          )}

          {!showCourses && (
            <Animated.View entering={FadeInUp.delay(500).springify()}>
              <View style={styles.sectionHeader}>
                <View>
                  <Text style={[styles.sectionTitle, { color: isDark ? '#F1F5F9' : '#1E293B' }]}>Tareas inmediatas</Text>
                  <Text style={[styles.sectionSubtitle, { color: isDark ? '#94A3B8' : '#64748B' }]}>
                    {pendingToday === 0 ? '¡Todo listo!' : `${pendingToday} pendientes`}
                  </Text>
                </View>
                <Pressable style={styles.addButton} onPress={() => setModalVisible(true)}>
                  <Plus color="#FFFFFF" size={20} strokeWidth={3} />
                </Pressable>
              </View>

              {pendingToday === 0 ? (
                <Animated.View entering={FadeIn.delay(100)} style={styles.emptyState}>
                  <Text style={styles.emptyEmoji}>🎉</Text>
                  <Text style={[styles.emptyTitle, { color: isDark ? '#F1F5F9' : '#1E293B' }]}>¡Sin tareas pendientes!</Text>
                  <Text style={[styles.emptyText, { color: isDark ? '#94A3B8' : '#64748B' }]}>Agrega una nueva tarea para comenzar</Text>
                </Animated.View>
              ) : (
                <View style={styles.tasksList}>
                  {tasks
                    .filter(t => !t.completed)
                    .slice(0, 5)
                    .map((task, index) => (
                      <Animated.View
                        key={task.id}
                        entering={FadeInUp.delay(550 + index * 50).springify()}
                        style={styles.taskItem}
                      >
                        <TaskCard task={task} onComplete={() => handleComplete(task.id)} />
                      </Animated.View>
                    ))}
                </View>
              )}
            </Animated.View>
          )}

          <View style={styles.bottomSpacing} />
        </View>
      </ScrollView>

      {/* MODAL NUEVA TAREA */}
      <Modal visible={modalVisible} transparent animationType="fade" onRequestClose={() => setModalVisible(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setModalVisible(false)}>
          <Animated.View entering={FadeInDown.springify()} style={[styles.modalContent, { backgroundColor: isDark ? '#1E293B' : '#FFFFFF' }]}>
            <Pressable onPress={(e) => e.stopPropagation()}>
              <Text style={[styles.modalTitle, { color: isDark ? '#F1F5F9' : '#1E293B' }]}>Nueva Tarea</Text>

              <TextInput
                style={[styles.input, { borderColor: isDark ? '#334155' : '#E2E8F0', color: isDark ? '#F1F5F9' : '#1E293B' }]}
                placeholder="¿Qué necesitas hacer?"
                placeholderTextColor={isDark ? '#94A3B8' : '#64748B'}
                value={newTaskTitle}
                onChangeText={setNewTaskTitle}
                autoFocus
              />

              <Text style={[styles.priorityLabel, { color: isDark ? '#94A3B8' : '#64748B' }]}>Prioridad</Text>
              <View style={styles.priorityButtons}>
                {(['urgent', 'important', 'optional'] as const).map((priority) => (
                  <Pressable
                    key={priority}
                    style={[
                      styles.priorityButton,
                      newTaskPriority === priority && styles.priorityButtonActive,
                      {
                        backgroundColor: newTaskPriority === priority
                          ? priority === 'urgent' ? '#EF4444' : priority === 'important' ? '#F59E0B' : '#94A3B8'
                          : isDark ? '#334155' : '#F1F5F9',
                      },
                    ]}
                    onPress={() => setNewTaskPriority(priority)}
                  >
                    <Text style={[
                      styles.priorityButtonText,
                      newTaskPriority === priority && styles.priorityButtonTextActive,
                    ]}>
                      {priority === 'urgent' ? 'Urgente' : priority === 'important' ? 'Importante' : 'Opcional'}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <View style={styles.modalButtons}>
                <Pressable style={styles.cancelButton} onPress={() => setModalVisible(false)}>
                  <Text style={[styles.cancelButtonText, { color: isDark ? '#94A3B8' : '#64748B' }]}>Cancelar</Text>
                </Pressable>
                <Pressable style={styles.saveButton} onPress={handleAddTask}>
                  <LinearGradient colors={['#2563EB', '#1D4ED8']} style={styles.saveButtonGradient}>
                    <Text style={styles.saveButtonText}>Crear Tarea</Text>
                  </LinearGradient>
                </Pressable>
              </View>
            </Pressable>
          </Animated.View>
        </Pressable>
      </Modal>

      {/* MODAL EDITAR CURSO */}
      <Modal visible={editCourseModalVisible} transparent animationType="fade" onRequestClose={() => setEditCourseModalVisible(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setEditCourseModalVisible(false)}>
          <Animated.View entering={FadeInDown.springify()} style={[styles.modalContent, { backgroundColor: isDark ? '#1E293B' : '#FFFFFF' }]}>
            <Pressable onPress={(e) => e.stopPropagation()}>
              <Text style={[styles.modalTitle, { color: isDark ? '#F1F5F9' : '#1E293B' }]}>Editar Curso</Text>

              <TextInput
                style={[styles.input, { borderColor: isDark ? '#334155' : '#E2E8F0', color: isDark ? '#F1F5F9' : '#1E293B' }]}
                placeholder="Título del curso"
                placeholderTextColor={isDark ? '#94A3B8' : '#64748B'}
                value={editTitle}
                onChangeText={setEditTitle}
                autoFocus
              />

              <TextInput
                style={[styles.input, { borderColor: isDark ? '#334155' : '#E2E8F0', color: isDark ? '#F1F5F9' : '#1E293B', marginTop: 12 }]}
                placeholder="Profesor/a"
                placeholderTextColor={isDark ? '#94A3B8' : '#64748B'}
                value={editInstructor}
                onChangeText={setEditInstructor}
              />

              <View style={styles.modalButtons}>
                <Pressable style={styles.cancelButton} onPress={() => setEditCourseModalVisible(false)}>
                  <Text style={[styles.cancelButtonText, { color: isDark ? '#94A3B8' : '#64748B' }]}>Cancelar</Text>
                </Pressable>
                <Pressable style={styles.saveButton} onPress={saveEditedCourse}>
                  <LinearGradient colors={['#2563EB', '#1D4ED8']} style={styles.saveButtonGradient}>
                    <Text style={styles.saveButtonText}>Guardar Cambios</Text>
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

// ESTILOS
const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingBottom: 100 },
  header: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 140 },
  greetingRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  greeting: { fontSize: 32, fontFamily: 'Inter-Bold', color: '#FFFFFF', marginBottom: 4 },
  subtitle: { fontSize: 16, fontFamily: 'Inter-Medium', color: '#DBEAFE', marginTop: 4 },
  progressCard: { borderRadius: 24, marginTop: 28, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.15, shadowRadius: 16, elevation: 8 },
  progressGradient: { padding: 24 },
  progressContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  progressLeft: { flex: 1 },
  progressLabel: { fontSize: 14, fontFamily: 'Inter-Medium', marginBottom: 8 },
  progressValue: { fontSize: 36, fontFamily: 'Inter-Bold', marginBottom: 12 },
  progressBar: { height: 8, backgroundColor: '#E2E8F0', borderRadius: 8, overflow: 'hidden', width: '100%' },
  progressFill: { height: '100%', backgroundColor: '#10B981', borderRadius: 8 },
  urgentBadge: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#EF4444', paddingVertical: 12, paddingHorizontal: 20, borderRadius: 16, alignSelf: 'flex-start' },
  urgentText: { fontSize: 14, fontFamily: 'Inter-Bold', color: '#FFFFFF' },
  content: { paddingHorizontal: 20, marginTop: -100 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 32 },
  statCard: { width: '48%' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  sectionTitle: { fontSize: 22, fontFamily: 'Inter-Bold' },
  sectionSubtitle: { fontSize: 14, fontFamily: 'Inter-Regular', marginTop: 2 },
  addButton: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#2563EB', alignItems: 'center', justifyContent: 'center', shadowColor: '#2563EB', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 },
  tasksList: { gap: 12 },
  taskItem: { marginBottom: 0 },
  emptyState: { alignItems: 'center', paddingVertical: 60 },
  emptyEmoji: { fontSize: 64, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontFamily: 'Inter-Bold', marginBottom: 8 },
  emptyText: { fontSize: 15, fontFamily: 'Inter-Regular' },
  bottomSpacing: { height: 40 },

  coursesSection: { marginTop: 24 },
  courseItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  courseColorDot: { width: 12, height: 12, borderRadius: 6, marginRight: 12 },
  courseInfo: { flex: 1 },
  courseTitle: { fontSize: 16, fontFamily: 'Inter-Bold' },
  courseDesc: { fontSize: 13, fontFamily: 'Inter-Medium', marginTop: 2 },
  courseProgressContainer: { height: 6, backgroundColor: '#E2E8F0', borderRadius: 3, overflow: 'hidden', marginTop: 8 },
  courseProgressFill: { height: '100%', borderRadius: 3 },
  courseProgressText: { fontSize: 12, fontFamily: 'Inter-Medium', marginTop: 4 },
  courseActions: { flexDirection: 'row', gap: 8 },
  editButton: { padding: 8, backgroundColor: '#F1F5F9', borderRadius: 12 },
  studyButton: { padding: 10, borderRadius: 12 },
  deleteButton: { padding: 8, backgroundColor: '#FEE2E2', borderRadius: 12 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalContent: { borderRadius: 24, padding: 24, width: '100%', maxWidth: 400, shadowColor: '#000', shadowOffset: { width: 0, height: 20 }, shadowOpacity: 0.3, shadowRadius: 30, elevation: 10 },
  modalTitle: { fontSize: 24, fontFamily: 'Inter-Bold', marginBottom: 20 },
  input: { borderWidth: 2, borderRadius: 16, padding: 16, fontSize: 16, fontFamily: 'Inter-Medium', marginBottom: 20 },
  priorityLabel: { fontSize: 14, fontFamily: 'Inter-SemiBold', marginBottom: 12 },
  priorityButtons: { gap: 10, marginBottom: 24 },
  priorityButton: { padding: 16, borderRadius: 12, alignItems: 'center' },
  priorityButtonActive: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 4 },
  priorityButtonText: { fontSize: 15, fontFamily: 'Inter-SemiBold' },
  priorityButtonTextActive: { color: '#FFFFFF' },
  modalButtons: { flexDirection: 'row', gap: 12 },
  cancelButton: { flex: 1, padding: 16, borderRadius: 12, backgroundColor: '#F1F5F9', alignItems: 'center' },
  cancelButtonText: { fontSize: 16, fontFamily: 'Inter-SemiBold' },
  saveButton: { flex: 1, borderRadius: 12, overflow: 'hidden' },
  saveButtonGradient: { padding: 16, alignItems: 'center' },
  saveButtonText: { fontSize: 16, fontFamily: 'Inter-Bold', color: '#FFFFFF' },
});