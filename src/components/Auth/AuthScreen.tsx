/**
 * Componente funcional que renderiza la landing page o página de inicio para usuarios no identificados
 * 
 * Pablo Gil Martín - TrainStats
 */
import { useState, FC } from 'react';
import { Users, TrendingUp, Target, Dumbbell } from 'lucide-react';
import SetUsernameModal from './SetUsernameModal';
import LoginForm from './LoginForm';
import SignupForm from './SignupForm';
import { useAuth } from '../../contexts/AuthContext';

const AuthScreen: FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const { profileStatus, darkMode } = useAuth(); 
  const showUsernameModal = profileStatus === 'INCOMPLETE';

  const features: Record<string, any>[] = [
  { icon: Target, title: "Registra tus entrenamientos", description: "Anota ejercicios, series, repeticiones y tenlo todo a mano" },
  { icon: TrendingUp, title: "Mide tu progreso", description: "Sigue tu evolución con gráficas y estadísticas claras" },
  { icon: Users, title: "Conecta con otros deportivos", description: "Comparte logros, inspira y encuentra motivación extra" }
  ];

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900' : 'bg-gradient-to-br from-orange-50 via-white to-red-50'} transition-colors duration-300`}>
      {showUsernameModal && <SetUsernameModal onUsernameSet={() => {
      }} />}
      
      <div className="lg:hidden">
        <div className="px-4 pt-8 pb-6 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-orange-500 to-red-500 rounded-full mb-4 shadow-lg">
            <Dumbbell className="h-8 w-8 text-white" />
          </div>
          <h1 className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'} mb-2`}>TrainStats</h1>
          <p className={`${darkMode ? 'text-gray-300' : 'text-gray-600'} mb-6`}>Tu aplicación de seguimiento deportivo</p>
          <div className="grid grid-cols-3 gap-3 mb-8">
            {features.map((feature, index) => (
              <div key={index} className="text-center">
                <div className={`inline-flex items-center justify-center w-10 h-10 ${darkMode ? 'bg-orange-900/30' : 'bg-orange-100'} rounded-lg mb-2`}>
                  <feature.icon className={`h-5 w-5 ${darkMode ? 'text-orange-400' : 'text-orange-600'}`} />
                </div>
                <p className={`text-xs font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{feature.title}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="px-4 pb-8">
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-xl p-6 border ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
            {isLogin ? (
              <LoginForm onToggleMode={() => setIsLogin(false)} />
            ) : (
              <SignupForm onToggleMode={() => setIsLogin(true)} />
            )}
          </div>
        </div>
      </div>

      <div className="hidden lg:flex min-h-screen">
        <div className="flex-1 flex flex-col justify-center px-12 xl:px-16">
          <div className="max-w-lg">
            <div className="flex items-center mb-8">
              <div className="inline-flex items-center justify-center w-12 h-12 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl mr-3 shadow-lg">
                <Dumbbell className="h-6 w-6 text-white" />
              </div>
              <span className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>TrainStats</span>
            </div>
            <h1 className={`text-5xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'} mb-6 leading-tight`}>
              Empieza tu
              <span className={`${darkMode ? 'text-orange-400' : 'text-orange-600'} block`}>cambio</span>
            </h1>
            <p className={`text-xl ${darkMode ? 'text-gray-300' : 'text-gray-600'} mb-8 leading-relaxed`}>
              Rastrea entrenamientos, conecta con otros deportistas y alcanza tus objetivos deportivo con el compañero de entrenamientos más intuitivo.
            </p>
            <div className="space-y-6 mb-8">
              {features.map((feature, index) => (
                <div key={index} className="flex items-start">
                  <div className={`flex-shrink-0 w-10 h-10 ${darkMode ? 'bg-orange-900/30' : 'bg-orange-100'} rounded-lg flex items-center justify-center mr-4`}>
                    <feature.icon className={`h-5 w-5 ${darkMode ? 'text-orange-400' : 'text-orange-600'}`} />
                  </div>
                  <div>
                    <h3 className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'} mb-1`}>{feature.title}</h3>
                    <p className={`${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{feature.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        
        <div className="flex-1 flex items-center justify-center px-8">
          <div className="w-full max-w-md">
            <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'} rounded-2xl shadow-2xl p-8 border`}>
              {isLogin ? (
                <LoginForm onToggleMode={() => setIsLogin(false)} />
              ) : (
                <SignupForm onToggleMode={() => setIsLogin(true)} />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthScreen;