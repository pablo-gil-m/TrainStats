/**
 * Componente funcional reutilizable que renderiza un botón según la configuración que le pases
 * 
 * Pablo Gil Martín - TrainStats
 */
const CustomButton = ({
  children,
  loading = false,
  isSubmit = false,
  accent,
  className = '',
  ...rest
}: any) => {
  const getAccentStyles = () => {
    if (accent == null) {
      return { classes: '', style: {} };
    }

    switch (accent) {
      case 'primary':
        return {
          classes: 'text-white bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 shadow-lg',
          style: {},
        };
      case 'secondary':
        return {
          classes: 'text-white bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 shadow-lg',
          style: {},
        };
      case 'nospace':
        return {
            classes: 'my-0'
        }
      default:
        return {
          classes: '',
          style: {},
        };
    }
  };

  const { classes: accentClasses, style: accentStyle } = getAccentStyles();

  const baseClasses =
    'py-3 px-4 mb-4 my-4 rounded-lg font-semibold focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center';

  const combinedClasses = `${baseClasses} ${accentClasses} ${className}`.trim();

  return (
    <button
      type={isSubmit ? 'submit' : 'button'}
      disabled={loading || rest.disabled}
      className={combinedClasses}
      style={{ ...accentStyle, ...rest.style }}
      {...rest}
    >
      {loading ? (
        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
      ) : (
        children
      )}
    </button>
  );
};

export default CustomButton;