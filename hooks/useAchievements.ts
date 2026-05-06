// hooks/useAchievements.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { useTasks } from './useTasks';

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  unlocked: boolean;
  progress?: number;
  maxProgress?: number;
}

export function useAchievements() {
  const { allTasks } = useTasks();
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [tasksCompleted, setTasksCompleted] = useState(0);
  const [streak, setStreak] = useState(0);
  const courses = 6;

  useEffect(() => {
    const updateAchievements = async () => {
      try {
        const completed = allTasks.filter(t => t.completed).length;
        const today = new Date().toDateString();

        // --- ACTUALIZAR RACHA ---
        const lastDate = await AsyncStorage.getItem('lastStreakDate');
        const savedStreak = await AsyncStorage.getItem('streak');
        let currentStreak = savedStreak ? parseInt(savedStreak, 10) : 0;

        if (lastDate !== today && completed > 0) {
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          if (lastDate === yesterday.toDateString()) {
            currentStreak += 1;
          } else {
            currentStreak = 1;
          }
          await AsyncStorage.setItem('lastStreakDate', today);
          await AsyncStorage.setItem('streak', currentStreak.toString());
        }

        setTasksCompleted(completed);
        setStreak(currentStreak);

        // --- CARGAR O INICIALIZAR LOGROS ---
        const saved = await AsyncStorage.getItem('achievements');
        let achs: Achievement[] = [];

        if (saved) {
          achs = JSON.parse(saved);
        } else {
          achs = [
            { id: '1', title: 'Primer Paso', description: 'Completa tu primera tarea', icon: 'Star', color: '#10B981', unlocked: false, progress: 0, maxProgress: 1 },
            { id: '2', title: 'Racha de Fuego', description: 'Mantén una racha de 3 días', icon: 'Flame', color: '#EF4444', unlocked: false, progress: 0, maxProgress: 3 },
            { id: '3', title: 'Estudiante Estelar', description: 'Completa 10 tareas', icon: 'Zap', color: '#F59E0B', unlocked: false, progress: 0, maxProgress: 10 },
            { id: '4', title: 'Maestría', description: 'Completa 50 tareas', icon: 'Trophy', color: '#8B5CF6', unlocked: false, progress: 0, maxProgress: 50 },
          ];
          await AsyncStorage.setItem('achievements', JSON.stringify(achs));
        }

        // --- CALCULAR PROGRESO Y DESBLOQUEO ---
        const updated = achs.map(ach => {
          let progress = ach.progress ?? 0;
          let unlocked = ach.unlocked;

          switch (ach.id) {
            case '1':
              progress = completed >= 1 ? 1 : 0;
              unlocked = progress >= 1;
              break;
            case '2':
              progress = currentStreak;
              unlocked = currentStreak >= 3;
              break;
            case '3':
              progress = Math.min(completed, 10);
              unlocked = completed >= 10;
              break;
            case '4':
              progress = Math.min(completed, 50);
              unlocked = completed >= 50;
              break;
          }

          return { ...ach, progress, unlocked };
        });

        // Solo guardar si hubo cambios
        if (JSON.stringify(updated) !== JSON.stringify(achs)) {
          setAchievements(updated);
          await AsyncStorage.setItem('achievements', JSON.stringify(updated));
        } else {
          setAchievements(achs);
        }

      } catch (e) {
        console.error('Error updating achievements:', e);
      }
    };

    updateAchievements();
  }, [allTasks]); // Se ejecuta cada vez que cambian las tareas

  return {
    achievements,
    tasksCompleted,
    streak,
    courses,
  };
}