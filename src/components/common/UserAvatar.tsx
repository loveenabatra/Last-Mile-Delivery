import React, { useState } from 'react';
import { getDefaultAvatar, getInitials, getInitialsColor } from '../../utils/avatarUtils';

export interface UserAvatarProps {
  name?: string;
  src?: string | null;
  role?: 'CUSTOMER' | 'AGENT' | 'ADMIN' | string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  shape?: 'rounded' | 'circle';
  status?: 'ONLINE' | 'OFFLINE' | 'BUSY' | string;
  showStatusDot?: boolean;
  className?: string;
  alt?: string;
  indexHint?: number;
}

const SIZE_CLASSES = {
  xs: {
    container: 'w-6 h-6 text-[10px]',
    status: 'w-1.5 h-1.5 -bottom-0.5 -right-0.5',
    iconSize: 'w-2.5 h-2.5',
  },
  sm: {
    container: 'w-8 h-8 text-xs',
    status: 'w-2 h-2 bottom-0 right-0',
    iconSize: 'w-3 h-3',
  },
  md: {
    container: 'w-10 h-10 text-xs font-bold',
    status: 'w-2.5 h-2.5 bottom-0 right-0',
    iconSize: 'w-3.5 h-3.5',
  },
  lg: {
    container: 'w-12 h-12 text-sm font-bold',
    status: 'w-3 h-3 bottom-0 right-0',
    iconSize: 'w-4 h-4',
  },
  xl: {
    container: 'w-16 h-16 text-lg font-black',
    status: 'w-3.5 h-3.5 bottom-0.5 right-0.5',
    iconSize: 'w-5 h-5',
  },
  '2xl': {
    container: 'w-24 h-24 text-2xl font-black',
    status: 'w-4 h-4 bottom-1 right-1',
    iconSize: 'w-6 h-6',
  },
};

const STATUS_COLORS: Record<string, string> = {
  ONLINE: 'bg-emerald-500 ring-white',
  BUSY: 'bg-amber-500 ring-white',
  OFFLINE: 'bg-slate-400 ring-white',
};

export const UserAvatar: React.FC<UserAvatarProps> = ({
  name = 'User',
  src,
  role = 'CUSTOMER',
  size = 'md',
  shape = 'rounded',
  status,
  showStatusDot = false,
  className = '',
  alt,
  indexHint,
}) => {
  const [imageError, setImageError] = useState<boolean>(false);
  const [triedFallback, setTriedFallback] = useState<boolean>(false);

  // Resolved image URL
  const primarySrc = src && src.trim() ? src : getDefaultAvatar(name, role, indexHint);
  const sizeConfig = SIZE_CLASSES[size] || SIZE_CLASSES.md;
  const roundedClass = shape === 'circle' ? 'rounded-full' : 'rounded-xl';

  const handleImageError = () => {
    if (!triedFallback) {
      setTriedFallback(true);
    } else {
      setImageError(true);
    }
  };

  const statusKey = status ? status.toUpperCase() : undefined;
  const statusColor = statusKey ? STATUS_COLORS[statusKey] || 'bg-slate-400' : 'bg-slate-400';

  return (
    <div className={`relative inline-block shrink-0 ${sizeConfig.container} ${className}`}>
      {!imageError ? (
        <img
          src={triedFallback ? getDefaultAvatar(name, role, indexHint) : primarySrc}
          alt={alt || name}
          onError={handleImageError}
          referrerPolicy="no-referrer"
          className={`w-full h-full object-cover border border-slate-200 shadow-2xs ${roundedClass}`}
        />
      ) : (
        <div
          className={`w-full h-full flex items-center justify-center border font-mono font-bold uppercase tracking-wider ${roundedClass} ${getInitialsColor(
            name
          )}`}
        >
          {getInitials(name)}
        </div>
      )}

      {/* Online/Status Indicator Dot */}
      {showStatusDot && statusKey && (
        <span
          className={`absolute ${sizeConfig.status} rounded-full ring-2 ${statusColor} ${
            statusKey === 'ONLINE' ? 'animate-pulse' : ''
          }`}
          title={`Status: ${statusKey}`}
        />
      )}
    </div>
  );
};
