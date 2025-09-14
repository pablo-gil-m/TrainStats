/**
 * App.tsx -> Primer componente de React que engloba toda la interfaz, configura las tabs, llama al resto de vistas
 * 
 * Pablo Gil Martín - TrainStats
 */

import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import AuthScreen from './components/Auth/AuthScreen';
import Navbar from './components/common/Navbar';
import Dashboard from './components/routes/dashboard/Dashboard';
import WorkoutLog from './components/routes/workouts/WorkoutLog';
import ProgressTracker from './components/routes/dashboard/ProgressTracker';
import RoutineManager from './components/routes/routines/RoutineManager';
import FriendsManager from './components/routes/social/FriendsManager';
import SocialFeed from './components/routes/social/SocialFeed';
import { ExerciseRoutine } from './types/fitness';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function AppContent() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [routineToStart, setRoutineToStart] = useState<ExerciseRoutine | null>(null);
  const { currentUser, loading, profileStatus, darkMode } = useAuth();

  useEffect(() => {
    let deferredPrompt: any = undefined;
    
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      deferredPrompt = e;
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleStartWorkoutFromRoutine = (routine: ExerciseRoutine) => {
    setRoutineToStart(routine);
    setActiveTab('workout');
  };

  const handleRoutineStarted = () => {
    setRoutineToStart(null);
  };

  const renderActiveComponent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard onStartWorkout={() => setActiveTab('workout')} />;
      case 'workout':
        return (
          <WorkoutLog 
            routineToStart={routineToStart}
            onRoutineStarted={handleRoutineStarted}
          />
        );
      case 'routines':
        return <RoutineManager onStartWorkoutFromRoutine={handleStartWorkoutFromRoutine} />;
      case 'progress':
        return <ProgressTracker />;
      case 'social':
        return <SocialFeed />;
      case 'friends':
        return <FriendsManager />;
      default:
        return <Dashboard onStartWorkout={() => setActiveTab('workout')} />;
    }
  };

  if (loading) {
    return (
      <div className={`min-h-screen ${darkMode ? 'bg-gray-900' : 'bg-gradient-to-br from-orange-50 via-white to-red-50'} flex items-center justify-center`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto mb-4"></div>
          <p className={`${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>Cargando TrainStats...</p>
        </div>
      </div>
    );
  }

  if (!currentUser || profileStatus !== 'COMPLETE') {
    return <AuthScreen />;
  }

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-gray-900' : 'bg-gradient-to-br from-orange-50 via-white to-red-50'} flex flex-col transition-colors duration-300`}>
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="flex-1 pb-20 md:pb-4">
        <div className="safe-area-top">
          {renderActiveComponent()}
        </div>
      </main>
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme={darkMode ? "dark" : "light"}
      />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;