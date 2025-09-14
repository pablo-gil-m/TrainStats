/**
 * Componente funcional que renderiza el dashboard de inicio
 * 
 * Pablo Gil Martín - TrainStats
 */
import { useState, useEffect, FC } from 'react';
import { Activity, Target, Clock, Weight, TrendingUp, Calendar, Plus } from 'lucide-react';
import { calculateStats, getWorkouts } from '../../../utils/storage';
import { WorkoutStats, Workout } from '../../../types/fitness';
import { useAuth } from '../../../contexts/AuthContext';

interface DashboardProps {
  onStartWorkout?: () => void;
}

const Dashboard: FC<DashboardProps> = ({ onStartWorkout }) => {
  const { currentUser, darkMode } = useAuth();
  const [stats, setStats] = useState<WorkoutStats>({
    totalWorkouts: 0,
    totalSets: 0,
    totalReps: 0,
    totalWeight: 0,
    averageDuration: 0
  });
  const [recentWorkouts, setRecentWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [currentUser]);

  const loadData = async () => {
    try {
      setLoading(true);
      const workouts = await getWorkouts(currentUser?.uid);
      setStats(calculateStats(workouts));
      setRecentWorkouts(workouts.slice(0, 3));
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ icon: Icon, title, value, unit, color }: {
    icon: React.ElementType;
    title: string;
    value: number;
    unit: string;
    color: string;
  }) => (
    <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'} p-4 md:p-6 rounded-xl shadow-md border hover:shadow-lg transition-all duration-300`}>
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className={`text-xs md:text-sm font-medium ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-1`}>{title}</p>
          <p className={`text-lg md:text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
            {loading ? '...' : value.toLocaleString()}
          </p>
          <p className={`text-xs md:text-sm ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>{unit}</p>
        </div>
        <div className={`p-2 md:p-3 rounded-lg ${color} flex-shrink-0`}>
          <Icon className="h-4 w-4 md:h-6 md:w-6 text-white" />
        </div>
      </div>
    </div>
  );

  return (
    <div className="px-4 py-4 md:py-8 max-w-7xl mx-auto">
      <div className="mb-6 md:mb-8">
        <h1 className={`text-2xl md:text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'} mb-2`}>
          ¡Bienvenido de vuelta{currentUser?.displayName ? `, ${currentUser.displayName}` : ''}!
        </h1>
        <p className={`${darkMode ? 'text-gray-300' : 'text-gray-600'} text-sm md:text-base`}>¿Listo para conquistar tus objetivos fitness hoy?</p>
      </div>

      <div className="mb-6 md:hidden">
        <button
          onClick={onStartWorkout}
          className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white py-4 px-6 rounded-xl font-semibold hover:from-orange-600 hover:to-red-600 transition-all flex items-center justify-center shadow-lg"
        >
          <Plus className="h-5 w-5 mr-2" />
          Iniciar Nuevo Entrenamiento
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6 mb-6 md:mb-8">
        <StatCard
          icon={Activity}
          title="Entrenamientos"
          value={stats.totalWorkouts}
          unit="sesiones"
          color="bg-gradient-to-r from-orange-500 to-red-500"
        />
        <StatCard
          icon={Target}
          title="Series Totales"
          value={stats.totalSets}
          unit="series"
          color="bg-gradient-to-r from-green-500 to-emerald-500"
        />
        <StatCard
          icon={Weight}
          title="Volumen"
          value={Math.round(stats.totalWeight / 1000)}
          unit="mil kg"
          color="bg-gradient-to-r from-purple-500 to-indigo-500"
        />
        <StatCard
          icon={Clock}
          title="Tiempo Prom."
          value={stats.averageDuration}
          unit="min"
          color="bg-gradient-to-r from-amber-500 to-orange-500"
        />
      </div>

      <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'} rounded-xl shadow-md border p-4 md:p-6 transition-colors duration-300`}>
        <div className="flex items-center justify-between mb-4 md:mb-6">
          <h2 className={`text-lg md:text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'} flex items-center`}>
            <Calendar className="h-4 w-4 md:h-5 md:w-5 mr-2 text-orange-600" />
            Entrenamientos Recientes
          </h2>
          <TrendingUp className={`h-4 w-4 md:h-5 md:w-5 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`} />
        </div>

        {loading ? (
          <div className="text-center py-6 md:py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600 mx-auto"></div>
            <p className={`${darkMode ? 'text-gray-400' : 'text-gray-500'} mt-2`}>Cargando entrenamientos...</p>
          </div>
        ) : recentWorkouts.length === 0 ? (
          <div className="text-center py-6 md:py-8">
            <Activity className={`h-10 w-10 md:h-12 md:w-12 ${darkMode ? 'text-gray-600' : 'text-gray-300'} mx-auto mb-3 md:mb-4`} />
            <p className={`${darkMode ? 'text-gray-400' : 'text-gray-500'} mb-2 text-sm md:text-base`}>Aún no hay entrenamientos registrados</p>
            <p className={`text-xs md:text-sm ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Comienza a registrar tus entrenamientos para ver tu progreso aquí</p>
          </div>
        ) : (
          <div className="space-y-3 md:space-y-4">
            {recentWorkouts.map((workout) => (
              <div key={workout.id} className={`border ${darkMode ? 'border-gray-700 hover:bg-gray-700' : 'border-gray-200 hover:bg-gray-50'} rounded-lg p-3 md:p-4 transition-colors`}>
                <div className="flex items-center justify-between mb-2">
                  <h3 className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'} text-sm md:text-base`}>{workout.name}</h3>
                  <span className={`text-xs md:text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{new Date(workout.date).toLocaleDateString()}</span>
                </div>
                <div className={`flex items-center space-x-3 md:space-x-4 text-xs md:text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  <span className="flex items-center">
                    <Target className="h-3 w-3 md:h-4 md:w-4 mr-1" />
                    {workout.exercises.length} ejercicios
                  </span>
                  <span className="flex items-center">
                    <Clock className="h-3 w-3 md:h-4 md:w-4 mr-1" />
                    {workout.duration} min
                  </span>
                  <span className="flex items-center">
                    <Activity className="h-3 w-3 md:h-4 md:w-4 mr-1" />
                    {workout.exercises.reduce((acc, ex) => acc + ex.sets.length, 0)} series
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;