/**
 * Componente funcional que renderiza el formulario de inicio de sesión
 * 
 * Pablo Gil Martín - TrainStats
 */
import { FC, useState } from 'react';
import { Mail, Lock, Eye, EyeOff, LogIn } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { getAuth, GoogleAuthProvider, signInWithPopup, User as FirebaseUser } from 'firebase/auth';
import { doc, DocumentReference, DocumentSnapshot, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../../config/firebase';
import CustomButton from '../common/Button';
export interface AuthFormProps {
  onToggleMode: () => void;
}

const LoginForm: FC<AuthFormProps> = ({ onToggleMode }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, forceProfileCheck, darkMode } = useAuth();
  const auth = getAuth();

  const handleGoogleSignIn = async () => {
    const provider = new GoogleAuthProvider();
    setLoading(true);
    setError('');
    try {
      const result = await signInWithPopup(auth, provider);
      if (result) {
        const { user } = result;
        const profileRef: DocumentReference = doc(db, 'profiles', user.uid);
        const profileSnap: DocumentSnapshot = await getDoc(profileRef);
        if (!profileSnap.exists()) {
            await setDoc(profileRef, {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName,
            createdAt: new Date(),
            following: [],
            followers: [],
          });
        }
        forceProfileCheck();
      }
    } catch (error: any) {
      if (error.code !== 'auth/popup-closed-by-user') {
        setError('Fallo al iniciar sesión con Google.');
      }
    } finally {
      setLoading(false);
    }
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      const user = auth.currentUser;
      if (!user) {
        throw new Error("No se pudo obtener el usuario después del login.");
      }
    } catch (error: any) {
      setError('Fallo al iniciar sesión. Comprueba tus credenciales.');
    } finally {
      setLoading(false);
    }
  };

  const GoogleSignInButton: React.FC<{ onClick: () => void; disabled: boolean }> = ({ onClick, disabled }) => (
    <CustomButton accent="" onClick={onClick} className={darkMode ? 'w-full border-gray-600 bg-gray-700 text-gray-200 hover:bg-gray-600' : 'w-full border-gray-300 bg-white text-gray-800 hover:bg-gray-100'}>
      <svg className="w-5 h-5 mr-3" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12s5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24s8.955,20,20,20s20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"></path><path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"></path><path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.222,0-9.618-3.317-11.28-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"></path><path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571l6.19,5.238C42.021,35.596,44,30.138,44,24C44,22.659,43.862,21.35,43.611,20.083z"></path></svg>
      Continuar con Google
    </CustomButton>
  );

  return (
    <div className="w-full max-w-md mx-auto">
    <div className="text-center mb-8">
        <h2 className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'} mb-2`}>Bienvenido a TrainStats</h2>
        <p className={`${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>Inicia sesión para continuar entrenando</p>
      </div>

      {error && (
        <div className={`mb-4 p-4 ${darkMode ? 'bg-red-900/20 border-red-800' : 'bg-red-50 border-red-200'} border rounded-lg`}>
          <p className={`${darkMode ? 'text-red-400' : 'text-red-600'} text-sm`}>{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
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
              placeholder="Ingresa tu correo"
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
              placeholder="Ingresa tu contraseña"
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
        <CustomButton accent="primary" loading={loading} isSubmit className="w-full">
          {loading ? (
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
          ) : (
            <>
              <LogIn className="h-5 w-5 mr-2" />
              Iniciar Sesión
            </>
          )}
        </CustomButton>
      </form>
      
      <GoogleSignInButton onClick={handleGoogleSignIn} disabled={loading} />

      <div className="mt-6 text-center">
        <p className={`${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
          ¿No tienes una cuenta?{' '}
          <button
            onClick={onToggleMode}
            className={`${darkMode ? 'text-orange-400 hover:text-orange-300' : 'text-orange-600 hover:text-orange-700'} font-medium transition-colors`}
          >
            Regístrate
          </button>
        </p>
      </div>
    </div>
  );
};

export default LoginForm;