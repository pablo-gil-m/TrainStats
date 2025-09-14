/**
 * Componente funcional que renderiza el historial de entrenamientos
 * 
 * Pablo Gil Martín - TrainStats
 */
import { useState, useEffect, FC } from 'react';
import { Calendar, Clock, Target, Weight, Trash2, Eye, Filter, AlertTriangle } from 'lucide-react';
import { getWorkouts, deleteWorkout } from '../../../utils/storage';
import { Workout } from '../../../types/fitness';
import { useAuth } from '../../../contexts/AuthContext';
import { Bounce, toast } from 'react-toastify';
import CustomButton from '../../common/Button';

const WorkoutHistory: FC = () => {
  const { currentUser, darkMode } = useAuth();
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [selectedWorkout, setSelectedWorkout] = useState<Workout | null>(null);
  const [filterMuscleGroup, setFilterMuscleGroup] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'date' | 'duration' | 'name'>('date');
  const [loading, setLoading] = useState(true);
  const [showDeleteModal, setShowDeleteModal] = useState<string | null>(null);

  useEffect(() => {
    loadWorkouts();
  }, [currentUser]);

  const loadWorkouts = async () => {
    try {
      setLoading(true);
      const allWorkouts = await getWorkouts(currentUser?.uid);
      setWorkouts(allWorkouts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    } catch (error) {
      console.error('Error al cargar entrenamientos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!showDeleteModal) return;
    try {
      await deleteWorkout(showDeleteModal, currentUser?.uid);
      await loadWorkouts();
      if (selectedWorkout?.id === showDeleteModal) {
        setSelectedWorkout(null);
      }
      toast.success('Entrenamiento borrado correctamente', { theme: darkMode ? 'dark' : 'light' });
    } catch (error) {
      console.error('Error al borrar entrenamiento:', error);
      toast.error('No se pudo borrar el entrenamiento. Inténtalo de nuevo.', { theme: darkMode ? 'dark' : 'light' });
    } finally {
      setShowDeleteModal(null);
    }
  };

  const getMuscleGroups = () => {
    const groups = new Set<string>();
    workouts.forEach(workout => {
      workout.exercises.forEach(exercise => {
        const name = exercise.exerciseName.toLowerCase();
        if (name.includes('chest') || name.includes('bench') || name.includes('push')) groups.add('Chest');
        else if (name.includes('back') || name.includes('pull') || name.includes('row')) groups.add('Back');
        else if (name.includes('leg') || name.includes('squat') || name.includes('deadlift')) groups.add('Legs');
        else if (name.includes('shoulder') || name.includes('press')) groups.add('Shoulders');
        else if (name.includes('arm') || name.includes('curl') || name.includes('tricep')) groups.add('Arms');
      });
    });
    return Array.from(groups);
  };
  
  const muscleGroupTranslations: { [key: string]: string } = {
    'Chest': 'Pecho', 'Back': 'Espalda', 'Legs': 'Piernas', 'Shoulders': 'Hombros', 'Arms': 'Brazos'
  };

  const filteredWorkouts = workouts.filter(workout => {
    if (filterMuscleGroup === 'all') return true;
    return workout.exercises.some(ex => ex.exerciseName.toLowerCase().includes(filterMuscleGroup.toLowerCase()));
  });

  const sortedWorkouts = [...filteredWorkouts].sort((a, b) => {
    switch (sortBy) {
      case 'date': return new Date(b.date).getTime() - new Date(a.date).getTime();
      case 'duration': return b.duration - a.duration;
      case 'name': return a.name.localeCompare(b.name);
      default: return 0;
    }
  });

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center py-12">
          <div className={`animate-spin rounded-full h-12 w-12 border-b-2 ${darkMode ? 'border-orange-500' : 'border-blue-600'} mx-auto`}></div>
          <p className={`${darkMode ? 'text-gray-400' : 'text-gray-500'} mt-4`}>Cargando historial de entrenamientos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'} mb-2`}>Historial de Entrenamientos</h1>
        <p className={`${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>Revisa y gestiona tus entrenamientos pasados</p>
      </div>

      <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'} p-6 rounded-xl shadow-md border mb-6`}>
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center space-x-2">
            <Filter className={`h-5 w-5 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`} />
            <select
              value={filterMuscleGroup}
              onChange={(e) => setFilterMuscleGroup(e.target.value)}
              className={`border rounded-lg px-3 py-2 focus:ring-2 ${darkMode ? 'bg-gray-700 border-gray-600 text-white focus:ring-orange-500' : 'border-gray-300 focus:ring-blue-500'}`}
            >
              <option value="all">Todos los Grupos Musculares</option>
              {getMuscleGroups().map(group => (
                <option key={group} value={group}>{muscleGroupTranslations[group] || group}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center space-x-2">
            <span className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>Ordenar por:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'date' | 'duration' | 'name')}
              className={`border rounded-lg px-3 py-2 focus:ring-2 ${darkMode ? 'bg-gray-700 border-gray-600 text-white focus:ring-orange-500' : 'border-gray-300 focus:ring-blue-500'}`}
            >
              <option value="date">Fecha</option>
              <option value="duration">Duración</option>
              <option value="name">Nombre</option>
            </select>
          </div>
          <div className={`ml-auto text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
            {sortedWorkouts.length} entrenamiento{sortedWorkouts.length !== 1 ? 's' : ''}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4 max-h-[80vh] overflow-y-auto pr-2">
          {sortedWorkouts.length === 0 ? (
            <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'} p-8 rounded-xl shadow-md border text-center`}>
              <Calendar className={`h-12 w-12 ${darkMode ? 'text-gray-600' : 'text-gray-300'} mx-auto mb-4`} />
              <p className={`${darkMode ? 'text-gray-400' : 'text-gray-500'} mb-2`}>No se encontraron entrenamientos</p>
              <p className={`text-sm ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Empieza a registrar entrenamientos para ver tu historial aquí</p>
            </div>
          ) : (
            sortedWorkouts.map((workout) => (
              <div
                key={workout.id}
                className={`p-6 rounded-xl shadow-md border transition-all cursor-pointer hover:shadow-lg ${darkMode ? 'bg-gray-800' : 'bg-white'} ${
                  selectedWorkout?.id === workout.id 
                  ? (darkMode ? 'border-orange-500 ring-2 ring-orange-900/50' : 'border-blue-300 ring-2 ring-blue-100') 
                  : (darkMode ? 'border-gray-700' : 'border-gray-100')
                }`}
                onClick={() => setSelectedWorkout(workout)}
              >
                <div className="flex items-center justify-between mb-3">
                  <h3 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{workout.name}</h3>
                  <div className="flex items-center space-x-2">
                    <CustomButton accent="" onClick={(e) => { e.stopPropagation(); setShowDeleteModal(workout.id); }} className={`!bg-transparent p-1 ${darkMode ? 'text-red-400 hover:text-red-300' : 'text-red-500 hover:text-red-700'}`}>
                      <Trash2 className="h-4 w-4" />
                    </CustomButton>
                  </div>
                </div>
                <div className={`flex items-center space-x-4 text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-3`}>
                  <span className="flex items-center"><Calendar className="h-4 w-4 mr-1" />{new Date(workout.date).toLocaleDateString('es-ES')}</span>
                  <span className="flex items-center"><Clock className="h-4 w-4 mr-1" />{workout.duration} min</span>
                  <span className="flex items-center"><Target className="h-4 w-4 mr-1" />{workout.exercises.length} ejercicios</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {workout.exercises.slice(0, 3).map((exercise, index) => (
                    <span key={index} className={`px-2 py-1 text-xs rounded-full ${darkMode ? 'bg-orange-900/50 text-orange-300' : 'bg-blue-100 text-blue-800'}`}>
                      {exercise.exerciseName}
                    </span>
                  ))}
                  {workout.exercises.length > 3 && (
                    <span className={`px-2 py-1 text-xs rounded-full ${darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
                      +{workout.exercises.length - 3} más
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        <div className="lg:sticky lg:top-4">
          {selectedWorkout ? (
            <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'} p-6 rounded-xl shadow-md border`}>
              <div className="mb-6">
                <h2 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'} mb-2`}>{selectedWorkout.name}</h2>
                <div className={`flex items-center space-x-4 text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  <span className="flex items-center"><Calendar className="h-4 w-4 mr-1" />{new Date(selectedWorkout.date).toLocaleDateString('es-ES')}</span>
                  <span className="flex items-center"><Clock className="h-4 w-4 mr-1" />{selectedWorkout.duration} minutos</span>
                </div>
              </div>
              
              <div className="space-y-6 max-h-[65vh] overflow-y-auto pr-2">
                {selectedWorkout.exercises.map((exercise, exerciseIndex) => (
                  <div key={exerciseIndex} className={`pb-4 last:border-b-0 ${darkMode ? 'border-b border-gray-700' : 'border-b border-gray-200'}`}>
                    <h3 className={`font-semibold ${darkMode ? 'text-gray-200' : 'text-gray-900'} mb-3`}>{exercise.exerciseName}</h3>
                    <div className="space-y-2">
                      {exercise.sets.map((set, setIndex) => (
                        <div key={setIndex} className={`flex items-center justify-between p-2 rounded ${darkMode ? 'bg-gray-700/50' : 'bg-gray-50'}`}>
                          <span className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>Serie {setIndex + 1}</span>
                          <div className="flex items-center space-x-4 text-sm">
                            <span className="flex items-center"><Target className="h-3 w-3 mr-1" />{set.reps} reps</span>
                            <span className="flex items-center"><Weight className="h-3 w-3 mr-1" />{set.weight} kg</span>
                            <span className={`px-2 py-1 rounded text-xs ${set.completed ? (darkMode ? 'bg-green-900/50 text-green-300' : 'bg-green-100 text-green-800') : (darkMode ? 'bg-gray-600 text-gray-400' : 'bg-gray-100 text-gray-600')}`}>
                              {set.completed ? 'Completado' : 'Omitido'}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {selectedWorkout.notes && (
                <div className={`mt-6 p-4 rounded-lg ${darkMode ? 'bg-yellow-900/50' : 'bg-yellow-50'}`}>
                  <h4 className={`font-medium ${darkMode ? 'text-yellow-200' : 'text-gray-900'} mb-2`}>Notas</h4>
                  <p className={`text-sm ${darkMode ? 'text-yellow-300' : 'text-gray-700'}`}>{selectedWorkout.notes}</p>
                </div>
              )}
            </div>
          ) : (
            <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'} p-8 rounded-xl shadow-md border text-center`}>
              <Eye className={`h-12 w-12 ${darkMode ? 'text-gray-600' : 'text-gray-300'} mx-auto mb-4`} />
              <p className={`${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Selecciona un entrenamiento para ver sus detalles</p>
            </div>
          )}
        </div>
      </div>

      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center p-4 z-50">
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-xl w-full max-w-md`}>
            <div className="p-6 text-center">
              <div className={`mx-auto flex items-center justify-center h-12 w-12 rounded-full ${darkMode ? 'bg-red-900/50' : 'bg-red-100'}`}>
                <AlertTriangle className="h-6 w-6 text-red-500" />
              </div>
              <h3 className={`text-lg font-semibold mt-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>¿Borrar Entrenamiento?</h3>
              <p className={`text-sm mt-2 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Esta acción no se puede deshacer.</p>
            </div>
            <div className={`grid grid-cols-2 gap-4 px-6 pb-6 rounded-b-xl ${darkMode ? 'bg-gray-800/50' : 'bg-gray-50/50'}`}>
              <CustomButton accent="secondary" onClick={() => setShowDeleteModal(null)}>Cancelar</CustomButton>
              <CustomButton accent="primary" onClick={handleConfirmDelete} className="!bg-red-600 hover:!bg-red-700">Sí, Borrar</CustomButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WorkoutHistory;