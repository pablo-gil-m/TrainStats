/**
 * Componente funcional que renderiza el modal de ejercicios
 * 
 * Pablo Gil Martín - TrainStats
 */

import { useState, useEffect, useMemo } from 'react';
import { X, Search, CheckCircle2 } from 'lucide-react';
import CustomButton from './Button';
const ExercisesModal = ({
  isOpen,
  onClose,
  title,
  items,
  searchKeys,
  onConfirm, 
  renderItem,
  darkMode,
  searchPlaceholder = 'Buscar...',
}: any) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedItems, setSelectedItems] = useState([]);

  useEffect(() => {
    if (!isOpen) {
      setSelectedItems([]);
      setSearchTerm('');
    }
  }, [isOpen]);

  const uniqueItems = useMemo(() => {
    const itemMap = new Map();
    items.forEach((item: any) => {
      const key = item.nombre.toLowerCase();
      if (!itemMap.has(key)) {
        itemMap.set(key, item);
      }
    });
    return Array.from(itemMap.values());
  }, [items]);

  const filteredItems = useMemo(() => {
    if (!searchTerm) {
      return uniqueItems;
    }
    const lowercasedTerm = searchTerm.toLowerCase();
    return uniqueItems.filter((item: any) =>
      searchKeys.some((key: string) => {
        const value = item[key];
        return typeof value === 'string' && value.toLowerCase().includes(lowercasedTerm);
      })
    );
  }, [uniqueItems, searchTerm, searchKeys]);

  const handleToggleSelection = (item: any) => {
    setSelectedItems((prevSelected: any) => {
      const isSelected = prevSelected.some((selected: any) => selected.id === item.id);
      if (isSelected) {
        return prevSelected.filter((selected: any) => selected.id !== item.id);
      } else {
        return [...prevSelected, item];
      }
    });
  };

  const handleConfirm = () => {
    onConfirm(selectedItems);
    onClose();
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
      <div className={`${darkMode ? 'bg-gray-800 text-gray-200' : 'bg-white text-gray-900'} rounded-xl shadow-2xl w-full max-w-2xl h-[90vh] flex flex-col`}>
        <div className={`p-4 md:p-5 border-b ${darkMode ? 'border-gray-700' : 'border-gray-200'} sticky top-0 ${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-t-xl`}>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">{title}</h3>
            <CustomButton accent="" onClick={onClose} className={`p-1 rounded-full !bg-transparent ${darkMode ? 'text-gray-400 hover:bg-gray-700' : 'text-gray-500 hover:bg-gray-200'}`}>
              <X className="h-6 w-6" />
            </CustomButton>
          </div>
          <div className="relative mt-4">
            <Search className={`absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`} />
            <input
              type="text"
              placeholder={searchPlaceholder}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:ring-orange-500 focus:border-orange-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:ring-blue-500 focus:border-blue-500'}`}
            />
          </div>
        </div>

        <div className="p-2 md:p-3 overflow-y-auto flex-1">
          <div className="grid gap-2">
            {filteredItems.length > 0 ? (
              filteredItems.map((item: any) => {
                const isSelected = selectedItems.some((sel: any) => sel.id === item.id);
                
                return (
                  <CustomButton
                    accent=""
                    key={item.id}
                    onClick={() => handleToggleSelection(item)}
                    className={`w-full text-left p-3 rounded-lg border transition-colors relative
                      ${isSelected
                        ? `border-2 ${darkMode ? 'bg-gray-700 border-orange-500' : 'bg-blue-100 border-blue-500'}`
                        : `border border-transparent ${darkMode ? 'hover:bg-gray-700/70' : 'hover:bg-gray-100'}`
                      }`
                    }
                  >
                    {renderItem(item)}
                    {isSelected && (
                      <CheckCircle2 className={`h-5 w-5 absolute top-3 right-3 ${darkMode ? 'text-orange-400' : 'text-blue-600'}`} />
                    )}
                  </CustomButton>
                );
              })
            ) : (
              <div className="text-center py-10 text-sm">
                <p className={`${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>No se encontraron resultados</p>
              </div>
            )}
          </div>
        </div>

        <div className={`p-4 border-t ${darkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'} rounded-b-xl`}>
            <CustomButton
              accent="primary"
              onClick={handleConfirm}
              disabled={selectedItems.length === 0}
              className="w-full"
            >
              Añadir {selectedItems.length > 0 ? `${selectedItems.length} Ejercicio(s)` : ''}
            </CustomButton>
        </div>
      </div>
    </div>
  );
};

export default ExercisesModal;