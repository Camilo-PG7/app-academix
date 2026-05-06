// hooks/useCourses.ts
import { useState } from 'react';

interface Course {
  id: string;
  title: string;
  description: string;
  instructor: string;
  progress: number; // 0-100%
  color: string; // Para UI
}

export function useCourses() {
  const [courses, setCourses] = useState<Course[]>([
    {
      id: '1',
      title: 'Programación III',
      description: 'Desarrollo de aplicaciones web con React Native',
      instructor: 'Prof. Juan Pérez',
      progress: 75,
      color: '#10B981',
    },
    {
      id: '2',
      title: 'Base de Datos',
      description: 'Diseño y administración de bases de datos relacionales',
      instructor: 'Prof. María Gómez',
      progress: 45,
      color: '#F59E0B',
    },
    {
      id: '3',
      title: 'Redes de Computadores',
      description: 'Fundamentos de redes y protocolos TCP/IP',
      instructor: 'Prof. Carlos López',
      progress: 60,
      color: '#EF4444',
    },
    {
      id: '4',
      title: 'Matemáticas Discretas',
      description: 'Lógica, grafos y teoría de conjuntos',
      instructor: 'Prof. Ana Rodríguez',
      progress: 30,
      color: '#8B5CF6',
    },
    {
      id: '5',
      title: 'Inglés Técnico',
      description: 'Comunicación técnica en inglés para ingenieros',
      instructor: 'Prof. David Martínez',
      progress: 85,
      color: '#3B82F6',
    },
    {
      id: '6',
      title: 'Proyecto Integrador',
      description: 'Desarrollo de proyecto final de semestre',
      instructor: 'Prof. Laura Sánchez',
      progress: 20,
      color: '#06B6D4',
    },
  ]);

  const addProgress = (courseId: string, amount: number) => {
    setCourses(prev =>
      prev.map(course =>
        course.id === courseId
          ? { ...course, progress: Math.min(100, course.progress + amount) }
          : course
      )
    );
  };

  const updateCourse = (courseId: string, updates: Partial<Course>) => {
    setCourses(prev =>
      prev.map(course =>
        course.id === courseId
          ? { ...course, ...updates }
          : course
      )
    );
  };

  const deleteCourse = (courseId: string) => {
    setCourses(prev => prev.filter(course => course.id !== courseId));
  };

  return {
    courses,
    activeCourses: courses.length,
    addProgress,
    updateCourse,   // ← Ahora disponible
    deleteCourse,   // ← Ahora disponible
  };
}