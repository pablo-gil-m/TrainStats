/**
 * Componente funcional que renderiza el dashboard de seguimiento de progreso
 * 
 * Pablo Gil Martín - TrainStats
 */
import { useState, useEffect, FC } from 'react';
import { TrendingUp, Calendar, Target, Weight, Activity, BarChart3, LineChart, Filter } from 'lucide-react';
import { getWorkouts, calculateStats } from '../../../utils/storage';
import { Workout, WorkoutStats } from '../../../types/fitness';
import { useAuth } from '../../../contexts/AuthContext';

interface ProgressData {
  date: string;
  totalWeight: number;
  totalSets: number;
  totalReps: number;
  duration: number;
}

interface ExerciseProgress {
  exerciseName: string;
  maxWeight: number;
  totalVolume: number;
  sessions: number;
  lastPerformed: string;
}

const ProgressTracker: FC = () => {
  const { currentUser, darkMode } = useAuth(); 
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [stats, setStats] = useState<WorkoutStats>({
    totalWorkouts: 0,
    totalSets: 0,
    totalReps: 0,
    totalWeight: 0,
    averageDuration: 0
  });
  const [progressData, setProgressData] = useState<ProgressData[]>([]);
  const [exerciseProgress, setExerciseProgress] = useState<ExerciseProgress[]>([]);
  const [selectedTimeframe, setSelectedTimeframe] = useState<'week' | 'month' | 'year'>('month');
  const [selectedMetric, setSelectedMetric] = useState<'weight' | 'volume' | 'duration'>('volume');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [currentUser]);

  const loadData = async () => {
    try {
      setLoading(true);
      const allWorkouts = await getWorkouts(currentUser?.uid);
      setWorkouts(allWorkouts);
      setStats(calculateStats(allWorkouts));
      
      const progressMap = new Map<string, ProgressData>();
      allWorkouts.forEach(workout => {
        const date = new Date(workout.date).toISOString().split('T')[0];
        const totalWeight = workout.exercises.reduce((acc, ex) => 
          acc + ex.sets.reduce((setAcc, set) => setAcc + (set.weight * set.reps), 0), 0);
        const totalSets = workout.exercises.reduce((acc, ex) => acc + ex.sets.length, 0);
        const totalReps = workout.exercises.reduce((acc, ex) => 
          acc + ex.sets.reduce((setAcc, set) => setAcc + set.reps, 0), 0);

        if (progressMap.has(date)) {
          const existing = progressMap.get(date)!;
          progressMap.set(date, {
            date,
            totalWeight: existing.totalWeight + totalWeight,
            totalSets: existing.totalSets + totalSets,
            totalReps: existing.totalReps + totalReps,
            duration: existing.duration + workout.duration
          });
        } else {
          progressMap.set(date, { date, totalWeight, totalSets, totalReps, duration: workout.duration });
        }
      });
      const sortedProgress = Array.from(progressMap.values()).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
      setProgressData(sortedProgress);

      const exerciseMap = new Map<string, ExerciseProgress>();
      allWorkouts.forEach(workout => {
        workout.exercises.forEach(exercise => {
          const maxWeight = Math.max(...exercise.sets.map(set => set.weight));
          const volume = exercise.sets.reduce((acc, set) => acc + (set.weight * set.reps), 0);
          
          if (exerciseMap.has(exercise.exerciseName)) {
            const existing = exerciseMap.get(exercise.exerciseName)!;
            exerciseMap.set(exercise.exerciseName, {
              ...existing,
              maxWeight: Math.max(existing.maxWeight, maxWeight),
              totalVolume: existing.totalVolume + volume,
              sessions: existing.sessions + 1,
              lastPerformed: new Date(workout.date) > new Date(existing.lastPerformed) ? workout.date : existing.lastPerformed
            });
          } else {
            exerciseMap.set(exercise.exerciseName, { exerciseName: exercise.exerciseName, maxWeight, totalVolume: volume, sessions: 1, lastPerformed: workout.date });
          }
        });
      });
      const sortedExercises = Array.from(exerciseMap.values()).sort((a, b) => b.totalVolume - a.totalVolume);
      setExerciseProgress(sortedExercises);
    } catch (error) {
      console.error('Error al cargar datos de progreso:', error);
    } finally {
      setLoading(false);
    }
  };

  const getFilteredData = () => {
    const now = new Date();
    const cutoffDate = new Date();
    switch (selectedTimeframe) {
      case 'week': cutoffDate.setDate(now.getDate() - 7); break;
      case 'month': cutoffDate.setMonth(now.getMonth() - 1); break;
      case 'year': cutoffDate.setFullYear(now.getFullYear() - 1); break;
    }
    return progressData.filter(data => new Date(data.date) >= cutoffDate);
  };

  const getMetricValue = (data: ProgressData) => {
    switch (selectedMetric) {
      case 'weight': return data.totalWeight;
      case 'volume': return data.totalWeight;
      case 'duration': return data.duration;
      default: return data.totalWeight;
    }
  };

  const getMetricLabel = () => {
    switch (selectedMetric) {
      case 'weight': return 'Peso Total (kg)';
      case 'volume': return 'Volumen (kg)';
      case 'duration': return 'Duración (min)';
      default: return 'Volumen (kg)';
    }
  };

  const filteredData = getFilteredData();
  const maxValue = Math.max(...filteredData.map(getMetricValue));

  const StatCard = ({ icon: Icon, title, value, unit, change, color }: {
    icon: React.ElementType; title: string; value: number; unit: string; change?: number; color: string;
  }) => (
    <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'} p-6 rounded-xl shadow-md border hover:shadow-lg transition-shadow`}>
      <div className="flex items-center justify-between">
        <div>
          <p className={`text-sm font-medium ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{title}</p>
          <p className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'} mt-1`}>
            {loading ? '...' : value.toLocaleString()} <span className={`text-sm font-normal ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{unit}</span>
          </p>
          {change !== undefined && (
            <p className={`text-sm mt-1 flex items-center ${change >= 0 ? (darkMode ? 'text-green-400' : 'text-green-600') : (darkMode ? 'text-red-400' : 'text-red-600')}`}>
              <TrendingUp className={`h-3 w-3 mr-1 ${change < 0 ? 'rotate-180' : ''}`} />
              {Math.abs(change)}% vs periodo anterior
            </p>
          )}
        </div>
        <div className={`p-3 rounded-lg ${color}`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center py-12">
          <div className={`animate-spin rounded-full h-12 w-12 border-b-2 ${darkMode ? 'border-orange-500' : 'border-blue-600'} mx-auto`}></div>
          <p className={`${darkMode ? 'text-gray-400' : 'text-gray-500'} mt-4`}>Cargando datos de progreso...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`max-w-7xl mx-auto px-4 py-8 ${darkMode ? 'bg-gray-900' : ''}`}>
      <div className="mb-8">
        <h1 className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'} mb-2`}>Seguimiento de Progreso</h1>
        <p className={`${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>Monitoriza tu viaje fitness y sigue tus mejoras</p>
      </div>

      <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'} p-6 rounded-xl shadow-md border mb-6`}>
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center space-x-2">
            <Filter className={`h-5 w-5 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`} />
            <span className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Periodo:</span>
            <select
              value={selectedTimeframe}
              onChange={(e) => setSelectedTimeframe(e.target.value as 'week' | 'month' | 'year')}
              className={`border rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-transparent ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'border-gray-300'}`}
            >
              <option value="week">Última Semana</option>
              <option value="month">Último Mes</option>
              <option value="year">Último Año</option>
            </select>
          </div>
          <div className="flex items-center space-x-2">
            <span className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Métrica:</span>
            <select
              value={selectedMetric}
              onChange={(e) => setSelectedMetric(e.target.value as 'weight' | 'volume' | 'duration')}
              className={`border rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-transparent ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'border-gray-300'}`}
            >
              <option value="volume">Volumen</option>
              <option value="weight">Peso</option>
              <option value="duration">Duración</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard icon={Activity} title="Entrenamientos Totales" value={stats.totalWorkouts} unit="sesiones" color="bg-blue-500" />
        <StatCard icon={Target} title="Series Totales" value={stats.totalSets} unit="series" color="bg-green-500" />
        <StatCard icon={Weight} title="Volumen Levantado" value={Math.round(stats.totalWeight)} unit="kg" color="bg-purple-500" />
        <StatCard icon={BarChart3} title="Duración Prom." value={stats.averageDuration} unit="min" color="bg-orange-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'} p-6 rounded-xl shadow-md border`}>
          <div className="flex items-center justify-between mb-6">
            <h2 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'} flex items-center`}>
              <LineChart className={`h-5 w-5 mr-2 ${darkMode ? 'text-orange-500' : 'text-blue-600'}`} />
              Progreso en el Tiempo
            </h2>
          </div>
          {filteredData.length === 0 ? (
            <div className="text-center py-8">
              <BarChart3 className={`h-12 w-12 ${darkMode ? 'text-gray-600' : 'text-gray-300'} mx-auto mb-4`} />
              <p className={`${darkMode ? 'text-gray-400' : 'text-gray-500'} mb-2`}>No hay datos para el periodo seleccionado</p>
              <p className={`text-sm ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Completa más entrenamientos para ver tu progreso</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-4`}>
                {getMetricLabel()} - {selectedTimeframe === 'week' ? 'Última Semana' : selectedTimeframe === 'month' ? 'Último Mes' : 'Último Año'}
              </div>
              <div className="space-y-3">
                {filteredData.slice(-10).map((data, index) => {
                  const value = getMetricValue(data);
                  const percentage = maxValue > 0 ? (value / maxValue) * 100 : 0;
                  return (
                    <div key={index} className="flex items-center space-x-3">
                      <div className={`w-20 text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        {new Date(data.date).toLocaleDateString('es-ES', { month: 'short', day: 'numeric' })}
                      </div>
                      <div className={`flex-1 rounded-full h-4 relative ${darkMode ? 'bg-gray-700' : 'bg-gray-200'}`}>
                        <div className={`${darkMode ? 'bg-orange-500' : 'bg-blue-500'} h-4 rounded-full transition-all duration-500 ease-out`} style={{ width: `${percentage}%` }} />
                        <span className={`absolute right-2 top-0 h-4 flex items-center text-xs font-medium ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
                          {value.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'} p-6 rounded-xl shadow-md border`}>
          <div className="flex items-center justify-between mb-6">
            <h2 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'} flex items-center`}>
              <Target className={`h-5 w-5 mr-2 ${darkMode ? 'text-green-400' : 'text-green-600'}`} />
              Progreso por Ejercicio
            </h2>
          </div>
          {exerciseProgress.length === 0 ? (
            <div className="text-center py-8">
              <Target className={`h-12 w-12 ${darkMode ? 'text-gray-600' : 'text-gray-300'} mx-auto mb-4`} />
              <p className={`${darkMode ? 'text-gray-400' : 'text-gray-500'} mb-2`}>Aún no hay datos de ejercicios</p>
              <p className={`text-sm ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Empieza a registrar entrenamientos para seguir tu progreso</p>
            </div>
          ) : (
            <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
              {exerciseProgress.slice(0, 10).map((exercise, index) => (
                <div key={index} className={`border rounded-lg p-4 transition-colors ${darkMode ? 'border-gray-700 hover:bg-gray-700/50' : 'border-gray-200 hover:bg-gray-50'}`}>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className={`font-semibold ${darkMode ? 'text-gray-100' : 'text-gray-900'}`}>{exercise.exerciseName}</h3>
                    <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                      {exercise.sessions} {exercise.sessions !== 1 ? 'sesiones' : 'sesión'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className={`${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>Peso Máx:</span>
                      <span className={`font-medium ${darkMode ? 'text-white' : 'text-gray-900'} ml-2`}>{exercise.maxWeight} kg</span>
                    </div>
                    <div>
                      <span className={`${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>Volumen Total:</span>
                      <span className={`font-medium ${darkMode ? 'text-white' : 'text-gray-900'} ml-2`}>{exercise.totalVolume.toLocaleString()} kg</span>
                    </div>
                  </div>
                  <div className={`mt-2 text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                    Última vez: {new Date(exercise.lastPerformed).toLocaleDateString('es-ES')}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {workouts.length > 0 && (
        <div className={`mt-6 p-6 rounded-xl shadow-md border ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
          <h2 className={`text-xl font-bold mb-4 flex items-center ${darkMode ? 'text-white' : 'text-gray-900'}`}>
            <Calendar className={`h-5 w-5 mr-2 ${darkMode ? 'text-purple-400' : 'text-purple-600'}`} />
            Resumen de esta Semana
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className={`text-center p-4 rounded-lg ${darkMode ? 'bg-orange-900/50' : 'bg-blue-50'}`}>
              <div className={`text-2xl font-bold ${darkMode ? 'text-orange-400' : 'text-blue-600'}`}>
                {workouts.filter(w => new Date(w.date) >= new Date(new Date().setDate(new Date().getDate() - 7))).length}
              </div>
              <div className={`text-sm ${darkMode ? 'text-orange-300' : 'text-blue-800'}`}>Entrenamientos Completados</div>
            </div>
            <div className={`text-center p-4 rounded-lg ${darkMode ? 'bg-green-900/50' : 'bg-green-50'}`}>
              <div className={`text-2xl font-bold ${darkMode ? 'text-green-400' : 'text-green-600'}`}>
                {Math.round(workouts.filter(w => new Date(w.date) >= new Date(new Date().setDate(new Date().getDate() - 7))).reduce((acc, w) => acc + w.duration, 0) / 60 * 10) / 10}h
              </div>
              <div className={`text-sm ${darkMode ? 'text-green-300' : 'text-green-800'}`}>Tiempo Total</div>
            </div>
            <div className={`text-center p-4 rounded-lg ${darkMode ? 'bg-purple-900/50' : 'bg-purple-50'}`}>
              <div className={`text-2xl font-bold ${darkMode ? 'text-purple-400' : 'text-purple-600'}`}>
                {Math.round(workouts.filter(w => new Date(w.date) >= new Date(new Date().setDate(new Date().getDate() - 7))).reduce((acc, w) => acc + w.exercises.reduce((exAcc, ex) => exAcc + ex.sets.reduce((setAcc, set) => setAcc + (set.weight * set.reps), 0), 0), 0))} kg
              </div>
              <div className={`text-sm ${darkMode ? 'text-purple-300' : 'text-purple-800'}`}>Volumen (kg)</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProgressTracker;