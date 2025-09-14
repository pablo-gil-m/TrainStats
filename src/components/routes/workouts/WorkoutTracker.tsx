/**
 * Componente funcional que renderiza el registro de una sesión de entrenamiento
 * 
 * Pablo Gil Martín - TrainStats
 */
import { FC, useEffect, useState } from 'react';
import { Plus, Minus, Save, Timer, X, BookOpen, Trash2, AlertTriangle } from 'lucide-react';
import { saveWorkout } from '../../../utils/storage';
import { Workout, WorkoutExercise, ExerciseRoutine, Exercise, RoutineSet, WorkoutTrackerProps } from '../../../types/fitness';
import { useAuth } from '../../../contexts/AuthContext';
import { getAllExercises } from '../../../services/firestoreService';
import { Bounce, toast } from 'react-toastify';
import CustomButton from '../../common/Button';
import ExercisesModal from '../../common/ExerciseModal';

interface ActiveWorkoutState {
  workoutName: string;
  exercises: WorkoutExercise[];
  startTime: string; 
}

const WORKOUT_SESSION_KEY = 'activeWorkout'; 

const WorkoutTracker: FC<WorkoutTrackerProps> = ({ routineToStart, onRoutineStarted }) => {
  const { darkMode, currentUser } = useAuth();
  const [exerciseLibrary, setExerciseLibrary] = useState<Exercise[]>([]);
  const [workoutName, setWorkoutName] = useState('');
  const [exercises, setExercises] = useState<WorkoutExercise[]>([]);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [showExerciseModal, setShowExerciseModal] = useState(false);
  const [showDiscardModal, setShowDiscardModal] = useState(false);
  const [timer, setTimer] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getAllExercises().then((firebaseExercises: Exercise[]) => {
      setExerciseLibrary(firebaseExercises);
    })
  }, []);
    
  useEffect(() => {
    try {
      const savedWorkoutJSON = sessionStorage.getItem(WORKOUT_SESSION_KEY);
      if (savedWorkoutJSON) {
        const savedWorkout: ActiveWorkoutState = JSON.parse(savedWorkoutJSON);
        setWorkoutName(savedWorkout.workoutName);
        setExercises(savedWorkout.exercises);
        const savedStartTime = new Date(savedWorkout.startTime);
        setStartTime(savedStartTime);
        setIsTimerRunning(true);
      }
    } catch (error) {
      console.error("Error al recuperar el entrenamiento de la sesión:", error);
      sessionStorage.removeItem(WORKOUT_SESSION_KEY);
    }
  }, []); 

  useEffect(() => {
    if (startTime) {
      const activeWorkout: ActiveWorkoutState = {
        workoutName,
        exercises,
        startTime: startTime.toISOString(),
      };
      sessionStorage.setItem(WORKOUT_SESSION_KEY, JSON.stringify(activeWorkout));
    } else {
      sessionStorage.removeItem(WORKOUT_SESSION_KEY);
    }
  }, [workoutName, exercises, startTime]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isTimerRunning && startTime) {
      interval = setInterval(() => {
        setTimer(Math.floor((Date.now() - startTime.getTime()) / 1000));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, startTime]);

  useEffect(() => {
    if (routineToStart) {
      if(!startTime) {
        startWorkoutFromRoutine(routineToStart);
        onRoutineStarted?.();
      }
    }
  }, [routineToStart]);

  const startWorkout = () => {
    const now = new Date();
    setStartTime(now);
    setIsTimerRunning(true);
    if (!workoutName) {
      setWorkoutName(`Entrenamiento ${new Date().toLocaleDateString()}`);
    }
  };

  const startWorkoutFromRoutine = (routine: ExerciseRoutine) => {
    const now = new Date();
    setStartTime(now);
    setIsTimerRunning(true);
    setWorkoutName(routine.name);
    
    const workoutExercises: WorkoutExercise[] = routine.exercises.map(routineExercise => ({
      exerciseId: routineExercise.exerciseId,
      exerciseName: routineExercise.exerciseName,
      sets: routineExercise.sets.map((elem: RoutineSet) => ({
        reps: elem.reps,
        weight: elem.weight || 0,
        completed: false
      })),
    }));
    
    setExercises(workoutExercises);
  };
  
  const handleAddExercises = (selectedExercises: Exercise[]) => {
    if (!startTime) {
        startWorkout();
    }

    const newExercises: WorkoutExercise[] = selectedExercises.map(exercise => ({
        exerciseId: exercise.id,
        exerciseName: exercise.nombre,
        sets: [{ reps: 10, weight: 0, completed: false }]
    }));
    
    setExercises(prev => [...prev, ...newExercises]);
  };

  const handleConfirmDiscard = () => {
    setWorkoutName('');
    setExercises([]);
    setStartTime(null);
    setIsTimerRunning(false);
    setTimer(0);
    setShowDiscardModal(false);
    toast.info('Entrenamiento descartado', {
      position: "top-right",
      autoClose: 3000,
      hideProgressBar: false,
      closeOnClick: false,
      pauseOnHover: true,
      draggable: true,
      progress: undefined,
      theme: darkMode ? "dark" : "light",
      transition: Bounce,
    });
  };

  const saveCurrentWorkout = async () => {
    if (!startTime || exercises.length === 0) return;

    setSaving(true);
    try {
      const workout: Workout = {
        date: startTime.toISOString(),
        name: workoutName,
        exercises,
        duration: Math.floor(timer / 60),
        notes: ''
      };

      await saveWorkout(workout, currentUser?.uid);
      
      setWorkoutName('');
      setExercises([]);
      setStartTime(null); 
      setIsTimerRunning(false);
      setTimer(0);
      
      toast.success('Entrenamiento guardado correctamente', {
        position: "top-right",
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: false,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: darkMode ? "dark" : "light",
        transition: Bounce,
      });    
    } catch (error) {
      toast.error('No se pudo guardar el entrenamiento. Inténtelo de nuevo más adelante', {
        position: "top-right",
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: false,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: darkMode ? "dark" : "light",
        transition: Bounce,
      });
    } finally {
      setSaving(false);
    }
  };
  
  const addSet = (exerciseIndex: number) => {
    const newExercises = [...exercises];
    const lastSet = newExercises[exerciseIndex].sets[newExercises[exerciseIndex].sets.length - 1];
    newExercises[exerciseIndex].sets.push({
      reps: lastSet.reps,
      weight: lastSet.weight,
      completed: false
    });
    setExercises(newExercises);
  };
  const removeSet = (exerciseIndex: number, setIndex: number) => {
    const newExercises = [...exercises];
    newExercises[exerciseIndex].sets.splice(setIndex, 1);
    setExercises(newExercises);
  };
  const updateSet = (exerciseIndex: number, setIndex: number, field: 'reps' | 'weight', value: number) => {
    const newExercises = [...exercises];
    newExercises[exerciseIndex].sets[setIndex][field] = value;
    setExercises(newExercises);
  };
  const toggleSetComplete = (exerciseIndex: number, setIndex: number) => {
    const newExercises = [...exercises];
    newExercises[exerciseIndex].sets[setIndex].completed = !newExercises[exerciseIndex].sets[setIndex].completed;
    setExercises(newExercises);
  };

  const removeExercise = (exerciseIndex: number) => {
    const newExercises = exercises.filter((_, index) => index !== exerciseIndex);
    setExercises(newExercises);
  };
  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };
  const renderExerciseItem = (exercise: Exercise) => (
    <>
      <div className={`font-medium ${darkMode ? 'text-gray-200' : 'text-gray-900'}`}>{exercise.nombre}</div>
      <div className={`text-xs md:text-sm ${darkMode ? 'text-orange-400' : 'text-blue-600'}`}>
        {exercise.grupoMuscular} • {exercise.categoria}
      </div>
    </>
  );

  const availableExercises = exerciseLibrary.filter(
    libExercise => !exercises.some(e => e.exerciseId === libExercise.id)
  );

  return (
    <div className="px-4 py-4 md:py-8 max-w-4xl mx-auto">
      <div className="mb-6 md:mb-8">
        <h1 className={`text-2xl md:text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'} mb-4`}>Registro de entrenamientos</h1>
        
        {!startTime ? (
          <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'} p-4 md:p-6 rounded-xl shadow-md border`}>
            <div className="mb-4">
              <label className={`block text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-2`}>
                Nombre del entrenamiento
              </label>
              <input
                type="text"
                value={workoutName}
                onChange={(e) => setWorkoutName(e.target.value)}
                placeholder="Escribe el nombre del entrenamiento"
                className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-base ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'border-gray-300'}`}
              />
            </div>
            <CustomButton accent="primary" onClick={startWorkout} className="w-full">
              <Timer className="h-5 w-5 mr-2" />
              Comenzar entrenamiento
            </CustomButton>
          </div>
        ) : (
          <>
            <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'} p-4 md:p-6 rounded-xl shadow-md border mb-4 md:mb-6 sticky top-16 md:top-0 z-30`}>
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <h2 className={`text-lg md:text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'} truncate`}>{workoutName}</h2>
                  <p className={`text-sm md:text-base ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Duración: {formatTime(timer)}</p>
                  {routineToStart && (
                    <div className={`flex items-center mt-1 text-sm ${darkMode ? 'text-orange-400' : 'text-orange-600'}`}>
                      <BookOpen className="h-4 w-4 mr-1" />
                      From routine: {routineToStart.name}
                    </div>
                  )}
                </div>
                <div className="flex items-center space-x-2 md:space-x-3 ml-4">
                  <CustomButton 
                    accent=""
                    onClick={() => setShowDiscardModal(true)}
                    className="bg-transparent text-red-500 hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4 mx-2" />
                    Descartar entrenamiento
                  </CustomButton>
                  <CustomButton accent="" className={`${darkMode ? 'text-orange-500 hover:text-orange-400' : 'text-orange-600 hover:text-orange-700'} bg-transparent`} onClick={() => setShowExerciseModal(true)}>
                    <Plus className="h-4 w-4 mr-1 md:mr-2" />
                    <span className="hidden sm:inline">Añadir ejercicio</span>
                  </CustomButton>
                  {exercises.length > 0 && (
                     <CustomButton accent="" className={`${darkMode ? 'bg-green-500 hover:bg-green-400 text-black' : 'bg-green-700 hover:bg-green-800'}`} onClick={saveCurrentWorkout} disabled={saving}>
                      {saving ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-1 md:mr-2"></div>
                      ) : (
                        <Save className="h-4 w-4 mr-1 md:mr-2" />
                      )}
                      <span className="hidden sm:inline">{saving ? 'Guardando...' : 'Guardar'}</span>
                    </CustomButton>
                  )}
                </div>
              </div>
            </div>
            <div className="space-y-4 md:space-y-6">
              {exercises.map((exercise, exerciseIndex) => (
                <div key={exerciseIndex} className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'} p-4 md:p-6 rounded-xl shadow-md border`}>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className={`text-base md:text-lg font-semibold ${darkMode ? 'text-white' : 'text-gray-900'} flex-1 min-w-0 pr-2`}>{exercise.exerciseName}</h3>
                    <CustomButton accent="" onClick={() => removeExercise(exerciseIndex)} className="text-red-500 hover:text-red-700 p-1 flex-shrink-0 !bg-transparent">
                      <X className="h-5 w-5" />
                    </CustomButton>
                  </div>

                  <div className="space-y-3">
                    {exercise.sets.map((set, setIndex) => (
                      <div key={setIndex} className={`flex items-center space-x-2 md:space-x-3 p-3 rounded-lg ${darkMode ? 'bg-gray-700/50' : 'bg-gray-50'}`}>
                        <span className={`text-xs md:text-sm font-medium ${darkMode ? 'text-gray-400' : 'text-gray-600'} w-8 md:w-12 flex-shrink-0`}>
                          {setIndex + 1}
                        </span>
                        
                        <div className="flex items-center space-x-1 md:space-x-2">
                          <input
                            type="number"
                            value={set.reps}
                            min={0}
                            max={99}
                            inputMode="numeric"
                            onChange={(e) => {
                              const value = e.target.value;
                              const repsValue = parseInt(value, 10);
                              updateSet(exerciseIndex, setIndex, 'reps', isNaN(repsValue) ? 0 : repsValue);
                            }}
                            className={`w-12 md:w-16 p-1 md:p-2 border rounded text-center text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent ${darkMode ? 'bg-gray-600 border-gray-500 text-white' : 'border-gray-300'}`}
                            placeholder="0"
                          />
                          <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>reps</span>
                        </div>

                        <div className="flex items-center space-x-1 md:space-x-2">
                          <input
                            type="number"
                            min={0}
                            max={999}
                            inputMode="decimal"
                            step="0.25"
                            value={set.weight}
                            onChange={(e) => {
                              const value = e.target.value;
                              let weightValue = parseFloat(value);
                              if (weightValue < 0) weightValue = 0;
                              if (weightValue > 999) weightValue = 999;
                              updateSet(exerciseIndex, setIndex, 'weight', isNaN(weightValue) ? 0 : weightValue);
                            }}
                            className={`w-14 md:w-20 p-1 md:p-2 border rounded text-center text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent ${darkMode ? 'bg-gray-600 border-gray-500 text-white' : 'border-gray-300'}`}
                            placeholder="0"
                          />
                          <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>kg</span>
                        </div>

                        <CustomButton
                          accent=""
                          onClick={() => toggleSetComplete(exerciseIndex, setIndex)}
                          className={`px-2 md:px-3 py-1 rounded text-xs md:text-sm font-medium transition-colors flex-shrink-0 ${
                            set.completed
                              ? darkMode ? 'bg-green-600 text-green-300 hover:bg-gray-500/50' : 'bg-green-100 text-green-800 hover:bg-green-200'
                              : darkMode ? 'bg-gray-600 text-gray-300 hover:bg-green-500/50' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                        >
                          {set.completed ? '✓' : '○'}
                        </CustomButton>

                        {exercise.sets.length > 1 && (
                          <CustomButton accent="" onClick={() => removeSet(exerciseIndex, setIndex)} className="px-2 md:px-3 py-1 rounded text-xs font-medium transition-colors flex-shrink-0 bg-red-500 hover:text-red-700">
                            <Minus className="h-3 w-3 md:h-4 md:w-4" />
                          </CustomButton>
                        )}
                      </div>
                    ))}
                  </div>

                  <CustomButton accent="" onClick={() => addSet(exerciseIndex)} className={`mt-3 w-full py-2 md:py-3 border-2 border-dashed rounded-lg transition-colors flex items-center justify-center text-sm md:text-base !bg-transparent ${darkMode ? 'border-gray-600 text-gray-400 hover:border-orange-500 hover:text-orange-400' : 'border-gray-300 text-gray-600 hover:border-orange-400 hover:text-orange-600'}`}>
                    <Plus className="h-4 w-4 mr-2" />
                    Añadir serie
                  </CustomButton>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
      {showDiscardModal && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center p-4 z-50">
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-xl w-full max-w-md`}>
            <div className="p-6 text-center">
              <div className={`mx-auto flex items-center justify-center h-12 w-12 rounded-full ${darkMode ? 'bg-red-900/50' : 'bg-red-100'}`}>
                <AlertTriangle className="h-6 w-6 text-red-500" />
              </div>
              <h3 className={`text-lg font-semibold mt-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                ¿Descartar entrenamiento?
              </h3>
              <p className={`text-sm mt-2 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                Perderás todo el progreso que no hayas guardado. Esta acción no se puede deshacer.
              </p>
            </div>
            <div className={`grid grid-cols-2 gap-4 px-6 pb-6 rounded-b-xl ${darkMode ? 'text-white' : 'text-black'}`}>
              <CustomButton accent="" className=" bg-transparent hover:text-red-500" onClick={() => setShowDiscardModal(false)}>
                Cancelar
              </CustomButton>
              <CustomButton accent="primary" onClick={handleConfirmDiscard} className="!bg-red-600 hover:!bg-red-700">
                Sí, descartar
              </CustomButton>
            </div>
          </div>
        </div>
      )}
      <ExercisesModal
        isOpen={showExerciseModal}
        onClose={() => setShowExerciseModal(false)}
        title="Añadir Ejercicios al Entrenamiento"
        items={availableExercises}
        onConfirm={handleAddExercises}
        renderItem={renderExerciseItem}
        searchKeys={['nombre', 'grupoMuscular', 'categoria']}
        darkMode={darkMode}
        searchPlaceholder="Buscar por nombre, músculo..."
      />
    </div>
  );
};

export default WorkoutTracker;