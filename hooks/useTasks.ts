// hooks/useTasks.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

interface Task {
  id: string;
  title: string;
  priority: 'urgent' | 'important' | 'optional';
  due: string;
  completed?: boolean;
}

// ESTADO GLOBAL (único para toda la app)
let globalTasks: Task[] = [];
const listeners = new Set<() => void>();

// Emitir cambios a todas las pestañas
const emitChange = () => {
  listeners.forEach(listener => listener());
};

// Cargar tareas
const loadTasks = async (): Promise<Task[]> => {
  try {
    const saved = await AsyncStorage.getItem('tasks');
    if (saved) {
      globalTasks = JSON.parse(saved);
    } else {
      globalTasks = [];
    }
  } catch (e) {
    console.error('Error loading tasks:', e);
    globalTasks = [];
  }
  emitChange();
  return globalTasks;
};

// Guardar tareas
const saveTasks = async (newTasks: Task[]) => {
  try {
    await AsyncStorage.setItem('tasks', JSON.stringify(newTasks));
    globalTasks = newTasks;
    emitChange();
  } catch (e) {
    console.error('Error saving tasks:', e);
  }
};

// Hook global
export function useTasks() {
  const tasks = useSyncExternalStore(
    (callback) => {
      listeners.add(callback);
      return () => {
        listeners.delete(callback);
      };
    },
    () => globalTasks // snapshot
  );

  const addTask = (task: Omit<Task, 'completed'>) => {
    const newTask: Task = { ...task, completed: false };
    saveTasks([...globalTasks, newTask]);
  };

  const completeTask = async (taskId: string) => {
    const newTasks = globalTasks.map(t =>
      t.id === taskId ? { ...t, completed: true } : t
    );
    await saveTasks(newTasks);
  };

  const editTask = async (taskId: string, updates: Partial<Task>) => {
    const newTasks = globalTasks.map(t =>
      t.id === taskId ? { ...t, ...updates } : t
    );
    await saveTasks(newTasks);
  };

  const deleteTask = async (taskId: string) => {
    const newTasks = globalTasks.filter(t => t.id !== taskId);
    await saveTasks(newTasks);
  };

  // Cargar al inicio
  if (globalTasks.length === 0) {
    loadTasks();
  }

  return {
    tasks: tasks.filter(t => !t.completed),
    allTasks: tasks,
    addTask,
    completeTask,
    editTask,
    deleteTask,
    loadTasks,
  };
}