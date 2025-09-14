/**
 * Componente funcional que renderiza el dashboard de entrenamientos
 * 
 * Pablo Gil Martín - TrainStats
 */

import { useState, FC } from 'react';
import WorkoutHistory from './WorkoutHistory';
import WorkoutTracker from './WorkoutTracker'; 
import { useAuth } from '../../../contexts/AuthContext';
import CustomButton from '../../common/Button';
import { LayoutGrid, History } from 'lucide-react';
import { WorkoutTrackerProps } from '../../../types/fitness';

const WorkoutLog: FC<WorkoutTrackerProps> = ({ routineToStart, onRoutineStarted }) => {
  const { darkMode } = useAuth();
  const [activeTab, setActiveTab] = useState<'tracker' | 'history'>('tracker');
  const tabButtonBaseClasses = `flex-1 px-2 text-sm font-semibold flex items-center justify-center border-b-2 transition-colors`;
  const activeTabClasses = darkMode ? 'border-orange-400 text-orange-400' : 'border-orange-700 text-orange-700';
  const inactiveTabClasses = darkMode ? 'border-transparent text-gray-400 hover:text-white' : 'border-transparent text-gray-500 hover:text-gray-900';

  return (
    <div className={darkMode ? 'bg-gray-900' : 'bg-gray-50'}>
      <div className="max-w-7xl mx-auto px-4">

        <div className={`flex border-b ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
          <CustomButton
            accent=""
            onClick={() => setActiveTab('tracker')}
            className={`${tabButtonBaseClasses} ${activeTab === 'tracker' ? activeTabClasses : inactiveTabClasses}`}
          >
            <LayoutGrid className="h-4 w-4 mr-2" />
            Nuevo entrenamiento
          </CustomButton>
          <CustomButton
            accent=""
            onClick={() => setActiveTab('history')}
            className={`${tabButtonBaseClasses} ${activeTab === 'history' ? activeTabClasses : inactiveTabClasses}`}
          >
            <History className="h-4 w-4 mr-2" />
            Historial
          </CustomButton>
        </div>

        <div className="mt-8">
          {activeTab === 'tracker' ? (
            <WorkoutTracker onRoutineStarted={onRoutineStarted} routineToStart={routineToStart} />
          ) : (
            <WorkoutHistory />
          )}
        </div>
      </div>
    </div>
  );
};

export default WorkoutLog;