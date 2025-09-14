/**
 * Contexto de autenticación y gestión de identidades
 * 
 * Pablo Gil Martín - TrainStats
 */
import { createContext, useContext, useState, useEffect, ReactNode, useCallback, FC } from 'react';
import { getAuth, onAuthStateChanged, User, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, UserCredential } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { getUserProfile } from '../services/firestoreService';

type ProfileStatus = 'UNKNOWN' | 'INCOMPLETE' | 'COMPLETE';

interface AuthContextType {
  currentUser: User | null;
  profileStatus: ProfileStatus;
  loading: boolean;
  darkMode: boolean;
  toggleDarkMode: () => void;
  signup: (email: string, password: string, displayName: string) => Promise<UserCredential>;
  login: (email: string, password: string) => Promise<UserCredential>;
  logout: () => Promise<void>;
  forceProfileCheck: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);


// Custom hook para el manejo de identidades
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};

// Proveedor de identidad (componente funcional)
export const AuthProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [profileStatus, setProfileStatus] = useState<ProfileStatus>('UNKNOWN');
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('trainstats_dark_mode');
    return saved ? JSON.parse(saved) : true;
  });
  const auth = getAuth();

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    localStorage.setItem('trainstats_dark_mode', JSON.stringify(newMode));
    document.documentElement.classList.toggle('dark', newMode);
  };

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  const checkUserProfile = async (user: User) => {
    try {
      const profile = await getUserProfile(user.uid);
      if (profile) {
        if (profile.username) setProfileStatus('COMPLETE');
        else setProfileStatus('INCOMPLETE');
      } else setProfileStatus('UNKNOWN');
    } catch (error) {
      console.error("AuthContext: Error checking user profile", error);
      setProfileStatus('INCOMPLETE');
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setCurrentUser(user);
        await checkUserProfile(user);
      } else {
        setCurrentUser(null);
        setProfileStatus('UNKNOWN');
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  // Función de registro de usuarios
  const signup = async (email: string, password: string, displayName: string): Promise<UserCredential> => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    await setDoc(doc(db, "profiles", user.uid), {
      uid: user.uid,
      email: user.email,
      displayName: displayName,
      createdAt: new Date(),
      following: [],
      followers: [],
    });

    setCurrentUser(user);
    setProfileStatus('INCOMPLETE');
    
    return userCredential;
  };

  // Función de inicio de sesión
  const login = async (email: string, password: string): Promise<UserCredential> => {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    setCurrentUser(user);
    await checkUserProfile(user);

    return userCredential;
  };

  const logout = async () => {
    await signOut(auth);
    setCurrentUser(null);
    setProfileStatus('UNKNOWN');
  };
  
  const forceProfileCheck = () => {
      if (auth.currentUser) {
          checkUserProfile(auth.currentUser);
      }
  };

  const value = {
    currentUser,
    profileStatus,
    loading,
    darkMode,
    toggleDarkMode,
    signup,
    login,
    logout,
    forceProfileCheck
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};