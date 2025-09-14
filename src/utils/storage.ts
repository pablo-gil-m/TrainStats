/**
 * Fichero de utilidades sobre entrenamientos 
 * Contiene varias funciones (alta, edición, borrado y cálculo de diversos datos) sobre entrenamientos
 * 
 * Pablo Gil Martín - TrainStats
 */
import { Workout, WorkoutStats } from '../types/fitness';
import { 
  saveWorkoutToFirestore, 
  getWorkoutsFromFirestore, 
  deleteWorkoutFromFirestore 
} from '../services/firestoreService';
import { toast } from 'react-toastify';

export const saveWorkout = async (workout: Workout, userId?: string): Promise<void> => {
  if (userId) {
    try {
      await saveWorkoutToFirestore(workout, userId);
    } catch (error) {
      toast.error('Error al guardar entrenamientos');
    }
  }
};

export const getWorkouts = async (userId?: string): Promise<Workout[]> => {
  if (userId) {
    try {
      return await getWorkoutsFromFirestore(userId);
    } catch (error) {
      toast.error('Error al obtener entrenamientos');
    }
  }
  return [];
};

export const deleteWorkout = async (workoutId: string, userId?: string): Promise<void> => {
  if (userId) {
    try {
      await deleteWorkoutFromFirestore(workoutId);
    } catch (error) {
      toast.error('Error al eliminar entrenamiento');
    }
  }
};

export const calculateStats = (workouts: Workout[]): WorkoutStats => {
  if (workouts.length === 0) {
    return {
      totalWorkouts: 0,
      totalSets: 0,
      totalReps: 0,
      totalWeight: 0,
      averageDuration: 0
    };
  }

  const totalSets = workouts.reduce((acc, workout) => 
    acc + workout.exercises.reduce((exerciseAcc, exercise) => 
      exerciseAcc + exercise.sets.length, 0), 0);

  const totalReps = workouts.reduce((acc, workout) => 
    acc + workout.exercises.reduce((exerciseAcc, exercise) => 
      exerciseAcc + exercise.sets.reduce((setAcc, set) => setAcc + set.reps, 0), 0), 0);

  const totalWeight = workouts.reduce((acc, workout) => 
    acc + workout.exercises.reduce((exerciseAcc, exercise) => 
      exerciseAcc + exercise.sets.reduce((setAcc, set) => setAcc + (set.weight * set.reps), 0), 0), 0);

  const totalDuration = workouts.reduce((acc, workout) => acc + workout.duration, 0);

  return {
    totalWorkouts: workouts.length,
    totalSets,
    totalReps,
    totalWeight,
    averageDuration: Math.round(totalDuration / workouts.length)
  };
};