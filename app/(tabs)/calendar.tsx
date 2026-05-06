// app/(tabs)/calendar.tsx
import { useTheme } from '@/context/ThemeContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import * as Notifications from 'expo-notifications';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import {
  Calendar as CalendarIcon,
  Clock,
  Download,
  Moon,
  Plus,
  Sun,
  X
} from 'lucide-react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Dimensions,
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
  FadeInLeft,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { captureRef } from 'react-native-view-shot';

const { width } = Dimensions.get('window');

interface Event {
  id: string;
  title: string;
  time: string;
  duration: string;
  color: string;
  subject: string;
  date: string;
  notificationId?: string;
}

const colorPalette = [
  { color: '#2563EB', name: 'Azul' },
  { color: '#8B5CF6', name: 'Morado' },
  { color: '#EF4444', name: 'Rojo' },
  { color: '#10B981', name: 'Verde' },
  { color: '#F59E0B', name: 'Naranja' },
  { color: '#EC4899', name: 'Rosa' },
];

const getCurrentWeekDays = () => {
  const today = new Date();
  const dayOfWeek = today.getDay();
  const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(today);
    date.setDate(today.getDate() + mondayOffset + i);
    const dateStr = date.toISOString().split('T')[0];
    return {
      date: date.getDate(),
      fullDate: date,
      dateStr,
      isToday: date.toDateString() === today.toDateString(),
    };
  });
};

export default function Calendar() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  const [events, setEvents] = useState<Event[]>([]);
  const [selectedDateStr, setSelectedDateStr] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventTime, setNewEventTime] = useState('');
  const [newEventDuration, setNewEventDuration] = useState('');
  const [newEventSubject, setNewEventSubject] = useState('');
  const [selectedColor, setSelectedColor] = useState('#2563EB');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  const viewRef = useRef<View>(null);
  const glowOpacity = useSharedValue(0);
  const sparkleScale = useSharedValue(1);

  useEffect(() => {
    glowOpacity.value = withRepeat(
      withSequence(
        withTiming(0.3, { duration: 800 }),
        withTiming(0, { duration: 800 })
      ),
      -1,
      false
    );
    sparkleScale.value = withRepeat(
      withSequence(
        withTiming(1.3, { duration: 600 }),
        withTiming(1, { duration: 600 })
      ),
      -1,
      false
    );
  }, []);

  const loadNotifications = useCallback(async () => {
    try {
      const notifs = await AsyncStorage.getItem('notifications');
      setNotificationsEnabled(notifs !== 'false');
    } catch (e) {}
  }, []);

  const loadEvents = useCallback(async () => {
    try {
      const result = await AsyncStorage.getItem('events');
      if (result) {
        const parsed = JSON.parse(result) as Event[];
        setEvents(parsed);
      } else {
        const today = new Date().toISOString().split('T')[0];
        const defaultEvents: Event[] = [
          { id: '1', title: 'Clase de Redes', time: '10:00 AM', duration: '2h', color: '#2563EB', subject: 'Redes', date: today },
          { id: '2', title: 'Laboratorio BD', time: '14:00 PM', duration: '3h', color: '#8B5CF6', subject: 'Base de Datos', date: today },
          { id: '3', title: 'Entrega Proyecto', time: '17:00 PM', duration: '1h', color: '#EF4444', subject: 'Urgente', date: today },
        ];
        setEvents(defaultEvents);
        await saveEvents(defaultEvents);
      }
    } catch (error) {
      console.log('Error loading events:', error);
    }
  }, []);

  const saveEvents = async (newEvents: Event[]) => {
    try {
      await AsyncStorage.setItem('events', JSON.stringify(newEvents));
    } catch (error) {
      console.log('Error saving events:', error);
    }
  };

  useEffect(() => {
    loadNotifications();
    loadEvents();
    setupNotifications();
  }, [loadEvents, loadNotifications]);

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    setSelectedDateStr(today);
  }, []);

  const setupNotifications = async () => {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') {
      setNotificationsEnabled(false);
      await AsyncStorage.setItem('notifications', 'false');
    }
  };

  const scheduleNotification = async (event: Event): Promise<string | undefined> => {
    if (!notificationsEnabled) return;

    const [time, period] = event.time.split(' ');
    let [h, m] = time.split(':').map(Number);
    if (period === 'PM' && h !== 12) h += 12;
    if (period === 'AM' && h === 12) h = 0;

    const triggerDate = new Date(event.date);
    triggerDate.setHours(h, m, 0, 0);
    triggerDate.setMinutes(triggerDate.getMinutes() - 10);

    if (triggerDate <= new Date()) return;

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: `Recordatorio: ${event.title}`,
        body: `${event.subject} • ${event.time}`,
        sound: true,
      },
      trigger: triggerDate,
    });

    return id;
  };

  const addEvent = async () => {
    if (!newEventTitle.trim() || !newEventTime.trim()) {
      Alert.alert('Error', 'Completa título y hora del evento');
      return;
    }

    const newEvent: Event = {
      id: Date.now().toString(),
      title: newEventTitle,
      time: newEventTime,
      duration: newEventDuration || '1h',
      color: selectedColor,
      subject: newEventSubject || 'General',
      date: selectedDateStr,
    };

    if (notificationsEnabled) {
      const notifId = await scheduleNotification(newEvent);
      newEvent.notificationId = notifId;
    }

    const updatedEvents = [...events, newEvent];
    setEvents(updatedEvents);
    await saveEvents(updatedEvents);

    await Haptics.selectionAsync();
    resetModal();
  };

  const resetModal = () => {
    setNewEventTitle('');
    setNewEventTime('');
    setNewEventDuration('');
    setNewEventSubject('');
    setModalVisible(false);
  };

  const deleteEvent = async (eventId: string) => {
    const event = events.find(e => e.id === eventId);
    if (event?.notificationId) {
      await Notifications.cancelScheduledNotificationAsync(event.notificationId);
    }

    const updatedEvents = events.filter(e => e.id !== eventId);
    setEvents(updatedEvents);
    await saveEvents(updatedEvents);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const exportToPDF = async () => {
    try {
      const uri = await captureRef(viewRef, { format: 'png', quality: 1 });
      const html = `
        <html>
          <body style="font-family: system-ui; padding: 20px; background: ${isDark ? '#0F172A' : '#f8fafc'}; color: ${isDark ? '#F1F5F9' : '#1e293b'};">
            <h1 style="text-align: center; font-size: 24px; margin-bottom: 20px;">Mi Calendario Semanal</h1>
            <img src="${uri}" style="width: 100%; border-radius: 16px; margin: 20px 0;" />
            <p style="text-align: center; font-size: 14px; color: ${isDark ? '#94A3B8' : '#64748b'};">
              Exportado el ${new Date().toLocaleDateString('es-ES')}
            </p>
          </body>
        </html>
      `;

      const { uri: pdfUri } = await Print.printToFileAsync({ html });
      await Sharing.shareAsync(pdfUri);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      Alert.alert('Error', 'No se pudo exportar el PDF');
    }
  };

  const currentWeek = getCurrentWeekDays();
  const weekData = currentWeek.map((d, index) => {
    const dayEvents = events.filter(e => e.date === d.dateStr);
    const load = Math.min(dayEvents.length / 10, 1);
    return {
      day: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'][index],
      date: d.date,
      dateStr: d.dateStr,
      load,
      tasks: dayEvents.length,
      isToday: d.isToday,
      isSelected: d.dateStr === selectedDateStr,
    };
  });

  const maxLoad = Math.max(...weekData.map(d => d.load), 0.1);
  const filteredEvents = events.filter(e => e.date === selectedDateStr);

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  const sparkleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: sparkleScale.value }],
  }));

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDark ? '#0F172A' : '#F8FAFC' }]} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Animated.View entering={FadeInDown.delay(100).springify()}>
            <View style={styles.headerRow}>
              <View>
                <Text style={[styles.title, { color: isDark ? '#F1F5F9' : '#1E293B' }]}>Planificación</Text>
                <Text style={[styles.subtitle, { color: isDark ? '#94A3B8' : '#64748B' }]}>
                  {new Date().toLocaleString('es-ES', { month: 'long', year: 'numeric' })} • Semana actual
                </Text>
              </View>
              <View style={styles.headerButtons}>
                <Pressable onPress={toggleTheme} style={styles.iconButton}>
                  <Animated.View style={sparkleStyle}>
                    {isDark ? <Moon color="#F59E0B" size={22} /> : <Sun color="#F59E0B" size={22} />}
                  </Animated.View>
                </Pressable>
                <Pressable onPress={exportToPDF} style={styles.iconButton}>
                  <Download color={isDark ? '#94A3B8' : '#64748B'} size={22} />
                </Pressable>
              </View>
            </View>
          </Animated.View>
        </View>

        <View ref={viewRef}>
          <Animated.View entering={FadeInDown.delay(150).springify()} style={styles.card}>
            <LinearGradient
              colors={isDark ? ['#1E293B', '#334155'] : ['#FFFFFF', '#F8FAFC']}
              style={styles.cardGradient}
            >
              <View style={styles.cardHeader}>
                <View style={styles.cardHeaderLeft}>
                  <View style={[styles.iconBadge, { backgroundColor: isDark ? '#334155' : '#EFF6FF' }]}>
                    <CalendarIcon color="#2563EB" size={20} />
                  </View>
                  <View>
                    <Text style={[styles.cardTitle, { color: isDark ? '#F1F5F9' : '#1E293B' }]}>Carga semanal</Text>
                    <Text style={[styles.cardSubtitle, { color: isDark ? '#94A3B8' : '#64748B' }]}>
                      Basado en tus {events.length} eventos
                    </Text>
                  </View>
                </View>
              </View>

              <View style={styles.chartContainer}>
                {weekData.map((d, index) => {
                  const isActive = d.isToday || d.isSelected;

                  return (
                    <Pressable key={d.dateStr} style={styles.dayColumn} onPress={() => setSelectedDateStr(d.dateStr)}>
                      <View style={styles.barContainer}>
                        <Animated.View entering={FadeInDown.delay(200 + index * 50).springify()} style={styles.barWrapper}>
                          <LinearGradient
                            colors={
                              d.load > 0.7
                                ? ['#F59E0B', '#F97316']
                                : d.load > 0.4
                                ? ['#2563EB', '#3B82F6']
                                : ['#10B981', '#34D399']
                            }
                            style={[
                              styles.bar,
                              {
                                height: d.load === 0 ? 30 : 120 * (d.load / maxLoad) + 30,
                              },
                            ]}
                          >
                            {d.tasks > 0 && <Text style={styles.taskCount}>{d.tasks}</Text>}
                          </LinearGradient>
                        </Animated.View>
                      </View>
                      <View style={[
                        styles.dayInfo,
                        d.isToday ? styles.todayInfo : d.isSelected && styles.selectedInfo
                      ]}>
                        <Text style={[
                          styles.dayLabel,
                          isActive && styles.selectedLabel
                        ]}>
                          {d.day}
                        </Text>
                        <Text style={[
                          styles.dateLabel,
                          isActive && styles.selectedDate
                        ]}>
                          {d.date}
                        </Text>
                      </View>
                    </Pressable>
                  );
                })}
              </View>

              <View style={styles.legend}>
                <View style={styles.legendItem}>
                  <LinearGradient colors={['#10B981', '#34D399']} style={styles.legendDot} />
                  <Text style={[styles.legendText, { color: isDark ? '#94A3B8' : '#64748B' }]}>Ligera</Text>
                </View>
                <View style={styles.legendItem}>
                  <LinearGradient colors={['#2563EB', '#3B82F6']} style={styles.legendDot} />
                  <Text style={[styles.legendText, { color: isDark ? '#94A3B8' : '#64748B' }]}>Moderada</Text>
                </View>
                <View style={styles.legendItem}>
                  <LinearGradient colors={['#F59E0B', '#F97316']} style={styles.legendDot} />
                  <Text style={[styles.legendText, { color: isDark ? '#94A3B8' : '#64748B' }]}>Intensa</Text>
                </View>
              </View>
            </LinearGradient>
          </Animated.View>
        </View>

        <Animated.View entering={FadeInDown.delay(600).springify()} style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionHeaderLeft}>
              <View style={[styles.iconBadge, { backgroundColor: isDark ? '#334155' : '#EFF6FF' }]}>
                <Clock color="#2563EB" size={20} />
              </View>
              <View>
                <Text style={[styles.sectionTitle, { color: isDark ? '#F1F5F9' : '#1E293B' }]}>
                  Eventos del {new Date(selectedDateStr).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric' })}
                </Text>
                <Text style={[styles.sectionSubtitle, { color: isDark ? '#94A3B8' : '#64748B' }]}>
                  {filteredEvents.length} evento{filteredEvents.length !== 1 ? 's' : ''}
                </Text>
              </View>
            </View>
            <Pressable style={styles.addButton} onPress={() => setModalVisible(true)}>
              <Plus color="#FFFFFF" size={20} strokeWidth={3} />
            </Pressable>
          </View>

          {filteredEvents.length === 0 ? (
            <Animated.View entering={FadeIn} style={styles.emptyState}>
              <Text style={styles.emptyEmoji}>Calendario</Text>
              <Text style={[styles.emptyText, { color: isDark ? '#94A3B8' : '#64748B' }]}>No hay eventos este día</Text>
            </Animated.View>
          ) : (
            <View style={styles.eventsList}>
              {filteredEvents.map((event, index) => (
                <Animated.View
                  key={event.id}
                  entering={FadeInLeft.delay(650 + index * 50).springify()}
                >
                  <Pressable style={styles.eventCard}>
                    <LinearGradient
                      colors={[event.color + '15', event.color + '08']}
                      style={styles.eventGradient}
                    >
                      <View style={[styles.eventIndicator, { backgroundColor: event.color }]} />
                      <View style={styles.eventContent}>
                        <View style={styles.eventTop}>
                          <Text style={[styles.eventTitle, { color: isDark ? '#F1F5F9' : '#1E293B' }]}>{event.title}</Text>
                          <Pressable style={styles.deleteButton} onPress={() => deleteEvent(event.id)}>
                            <X color={isDark ? '#94A3B8' : '#64748B'} size={18} />
                          </Pressable>
                        </View>
                        <View style={[styles.subjectBadge, { backgroundColor: event.color + '20' }]}>
                          <Text style={[styles.subjectText, { color: event.color }]}>{event.subject}</Text>
                        </View>
                        <View style={styles.eventDetails}>
                          <Clock color={isDark ? '#94A3B8' : '#64748B'} size={14} />
                          <Text style={[styles.eventTime, { color: isDark ? '#94A3B8' : '#64748B' }]}>{event.time}</Text>
                          <Text style={[styles.eventDuration, { color: isDark ? '#94A3B8' : '#64748B' }]}>• {event.duration}</Text>
                        </View>
                      </View>
                    </LinearGradient>
                  </Pressable>
                </Animated.View>
              ))}
            </View>
          )}
        </Animated.View>

        <View style={styles.bottomPadding} />
      </ScrollView>

      <Modal visible={modalVisible} transparent animationType="fade" onRequestClose={resetModal}>
        <Pressable style={styles.modalOverlay} onPress={resetModal}>
          <Animated.View entering={FadeInDown.springify()} style={[styles.modalContent, { backgroundColor: isDark ? '#1E293B' : '#FFFFFF' }]}>
            <Pressable onPress={(e) => e.stopPropagation()}>
              <Text style={[styles.modalTitle, { color: isDark ? '#F1F5F9' : '#1E293B' }]}>Nuevo Evento</Text>

              <TextInput
                style={[styles.input, { borderColor: isDark ? '#334155' : '#E2E8F0', color: isDark ? '#F1F5F9' : '#1E293B' }]}
                placeholder="Título del evento"
                placeholderTextColor={isDark ? '#94A3B8' : '#64748B'}
                value={newEventTitle}
                onChangeText={setNewEventTitle}
                autoFocus
              />

              <View style={styles.row}>
                <TextInput
                  style={[styles.input, styles.halfInput, { borderColor: isDark ? '#334155' : '#E2E8F0', color: isDark ? '#F1F5F9' : '#1E293B' }]}
                  placeholder="Hora (ej: 10:00 AM)"
                  placeholderTextColor={isDark ? '#94A3B8' : '#64748B'}
                  value={newEventTime}
                  onChangeText={setNewEventTime}
                />
                <TextInput
                  style={[styles.input, styles.halfInput, { borderColor: isDark ? '#334155' : '#E2E8F0', color: isDark ? '#F1F5F9' : '#1E293B' }]}
                  placeholder="Duración (ej: 2h)"
                  placeholderTextColor={isDark ? '#94A3B8' : '#64748B'}
                  value={newEventDuration}
                  onChangeText={setNewEventDuration}
                />
              </View>

              <TextInput
                style={[styles.input, { borderColor: isDark ? '#334155' : '#E2E8F0', color: isDark ? '#F1F5F9' : '#1E293B' }]}
                placeholder="Materia o categoría"
                placeholderTextColor={isDark ? '#94A3B8' : '#64748B'}
                value={newEventSubject}
                onChangeText={setNewEventSubject}
              />

              <Text style={[styles.colorLabel, { color: isDark ? '#94A3B8' : '#64748B' }]}>Color</Text>
              <View style={styles.colorPalette}>
                {colorPalette.map((item) => (
                  <Pressable
                    key={item.color}
                    style={[
                      styles.colorOption,
                      { backgroundColor: item.color },
                      selectedColor === item.color && styles.colorOptionActive
                    ]}
                    onPress={() => setSelectedColor(item.color)}
                  />
                ))}
              </View>

              <View style={styles.modalButtons}>
                <Pressable style={styles.cancelButton} onPress={resetModal}>
                  <Text style={[styles.cancelButtonText, { color: isDark ? '#94A3B8' : '#64748B' }]}>Cancelar</Text>
                </Pressable>
                <Pressable style={styles.saveButton} onPress={addEvent}>
                  <LinearGradient colors={['#2563EB', '#1D4ED8']} style={styles.saveButtonGradient}>
                    <Text style={styles.saveButtonText}>Crear Evento</Text>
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

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 20 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 34, fontFamily: 'Inter-Bold', marginBottom: 4 },
  subtitle: { fontSize: 15, fontFamily: 'Inter-Medium' },
  headerButtons: { flexDirection: 'row', gap: 12 },
  iconButton: { padding: 8 },
  card: { borderRadius: 24, marginHorizontal: 20, marginBottom: 24, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 12, elevation: 4 },
  cardGradient: { padding: 24 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  cardHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconBadge: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontSize: 18, fontFamily: 'Inter-Bold' },
  cardSubtitle: { fontSize: 13, fontFamily: 'Inter-Medium', marginTop: 2 },
  chartContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 200, paddingHorizontal: 4 },
  dayColumn: { alignItems: 'center', flex: 1 },
  barContainer: { flex: 1, width: '100%', justifyContent: 'flex-end', alignItems: 'center' },
  barWrapper: { width: '100%', alignItems: 'center' },
  bar: { width: 36, borderRadius: 12, justifyContent: 'flex-start', alignItems: 'center', paddingTop: 10, minHeight: 30 },
  taskCount: { color: '#FFFFFF', fontSize: 14, fontFamily: 'Inter-Bold' },
  dayInfo: { alignItems: 'center', marginTop: 12, paddingVertical: 6, paddingHorizontal: 8, borderRadius: 8 },
  todayInfo: { backgroundColor: '#2563EB' },
  selectedInfo: { backgroundColor: '#3B82F6' },
  dayLabel: { fontSize: 12, fontFamily: 'Inter-SemiBold' },
  selectedLabel: { color: '#FFFFFF' },
  dateLabel: { fontSize: 11, fontFamily: 'Inter-Medium', marginTop: 2 },
  selectedDate: { color: '#DBEAFE' },
  legend: { flexDirection: 'row', justifyContent: 'center', gap: 24, marginTop: 24, paddingTop: 20, borderTopWidth: 1, borderTopColor: '#E2E8F0' },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  legendDot: { width: 12, height: 12, borderRadius: 6 },
  legendText: { fontSize: 13, fontFamily: 'Inter-SemiBold' },
  section: { paddingHorizontal: 20 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  sectionHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  sectionTitle: { fontSize: 20, fontFamily: 'Inter-Bold' },
  sectionSubtitle: { fontSize: 13, fontFamily: 'Inter-Medium', marginTop: 2 },
  addButton: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#2563EB', alignItems: 'center', justifyContent: 'center', shadowColor: '#2563EB', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 },
  eventsList: { gap: 12 },
  eventCard: { borderRadius: 20, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3 },
  eventGradient: { padding: 18, flexDirection: 'row', alignItems: 'center' },
  eventIndicator: { width: 5, height: 50, borderRadius: 3, marginRight: 16 },
  eventContent: { flex: 1 },
  eventTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  eventTitle: { fontSize: 16, fontFamily: 'Inter-Bold', flex: 1 },
  deleteButton: { width: 32, height: 32, borderRadius: 8, backgroundColor: '#F1F5F9', alignItems: 'center', justifyContent: 'center' },
  subjectBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, alignSelf: 'flex-start', marginBottom: 8 },
  subjectText: { fontSize: 11, fontFamily: 'Inter-Bold' },
  eventDetails: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  eventTime: { fontSize: 14, fontFamily: 'Inter-SemiBold' },
  eventDuration: { fontSize: 14, fontFamily: 'Inter-Medium' },
  emptyState: { alignItems: 'center', paddingVertical: 40 },
  emptyEmoji: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 15, fontFamily: 'Inter-Medium' },
  bottomPadding: { height: 100 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalContent: { borderRadius: 24, padding: 24, width: '100%', maxWidth: 400, shadowColor: '#000', shadowOffset: { width: 0, height: 20 }, shadowOpacity: 0.3, shadowRadius: 30, elevation: 10 },
  modalTitle: { fontSize: 24, fontFamily: 'Inter-Bold', marginBottom: 20 },
  input: { borderWidth: 2, borderRadius: 16, padding: 16, fontSize: 16, fontFamily: 'Inter-Medium', marginBottom: 12 },
  row: { flexDirection: 'row', gap: 12 },
  halfInput: { flex: 1 },
  colorLabel: { fontSize: 14, fontFamily: 'Inter-SemiBold', marginBottom: 12, marginTop: 8 },
  colorPalette: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  colorOption: { width: 44, height: 44, borderRadius: 12, borderWidth: 3, borderColor: 'transparent' },
  colorOptionActive: { borderColor: '#1E293B' },
  modalButtons: { flexDirection: 'row', gap: 12 },
  cancelButton: { flex: 1, padding: 16, borderRadius: 12, backgroundColor: '#F1F5F9', alignItems: 'center' },
  cancelButtonText: { fontSize: 16, fontFamily: 'Inter-SemiBold' },
  saveButton: { flex: 1, borderRadius: 12, overflow: 'hidden' },
  saveButtonGradient: { padding: 16, alignItems: 'center' },
  saveButtonText: { fontSize: 16, fontFamily: 'Inter-Bold', color: '#FFFFFF' },
});