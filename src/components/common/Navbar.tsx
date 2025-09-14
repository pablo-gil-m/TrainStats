/**
 * Componente funcional que renderiza la barra de navegación
 * 
 * Pablo Gil Martín - TrainStats
 */
import { useEffect, useState } from 'react';
import { Dumbbell, Home, Plus, TrendingUp, LogOut, User, BookOpen, Users, Activity, Sun, Moon } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { UserProfile } from '../../types/fitness';
import { getUserProfile } from '../../services/firestoreService';
import UserAvatar from './UserAvatar';
interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab }) => {
  const { currentUser, logout, darkMode, toggleDarkMode } = useAuth();

  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

useEffect(() => {
  if (currentUser) {
    getUserProfile(currentUser.uid).then(profile => {
      setUserProfile(profile);
    });
  }
}, [currentUser]);
  const navItems = [
    { id: 'dashboard', icon: Home, label: 'Inicio' },
    { id: 'workout', icon: Plus, label: 'Entrenar' },
    { id: 'routines', icon: BookOpen, label: 'Rutinas' },
    { id: 'social', icon: Activity, label: 'Feed' },
    { id: 'friends', icon: Users, label: 'Amigos' },
    { id: 'progress', icon: TrendingUp, label: 'Progreso' }
  ];

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Failed to log out:', error);
    }
  };

  return (
    <>
      <header className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} shadow-sm border-b sticky top-0 z-40 md:hidden transition-colors duration-300`}>
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Dumbbell className="h-6 w-6 text-orange-600 mr-2" />
              <span className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>TrainStats</span>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={toggleDarkMode}
                className={`p-2 rounded-full ${darkMode ? 'text-gray-300 hover:text-white hover:bg-gray-700' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'} transition-colors`}
              >
                {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <User className="h-4 w-4" />
                <span className={`truncate max-w-20 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{userProfile?.username ?? userProfile?.displayName ?? 'Usuario'}</span>
              </div>
              <button
                onClick={handleLogout}
                className={`${darkMode ? 'text-gray-400 hover:text-red-400' : 'text-gray-500 hover:text-red-600'} p-1 transition-colors`}
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <nav className={`hidden md:block ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} shadow-lg border-b transition-colors duration-300`}>
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <Dumbbell className="h-8 w-8 text-orange-600" />
              <span className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>TrainStats</span>
            </div>
            
            <div className="flex space-x-8">
              {navItems.map(({ id, icon: Icon, label }) => (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeTab === id
                      ? darkMode 
                        ? 'text-orange-400 bg-orange-900/20' 
                        : 'text-orange-600 bg-orange-50'
                      : darkMode
                        ? 'text-gray-300 hover:text-orange-400 hover:bg-gray-700'
                        : 'text-gray-600 hover:text-orange-600 hover:bg-gray-50'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            <div className="flex items-center space-x-4">
              <button
                onClick={toggleDarkMode}
                className={`p-2 rounded-full ${darkMode ? 'text-gray-300 hover:text-white hover:bg-gray-700' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'} transition-colors`}
              >
                {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </button>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                {userProfile ? (
                  <>
                  <UserAvatar 
                    username={userProfile.username} 
                    displayName={userProfile.displayName}
                    className="w-8 h-8"
                  />
                  <span className={`${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{userProfile.username ?? userProfile.displayName ?? 'Usuario'}</span>                  
                  </>
                ) : (
                  <div className={`w-8 h-8 ${darkMode ? 'bg-gray-600' : 'bg-gray-200'} rounded-full animate-pulse`}></div>
                )}
              </div>
              <button
                onClick={handleLogout}
                className={`flex items-center space-x-2 ${darkMode ? 'text-gray-300 hover:text-red-400' : 'text-gray-600 hover:text-red-600'} px-3 py-2 rounded-md text-sm font-medium transition-colors`}
              >
                <LogOut className="h-4 w-4" />
                <span>Salir</span>
              </button>
            </div>
          </div>
        </div>
      </nav>
      
      <nav className={`md:hidden fixed bottom-0 left-0 right-0 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border-t z-50 safe-area-pb transition-colors duration-300`}>
        <div className="grid grid-cols-6 h-16">
          {navItems.map(({ id, icon: Icon, label }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex flex-col items-center justify-center py-2 px-1 transition-colors ${
                activeTab === id
                  ? darkMode
                    ? 'text-orange-400 bg-orange-900/20'
                    : 'text-orange-600 bg-orange-50'
                  : darkMode
                    ? 'text-gray-400 active:bg-gray-700'
                    : 'text-gray-600 active:bg-gray-100'
              }`}
            >
              <Icon className={`h-4 w-4 mb-1 ${
                activeTab === id 
                  ? darkMode ? 'text-orange-400' : 'text-orange-600'
                  : darkMode ? 'text-gray-400' : 'text-gray-500'
              }`} />
              <span className={`text-xs font-medium ${
                activeTab === id 
                  ? darkMode ? 'text-orange-400' : 'text-orange-600'
                  : darkMode ? 'text-gray-400' : 'text-gray-500'
              }`}>
                {label}
              </span>
            </button>
          ))}
        </div>
      </nav>
    </>
  );
};

export default Navbar;