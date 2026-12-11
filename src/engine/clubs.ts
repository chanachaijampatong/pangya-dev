export type ClubId = '1W' | '3W' | '5I' | '7I' | 'PW' | 'SW' | 'PT';

export interface ClubSpec {
  id: ClubId;
  name: string;
  maxDistance: number; // meters
  loftDeg: number;
  windFactor: number;
  spinFactor: number;
  color: string;
}

export const CLUBS: ClubSpec[] = [
  { id: '1W', name: 'Driver', maxDistance: 120, loftDeg: 13, windFactor: 1.0, spinFactor: 0.7, color: '#38bdf8' },
  { id: '3W', name: '3 Wood', maxDistance: 95, loftDeg: 16, windFactor: 0.9, spinFactor: 0.8, color: '#60a5fa' },
  { id: '5I', name: '5 Iron', maxDistance: 72, loftDeg: 25, windFactor: 0.8, spinFactor: 0.9, color: '#34d399' },
  { id: '7I', name: '7 Iron', maxDistance: 54, loftDeg: 33, windFactor: 0.7, spinFactor: 1.0, color: '#4ade80' },
  { id: 'PW', name: 'Pitching Wedge', maxDistance: 36, loftDeg: 45, windFactor: 0.6, spinFactor: 1.2, color: '#facc15' },
  { id: 'SW', name: 'Sand Wedge', maxDistance: 22, loftDeg: 55, windFactor: 0.5, spinFactor: 1.3, color: '#fb923c' },
  { id: 'PT', name: 'Putter', maxDistance: 10, loftDeg: 0, windFactor: 0.0, spinFactor: 0.0, color: '#a3e635' },
];

export function getClubById(id: ClubId): ClubSpec {
  return CLUBS.find((c) => c.id === id) ?? CLUBS[3];
}

export function suggestClub(distanceMeters: number, isOnGreen: boolean): ClubId {
  if (isOnGreen) return 'PT';
  if (distanceMeters <= 18) return 'SW';
  if (distanceMeters <= 34) return 'PW';
  if (distanceMeters <= 52) return '7I';
  if (distanceMeters <= 70) return '5I';
  if (distanceMeters <= 92) return '3W';
  return '1W';
}
