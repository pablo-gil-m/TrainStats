/**
 * Componente funcional que renderiza el feed social
 * 
 * Pablo Gil Martín - TrainStats
 */
import { useState, useEffect, FC } from 'react';
import { Users, Clock } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { getSocialFeed } from '../../../services/firestoreService'; 
import { Workout, UserProfile } from '../../../types/fitness';

type FeedItem = Workout & { user: UserProfile, createdAt: string };

const SocialFeed: FC = () => {
  const { currentUser, darkMode } = useAuth();
  const [feedItems, setFeedItems] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (currentUser) {
      loadSocialFeed();
    }
  }, [currentUser]);

  const loadSocialFeed = async () => {
    if (!currentUser) return;
    
    try {
      setLoading(true);
      const feed = await getSocialFeed(currentUser.uid); 
      setFeedItems(feed);
    } catch (error) {
    } finally {
      setLoading(false);
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return 'Justo ahora';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}min`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d`;
    return date.toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8 text-center">
        <div className={`animate-spin rounded-full h-12 w-12 border-b-2 ${darkMode ? 'border-orange-500' : 'border-blue-600'} mx-auto`}></div>
        <p className={`${darkMode ? 'text-gray-400' : 'text-gray-500'} mt-4`}>Cargando actividad...</p>
      </div>
    );
  }

  return (
    <div className={`max-w-2xl mx-auto px-4 py-4 md:py-8 ${darkMode ? 'bg-gray-900' : ''}`}>
      <div className="mb-6 md:mb-8">
        <h1 className={`text-2xl md:text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'} mb-2`}>Actividad</h1>
        <p className={`${darkMode ? 'text-gray-300' : 'text-gray-600'} text-sm md:text-base`}>Mira lo que la gente a la que sigues ha estado entrenando.</p>
      </div>

      {feedItems.length === 0 ? (
        <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'} rounded-xl shadow-md border p-8 text-center`}>
          <Users className={`h-12 w-12 ${darkMode ? 'text-gray-600' : 'text-gray-300'} mx-auto mb-4`} />
          <p className={`${darkMode ? 'text-gray-400' : 'text-gray-500'} mb-2`}>Tu feed de actividad está vacío</p>
          <p className={`text-sm ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
            Sigue a otros usuarios para ver sus entrenamientos aquí.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {feedItems.map((item) => (
            <div
              key={item.id}
              className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} rounded-xl shadow-md border p-4 md:p-6 hover:shadow-lg transition-shadow`}
            >
              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-white font-semibold text-lg">
                    {item.user.displayName.charAt(0).toUpperCase()}
                  </span>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center flex-wrap space-x-2 mb-2 text-sm">
                    <span className={`font-semibold ${darkMode ? 'text-gray-100' : 'text-gray-900'}`}>{item.user.displayName}</span>
                    <span className={`${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>ha completado un entrenamiento</span>
                    <span className={`${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>•</span>
                    <span className={`${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{formatTimeAgo(item.createdAt)}</span>
                  </div>

                  <h3 className={`font-semibold text-lg mb-2 ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>{item.name}</h3>
                  
                  <div className={`flex items-center text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'} mb-4`}>
                    <Clock className="h-4 w-4 mr-1.5" />
                    <span>Duración: {item.duration} minutos</span>
                  </div>

                  <div className={`space-y-1 pl-4 border-l-2 ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                    {item.exercises.slice(0, 2).map(ex => (
                      <p key={ex.exerciseId} className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{ex.exerciseName}</p>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SocialFeed;