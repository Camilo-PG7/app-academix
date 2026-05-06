// app/(tabs)/_layout.tsx
import { useTheme } from '@/context/ThemeContext';
import { useTasks } from '@/hooks/useTasks';
import { Tabs } from 'expo-router';
import { Calendar, CheckSquare, Home, Timer, User } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { AppState, Text } from 'react-native';

export default function TabsLayout() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  // RECARGA GLOBAL AL VOLVER DEL FONDO
  const { loadTasks } = useTasks();
  const appState = useRef(AppState.currentState);

  // CLAVE DINÁMICA PARA FORZAR REMONTAJE Y ANIMACIONES
  const [tabKey, setTabKey] = useState(Date.now().toString());

  // Recarga al volver del fondo
  useEffect(() => {
    const subscription = AppState.addEventListener('change', async (nextState) => {
      if (
        appState.current.match(/inactive|background/) &&
        nextState === 'active'
      ) {
        await loadTasks();
        setTabKey(Date.now().toString()); // Remonta al volver
      }
      appState.current = nextState;
    });

    return () => {
      subscription.remove();
    };
  }, [loadTasks]);

  // Cambiar key al cambiar de pestaña
  const handleTabChange = () => {
    setTabKey(Date.now().toString());
  };

  return (
    <Tabs
      key={tabKey} // Fuerza remontaje → animaciones nuevas
      screenListeners={{
        focus: handleTabChange, // Se ejecuta al cambiar de pestaña
      }}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#2563EB',
        tabBarInactiveTintColor: isDark ? '#94A3B8' : '#64748B',
        tabBarStyle: {
          position: 'absolute',
          bottom: 20,
          left: 20,
          right: 20,
          backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
          borderRadius: 24,
          height: 70,
          paddingBottom: 12,
          paddingTop: 12,
          borderTopWidth: 0,
          borderWidth: 1,
          borderColor: isDark ? '#334155' : '#E2E8F0',
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 10 },
          shadowOpacity: isDark ? 0.4 : 0.15,
          shadowRadius: 20,
          elevation: 10,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontFamily: 'Inter-SemiBold',
          marginTop: 4,
        },
        tabBarItemStyle: {
          paddingVertical: 4,
        },
      }}
    >
      {/* INICIO */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Inicio',
          tabBarIcon: ({ color, focused }) => (
            <Home
              color={color}
              size={focused ? 26 : 24}
              fill={focused ? color : 'transparent'}
            />
          ),
          tabBarLabel: ({ focused }) => (
            <Text
              style={{
                color: focused ? '#2563EB' : (isDark ? '#94A3B8' : '#64748B'),
                fontSize: 11,
                fontFamily: 'Inter-SemiBold',
              }}
            >
              Inicio
            </Text>
          ),
        }}
      />

      {/* TAREAS */}
      <Tabs.Screen
        name="tasks"
        options={{
          title: 'Tareas',
          tabBarIcon: ({ color, focused }) => (
            <CheckSquare
              color={color}
              size={focused ? 26 : 24}
              fill={focused ? color : 'transparent'}
            />
          ),
          tabBarLabel: ({ focused }) => (
            <Text
              style={{
                color: focused ? '#2563EB' : (isDark ? '#94A3B8' : '#64748B'),
                fontSize: 11,
                fontFamily: 'Inter-SemiBold',
              }}
            >
              Tareas
            </Text>
          ),
        }}
      />

      {/* PLANIFICACIÓN */}
      <Tabs.Screen
        name="calendar"
        options={{
          title: 'Planificación',
          tabBarIcon: ({ color, focused }) => (
            <Calendar
              color={color}
              size={focused ? 26 : 24}
              fill={focused ? color : 'transparent'}
            />
          ),
          tabBarLabel: ({ focused }) => (
            <Text
              style={{
                color: focused ? '#2563EB' : (isDark ? '#94A3B8' : '#64748B'),
                fontSize: 11,
                fontFamily: 'Inter-SemiBold',
              }}
            >
              Planificación
            </Text>
          ),
        }}
      />

      {/* FOCUS */}
      <Tabs.Screen
        name="focus"
        options={{
          title: 'Focus',
          tabBarIcon: ({ color, focused }) => (
            <Timer
              color={color}
              size={focused ? 26 : 24}
              fill={focused ? color : 'transparent'}
            />
          ),
          tabBarLabel: ({ focused }) => (
            <Text
              style={{
                color: focused ? '#2563EB' : (isDark ? '#94A3B8' : '#64748B'),
                fontSize: 11,
                fontFamily: 'Inter-SemiBold',
              }}
            >
              Focus
            </Text>
          ),
        }}
      />

      {/* PERFIL */}
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color, focused }) => (
            <User
              color={color}
              size={focused ? 26 : 24}
              fill={focused ? color : 'transparent'}
            />
          ),
          tabBarLabel: ({ focused }) => (
            <Text
              style={{
                color: focused ? '#2563EB' : (isDark ? '#94A3B8' : '#64748B'),
                fontSize: 11,
                fontFamily: 'Inter-SemiBold',
              }}
            >
              Perfil
            </Text>
          ),
        }}
      />
    </Tabs>
  );
}