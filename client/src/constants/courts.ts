export type Sport = 'Bóng đá' | 'Pickleball';

export interface Court {
  id: string;
  name: string;
  sport: Sport;
  address: string;
  pricePerHour: number;
}

export const SPORT_FILTERS = ['Tất cả', 'Bóng đá', 'Pickleball'] as const;

export const SPORT_ICON: Record<Sport, string> = {
  'Bóng đá': '⚽',
  Pickleball: '🏸',
};

export const COURTS: Court[] = [
  {
    id: '665f1c2a9b1e8a0012345679',
    name: 'Sân bóng đá mini 5 người',
    sport: 'Bóng đá',
    address: 'Quận 5, TP.HCM',
    pricePerHour: 200000,
  },
  {
    id: '665f1c2a9b1e8a001234567a',
    name: 'Sân bóng đá mini 7 người',
    sport: 'Bóng đá',
    address: 'Quận 5, TP.HCM',
    pricePerHour: 300000,
  },
  {
    id: '665f1c2a9b1e8a001234567b',
    name: 'Sân pickleball số 3',
    sport: 'Pickleball',
    address: 'Quận Hà Đông, Hà Nội',
    pricePerHour: 100000,
  },
];

export function getCourtById(id: string): Court | undefined {
  return COURTS.find((court) => court.id === id);
}

export function getCourtName(id: string): string {
  return getCourtById(id)?.name ?? id;
}