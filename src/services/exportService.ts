/**
 * Servicio de exportación de rutinas
 * 
 * Pablo Gil Martín - TrainStats
 */
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { ExerciseRoutine } from '../types/fitness';

// Función auxiliar que genera un Canvas HTML de una rutina
const generateRoutineCanvas = async (routine: ExerciseRoutine): Promise<HTMLCanvasElement> => {
  const exportDiv = document.createElement('div');
  exportDiv.style.position = 'absolute';
  exportDiv.style.left = '-9999px';
  exportDiv.style.top = '0';
  exportDiv.style.width = '800px';
  exportDiv.style.backgroundColor = 'white';
  exportDiv.style.padding = '40px';
  exportDiv.style.fontFamily = 'system-ui, -apple-system, sans-serif';

  exportDiv.innerHTML = `
    <div style="max-width: 720px; margin: 0 auto;">
      <div style="text-align: center; margin-bottom: 30px; border-bottom: 2px solid #e5e7eb; padding-bottom: 20px;">
        <h1 style="letter-spacing: 0.5px; font-size: 28px; font-weight: bold; color: #111827; margin: 0 0 8px 0;">${routine.name}</h1>
        ${routine.ownerUsername ? `<p style="color: #1a1b26; font-size: 20px; margin: 0; font-weight: bold;">@ ${routine.ownerUsername}</p>` : ''}
        ${routine.description ? `<p style="color: #6b7280; font-size: 16px; margin: 0;">${routine.description}</p>` : ''}
        <div style="display: flex; justify-content: center; gap: 20px; margin-top: 15px;">
          <div style="text-align: center;">
            <div style="font-weight: bold; color: #111827; font-size: 18px;">${routine.exercises.length}</div>
            <div style="color: #6b7280; font-size: 14px;">Ejercicios</div>
          </div>
          <div style="text-align: center;">
            <div style="font-weight: bold; color: #111827; font-size: 18px;">~${routine.estimatedDuration}</div>
            <div style="color: #6b7280; font-size: 14px;">Minutos</div>
          </div>
          <div style="text-align: center;">
            <div style="font-weight: bold; color: #111827; font-size: 18px;">${routine.difficulty}</div>
            <div style="color: #6b7280; font-size: 14px;">Nivel</div>
          </div>
        </div>
      </div>
      
      <div>
        <h2 style="font-size: 20px; font-weight: bold; color: #111827; margin: 0 0 20px 0;">Rutina de entrenamiento</h2>
        ${routine.exercises.map((exercise, index) => `
          <div style="border: 1px solid #e5e7eb; border-radius: 8px; padding: 20px; margin-bottom: 16px; background-color: #f9fafb;">
            <h3 style="font-size: 16px; font-weight: bold; color: #374151; margin: 0 0 12px 0;">${index + 1}. ${exercise.exerciseName}</h3>
            <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 20px;">
              <div>
                <h4 style="font-size: 14px; font-weight: 600; color: #374151; margin: 0 0 8px 0;">Series y repeticiones</h4>
                ${exercise.sets.map((set, setIndex) => `
                  <div style="display: flex; justify-content: space-between; align-items: center; background-color: white; padding: 8px 12px; border-radius: 4px; margin-bottom: 4px;">
                    <span style="color: #6b7280; font-size: 14px;">Serie ${setIndex + 1}</span>
                    <span style="font-family: monospace; color: #111827; font-size: 14px;">${set.reps} reps @ ${Math.round(set.weight * 100) / 100} kg</span>
                  </div>
                `).join('')}
              </div>
              <div>
                <h4 style="font-size: 14px; font-weight: 600; color: #374151; margin: 0 0 8px 0;">Detalles</h4>
                <div style="background-color: white; padding: 8px 12px; border-radius: 4px; margin-bottom: 8px;">
                  <div style="display: flex; justify-content: space-between;">
                    <span style="color: #6b7280; font-size: 14px;">Rest</span>
                    <span style="font-family: monospace; color: #111827; font-size: 14px;">${exercise.restTime}s</span>
                  </div>
                </div>
                ${exercise.notes ? `
                  <div style="font-size: 12px; color: #6b7280; font-style: italic; margin-top: 8px;">
                    Notes: ${exercise.notes}
                  </div>
                ` : ''}
              </div>
            </div>
          </div>
        `).join('')}
      </div>
      
      <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; color: #9ca3af; font-size: 12px;">
        Generado por TrainStats - ${new Date().toLocaleDateString()}
      </div>
    </div>
  `;

  document.body.appendChild(exportDiv);
  
  const canvas = await html2canvas(exportDiv, {
    backgroundColor: '#ffffff',
    scale: 2,
    useCORS: true,
    allowTaint: true
  });

  document.body.removeChild(exportDiv);
  
  return canvas;
};

// Exportación de una rutina a una imagen (convirtiendo primero a Canvas)
export const exportRoutineAsImage = async (routine: ExerciseRoutine): Promise<void> => {
  try {
    const canvas = await generateRoutineCanvas(routine);
    
    const link = document.createElement('a');
    link.download = `${routine.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_routine.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    
  } catch (error) {
    console.error('Error exporting routine as image:', error);
    throw new Error('Failed to export routine as image');
  }
};

// Exportación de una rutina a PDF (convirtiendo primero a Canvas)
export const exportRoutineAsPDF = async (routine: ExerciseRoutine): Promise<void> => {
  try {
    const canvas = await generateRoutineCanvas(routine);
    
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    
    const imgWidth = 210; 
    const pageHeight = 295;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    let heightLeft = imgHeight;
    let position = 0;
    
    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;
    
    while (heightLeft >= 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
    }
    
    pdf.save(`${routine.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_routine.pdf`);
    
  } catch (error) {
    console.error('Error exporting routine as PDF:', error);
    throw new Error('Failed to export routine as PDF');
  }
};