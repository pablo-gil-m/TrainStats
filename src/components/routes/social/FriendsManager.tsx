/**
 * Componente funcional que renderiza el panel de búsqueda y seguimiento de otros usuarios (amigos)
 * 
 * Pablo Gil Martín - TrainStats
 */
import { useState, useEffect, useMemo, useCallback, memo, FC } from 'react';
import { Users, Search, UserPlus, UserX, Dot, Loader2 } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { 
  searchUsersByUsername, 
  followUser,
  unfollowUser,
  getFollowingProfiles
} from '../../../services/firestoreService';
import { UserProfile } from '../../../types/fitness';
import UserAvatar from '../../common/UserAvatar';
import CustomButton from '../../common/Button'; 

interface UserListItemProps {
  user: UserProfile;
  isFollowing: boolean;
  isCurrentUser: boolean;
  onFollow: (user: UserProfile) => void;
  onUnfollow: (user: UserProfile) => void;
  darkMode?: boolean; 
}

const UserListItem: FC<UserListItemProps> = memo(({ 
  user, 
  isFollowing,
  isCurrentUser,
  onFollow, 
  onUnfollow,
  darkMode
}) => (
  <div className={`flex items-center justify-between p-4 border rounded-lg transition-colors ${darkMode ? 'border-gray-700 hover:bg-gray-700/50' : 'border-gray-200 hover:bg-gray-50'}`}>
    <div className="flex items-center">
      <UserAvatar username={user.username} displayName={user.displayName} className="w-12 h-12 mr-4" />
      <div>
        <h3 className={`font-semibold ${darkMode ? 'text-gray-100' : 'text-gray-900'}`}>{user.displayName}</h3>
        <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>@{user.username}</p>
        <div className={`flex items-center text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'} mt-1`}>
          <span><span className="font-bold">{user.followingCount || 0}</span> Siguiendo</span>
          <Dot className="w-4 h-4 mx-1" />
          <span><span className="font-bold">{user.followersCount || 0}</span> Seguidores</span>
        </div>
      </div>
    </div>
    
    {!isCurrentUser && (
      isFollowing ? (
        <CustomButton 
          accent=""
          onClick={() => onUnfollow(user)} 
          className="!bg-red-500 hover:!bg-red-600 text-white shrink-0"
        >
          <UserX className="h-4 w-4 mr-1" />
          Dejar de seguir
        </CustomButton>
      ) : (
        <CustomButton
          accent="primary"
          onClick={() => onFollow(user)}
          className="shrink-0"
        >
          <UserPlus className="h-4 w-4 mr-2" />
          Seguir
        </CustomButton>
      )
    )}
  </div>
));

const FriendsManager: FC = () => {
  const { currentUser, darkMode } = useAuth();
  
  const [followingList, setFollowingList] = useState<UserProfile[]>([]);
  const [searchResults, setSearchResults] = useState<UserProfile[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);

  useEffect(() => {
    if (currentUser) {
      const loadFollowingData = async () => {
        setLoading(true);
        try {
          const userFollowing = await getFollowingProfiles(currentUser.uid);
          setFollowingList(userFollowing);
        } catch (error) {
          console.error('Error al cargar la lista de seguidos:', error);
        } finally {
          setLoading(false);
        }
      };
      loadFollowingData();
    }
  }, [currentUser]);

  useEffect(() => {
    if (!searchTerm.trim()) {
      setSearchResults([]);
      setSearchLoading(false);
      return;
    }

    setSearchLoading(true);
    const debounceTimer = setTimeout(() => {
      if (currentUser) {
        searchUsersByUsername(searchTerm, currentUser.uid)
          .then(setSearchResults)
          .catch(err => console.error('Error al buscar usuarios:', err))
          .finally(() => setSearchLoading(false));
      }
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [searchTerm, currentUser]);

  const handleFollow = useCallback(async (userToFollow: UserProfile) => {
    if (!currentUser) return;
    try {
      await followUser(currentUser.uid, userToFollow.uid);
      setFollowingList(prev => [...prev, userToFollow]);
    } catch (error) {
      console.error('Error al seguir al usuario:', error);
    }
  }, [currentUser]);

  const handleUnfollow = useCallback(async (userToUnfollow: UserProfile) => {
    if (!currentUser) return;
    try {
      await unfollowUser(currentUser.uid, userToUnfollow.uid);
      setFollowingList(prev => prev.filter(user => user.uid !== userToUnfollow.uid));
    } catch (error) {
      console.error('Error al dejar de seguir al usuario:', error);
    }
  }, [currentUser]);

  const followingUIDs = useMemo(() => new Set(followingList.map(user => user.uid)), [followingList]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className={`h-8 w-8 animate-spin ${darkMode ? 'text-orange-500' : 'text-blue-600'}`} />
      </div>
    );
  }

  return (
    <div className={`max-w-4xl mx-auto px-4 py-4 md:py-8 space-y-8 ${darkMode ? 'bg-gray-900' : ''}`}>
      <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'} rounded-xl shadow-md border p-4 md:p-6`}>
        <h2 className={`text-lg font-semibold flex items-center mb-6 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
          <Search className={`h-5 w-5 mr-2 ${darkMode ? 'text-orange-500' : 'text-blue-600'}`} />
          Buscar usuarios
        </h2>
        <div className="relative mb-6">
           <input
             type="text"
             placeholder="Buscar por nombre de usuario..."
             value={searchTerm}
             onChange={(e) => setSearchTerm(e.target.value)}
             className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:ring-orange-500 focus:border-orange-500' : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'}`}
           />
           <Search className={`absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`} />
           {searchLoading && <Loader2 className={`absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 animate-spin ${darkMode ? 'text-gray-400' : 'text-gray-400'}`} />}
        </div>
        
        <div className="space-y-4">
          {searchResults.map((user) => (
             <UserListItem 
               key={user.uid} 
               user={user} 
               isFollowing={followingUIDs.has(user.uid)}
               isCurrentUser={currentUser?.uid === user.uid}
               onFollow={handleFollow}
               onUnfollow={handleUnfollow}
               darkMode={darkMode} 
             />
          ))}
          {searchTerm && !searchLoading && searchResults.length === 0 && (
            <div className={`text-center py-8 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>No se encontraron usuarios.</div>
          )}
        </div>
      </div>

      <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'} rounded-xl shadow-md border p-4 md:p-6`}>
        <h2 className={`text-lg font-semibold flex items-center mb-6 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
          <Users className={`h-5 w-5 mr-2 ${darkMode ? 'text-green-400' : 'text-green-600'}`} />
          Siguiendo ({followingList.length})
        </h2>
        {followingList.length === 0 ? (
          <div className={`text-center py-8 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
             Aún no sigues a nadie. ¡Usa el buscador para encontrar atletas!
          </div>
        ) : (
          <div className="space-y-4">
            {followingList.map((user) => (
               <UserListItem
                 key={user.uid}
                 user={user}
                 isFollowing={true}
                 isCurrentUser={currentUser?.uid === user.uid}
                 onFollow={handleFollow}
                 onUnfollow={handleUnfollow}
                 darkMode={darkMode} 
               />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default FriendsManager;