/**
 * Componente funcional que renderiza una imagen de perfil con la inicial del nombre de usuario y un degradado elegido aleatoriamente por dicho nombre
 * 
 * Pablo Gil Martín - TrainStats
 */
import { useMemo } from 'react';

interface UserAvatarProps {
  username: string;
  displayName: string;
  className?: string;
}

const generateHslColors = (username: string): [string, string] => {
  let hash = 0;
  for (let i = 0; i < username.length; i++) {
    const char = username.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  hash = Math.abs(hash);

  const hue1 = hash % 360;
  const hue2 = (hue1 + 45) % 360;
  const color1 = `hsl(${hue1}, 70%, 55%)`;
  const color2 = `hsl(${hue2}, 70%, 65%)`;

  return [color1, color2];
};

const UserAvatar: React.FC<UserAvatarProps> = ({ username, displayName, className = 'w-10 h-10' }) => {
  const gradientColors = useMemo(() => generateHslColors(username), [username]);

  const backgroundStyle = {
    backgroundImage: `linear-gradient(135deg, ${gradientColors[0]}, ${gradientColors[1]})`,
  };

  const initial = displayName ? displayName.charAt(0).toUpperCase() : '?';

  return (
    <div
      style={backgroundStyle}
      className={`rounded-full flex items-center justify-center shrink-0 ${className}`}
    >
      <span className="text-white font-semibold text-sm">{initial}</span>
    </div>
  );
};

export default UserAvatar;