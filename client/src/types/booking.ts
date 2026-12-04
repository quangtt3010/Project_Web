export type BookingStatus = 'Pending' | 'Confirmed' | 'Cancelled';
export type PaymentMethod = 'at_court' | 'deposit';

export interface AddonLine {
  name: string;
  quantity: number;
  price: number;
}

export interface Booking {
  _id: string;
  bookingCode?: string; 
  customerId: string;
  courtId: string;
  date: string; 
  startTime: string; 
  endTime: string; 
  totalPrice: number;
  status: BookingStatus;
  customerName?: string;
  phone?: string;
  playerCount?: number;
  note?: string;
  paymentMethod?: PaymentMethod;
  addons?: AddonLine[];
  createdAt?: string;
}

export interface Slot {
  startTime: string;
  endTime: string;
  price: number;
  isBooked: boolean;
}

export interface CartItem {
  courtId: string;
  courtName: string;
  date: string;
  startTime: string;
  endTime: string;
  price: number;
}

export interface CreateBookingPayload {
  customerId: string;
  courtId: string;
  date: string;
  startTime: string;
  endTime: string;
  totalPrice: number;
  customerName?: string;
  phone?: string;
  playerCount?: number;
  note?: string;
  paymentMethod?: PaymentMethod;
  addons?: AddonLine[];
}

export interface Pagination {
  total: number;
  page: number;
  totalPages: number;
}

export interface BookingHistoryResponse {
  data: Booking[];
  pagination: Pagination;
}

export type StatsGroupBy = 'court' | 'day' | 'month';

export interface RevenueStat {
  _id: string;
  totalRevenue: number;
  totalBookings: number;
}

export interface BookingRange {
  courtId: string;
  courtName: string;
  date: string;
  startTime: string;
  endTime: string;
  price: number;
  keys: string[]; 
}

export interface CourtSummary {
  _id: string; 
  collected: number;
  expected: number;
  confirmedCount: number;
  totalCount: number;
}

export interface PaymentSummary {
  _id: PaymentMethod;
  revenue: number;
  count: number;
}

export interface SummaryStats {
  collected: number;
  expected: number;
  totalBookings: number;
  confirmedBookings: number;
  byCourt: CourtSummary[];
  byPayment: PaymentSummary[];
}