/**
 * Componente funcional que renderiza el modal de asignación de nombres de usuario unívocos
 * 
 * Pablo Gil Martín - TrainStats
 */
import { FC, useState } from 'react';
import { toast } from 'react-toastify';
import { AtSign, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { setUsername as setUsernameService, deleteUserProfile } from '../../services/firestoreService';

const SetUsernameModal: FC<any> = () => {
  const { currentUser, forceProfileCheck, darkMode } = useAuth();
  const [newUsername, setNewUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [error, setError] = useState('');

  const handleSetUsername = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setError("Usuario no encontrado.");
      return;
    }
    if (!/^[a-z0-9_]{3,20}$/.test(newUsername)) {
      setError('El nombre de usuario debe tener entre 3 y 20 caracteres y solo puede contener letras minúsculas, números y guiones bajos.');
      return;
    }
    
    setLoading(true);
    setError('');
    try {
      await setUsernameService(currentUser.uid, newUsername);
      toast.success(`¡Bienvenido, @${newUsername}!`);
      forceProfileCheck();
    } catch (err: any) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelRegistration = async () => {
    if (!currentUser) {
      toast.error("No se encontró al usuario para cancelar.");
      return;
    }
    
    setIsCancelling(true);
    setError('');

    try {
      await deleteUserProfile(currentUser.uid);
      
      await currentUser.delete();
      
      toast.info("Registro cancelado.");
    } catch (error: any) {
      console.error("Error al cancelar el registro:", error);
      setError("Ocurrió un error al cancelar el registro. Por favor, contacta a soporte.");
      toast.error("No se pudo cancelar el registro.");
    } finally {
      setIsCancelling(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
      <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-2xl p-8 w-full max-w-md text-center transform transition-all relative border ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
        
        <button
          onClick={handleCancelRegistration}
          disabled={loading || isCancelling}
          className={`absolute top-4 right-4 ${darkMode ? 'text-gray-500 hover:text-gray-300' : 'text-gray-400 hover:text-gray-600'} transition-colors disabled:opacity-50`}
          aria-label="Cancelar registro"
        >
          <X className="h-6 w-6" />
        </button>

        <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'} mb-2`}>¡Un último paso!</h2>
        <p className={`${darkMode ? 'text-gray-300' : 'text-gray-600'} mb-6`}>Elige un nombre de usuario único para completar tu perfil.</p>
        
        <form onSubmit={handleSetUsername} className="space-y-4">
          <div className="relative">
            <AtSign className={`absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`} />
            <input
              id="newUsername"
              type="text"
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
              className={`w-full pl-12 pr-4 py-3 border ${darkMode ? 'border-gray-600 bg-gray-700 text-white placeholder-gray-400 focus:ring-orange-500' : 'border-gray-300 bg-white text-gray-900 placeholder-gray-500 focus:ring-orange-500'} rounded-lg focus:ring-2 transition-colors`}
              placeholder="elige_tu_usuario"
              required
              disabled={isCancelling}
            />
          </div>
          {error && <p className={`${darkMode ? 'text-red-400' : 'text-red-500'} text-sm mt-2`}>{error}</p>}
          <button
            type="submit"
            disabled={loading || isCancelling} 
            className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white py-3 px-4 rounded-lg font-semibold hover:from-orange-600 hover:to-red-600 disabled:opacity-50 flex items-center justify-center shadow-lg transition-all"
          >
            {loading && <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>}
            {isCancelling && "Cancelando..."}
            {!loading && !isCancelling && "Guardar y Continuar"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default SetUsernameModal;