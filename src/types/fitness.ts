/**
 * Definiciones de tipos - contiene el tipado de diversas estructuras de datos de la aplicación
 * 
 * Pablo Gil Martín - TrainStats
 */

export interface Exercise {  
  firestoreId: string; 
  id: string;
  nombre: string;
  categoria: 'Compuesto' | 'Aislamiento' | 'Corporal';
  grupoMuscular: 'Pecho' | 'Espalda' | 'Piernas' | 'Hombros' | 'Brazos' | 'Core';
  descripcion: string;
}

export interface WorkoutTrackerProps {
  routineToStart?: ExerciseRoutine | null;
  onRoutineStarted?: () => void;
}

export interface ActiveWorkoutState {
  workoutName: string;
  exercises: WorkoutExercise[];
  startTime: string; 
}

export interface WorkoutSet {
  reps: number;
  weight: number;
  completed: boolean;
}

export interface WorkoutExercise {
  exerciseId: string;
  exerciseName: string;
  sets: WorkoutSet[];
}

export interface Workout {
  id?: string; 
  date: string;
  name: string;
  exercises: WorkoutExercise[];
  duration: number; 
  notes?: string;
}

export interface WorkoutStats {
  totalWorkouts: number;
  totalSets: number;
  totalReps: number;
  totalWeight: number;
  averageDuration: number;
}

export interface RoutineSet {
  reps: number;
  weight: number;
  completed?: boolean;
}

export interface RoutineExercise {
  exerciseId: string;
  exerciseName: string;
  sets: RoutineSet[];
  restTime: number; 
  notes: string;
}

export interface ExerciseRoutine {
  id?: string;
  name: string;
  description?: string;
  exercises: RoutineExercise[];
  estimatedDuration: number;
  difficulty: 'Principiante' | 'Intermedio' | 'Avanzado';
  category: string;
  createdAt: string;
  updatedAt: string;
  isPublic?: boolean;
  userId?: string;
  ownerUsername?: string;
}

export interface UserProfile {
  id: string;    
  uid: string;    
  username: string; 
  displayName: string;
  email: string;
  bio?: string;
  profilePicture?: string;
  joinedAt: string;
  following: string[];   
  followingCount: number;   
  followersCount: number;  
  stats?: {
    totalWorkouts: number;
    joinedDaysAgo: number;
  };
}