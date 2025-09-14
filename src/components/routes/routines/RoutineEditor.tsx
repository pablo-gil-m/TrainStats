/**
 * Componente funcional que renderiza el editor de rutinas
 * 
 * Pablo Gil Martín - TrainStats
 */
import { X, Target, Clock, Plus, Trash2, Minus, Save } from "lucide-react";
import { useState, useEffect, FC } from "react";
import { getAllExercises } from "../../../services/firestoreService";
import { ExerciseRoutine, Exercise, RoutineExercise } from "../../../types/fitness";
import { Bounce, toast } from "react-toastify";
import CustomButton from "../../common/Button";
import ExercisesModal from "../../common/ExerciseModal";

interface RoutineEditorProps {
  routine?: ExerciseRoutine | null;
  onSave: (routine: ExerciseRoutine) => void;
  onCancel: () => void;
  darkMode?: boolean;
}

const RoutineEditor: FC<RoutineEditorProps> = ({ routine, onSave, onCancel, darkMode }) => {
  const [name, setName] = useState('');
  const [exerciseLibrary, setExerciseLibrary] = useState<Exercise[]>([]);
  const [description, setDescription] = useState('');
  const [difficulty, setDifficulty] = useState<'Principiante' | 'Intermedio' | 'Avanzado'>('Principiante');
  const [category, setCategory] = useState('');
  const [exercises, setExercises] = useState<RoutineExercise[]>([]);
  const [showExerciseModal, setShowExerciseModal] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getAllExercises().then((firebaseExercises: Exercise[]) => {
      setExerciseLibrary(firebaseExercises);
    });
  }, []);

  useEffect(() => {
    if (routine) {
      setName(routine.name);
      setDescription(routine.description || '');
      setDifficulty(routine.difficulty);
      setCategory(routine.category);
      const sanitizedExercises = routine.exercises.map(ex => ({
          ...ex,
          notes: ex.notes || '',
          restTime: ex.restTime || 60,
      }));
      setExercises(sanitizedExercises);
    } else {
      setName('');
      setDescription('');
      setDifficulty('Principiante');
      setCategory('');
      setExercises([]);
    }
  }, [routine]);

  const updateExerciseDetail = (exerciseIndex: number, field: 'notes' | 'restTime', value: any) => {
    const newExercises = [...exercises];
    if (field === 'restTime') {
          let numericValue: number = 0
          const parsedValue = parseInt(value);
          if (!isNaN(parsedValue)) {
              numericValue = Math.max(0, Math.min(parsedValue, 999));
          }
          (newExercises[exerciseIndex] as any)[field] = numericValue;
    } else (newExercises[exerciseIndex] as any)[field] = value;
    setExercises(newExercises);
  };

  const updateSetDetail = (exerciseIndex: number, setIndex: number, field: 'reps' | 'weight', value: number) => {
      const newExercises = [...exercises];
      const newSets = [...newExercises[exerciseIndex].sets];
      let numericValue: number;

      if (field === 'weight') {
          const parsedValue = parseFloat(`${value}`);
          if (isNaN(parsedValue)) {
              numericValue = 0;
          } else {
              const clampedValue = Math.max(0, Math.min(parsedValue, 999));
              numericValue = parseFloat(clampedValue.toFixed(2));
          }
      } else {
          const parsedValue = parseInt(`${value}`, 10);
          numericValue = isNaN(parsedValue) ? 1 : Math.max(1, Math.min(parsedValue, 99));
      }

      newSets[setIndex] = { ...newSets[setIndex], [field]: numericValue };
      newExercises[exerciseIndex].sets = newSets;
      setExercises(newExercises);
  };

  const addSet = (exerciseIndex: number) => {
    const newExercises = [...exercises];
    const currentSets = newExercises[exerciseIndex].sets;
    const lastSet = currentSets.length > 0 ? currentSets[currentSets.length - 1] : { reps: 8, weight: 0 };
    newExercises[exerciseIndex].sets.push({ ...lastSet });
    setExercises(newExercises);
  };

  const removeSet = (exerciseIndex: number, setIndex: number) => {
    const newExercises = [...exercises];
    if (newExercises[exerciseIndex].sets.length > 1) {
      newExercises[exerciseIndex].sets.splice(setIndex, 1);
      setExercises(newExercises);
    } else {
      toast.warn("Un ejercicio debe tener al menos una serie.", { theme: darkMode ? 'dark' : 'light' });
    }
  };

  const removeExercise = (index: number) => {
    const newExercises = exercises.filter((_, i) => i !== index);
    setExercises(newExercises);
  };

  const calculateEstimatedDuration = () => {
    return exercises.reduce((total, exercise) => {
      const numSets = exercise.sets.length;
      if (numSets === 0) return total;
      const exerciseTime = numSets * 30;
      const restTime = (numSets - 1) * (exercise.restTime || 60);
      return total + (exerciseTime + restTime);
    }, 0) / 60;
  };

  const handleSave = async () => {
    if (!name.trim() || exercises.length === 0) {
      toast.error('Añade un nombre y como mínimo un ejercicio', {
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
      return;
    }

    setSaving(true);
    try {
      const routineToSave: ExerciseRoutine = {
        name: name.trim(),
        description: description.trim(),
        difficulty,
        category: category || 'General',
        exercises,
        estimatedDuration: Math.round(calculateEstimatedDuration()),
        createdAt: routine?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isPublic: false
      };

      if (routine?.id) routineToSave.id = routine.id;

      await onSave(routineToSave);
    } catch (error) {
      toast.error('Error guardando rutina. Inténtalo de nuevo más adelante.', {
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
  const renderExerciseItem = (exercise: Exercise) => (
    <>
      <div className={`font-medium ${darkMode ? 'text-gray-200' : 'text-gray-900'}`}>{exercise.nombre}</div>
      <div className={`text-xs md:text-sm ${darkMode ? 'text-orange-400' : 'text-blue-600'}`}>
        {exercise.grupoMuscular} • {exercise.categoria}
      </div>
    </>
  );
  
  const handleAddExercises = (selectedExercises: Exercise[]) => {
    const newExercises = selectedExercises.map(exercise => ({
      id: crypto.randomUUID(), 
      exerciseId: exercise.id,
      exerciseName: exercise.nombre,
      sets: [
        { reps: 10, weight: 0 },
        { reps: 10, weight: 0 },
        { reps: 10, weight: 0 },
      ],
      restTime: 60,
      notes: ''
    }));

    setExercises(prev => [...prev, ...newExercises]);
  };


  const availableExercises = exerciseLibrary.filter(
    libExercise => !exercises.some(e => e.exerciseId === libExercise.id)
  );


  return (
    <div className={`${darkMode ? 'bg-gray-900' : 'bg-gray-50'} min-h-screen`}>
      <div className="max-w-4xl mx-auto px-4 py-4 md:py-8">
        <div className="mb-6 md:mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className={`text-2xl md:text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'} mb-2`}>
                {routine ? 'Editar Rutina' : 'Crear Nueva Rutina'}
              </h1>
              <p className={`${darkMode ? 'text-gray-400' : 'text-gray-600'} text-sm md:text-base`}>Diseña tu plantilla de entrenamiento perfecta</p>
            </div>
            <CustomButton accent="" onClick={onCancel} className={`p-2 rounded-full !bg-transparent ${darkMode ? 'text-gray-400 hover:bg-gray-700' : 'text-gray-500 hover:bg-gray-200'}`}>
              <X className="h-6 w-6" />
            </CustomButton>
          </div>
        </div>

        <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'} p-4 md:p-6 rounded-xl shadow-md border mb-6`}>
          <h2 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-gray-900'} mb-4`}>Información Básica</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className={`block text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-2`}>Nombre de la Rutina *</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="p. ej., 'Día de Fuerza - Tren Superior'" className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'border-gray-300'}`} />
            </div>
            <div>
              <label className={`block text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-2`}>Categoría</label>
              <input type="text" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="p. ej., Empuje, Tirón, Pierna" className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'border-gray-300'}`} />
            </div>
          </div>
          <div className="mb-4">
            <label className={`block text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-2`}>Descripción</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe tu rutina..." rows={3} className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'border-gray-300'}`} />
          </div>
          <div>
            <label className={`block text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-2`}>Nivel de Dificultad</label>
            <select value={difficulty} onChange={(e) => setDifficulty(e.target.value as 'Principiante' | 'Intermedio' | 'Avanzado')} className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'border-gray-300'}`}>
              <option value="Principiante">Principiante</option>
              <option value="Intermedio">Intermedio</option>
              <option value="Avanzado">Avanzado</option>
            </select>
          </div>
          {exercises.length > 0 && (
            <div className={`mt-4 p-4 rounded-lg ${darkMode ? 'bg-orange-900/50' : 'bg-blue-50'}`}>
              <div className="flex items-center space-x-4 text-sm">
                <span className="flex items-center"><Target className={`h-4 w-4 mr-1 ${darkMode ? 'text-orange-400' : 'text-blue-600'}`} /><strong>{exercises.length}</strong>&nbsp;ejercicios</span>
                <span className="flex items-center"><Clock className={`h-4 w-4 mr-1 ${darkMode ? 'text-orange-400' : 'text-blue-600'}`} />~<strong>{Math.round(calculateEstimatedDuration())}</strong>&nbsp;minutos</span>
              </div>
            </div>
          )}
        </div>

        <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'} p-4 md:p-6 rounded-xl shadow-md border mb-6`}>
          <div className="flex items-center justify-between mb-4">
            <h2 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Ejercicios</h2>
            <CustomButton accent="primary" onClick={() => setShowExerciseModal(true)}>
              <Plus className="h-4 w-4 mr-2" />Añadir Ejercicio
            </CustomButton>
          </div>

          {exercises.length === 0 ? (
            <div className={`text-center py-8 border-2 border-dashed rounded-lg ${darkMode ? 'border-gray-700' : 'border-gray-300'}`}>
              <Target className={`h-12 w-12 ${darkMode ? 'text-gray-600' : 'text-gray-300'} mx-auto mb-4`} />
              <p className={`${darkMode ? 'text-gray-400' : 'text-gray-500'} mb-2`}>Aún no hay ejercicios añadidos</p>
              <p className={`text-sm ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Haz clic en "Añadir Ejercicio" para empezar</p>
            </div>
          )  : (
            <div className="space-y-4">
               {exercises.map((exercise, exIndex) => (
                <div key={exIndex} className={`border rounded-lg p-4 ${darkMode ? 'border-gray-700 bg-gray-700/20' : 'border-gray-200 bg-gray-50/50'}`}>
                  <div className="flex items-start justify-between mb-3">
                    <h3 className={`font-semibold text-lg ${darkMode ? 'text-gray-100' : 'text-gray-900'}`}>{exercise.exerciseName}</h3>
                    <CustomButton accent="" onClick={() => removeExercise(exIndex)} className={`p-1 rounded-full !bg-transparent ${darkMode ? 'text-red-400 hover:bg-red-900/50' : 'text-red-500 hover:bg-red-100'}`}>
                      <Trash2 className="h-5 w-5" />
                    </CustomButton>
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="grid grid-cols-12 gap-2 text-xs font-medium px-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}">
                        <div className="col-span-2">Serie</div>
                        <div className="col-span-4">Reps</div>
                        <div className="col-span-4">Peso (kg)</div>
                        <div className="col-span-2"></div>
                    </div>
                    {exercise.sets.map((set, setIndex) => (
                      <div key={setIndex} className="grid grid-cols-12 gap-2 items-center">
                        <div className={`col-span-2 pl-2 font-medium py-2 rounded-l-md ${darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
                            {setIndex + 1}
                        </div>
                        <input type="number" value={set.reps} onChange={(e) => updateSetDetail(exIndex, setIndex, 'reps', parseInt(e.target.value))} className={`col-span-4 w-full p-2 border text-center focus:ring-2 focus:ring-orange-500 focus:border-transparent ${darkMode ? 'bg-gray-900 border-gray-600 text-white' : 'border-gray-300'}`} min="1" max="99"/>
                        <input type="number" value={set.weight} step="0.25" onChange={(e) => updateSetDetail(exIndex, setIndex, 'weight', parseFloat(e.target.value))} className={`col-span-4 w-full p-2 border text-center focus:ring-2 focus:ring-orange-500 focus:border-transparent ${darkMode ? 'bg-gray-900 border-gray-600 text-white' : 'border-gray-300'}`} min="0" max="999"/>
                        <div className="col-span-2 text-right pr-1">
                            <CustomButton accent="" onClick={() => removeSet(exIndex, setIndex)} className={`p-1 rounded-full disabled:opacity-50 !bg-transparent ${darkMode ? 'text-red-400 hover:bg-red-900/50' : 'text-red-500 hover:bg-red-100'}`} disabled={exercise.sets.length <= 1}>
                                <Minus className="h-4 w-4" />
                            </CustomButton>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  <CustomButton accent="" onClick={() => addSet(exIndex)} className={`w-full text-center py-2 text-sm font-semibold rounded-md transition-colors ${darkMode ? 'text-orange-300 bg-orange-900/50 hover:bg-orange-800/60' : 'text-blue-600 bg-blue-100 hover:bg-blue-200'}`}>
                    Añadir Serie
                  </CustomButton>

                  <hr className={`my-4 ${darkMode ? 'border-gray-700' : ''}`}/>

                  <div className="grid md:grid-cols-2 gap-4">
                      <div>
                          <label className={`block text-xs font-medium ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-1`}>Descanso (seg)</label>
                          <input type="number" value={exercise.restTime} onChange={(e) => updateExerciseDetail(exIndex, 'restTime', parseInt(e.target.value) || 0)} className={`w-full p-2 border rounded focus:ring-2 focus:ring-orange-500 focus:border-transparent ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'border-gray-300'}`} min="0" max="600" step="15"/>
                      </div>
                      <div>
                          <label className={`block text-xs font-medium ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-1`}>Notas</label>
                          <input type="text" value={exercise.notes} onChange={(e) => updateExerciseDetail(exIndex, 'notes', e.target.value)} placeholder="p. ej., 'Concéntrate en la técnica'" className={`w-full p-2 border rounded focus:ring-2 focus:ring-orange-500 focus:border-transparent ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'border-gray-300'}`}/>
                      </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>


        <div className="flex space-x-4">
          <CustomButton accent="primary" onClick={handleSave} disabled={saving || !name.trim() || exercises.length === 0}>
            {saving ? (<div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>) : (<Save className="h-5 w-5 mr-2" />)}
            {saving ? 'Guardando...' : 'Guardar Rutina'}
          </CustomButton>
          <CustomButton accent="" className="hover:text-orange-500" onClick={onCancel}>
            Cancelar
          </CustomButton>
        </div>

      <ExercisesModal
        isOpen={showExerciseModal}
        onClose={() => setShowExerciseModal(false)}
        title="Seleccionar un Ejercicio"
        items={availableExercises}
        onConfirm={handleAddExercises}
        renderItem={renderExerciseItem}
        searchKeys={['nombre', 'grupoMuscular', 'categoria']}
        darkMode={darkMode}
        searchPlaceholder="Buscar por nombre, músculo..."
      />
      </div>
    </div>
  );
};

export default RoutineEditor;