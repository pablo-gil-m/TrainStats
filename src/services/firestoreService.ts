/**
 * Servicio de comunicación con Firestore
 * 
 * Pablo Gil Martín - TrainStats
 */

import { 
  collection, 
  doc, 
  addDoc, 
  getDocs, 
  getDoc,
  deleteDoc, 
  query, 
  where, 
  orderBy,
  updateDoc,
  onSnapshot,
  Timestamp, 
  setDoc,
  limit,
  arrayUnion,
  arrayRemove,
  increment,
  runTransaction,
  DocumentData,
  QueryDocumentSnapshot,
  startAfter,
  or,
  and
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { Exercise, ExerciseRoutine, Workout, UserProfile } from '../types/fitness';

const WORKOUTS_COLLECTION = 'workouts';
const ROUTINES_COLLECTION = 'routines';
const EXERCISES_COLLECTION = 'ejercicios';
const PROFILES_COLLECTION = 'profiles';
const USERNAMES_COLLECTION = 'usernames';


// Guardado de entrenamientos
export const saveWorkoutToFirestore = async (workout: Omit<Workout, 'id'>, userId: string): Promise<string> => {
  try {
    const workoutData = {
      ...workout,
      userId,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    };
    const docRef = await addDoc(collection(db, WORKOUTS_COLLECTION), workoutData);
    return docRef.id;
  } catch (error) {
    console.error('Error saving workout:', error);
    throw error;
  }
};

// Obtención de entrenamientos
export const getWorkoutsFromFirestore = async (userId: string): Promise<Workout[]> => {
  try {
    const q = query(
      collection(db, WORKOUTS_COLLECTION),
      where('userId', '==', userId),
      orderBy('date', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    
    const workouts: Workout[] = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...(doc.data() as Omit<Workout, 'id'>)
    }));
    
    return workouts;
  } catch (error) {
    console.error('Error fetching workouts:', error);
    throw error;
  }
};

// Eliminación de entrenamientos
export const deleteWorkoutFromFirestore = async (workoutId: string): Promise<void> => {
  try {
    await deleteDoc(doc(db, WORKOUTS_COLLECTION, workoutId));
  } catch (error) {
    console.error('Error deleting workout:', error);
    throw error;
  }
};

// Actualización de entrenamientos
export const updateWorkoutInFirestore = async (workoutId: string, updates: Partial<Workout>): Promise<void> => {
  try {
    const workoutRef = doc(db, WORKOUTS_COLLECTION, workoutId);
    await updateDoc(workoutRef, {
      ...updates,
      updatedAt: Timestamp.now()
    });
  } catch (error) {
    console.error('Error updating workout:', error);
    throw error;
  }
};


// Obtención de rutinas
export const getRoutinesFromFirestore = async (userId: string): Promise<ExerciseRoutine[]> => {
  try {
    const q = query(
      collection(db, ROUTINES_COLLECTION),
      where('userId', '==', userId),
      orderBy('updatedAt', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...(doc.data() as Omit<ExerciseRoutine, 'id'>)
    }));
  } catch (error) {
    console.error('Error fetching routines:', error);
    throw error;
  }
};

// Guardado de rutinas
export const saveOrUpdateRoutine = async (
  routine: Partial<ExerciseRoutine>,
  userId: string
): Promise<string> => {
  try {
    if (routine.id) {
      const routineRef = doc(db, ROUTINES_COLLECTION, routine.id);
      const { id, ...updates } = routine;
      await updateDoc(routineRef, {
        ...updates,
        userId: userId,
        updatedAt: Timestamp.now()
      }); 
      return routine.id;
    } else {
      const routineData = {
        ...routine,
        userId,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      };
      const docRef = await addDoc(collection(db, ROUTINES_COLLECTION), routineData);
      return docRef.id;
    }
  } catch (error) {
    console.error('Error guardando la rutina:', error);
    throw new Error('No se pudo guardar la rutina en Firestore.');
  }
};

// Eliminación de rutinas
export const deleteRoutineFromFirestore = async (routineId: string): Promise<void> => {
  try {
    await deleteDoc(doc(db, ROUTINES_COLLECTION, routineId));
  } catch (error) {
    console.error('Error deleting routine:', error);
    throw error;
  }
};


// Obtención de listado de ejercicios
export const getAllExercises = async (): Promise<Exercise[]> => {
  try {
    const exercisesCollection = collection(db, EXERCISES_COLLECTION);
    const snapshot = await getDocs(exercisesCollection);
    return snapshot.docs.map(doc => ({
      firestoreId: doc.id,
      ...(doc.data() as Omit<Exercise, 'firestoreId'>)
    }));
  } catch (error) {
    console.error('Error fetching exercises:', error);
    return [];
  }
};


// Creación de perfiles de usuario
export const createProfileDocument = async (uid: string, profileData: Omit<UserProfile, 'id' | 'uid'>): Promise<void> => {
  try {
    const profileRef = doc(db, PROFILES_COLLECTION, uid);
    await setDoc(profileRef, {
      ...profileData,
      uid: uid,
      following: [],
      followingCount: 0,
      followersCount: 0,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    });
  } catch (error) {
    console.error('Error creating user profile document:', error);
    throw error;
  }
};

// Obtención del perfil de un usuario
export const getUserProfile = async (uid: string): Promise<UserProfile | null> => {
  try {
    const profileRef = doc(db, PROFILES_COLLECTION, uid);
    const docSnap = await getDoc(profileRef);
    
    if (!docSnap.exists()) return null;
    
    return {
      id: docSnap.id,
      ...(docSnap.data() as Omit<UserProfile, 'id'>)
    };
  } catch (error) {
    console.error('Error fetching user profile:', error);
    throw error;
  }
};

// Actualización del perfil de un usuario
export const updateUserProfile = async (uid: string, updates: Partial<UserProfile>): Promise<void> => {
  try {
    const profileRef = doc(db, PROFILES_COLLECTION, uid);
    await updateDoc(profileRef, {
      ...updates,
      updatedAt: Timestamp.now()
    });
  } catch (error) {
    console.error('Error updating user profile:', error);
    throw error;
  }
};

// Búsqueda de usuario por nombre de usuario
export const searchUsersByUsername = async (searchTerm: string, currentUserId: string): Promise<UserProfile[]> => {
  try {
    const lowerCaseSearchTerm = searchTerm.toLowerCase();
    const q = query(
      collection(db, PROFILES_COLLECTION),
      where('username', '>=', lowerCaseSearchTerm),
      where('username', '<=', lowerCaseSearchTerm + '\uf8ff'),
    );
    
    const querySnapshot = await getDocs(q);
    const users: UserProfile[] = [];
    
    querySnapshot.forEach((doc) => {
      if (doc.id !== currentUserId) {
        users.push({
          id: doc.id,
          ...(doc.data() as Omit<UserProfile, 'id'>)
        });
      }
    });
    
    return users;
  } catch (error) {
    console.error('Error searching users:', error);
    throw error;
  }
};

// Seguir usuario
export const followUser = async (followerUid: string, followedUid: string): Promise<void> => {
  if (followerUid === followedUid) return;
  try {
    const followerRef = doc(db, PROFILES_COLLECTION, followerUid);
    const followedRef = doc(db, PROFILES_COLLECTION, followedUid);
    await updateDoc(followerRef, {
      following: arrayUnion(followedUid),
      followingCount: increment(1)
    });
    await updateDoc(followedRef, {
      followersCount: increment(1)
    });

  } catch (error) {
    console.error("Error al seguir al usuario:", error);
    throw error;
  }
};

// Dejar de seguir a un usuario
export const unfollowUser = async (followerUid: string, followedUid: string): Promise<void> => {
  if (followerUid === followedUid) return;
  try {
    const followerRef = doc(db, PROFILES_COLLECTION, followerUid);
    const followedRef = doc(db, PROFILES_COLLECTION, followedUid);
    await updateDoc(followerRef, {
      following: arrayRemove(followedUid),
      followingCount: increment(-1)
    });

    await updateDoc(followedRef, {
      followersCount: increment(-1)
    });

  } catch (error) {
    console.error("Error al dejar de seguir al usuario:", error);
    throw error;
  }
};

// Obtención de perfiles seguidos
export const getFollowingProfiles = async (userId: string): Promise<UserProfile[]> => {
  try {
    const userProfile = await getUserProfile(userId);
    if (!userProfile || !userProfile.following || userProfile.following.length === 0) {
      return [];
    }
    const followingUids = userProfile.following;
    const profilePromises = followingUids.map(uid => getUserProfile(uid));
    const profiles = await Promise.all(profilePromises);

    return profiles.filter((profile): profile is UserProfile => profile !== null);
    
  } catch (error) {
    console.error("Error fetching following profiles:", error);
    throw error;
  }
};

type FeedItem = Workout & { user: UserProfile, createdAt: string };

// Obtención del feed social
export const getSocialFeed = async (userId: string): Promise<FeedItem[]> => {
  try {
    const followingProfiles = await getFollowingProfiles(userId);
    if (followingProfiles.length === 0) {
      return []; 
    }
    const profilesMap = new Map(followingProfiles.map(p => [p.uid, p]));
    const followingUids = Array.from(profilesMap.keys());

    const q = query(
      collection(db, WORKOUTS_COLLECTION),
      where('userId', 'in', followingUids.slice(0, 30)),
      orderBy('createdAt', 'desc'),
      limit(20)
    );

    const workoutsSnapshot = await getDocs(q);

    const feedItems: FeedItem[] = workoutsSnapshot.docs
      .map(doc => {
        const workoutData = doc.data();
        const user = profilesMap.get(workoutData.userId);

        if (!user) {
          return null;
        }

        const workout: Workout = {
          id: doc.id,
          date: workoutData.date,
          name: workoutData.name,
          exercises: workoutData.exercises,
          duration: workoutData.duration,
          notes: workoutData.notes
        };

        return {
          ...workout,
          user,
          createdAt: (workoutData.createdAt as Timestamp).toDate().toISOString()
        };
      })
      .filter((item): item is FeedItem => item !== null); 

    return feedItems;

  } catch (error) {
    console.error("Error fetching social feed:", error);
    throw error;
  }
};

// Guardado de nombre de usuario unívoco (falla si el nombre de usuario ya existe, instando al usuario a introducir otro)
export const setUsername = async (uid: string, newUsername: string): Promise<void> => {
  const userProfileRef = doc(db, PROFILES_COLLECTION, uid);
  const usernameRef = doc(db, USERNAMES_COLLECTION, newUsername);

  try {
    await runTransaction(db, async (transaction) => {
      const usernameDoc = await transaction.get(usernameRef);
      if (usernameDoc.exists()) {
        throw new Error(`El nombre de usuario "@${newUsername}" ya está en uso.`);
      }

      const profileDoc = await transaction.get(userProfileRef);
      if (profileDoc.exists() && profileDoc.data().username) {
        throw new Error("Ya tienes un nombre de usuario y no se puede cambiar.");
      }

      transaction.set(usernameRef, { uid: uid });
      transaction.update(userProfileRef, { username: newUsername });
    });    
  } catch (error) {
    console.error("Error al establecer el nombre de usuario:", error);
    throw error;
  }
};

// Eliminación de perfil de usuario
export const deleteUserProfile = async (uid: string): Promise<void> => {
  const profileDocRef = doc(db, 'profiles', uid);
  await deleteDoc(profileDocRef);
};

// Búsqueda de rutinas públicas
export const searchPublicRoutines = async (
  searchTerm: string,
  currentUserId: string,
  lastDoc?: QueryDocumentSnapshot<DocumentData>,
  limitCount: number = 20
): Promise<{ routines: ExerciseRoutine[], lastDoc: QueryDocumentSnapshot<DocumentData> | null }> => {
  try {
    const lowerCaseSearchTerm: string = searchTerm.toLowerCase();
    let q = query(
      collection(db, ROUTINES_COLLECTION),
      and(
        where('isPublic', '==', true),
      ),
      orderBy('updatedAt', 'desc'),
      limit(limitCount)
    );

    if (lastDoc) {
      q = query(
        collection(db, ROUTINES_COLLECTION),
        where('isPublic', '==', true),
        orderBy('updatedAt', 'desc'),
        startAfter(lastDoc),
        limit(limitCount)
      );
    }

    const querySnapshot = await getDocs(q);
    const routinesPromises: Promise<ExerciseRoutine | null>[] = [];
    let newLastDoc: QueryDocumentSnapshot<DocumentData> | null = null;

    querySnapshot.forEach((routineDoc) => {
      newLastDoc = routineDoc; 
      const data = routineDoc.data();
      
      const routinePromise = async (): Promise<ExerciseRoutine | null> => {
        const routineBase = {
          id: newLastDoc?.id,
          name: data.name,
          description: data.description,
          exercises: data.exercises,
          estimatedDuration: data.estimatedDuration,
          difficulty: data.difficulty,
          category: data.category,
          createdAt: data.createdAt?.toDate?.()?.toISOString() || data.createdAt,
          updatedAt: data.updatedAt?.toDate?.()?.toISOString() || data.updatedAt,
          isPublic: data.isPublic || false,
          userId: data.userId,
          ownerUsername: data.ownerUsername,
          ownerDisplayName: data.ownerDisplayName,
          profileUsername: 'N/A'
        };
        const profileRef = doc(db, PROFILES_COLLECTION, routineBase.userId);
        try {
            const profileSnap = await getDoc(profileRef);
            if (profileSnap.exists()) {
                routineBase.ownerUsername = profileSnap.data().username; 
                routineBase.ownerDisplayName = profileSnap.data().displayName;
            }
        } catch (profileError) {
            console.error(`Error fetching profile for userId ${routineBase.userId}:`, profileError);
        }
        if (!searchTerm ||
          routineBase.name.toLowerCase().includes(lowerCaseSearchTerm) ||
          routineBase.description?.toLowerCase().includes(lowerCaseSearchTerm) ||
          routineBase.ownerUsername?.toLowerCase().includes(lowerCaseSearchTerm) ||
          routineBase.ownerDisplayName?.toLowerCase().includes(lowerCaseSearchTerm) ||
          routineBase.profileUsername?.toLowerCase().includes(lowerCaseSearchTerm)) {
          return routineBase;
        }

        return null; 
      };
      
      routinesPromises.push(routinePromise());
    });

    const resolvedRoutines = await Promise.all(routinesPromises);

    const routines = resolvedRoutines.filter((routine): routine is ExerciseRoutine => routine !== null);

    return { routines, lastDoc: newLastDoc };
  } catch (error) {
    console.error('Error searching public routines:', error);
    throw error;
  }
};

// Búsqueda de rutinas
export const searchRoutines = async (
  searchTerm: string,
  userId: string,
  lastDoc?: QueryDocumentSnapshot<DocumentData>,
  limitCount: number = 20
): Promise<{ routines: ExerciseRoutine[], lastDoc: QueryDocumentSnapshot<DocumentData> | null }> => {
  try {
    const userRoutines = await getRoutinesFromFirestore(userId);
    
    const { routines: publicRoutines, lastDoc: newLastDoc } = await searchPublicRoutines(
      searchTerm, 
      userId, 
      lastDoc, 
      limitCount
    );
    const filteredUserRoutines = userRoutines.filter(routine => 
      !searchTerm || 
      routine.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      routine.description?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const allRoutines = [...filteredUserRoutines, ...publicRoutines];
    const uniqueRoutines = allRoutines.filter((routine, index, self) => 
      index === self.findIndex(r => r.id === routine.id)
    );

    uniqueRoutines.sort((a, b) => 
      new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );

    return { routines: uniqueRoutines, lastDoc: newLastDoc };
  } catch (error) {
    console.error('Failed to search routines:', error);
    return { routines: [], lastDoc: null };
  }
};