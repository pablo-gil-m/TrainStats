/**
 * Fichero de utilidades sobre rutinas 
 * Contiene varias funciones (alta, edición, borrado y duplicado) sobre rutinas
 * 
 * Pablo Gil Martín - TrainStats
 */

import { ExerciseRoutine } from '../types/fitness';
import { 
  getRoutinesFromFirestore, 
  deleteRoutineFromFirestore 
} from '../services/firestoreService';
import { toast } from 'react-toastify';

export const getRoutines = async (userId?: string): Promise<ExerciseRoutine[]> => {
  if (userId) {
    try {
      return await getRoutinesFromFirestore(userId);
    } catch (error) {
      toast.error('Error al obtener rutinas');
      return [];
    }
  } else {
    return [];
  }
};

export const deleteRoutine = async (routineId: string, userId?: string): Promise<void> => {
  if (userId) {
    try {
      await deleteRoutineFromFirestore(routineId);
    } catch (error) {
      toast.error('Error al eliminar rutinas');
    }
  } else {
  }
};

export const duplicateRoutine = (routine: ExerciseRoutine): ExerciseRoutine => {
  delete routine.id;
  return {
    ...routine,
    name: `${routine.name} (Copia)`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
};