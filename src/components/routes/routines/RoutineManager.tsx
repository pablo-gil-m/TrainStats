/**
 * Componente funcional que renderiza el dashboard de gestión de rutinas
 * 
 * Pablo Gil Martín - TrainStats
 */
import { useState, useEffect, useCallback, useMemo, FC } from 'react';
import { Plus, Edit, Trash2, Copy, Play, Image, Target, Search, Share2, FileText, Globe, User, ChevronDown, AlertTriangle } from 'lucide-react';
import { ExerciseRoutine } from '../../../types/fitness';
import { getRoutines, deleteRoutine, duplicateRoutine } from '../../../utils/routineStorage';
import { saveOrUpdateRoutine, searchRoutines } from '../../../services/firestoreService';
import { useAuth } from '../../../contexts/AuthContext';
import RoutineEditor from './RoutineEditor';
import { toast } from 'react-toastify';
import { exportRoutineAsImage, exportRoutineAsPDF } from '../../../services/exportService';
import { QueryDocumentSnapshot, DocumentData } from 'firebase/firestore';
import CustomButton from '../../common/Button';


interface RoutineManagerProps {
  onStartWorkoutFromRoutine?: (routine: ExerciseRoutine) => void;
}

const RoutineManager: FC<RoutineManagerProps> = ({ onStartWorkoutFromRoutine }) => {
  const { currentUser, darkMode } = useAuth();
  const [routines, setRoutines] = useState<ExerciseRoutine[]>([]);
  const [selectedRoutine, setSelectedRoutine] = useState<ExerciseRoutine | null>(null);
  const [showEditor, setShowEditor] = useState(false);
  const [editingRoutine, setEditingRoutine] = useState<ExerciseRoutine | null>(null);
  const [previousSearchTerm, setPreviousSearchTerm] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDifficulty, setFilterDifficulty] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterOwnership, setFilterOwnership] = useState<'all' | 'mine' | 'public'>('all');
  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);
  const [exportLoading, setExportLoading] = useState<'image' | 'pdf' | null>(null);
  const [lastDoc, setLastDoc] = useState<QueryDocumentSnapshot<DocumentData> | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [showDeleteModal, setShowDeleteModal] = useState<string | null>(null);

  const loadRoutines = useCallback(async () => {
    if (!currentUser?.uid) return;
    
    try {
      setLoading(true);
      const allRoutines = await getRoutines(currentUser.uid);
      setRoutines(allRoutines);
      setLastDoc(null);
      setHasMore(false);
    } catch (error) {
      console.error('Error al cargar rutinas:', error);
      toast.error('Error al cargar las rutinas', { theme: darkMode ? 'dark' : 'light' });
    } finally {
      setLoading(false);
    }
  }, [currentUser?.uid, darkMode]);

  useEffect(() => {
    loadRoutines();
  }, [loadRoutines]);

  const handleSearch = useCallback(async (isLoadMore = false) => {
    if (!currentUser?.uid) return;
    
    try {
      setSearchLoading(true);
      
      const startAfterDoc: QueryDocumentSnapshot<DocumentData, DocumentData> | undefined = isLoadMore ? lastDoc ?? undefined : undefined;
      const { routines: searchResults, lastDoc: newLastDoc } = await searchRoutines(
        searchTerm,
        currentUser.uid,
        startAfterDoc,
        20
      );

      setRoutines(prev => isLoadMore ? [...prev, ...searchResults] : searchResults);
      setLastDoc(newLastDoc);
      setHasMore(searchResults.length === 20);
      
    } catch (error) {
      console.error('Error buscando rutinas:', error);
      toast.error('Error al buscar rutinas', { theme: darkMode ? 'dark' : 'light' });
    } finally {
      setSearchLoading(false);
    }
  }, [currentUser?.uid, lastDoc, searchTerm, darkMode]);

  useEffect(() => {
    if ((searchTerm !== previousSearchTerm) || (previousSearchTerm === '')) {
      setPreviousSearchTerm(searchTerm);
      const timeoutId = setTimeout(() => {
        if (searchTerm.trim()) {
          handleSearch();
        } else {
          if (lastDoc !== null || routines.length > 0) {
              loadRoutines();
          }
        }
      }, 300);

      return () => clearTimeout(timeoutId);
    }  
  }, [searchTerm, handleSearch, loadRoutines]);

  const handleCreateRoutine = () => {
    setEditingRoutine(null);
    setShowEditor(true);
  };

  const handleEditRoutine = (routine: ExerciseRoutine) => {
    if (routine.userId !== currentUser?.uid) {
      toast.error('Solo puedes editar tus propias rutinas', { theme: darkMode ? 'dark' : 'light' });
      return;
    }
    setEditingRoutine(routine);
    setShowEditor(true);
  };
  
  const handleDeleteRoutine = (routineId: string) => {
    const routine = routines.find(r => r.id === routineId);
    if (routine?.userId !== currentUser?.uid) {
      toast.error('Solo puedes borrar tus propias rutinas', { theme: darkMode ? 'dark' : 'light' });
      return;
    }
    setShowDeleteModal(routineId);
  };

  const handleConfirmDelete = async () => {
    if (!showDeleteModal) return;
    try {
      await deleteRoutine(showDeleteModal, currentUser?.uid);
      setRoutines(prev => prev.filter(r => r.id !== showDeleteModal));
      if (selectedRoutine?.id === showDeleteModal) {
        setSelectedRoutine(null);
      }
      toast.success('¡Rutina borrada correctamente!', { theme: darkMode ? 'dark' : 'light' });
    } catch (error) {
      console.error('Error al borrar rutina:', error);
      toast.error('Error al borrar la rutina. Por favor, inténtalo de nuevo.', { theme: darkMode ? 'dark' : 'light' });
    } finally {
      setShowDeleteModal(null);
    }
  };

  const handleDuplicateRoutine = async (routine: ExerciseRoutine) => {
    try {
      if (currentUser?.uid) {
        const duplicatedRoutine = duplicateRoutine(routine);
        await saveOrUpdateRoutine(duplicatedRoutine, currentUser?.uid);
        await loadRoutines();
        toast.success('¡Rutina duplicada correctamente!', { theme: darkMode ? 'dark' : 'light' });
      }
    } catch (error) {
      console.error('Error al duplicar rutina:', error);
      toast.error('Error al duplicar la rutina. Por favor, inténtalo de nuevo.', { theme: darkMode ? 'dark' : 'light' });
    }
  };

  const handlesaveOrUpdateRoutine = async (routine: ExerciseRoutine) => {
    try {
      if (currentUser?.uid) {
        await saveOrUpdateRoutine(routine, currentUser?.uid);
        await loadRoutines();
        setShowEditor(false);
        setEditingRoutine(null);
        toast.success('¡Rutina guardada correctamente!', { theme: darkMode ? 'dark' : 'light' });
      }
    } catch (error) {
      console.error('Error al guardar rutina:', error);
      toast.error('Error al guardar la rutina. Por favor, inténtalo de nuevo.', { theme: darkMode ? 'dark' : 'light' });
    }
  };

  const handleShareRoutine = (routine: ExerciseRoutine) => {
    if (!routine.isPublic) {
      toast.error("Esta rutina es privada y no se puede compartir.", { theme: darkMode ? 'dark' : 'light' });
      return;
    }
    const shareUrl = `${window.location.origin}/shared-routine/${routine.id}`;
    navigator.clipboard.writeText(shareUrl).then(() => {
      toast.success('¡Enlace para compartir copiado al portapapeles!', { theme: darkMode ? 'dark' : 'light' });
    }).catch(() => {
      toast.info(`Enlace para compartir: ${shareUrl}`, { theme: darkMode ? 'dark' : 'light' });
    });
  };

  const handleExportRoutine = async (routine: ExerciseRoutine, format: 'image' | 'pdf') => {
    try {
      setExportLoading(format);
      
      if (format === 'image') {
        await exportRoutineAsImage(routine);
        toast.success('¡Rutina exportada como imagen correctamente!', { theme: darkMode ? 'dark' : 'light' });
      } else {
        await exportRoutineAsPDF(routine);
        toast.success('¡Rutina exportada como PDF correctamente!', { theme: darkMode ? 'dark' : 'light' });
      }
    } catch (error) {
      console.error(`Error al exportar rutina como ${format}:`, error);
      toast.error(`Error al exportar la rutina como ${format}. Por favor, inténtalo de nuevo.`, { theme: darkMode ? 'dark' : 'light' });
    } finally {
      setExportLoading(null);
    }
  };
  
  const getDifficultyColor = (difficulty: string) => {
    if (darkMode) {
      switch (difficulty) {
        case 'Principiante': return 'bg-green-900/50 text-green-300';
        case 'Intermedio': return 'bg-yellow-900/50 text-yellow-300';
        case 'Avanzado': return 'bg-red-900/50 text-red-300';
        default: return 'bg-gray-700 text-gray-300';
      }
    }
    switch (difficulty) {
      case 'Principiante': return 'bg-green-100 text-green-800';
      case 'Intermedio': return 'bg-yellow-100 text-yellow-800';
      case 'Avanzado': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };
  
  const uniqueCategories = useMemo(() => {
    const categories = new Set(routines.map(r => r.category).filter(Boolean));
    return Array.from(categories);
  }, [routines]);

  const filteredRoutines = useMemo(() => {
    return routines.filter(routine => {
      const matchesDifficulty = filterDifficulty === 'all' || routine.difficulty === filterDifficulty;
      const matchesCategory = filterCategory === 'all' || routine.category === filterCategory;
      const matchesOwnership = filterOwnership === 'all' || 
        (filterOwnership === 'mine' && routine.userId === currentUser?.uid) ||
        (filterOwnership === 'public' && !isOwnRoutine(routine));
      
      return matchesDifficulty && matchesCategory && matchesOwnership;
    });
  }, [routines, filterDifficulty, filterCategory, filterOwnership, currentUser?.uid]);

  const isOwnRoutine = (routine: ExerciseRoutine) => routine.userId === currentUser?.uid;

  const iconButtonClass = `p-1 rounded-full !bg-transparent ${darkMode ? 'text-gray-400' : 'text-gray-500'}`;


  if (showEditor) {
    return (
      <RoutineEditor
        routine={editingRoutine}
        onSave={handlesaveOrUpdateRoutine}
        onCancel={() => {
          setShowEditor(false);
          setEditingRoutine(null);
        }}
        darkMode={darkMode}
      />
    );
  }

  return (
    <div className={`max-w-7xl mx-auto px-4 py-4 md:py-8 font-sans ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <div className="mb-6 md:mb-8">
        <h1 className={`text-2xl md:text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'} mb-2`}>Rutinas de Ejercicios</h1>
        <p className={`${darkMode ? 'text-gray-300' : 'text-gray-600'} text-sm md:text-base`}>Crea y descubre plantillas de entrenamiento</p>
      </div>

      <div className="lg:grid lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-4">
          <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} p-4 rounded-xl shadow-sm border mb-6`}>
            <CustomButton 
              accent="primary"
              onClick={handleCreateRoutine} 
              className="w-full mb-4"
            >
              <Plus className="h-5 w-5 mr-2" />
              Crear Nueva Rutina
            </CustomButton>
            
            <div className="relative mb-4">
              <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`} />
              <input 
                type="text" 
                placeholder="Buscar rutinas y creadores..." 
                value={searchTerm} 
                onChange={(e) => setSearchTerm(e.target.value)} 
                className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'border-gray-300'}`}
              />
              {searchLoading && (
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                  <div className={`animate-spin rounded-full h-4 w-4 border-b-2 ${darkMode ? 'border-orange-500' : 'border-blue-600'}`}></div>
                </div>
              )}
            </div>
            
            <div className="grid grid-cols-1 gap-3 mb-4">
              <select 
                value={filterOwnership} 
                onChange={(e) => setFilterOwnership(e.target.value as 'all' | 'mine' | 'public')} 
                className={`w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'border-gray-300'}`}
              >
                <option value="all">Todas las Rutinas</option>
                <option value="mine">Mis Rutinas</option>
                <option value="public">Rutinas Públicas</option>
              </select>
              
              <div className="grid grid-cols-2 gap-2">
                <select 
                  value={filterDifficulty} 
                  onChange={(e) => setFilterDifficulty(e.target.value)} 
                  className={`w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'border-gray-300'}`}
                >
                  <option value="all">Todos los Niveles</option>
                  <option value="Principiante">Principiante</option>
                  <option value="Intermedio">Intermedio</option>
                  <option value="Avanzado">Avanzado</option>
                </select>
                
                <select 
                  value={filterCategory} 
                  onChange={(e) => setFilterCategory(e.target.value)} 
                  className={`w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'border-gray-300'}`}
                >
                  <option value="all">Todas las Categorías</option>
                  {uniqueCategories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
          </div>
        
        {loading ? (
            <div className="text-center p-8">
              <div className={`animate-spin rounded-full h-8 w-8 border-b-2 ${darkMode ? 'border-orange-500' : 'border-blue-600'} mx-auto`}></div>
            </div>
          ) : (
            <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-2">
              {filteredRoutines.length > 0 ? (
                <>
                  {filteredRoutines.map(routine => (
                    <div 
                      key={routine.id} 
                      onClick={() => setSelectedRoutine(routine)}
                      className={`p-4 rounded-xl shadow-sm border-2 transition-all cursor-pointer hover:shadow-md ${
                        darkMode 
                          ? `bg-gray-800 hover:border-orange-500 ${selectedRoutine?.id === routine.id ? 'border-orange-600' : 'border-transparent'}`
                          : `bg-white hover:border-blue-400 ${selectedRoutine?.id === routine.id ? 'border-blue-500' : 'border-transparent'}`
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <h3 className={`text-md font-semibold ${darkMode ? 'text-gray-100' : 'text-gray-900'} truncate pr-2`}>{routine.name}</h3>
                          {routine.ownerUsername && (
                            <div className={`flex items-center mt-1 text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                              {isOwnRoutine(routine) ? (
                                <User className="h-3 w-3 mr-1" />
                              ) : (
                                <Globe className="h-3 w-3 mr-1" />
                              )}
                              <span>
                                {isOwnRoutine(routine) ? 'Tu rutina' : `de @${routine.ownerUsername}`}
                              </span>
                            </div>
                          )}
                        </div>
                        <div className="flex items-center space-x-1 flex-shrink-0">
                          {routine.isPublic && (
                            <CustomButton 
                              accent=""
                              onClick={(e: any) => { e.stopPropagation(); handleShareRoutine(routine); }} 
                              title="Compartir" 
                              className={`p-1 rounded-full !bg-transparent ${darkMode ? 'text-gray-400 hover:text-green-400' : 'text-gray-500 hover:text-green-600'}`}
                            >
                              <Share2 className="h-4 w-4" />
                            </CustomButton>
                          )}
                          {isOwnRoutine(routine) && (
                            <>
                              <CustomButton 
                                accent=""
                                onClick={(e: any) => { e.stopPropagation(); handleEditRoutine(routine); }} 
                                title="Editar" 
                                className={`${iconButtonClass} ${darkMode ? 'hover:text-yellow-400' : 'hover:text-yellow-500'}`}
                              >
                                <Edit className="h-4 w-4" />
                              </CustomButton>
                              <CustomButton 
                                accent=""
                                onClick={(e: any) => { e.stopPropagation(); handleDeleteRoutine(routine.id ?? ''); }} 
                                title="Borrar" 
                                className={`${iconButtonClass} ${darkMode ? 'hover:text-red-400' : 'hover:text-red-500'}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </CustomButton>
                            </>
                          )}
                          <CustomButton 
                            accent=""
                            onClick={(e: any) => { e.stopPropagation(); handleDuplicateRoutine(routine); }} 
                            title="Duplicar" 
                            className={`${iconButtonClass} ${darkMode ? 'hover:text-blue-400' : 'hover:text-blue-500'}`}
                          >
                            <Copy className="h-4 w-4" />
                          </CustomButton>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3 mt-2 text-xs">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full font-medium ${getDifficultyColor(routine.difficulty)}`}>
                          {routine.difficulty}
                        </span>
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full font-medium ${darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-700'}`}>
                          {routine.category}
                        </span>
                        {routine.isPublic && (
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full font-medium ${darkMode ? 'bg-blue-900/50 text-blue-300' : 'bg-blue-100 text-blue-700'}`}>
                            <Globe className="h-3 w-3 mr-1" />
                            Pública
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                  
                  {hasMore && searchTerm && (
                    <CustomButton
                      accent="secondary"
                      onClick={() => handleSearch(true)}
                      disabled={searchLoading}
                      className={`w-full py-3 px-4 border-2 border-dashed rounded-lg transition-colors flex items-center justify-center disabled:opacity-50 ${darkMode ? 'border-gray-600 text-gray-400 hover:border-orange-500 hover:text-orange-400' : 'border-gray-300 text-gray-600 hover:border-blue-300 hover:text-blue-600'}`}
                    >
                      {searchLoading ? (
                        <div className={`animate-spin rounded-full h-4 w-4 border-b-2 ${darkMode ? 'border-orange-500' : 'border-blue-600'} mr-2`}></div>
                      ) : (
                        <ChevronDown className="h-4 w-4 mr-2" />
                      )}
                      Cargar Más Rutinas
                    </CustomButton>
                  )}
                </>
              ) : (
                <div className={`text-center p-6 rounded-lg shadow-sm border ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white'}`}>
                  <Target className={`h-8 w-8 ${darkMode ? 'text-gray-600' : 'text-gray-300'} mx-auto mb-2`} />
                  <p className={`${darkMode ? 'text-gray-400' : 'text-gray-500'} text-sm`}>
                    {searchTerm ? 'No se encontraron rutinas para tu búsqueda' : 'No hay rutinas que coincidan con tus filtros'}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
        <div className="lg:col-span-8 mt-6 lg:mt-0">
          {selectedRoutine ? (
            <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} p-6 rounded-xl shadow-sm border sticky top-4`}>
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <h2 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{selectedRoutine.name}</h2>
                    {selectedRoutine.isPublic && (
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${darkMode ? 'bg-blue-900/50 text-blue-300' : 'bg-blue-100 text-blue-700'}`}>
                        <Globe className="h-3 w-3 mr-1" />
                        Pública
                      </span>
                    )}
                  </div>
                  <p className={`${darkMode ? 'text-gray-300' : 'text-gray-600'} text-sm mb-2`}>{selectedRoutine.description}</p>
                  {selectedRoutine.userId && (
                    <div className={`flex items-center text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                      <User className="h-4 w-4 mr-1" />
                      <span>
                        {isOwnRoutine(selectedRoutine) 
                          ? 'Creada por ti' 
                          : `Creada por ${selectedRoutine.ownerUsername || 'un usuario'}`
                        }
                      </span>
                    </div>
                  )}
                </div>
                <CustomButton 
                  accent=""
                  onClick={() => onStartWorkoutFromRoutine?.(selectedRoutine)} 
                  className="!bg-green-600 hover:!bg-green-700 ml-4 flex-shrink-0"
                >
                  <Play className="h-4 w-4 mr-2"/>
                  Comenzar Entrenamiento
                </CustomButton>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-4 text-sm">
                <div className={`${darkMode ? 'bg-gray-700/50' : 'bg-gray-50'} text-center p-3 rounded-lg`}>
                  <div className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{selectedRoutine.exercises.length}</div>
                  <div className={`${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>Ejercicios</div>
                </div>
                <div className={`${darkMode ? 'bg-gray-700/50' : 'bg-gray-50'} text-center p-3 rounded-lg`}>
                  <div className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>~{selectedRoutine.estimatedDuration}</div>
                  <div className={`${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>Minutos</div>
                </div>
                <div className={`${darkMode ? 'bg-gray-700/50' : 'bg-gray-50'} text-center p-3 rounded-lg`}>
                  <div className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{selectedRoutine.difficulty}</div>
                  <div className={`${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>Nivel</div>
                </div>
              </div>

              <div className={`border-t ${darkMode ? 'border-gray-700' : 'border-gray-200'} my-4`}></div>

              <div className="mb-4">
                <h3 className={`text-md font-semibold ${darkMode ? 'text-gray-200' : 'text-gray-800'} mb-3`}>Acciones</h3>
                <div className="flex flex-wrap gap-2">
                  {selectedRoutine.isPublic && (
                    <CustomButton
                      accent="secondary"
                      onClick={() => handleShareRoutine(selectedRoutine)} 
                      className={`text-sm font-semibold px-3 py-1.5 rounded-lg ${darkMode ? 'bg-green-900/50 text-green-300 hover:bg-green-800/60' : 'bg-green-100 text-green-800 hover:bg-green-200'}`}
                    >
                      <Share2 className="h-4 w-4 mr-2"/>
                      Compartir Rutina
                    </CustomButton>
                  )}
                   <CustomButton
                      accent=""
                      onClick={() => handleDuplicateRoutine(selectedRoutine)} 
                      className={`text-sm font-semibold px-3 py-1.5 rounded-lg ${darkMode ? 'bg-purple-900/50 text-purple-300 hover:bg-purple-800/60' : 'bg-purple-100 text-purple-800 hover:bg-purple-200'}`}
                    >
                    <Copy className="h-4 w-4 mr-2"/>
                    Duplicar
                  </CustomButton>
                  <CustomButton
                      accent=""
                      onClick={() => handleExportRoutine(selectedRoutine, 'image')} 
                      disabled={exportLoading === 'image'}
                      className={`text-sm font-semibold px-3 py-1.5 rounded-lg disabled:opacity-50 ${darkMode ? 'bg-indigo-900/50 text-indigo-300 hover:bg-indigo-800/60' : 'bg-indigo-100 text-indigo-800 hover:bg-indigo-200'}`}
                  >
                    {exportLoading === 'image' ? (
                      <div className={`animate-spin rounded-full h-4 w-4 border-b-2 ${darkMode ? 'border-indigo-300' : 'border-indigo-800'} mr-2`}></div>
                    ) : (
                      <Image className="h-4 w-4 mr-2"/>
                    )}
                    Exportar como Imagen
                  </CustomButton>
                  <CustomButton
                      accent=""
                      onClick={() => handleExportRoutine(selectedRoutine, 'pdf')} 
                      disabled={exportLoading === 'pdf'}
                      className={`text-sm font-semibold px-3 py-1.5 rounded-lg disabled:opacity-50 ${darkMode ? 'bg-red-900/50 text-red-300 hover:bg-red-800/60' : 'bg-red-100 text-red-800 hover:bg-red-200'}`}
                  >
                    {exportLoading === 'pdf' ? (
                      <div className={`animate-spin rounded-full h-4 w-4 border-b-2 ${darkMode ? 'border-red-300' : 'border-red-800'} mr-2`}></div>
                    ) : (
                      <FileText className="h-4 w-4 mr-2"/>
                    )}
                    Exportar como PDF
                  </CustomButton>
                </div>
              </div>

              <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-2">
                <h3 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Plan de Ejercicios</h3>
                {selectedRoutine.exercises.map((exercise, index) => (
                  <div key={index} className={`border rounded-lg p-4 ${darkMode ? 'border-gray-700 bg-gray-700/20' : 'border-gray-200 bg-gray-50/50'}`}>
                    <h4 className={`font-semibold ${darkMode ? 'text-gray-200' : 'text-gray-800'} mb-3`}>{index + 1}. {exercise.exerciseName}</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-x-4 gap-y-2">
                      <div className="md:col-span-2">
                        <h5 className={`font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-2 text-sm`}>Series y Reps</h5>
                        <ul className="space-y-1 text-sm pl-2">
                          {exercise.sets.map((set, setIndex) => (
                            <li key={setIndex} className={`flex justify-between items-center p-2 rounded ${darkMode ? 'bg-gray-700' : 'bg-white'}`}>
                              <span className={`${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Serie {setIndex + 1}</span>
                              <span className={`font-mono tracking-tight ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>{set.reps} reps @ {set.weight} kg</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h5 className={`font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-2 text-sm`}>Detalles</h5>
                        <div className="space-y-2 text-sm pl-2">
                          <div className={`flex justify-between p-2 rounded ${darkMode ? 'bg-gray-700' : 'bg-white'}`}>
                            <span className={`${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Descanso</span>
                            <span className={`font-mono ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>{exercise.restTime}s</span>
                          </div>
                          {exercise.notes && (
                            <div className={`text-xs pt-1 italic ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                              Notas: {exercise.notes}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className={`h-full flex flex-col items-center justify-center p-8 rounded-xl shadow-sm border text-center sticky top-4 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
              <Target className={`h-12 w-12 ${darkMode ? 'text-gray-600' : 'text-gray-300'} mx-auto mb-4`} />
              <p className={`font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>Selecciona una rutina</p>
              <p className={`text-sm ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Elige una rutina de la lista para ver sus detalles.</p>
            </div>
          )}
        </div>
      </div>
      
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center p-4 z-50">
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-xl w-full max-w-md`}>
            <div className="p-6 text-center">
              <div className={`mx-auto flex items-center justify-center h-12 w-12 rounded-full ${darkMode ? 'bg-red-900/50' : 'bg-red-100'}`}>
                <AlertTriangle className="h-6 w-6 text-red-500" />
              </div>
              <h3 className={`text-lg font-semibold mt-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                ¿Borrar rutina?
              </h3>
              <p className={`text-sm mt-2 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                La rutina será borrada permanentemente. Esta acción no se puede deshacer.
              </p>
            </div>
            <div className={`grid grid-cols-2 gap-4 px-6 pb-6 rounded-b-xl ${darkMode ? 'text-white' : 'text-black'}`}>
              <CustomButton accent="" className=" bg-transparent hover:text-red-500" onClick={() => setShowDeleteModal(null)}>
                Cancelar
              </CustomButton>
              <CustomButton accent="primary" onClick={handleConfirmDelete} className="!bg-red-600 hover:!bg-red-700">
                Sí, descartar
              </CustomButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RoutineManager;