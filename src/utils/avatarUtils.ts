/**
 * High-quality avatar presets and fallback utilities for Customers, Agents, and Administrators.
 */

export const DEFAULT_AVATARS = {
  CUSTOMER: [
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=250&auto=format&fit=crop&q=80', // Aarav / Indian portrait
    'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=250&auto=format&fit=crop&q=80', // Neha / Female customer
    'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=250&auto=format&fit=crop&q=80', // Rahul / Male customer
    'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=250&auto=format&fit=crop&q=80', // Sneha / Female customer
    'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=250&auto=format&fit=crop&q=80', // Corporate / Vertex Tech
  ],
  AGENT: [
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=250&auto=format&fit=crop&q=80', // Karthik Raja / Delivery courier
    'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=250&auto=format&fit=crop&q=80', // Priya Sundaram / Courier
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=250&auto=format&fit=crop&q=80', // Vikram Singh / Courier
    'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=250&auto=format&fit=crop&q=80', // Anand Kumar / Courier
    'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=250&auto=format&fit=crop&q=80', // Suresh Reddy / Courier
  ],
  ADMIN: [
    'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=250&auto=format&fit=crop&q=80', // Rajesh Sharma / Logistics Commander
    'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=250&auto=format&fit=crop&q=80', // Meera / Dispatch Admin
    'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=250&auto=format&fit=crop&q=80', // Fleet Manager
  ],
};

const COLOR_PAIRS = [
  { bg: 'bg-indigo-100 text-indigo-700 border-indigo-200' },
  { bg: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
  { bg: 'bg-blue-100 text-blue-700 border-blue-200' },
  { bg: 'bg-amber-100 text-amber-800 border-amber-200' },
  { bg: 'bg-purple-100 text-purple-700 border-purple-200' },
  { bg: 'bg-teal-100 text-teal-700 border-teal-200' },
  { bg: 'bg-rose-100 text-rose-700 border-rose-200' },
];

/**
 * Deterministically get an avatar URL for a given name or user ID and role
 */
export function getDefaultAvatar(
  name: string = 'User',
  role: 'CUSTOMER' | 'AGENT' | 'ADMIN' | string = 'CUSTOMER',
  indexHint?: number
): string {
  const roleKey = (role.toUpperCase() in DEFAULT_AVATARS ? role.toUpperCase() : 'CUSTOMER') as keyof typeof DEFAULT_AVATARS;
  const list = DEFAULT_AVATARS[roleKey];
  
  if (typeof indexHint === 'number') {
    return list[Math.abs(indexHint) % list.length];
  }

  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % list.length;
  return list[index];
}

/**
 * Extracts 1 or 2 uppercase initials from a full name
 */
export function getInitials(name: string = 'User'): string {
  if (!name || !name.trim()) return 'U';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].substring(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/**
 * Returns deterministic Tailwind color classes for initials background
 */
export function getInitialsColor(name: string = 'User'): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % COLOR_PAIRS.length;
  return COLOR_PAIRS[index].bg;
}
