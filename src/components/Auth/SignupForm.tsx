/**
 * Componente funcional que renderiza el formulario de registro de usuarios
 * 
 * Pablo Gil Martín - TrainStats
 */
import { useState } from 'react';
import { Mail, Lock, User, Eye, EyeOff, UserPlus } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { AuthFormProps } from './LoginForm';

const SignupForm: React.FC<AuthFormProps> = ({ onToggleMode }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signup, darkMode } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!displayName || !email || !password) {
      setError("Por favor, rellena todos los campos.");
      return;
    }
    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }
    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const userCredential = await signup(email, password, displayName);
      
      if (userCredential && userCredential.user) {
      } else {
        throw new Error("No se pudo obtener la información del usuario después del registro.");
      }
    } catch (error: any) {
      if (error.code === 'auth/email-already-in-use') {
        setError('Este correo electrónico ya está en uso.');
      } else {
        setError(error.message || 'Fallo al crear la cuenta.');
      }
      console.error("Error de registro:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="text-center mb-8">
        <h2 className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'} mb-2`}>Crear Cuenta</h2>
        <p className={`${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>Únete a TrainStats y empieza tu viaje fitness</p>
      </div>

      {error && (
        <div className={`mb-4 p-4 ${darkMode ? 'bg-red-900/20 border-red-800' : 'bg-red-50 border-red-200'} border rounded-lg`}>
          <p className={`${darkMode ? 'text-red-400' : 'text-red-600'} text-sm`}>{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="displayName" className={`block text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-2`}>
            Nombre Completo
          </label>
          <div className="relative">
            <User className={`absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`} />
            <input
              id="displayName"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className={`w-full pl-10 pr-4 py-3 border ${darkMode ? 'border-gray-600 bg-gray-700 text-white placeholder-gray-400 focus:ring-orange-500' : 'border-gray-300 bg-white text-gray-900 placeholder-gray-500 focus:ring-orange-500'} rounded-lg focus:ring-2 focus:border-transparent transition-colors`}
              placeholder="Introduce tu nombre completo"
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="email" className={`block text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-2`}>
            Correo Electrónico
          </label>
          <div className="relative">
            <Mail className={`absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`} />
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`w-full pl-10 pr-4 py-3 border ${darkMode ? 'border-gray-600 bg-gray-700 text-white placeholder-gray-400 focus:ring-orange-500' : 'border-gray-300 bg-white text-gray-900 placeholder-gray-500 focus:ring-orange-500'} rounded-lg focus:ring-2 focus:border-transparent transition-colors`}
              placeholder="Introduce tu email"
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="password" className={`block text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-2`}>
            Contraseña
          </label>
          <div className="relative">
            <Lock className={`absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`} />
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`w-full pl-10 pr-12 py-3 border ${darkMode ? 'border-gray-600 bg-gray-700 text-white placeholder-gray-400 focus:ring-orange-500' : 'border-gray-300 bg-white text-gray-900 placeholder-gray-500 focus:ring-orange-500'} rounded-lg focus:ring-2 focus:border-transparent transition-colors`}
              placeholder="Crea una contraseña"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className={`absolute right-3 top-1/2 transform -translate-y-1/2 ${darkMode ? 'text-gray-500 hover:text-gray-300' : 'text-gray-400 hover:text-gray-600'} transition-colors`}
            >
              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="confirmPassword" className={`block text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-2`}>
            Confirmar Contraseña
          </label>
          <div className="relative">
            <Lock className={`absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`} />
            <input
              id="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={`w-full pl-10 pr-12 py-3 border ${darkMode ? 'border-gray-600 bg-gray-700 text-white placeholder-gray-400 focus:ring-orange-500' : 'border-gray-300 bg-white text-gray-900 placeholder-gray-500 focus:ring-orange-500'} rounded-lg focus:ring-2 focus:border-transparent transition-colors`}
              placeholder="Confirma tu contraseña"
              required
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className={`absolute right-3 top-1/2 transform -translate-y-1/2 ${darkMode ? 'text-gray-500 hover:text-gray-300' : 'text-gray-400 hover:text-gray-600'} transition-colors`}
            >
              {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white py-3 px-4 rounded-lg font-semibold hover:from-orange-600 hover:to-red-600 focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shadow-lg"
        >
          {loading ? (
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
          ) : (
            <>
              <UserPlus className="h-5 w-5 mr-2" />
              Crear Cuenta
            </>
          )}
        </button>
      </form>

      <div className="mt-6 text-center">
        <p className={`${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
          ¿Ya tienes cuenta?{' '}
          <button
            onClick={onToggleMode}
            className={`${darkMode ? 'text-orange-400 hover:text-orange-300' : 'text-orange-600 hover:text-orange-700'} font-medium transition-colors`}
          >
            Inicia Sesión
          </button>
        </p>
      </div>
    </div>
  );
};

export default SignupForm;