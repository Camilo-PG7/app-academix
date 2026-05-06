// app/(tabs)/profile.tsx
import { useTheme } from '@/context/ThemeContext';
import { useAchievements } from '@/hooks/useAchievements';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Award,
  Bell,
  BookOpen,
  ChevronRight,
  Crown,
  Flame,
  Heart,
  LogOut,
  Moon,
  Star,
  Sun,
  Target,
  Trophy,
  User,
  Zap
} from 'lucide-react-native';
import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

// Mapeo seguro de iconos
const ICON_MAP: { [key: string]: any } = {
  Star, Flame, Zap, Trophy, Award, Target, BookOpen, Crown, Heart, Bell, Moon, Sun, User, LogOut, ChevronRight
};

interface MenuItemProps {
  icon: any;
  label: string;
  value?: string;
  onPress?: () => void;
  delay?: number;
}

function MenuItem({ icon: Icon, label, value, onPress, delay = 0 }: MenuItemProps) {
  const { colors, theme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <Animated.View entering={FadeInDown.delay(delay).springify()}>
      <Pressable
        style={[styles.menuItem, { borderBottomColor: colors.border }]}
        onPress={onPress}
        android_ripple={{ color: isDark ? '#475569' : '#E2E8F0' }}
      >
        <View style={styles.menuItemLeft}>
          <View style={[styles.iconContainer, { backgroundColor: colors.card }]}>
            <Icon color={colors.primary} size={20} />
          </View>
          <Text style={[styles.menuLabel, { color: colors.text }]}>{label}</Text>
        </View>
        <View style={styles.menuItemRight}>
          {value && <Text style={[styles.menuValue, { color: colors.textSecondary }]}>{value}</Text>}
          <ChevronRight color={colors.textSecondary} size={20} />
        </View>
      </Pressable>
    </Animated.View>
  );
}

export default function Profile() {
  const { colors, theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  // HOOK DE LOGROS (se actualiza en tiempo real)
  const { achievements, tasksCompleted, streak, courses } = useAchievements();

  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [infoModal, setInfoModal] = useState(false);
  const [editName, setEditName] = useState('Camilo Peña');
  const [editEmail, setEditEmail] = useState('nestor.pena@usantoto.edu.co');

  // RECARGA AL ENTRAR EN LA PESTAÑA
  useFocusEffect(
    useCallback(() => {
      // useAchievements ya se actualiza solo gracias a useTasks
    }, [])
  );

  useEffect(() => {
    const loadNotifications = async () => {
      try {
        const notifs = await AsyncStorage.getItem('notifications');
        setNotificationsEnabled(notifs !== 'false');
      } catch (e) {}
    };
    loadNotifications();
  }, []);

  const saveSetting = async (key: string, value: string | boolean) => {
    try {
      await AsyncStorage.setItem(key, value.toString());
    } catch (e) {}
  };

  const toggleNotifications = () => {
    const newValue = !notificationsEnabled;
    setNotificationsEnabled(newValue);
    saveSetting('notifications', newValue);
  };

  const handleLogout = async () => {
    Alert.alert(
      'Cerrar sesión',
      '¿Estás seguro de que quieres cerrar sesión?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Cerrar sesión',
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.clear();
            Alert.alert('Sesión cerrada', 'Vuelve pronto');
          }
        }
      ]
    );
  };

  const showPersonalInfo = () => setInfoModal(true);
  const savePersonalInfo = () => {
    Alert.alert('Guardado', 'Información actualizada');
    setInfoModal(false);
  };

  const showCourses = () => {
    const courseList = [
      'Redes',
      'Base de Datos',
      'Programación III',
      'Matemáticas Discretas',
      'Inglés Técnico',
      'Proyecto Integrador'
    ].join('\n');
    Alert.alert('Mis Cursos', courseList);
  };

  const showStats = () => {
    Alert.alert(
      'Estadísticas Detalladas',
      `Tareas completadas: ${tasksCompleted}\nCursos activos: ${courses}\nRacha actual: ${streak} días\nProductividad semanal: 87%`
    );
  };

  const unlockedAchievements = achievements.filter(a => a.unlocked);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.bg }]} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* HEADER */}
        <LinearGradient
          colors={isDark ? ['#1E293B', '#334155'] : ['#2563EB', '#3B82F6']}
          style={styles.header}
        >
          <Animated.View entering={FadeInDown.delay(100).springify()} style={styles.avatarContainer}>
            <View style={[styles.avatarRing, { backgroundColor: colors.card }]}>
              <LinearGradient colors={[colors.primary + 'E0', colors.primary]} style={styles.avatar}>
                <Text style={styles.avatarText}>CP</Text>
              </LinearGradient>
            </View>
            <View style={styles.premiumBadge}>
              <Crown color="#FDE047" size={16} fill="#FDE047" />
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(150).springify()}>
            <Text style={styles.name}>Camilo Peña</Text>
            <Text style={styles.email}>nestor.pena@usantoto.edu.co</Text>
          </Animated.View>
        </LinearGradient>

        <View style={styles.content}>
          {/* STATS */}
          <View style={styles.statsRow}>
            <Animated.View entering={FadeInDown.delay(200).springify()} style={styles.statBox}>
              <View style={[styles.statGradient, { backgroundColor: colors.card }]}>
                <View style={[styles.statIcon, { backgroundColor: colors.card }]}>
                  <Target color="#10B981" size={20} />
                </View>
                <Text style={[styles.statValue, { color: colors.text }]}>{tasksCompleted}</Text>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Tareas</Text>
              </View>
            </Animated.View>
            <Animated.View entering={FadeInDown.delay(250).springify()} style={styles.statBox}>
              <View style={[styles.statGradient, { backgroundColor: colors.card }]}>
                <View style={[styles.statIcon, { backgroundColor: colors.card }]}>
                  <BookOpen color={colors.primary} size={20} />
                </View>
                <Text style={[styles.statValue, { color: colors.text }]}>{courses}</Text>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Cursos</Text>
              </View>
            </Animated.View>
            <Animated.View entering={FadeInDown.delay(300).springify()} style={styles.statBox}>
              <View style={[styles.statGradient, { backgroundColor: colors.card }]}>
                <View style={[styles.statIcon, { backgroundColor: colors.card }]}>
                  <Flame color="#EF4444" size={20} fill="#EF4444" />
                </View>
                <Text style={[styles.statValue, { color: colors.text }]}>{streak}</Text>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Racha</Text>
              </View>
            </Animated.View>
          </View>

          {/* LOGRO DESTACADO */}
          <Animated.View entering={FadeInDown.delay(350).springify()} style={styles.achievementCard}>
            <View style={[styles.achievementGradient, { backgroundColor: colors.card }]}>
              <View style={[styles.achievementIcon, { backgroundColor: colors.card }]}>
                <Trophy color="#F59E0B" size={24} />
              </View>
              <View style={styles.achievementContent}>
                <Text style={[styles.achievementTitle, { color: colors.primary }]}>¡Vas increíble!</Text>
                <Text style={[styles.achievementText, { color: colors.textSecondary }]}>
                  {unlockedAchievements.length} de {achievements.length} logros desbloqueados
                </Text>
              </View>
            </View>
          </Animated.View>

          {/* LOGROS */}
          <View style={styles.section}>
            <Animated.View entering={FadeInDown.delay(400).springify()}>
              <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Logros</Text>
            </Animated.View>
            <View style={styles.achievementsGrid}>
              {achievements.length === 0 ? (
                <Text style={{ color: colors.textSecondary, textAlign: 'center', width: '100%', marginTop: 20 }}>
                  Completa tareas para desbloquear logros
                </Text>
              ) : (
                achievements.map((achievement, index) => {
                  const IconComponent = ICON_MAP[achievement.icon] || Star;

                  return (
                    <Animated.View
                      key={achievement.id}
                      entering={FadeInDown.delay(450 + index * 50).springify()}
                      style={styles.achievementItem}
                    >
                      <View style={[styles.achievementBox, !achievement.unlocked && styles.achievementLocked]}>
                        <View style={[styles.achievementBoxGradient, { backgroundColor: colors.card }]}>
                          <View style={[
                            styles.achievementBadge,
                            { backgroundColor: achievement.unlocked ? achievement.color : colors.textSecondary }
                          ]}>
                            <IconComponent
                              color="#FFFFFF"
                              size={24}
                              fill={achievement.unlocked ? "#FFFFFF" : "transparent"}
                            />
                          </View>
                          <Text style={[
                            styles.achievementItemTitle,
                            { color: colors.text },
                            !achievement.unlocked && styles.achievementLockedText
                          ]}>
                            {achievement.title}
                          </Text>
                          <Text style={[
                            styles.achievementDescription,
                            { color: colors.textSecondary },
                            !achievement.unlocked && styles.achievementLockedText
                          ]}>
                            {achievement.description}
                          </Text>
                          {!achievement.unlocked && achievement.progress !== undefined && achievement.maxProgress !== undefined && (
                            <View style={styles.progressContainer}>
                              <View style={[styles.progressBarBg, { backgroundColor: colors.border }]}>
                                <View style={[
                                  styles.progressBarFill,
                                  {
                                    width: `${(achievement.progress / achievement.maxProgress) * 100}%`,
                                    backgroundColor: achievement.color
                                  }
                                ]} />
                              </View>
                              <Text style={[styles.progressText, { color: colors.textSecondary }]}>
                                {achievement.progress}/{achievement.maxProgress}
                              </Text>
                            </View>
                          )}
                        </View>
                      </View>
                    </Animated.View>
                  );
                })
              )}
            </View>
          </View>

          {/* CUENTA */}
          <View style={styles.section}>
            <Animated.View entering={FadeInDown.delay(850).springify()}>
              <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Cuenta</Text>
            </Animated.View>
            <View style={[styles.menuGroup, { backgroundColor: colors.card }]}>
              <MenuItem icon={User} label="Información personal" onPress={showPersonalInfo} delay={900} />
              <MenuItem icon={BookOpen} label="Mis cursos" value={`${courses} activos`} onPress={showCourses} delay={950} />
              <MenuItem icon={Award} label="Estadísticas" value="Ver detalles" onPress={showStats} delay={1000} />
            </View>
          </View>

          {/* PREFERENCIAS */}
          <View style={styles.section}>
            <Animated.View entering={FadeInDown.delay(1050).springify()}>
              <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Preferencias</Text>
            </Animated.View>
            <View style={[styles.menuGroup, { backgroundColor: colors.card }]}>
              <Pressable style={styles.switchItem} android_ripple={{ color: isDark ? '#475569' : '#E2E8F0' }}>
                <View style={styles.menuItemLeft}>
                  <View style={[styles.iconContainer, { backgroundColor: colors.card }]}>
                    <Bell color={colors.primary} size={20} />
                  </View>
                  <Text style={[styles.menuLabel, { color: colors.text }]}>Notificaciones</Text>
                </View>
                <Switch
                  value={notificationsEnabled}
                  onValueChange={toggleNotifications}
                  thumbColor={notificationsEnabled ? colors.primary : colors.textSecondary}
                  trackColor={{ false: colors.border, true: colors.primary + '80' }}
                />
              </Pressable>
              <Pressable style={styles.switchItem} android_ripple={{ color: isDark ? '#475569' : '#E2E8F0' }}>
                <View style={styles.menuItemLeft}>
                  <View style={[styles.iconContainer, { backgroundColor: colors.card }]}>
                    {isDark ? <Moon color="#F59E0B" size={20} /> : <Sun color="#F59E0B" size={20} />}
                  </View>
                  <Text style={[styles.menuLabel, { color: colors.text }]}>Modo oscuro</Text>
                </View>
                <Switch
                  value={isDark}
                  onValueChange={toggleTheme}
                  thumbColor={isDark ? '#F59E0B' : colors.primary}
                  trackColor={{ false: colors.border, true: '#F59E0B' }}
                />
              </Pressable>
            </View>
          </View>

          {/* CERRAR SESIÓN */}
          <View style={styles.section}>
            <View style={styles.menuGroup}>
              <Animated.View entering={FadeInDown.delay(1200).springify()}>
                <Pressable style={styles.logoutButton} onPress={handleLogout} android_ripple={{ color: '#FEE2E2' }}>
                  <LinearGradient colors={['#FEE2E2', '#FECACA']} style={styles.logoutGradient}>
                    <LogOut color="#EF4444" size={20} />
                    <Text style={styles.logoutText}>Cerrar sesión</Text>
                  </LinearGradient>
                </Pressable>
              </Animated.View>
            </View>
          </View>

          {/* FOOTER */}
          <Animated.View entering={FadeInDown.delay(1300).springify()} style={styles.footer}>
            <Text style={[styles.footerText, { color: '#EF4444' }]}>
              Hecho con <Heart color="#EF4444" size={16} fill="#EF4444" /> para estudiantes
            </Text>
            <Text style={[styles.version, { color: colors.textSecondary }]}>Academix v1.0.0</Text>
          </Animated.View>
        </View>
      </ScrollView>

      {/* MODAL */}
      <Modal visible={infoModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Editar Información</Text>
            <TextInput
              style={[styles.input, { borderColor: colors.border, color: colors.text }]}
              value={editName}
              onChangeText={setEditName}
              placeholder="Nombre completo"
              placeholderTextColor={colors.textSecondary}
            />
            <TextInput
              style={[styles.input, { borderColor: colors.border, color: colors.text }]}
              value={editEmail}
              onChangeText={setEditEmail}
              placeholder="Correo"
              placeholderTextColor={colors.textSecondary}
              keyboardType="email-address"
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity style={[styles.cancelButton, { backgroundColor: colors.card }]} onPress={() => setInfoModal(false)}>
                <Text style={[styles.cancelText, { color: colors.textSecondary }]}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.saveButton, { backgroundColor: colors.primary }]} onPress={savePersonalInfo}>
                <Text style={styles.saveText}>Guardar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// ESTILOS (100% IGUALES)
const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingBottom: 60 },
  header: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 100, alignItems: 'center' },
  avatarContainer: { marginBottom: 20, position: 'relative' },
  avatarRing: {
    width: 108, height: 108, borderRadius: 54,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15, shadowRadius: 16, elevation: 8
  },
  avatar: { width: 96, height: 96, borderRadius: 48, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 36, fontFamily: 'Inter-Bold', color: '#FFFFFF' },
  premiumBadge: {
    position: 'absolute', bottom: 0, right: 0,
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: '#1E293B', alignItems: 'center', justifyContent: 'center',
    borderWidth: 3, borderColor: '#2563EB'
  },
  name: { fontSize: 26, fontFamily: 'Inter-Bold', color: '#FFFFFF', marginBottom: 4 },
  email: { fontSize: 14, fontFamily: 'Inter-Medium', color: '#DBEAFE' },
  content: { paddingHorizontal: 20, marginTop: -60 },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  statBox: { flex: 1, borderRadius: 20, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 12, elevation: 4 },
  statGradient: { padding: 16, alignItems: 'center' },
  statIcon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  statValue: { fontSize: 24, fontFamily: 'Inter-Bold', marginBottom: 2 },
  statLabel: { fontSize: 12, fontFamily: 'Inter-SemiBold' },
  achievementCard: { borderRadius: 20, overflow: 'hidden', marginBottom: 24, shadowColor: '#F59E0B', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 12, elevation: 4 },
  achievementGradient: { padding: 20, flexDirection: 'row', alignItems: 'center', gap: 16 },
  achievementIcon: { width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  achievementContent: { flex: 1 },
  achievementTitle: { fontSize: 18, fontFamily: 'Inter-Bold', marginBottom: 4 },
  achievementText: { fontSize: 14, fontFamily: 'Inter-Medium' },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 14, fontFamily: 'Inter-Bold', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 },
  achievementsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  achievementItem: { width: '48%' },
  achievementBox: { borderRadius: 16, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2 },
  achievementLocked: { opacity: 0.7 },
  achievementBoxGradient: { padding: 16, alignItems: 'center' },
  achievementBadge: { width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  achievementItemTitle: { fontSize: 14, fontFamily: 'Inter-Bold', textAlign: 'center', marginBottom: 4 },
  achievementDescription: { fontSize: 11, fontFamily: 'Inter-Medium', textAlign: 'center' },
  achievementLockedText: { opacity: 0.6 },
  progressContainer: { marginTop: 12, width: '100%' },
  progressBarBg: { height: 6, borderRadius: 3, overflow: 'hidden', marginBottom: 4 },
  progressBarFill: { height: '100%', borderRadius: 3 },
  progressText: { fontSize: 10, fontFamily: 'Inter-SemiBold', textAlign: 'center' },
  menuGroup: { borderRadius: 20, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3 },
  menuItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1 },
  switchItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1 },
  menuItemLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  iconContainer: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  menuLabel: { fontSize: 15, fontFamily: 'Inter-SemiBold' },
  menuItemRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  menuValue: { fontSize: 13, fontFamily: 'Inter-Medium' },
  logoutButton: { borderRadius: 16, overflow: 'hidden' },
  logoutGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 16, gap: 8 },
  logoutText: { fontSize: 15, fontFamily: 'Inter-Bold', color: '#EF4444' },
  footer: { alignItems: 'center', paddingVertical: 32, marginTop: 20 },
  footerText: { fontSize: 14, fontFamily: 'Inter-SemiBold', marginBottom: 4 },
  version: { fontSize: 11, fontFamily: 'Inter-Medium' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { width: '90%', borderRadius: 20, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 12, elevation: 10 },
  modalTitle: { fontSize: 18, fontFamily: 'Inter-Bold', marginBottom: 16, textAlign: 'center' },
  input: { borderWidth: 1, borderRadius: 12, padding: 14, fontSize: 16, marginBottom: 12, fontFamily: 'Inter-Medium' },
  modalButtons: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 },
  cancelButton: { flex: 1, padding: 14, borderRadius: 12, marginRight: 8, alignItems: 'center' },
  cancelText: { fontSize: 16, fontFamily: 'Inter-SemiBold' },
  saveButton: { flex: 1, padding: 14, borderRadius: 12, marginLeft: 8, alignItems: 'center' },
  saveText: { fontSize: 16, fontFamily: 'Inter-Bold', color: '#FFFFFF' },
});