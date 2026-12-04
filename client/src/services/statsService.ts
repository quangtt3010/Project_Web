import { request } from './api';
import type {
  BookingHistoryResponse,
  BookingStatus,
  RevenueStat,
  StatsGroupBy,
  SummaryStats,
} from '../types/booking';

interface HistoryParams {
  customerId?: string;
  status?: BookingStatus | '';
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
}

interface RangeParams {
  from?: string;
  to?: string;
}

interface RevenueParams extends RangeParams {
  groupBy?: StatsGroupBy;
}

function toQuery(params: Record<string, string | number | undefined>): string {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') query.set(key, String(value));
  });
  const text = query.toString();
  return text ? `?${text}` : '';
}

export function getBookingHistory(params: HistoryParams): Promise<BookingHistoryResponse> {
  return request<BookingHistoryResponse>(`/stats/history${toQuery({ ...params })}`);
}

export function getRevenueStats(params: RevenueParams): Promise<RevenueStat[]> {
  return request<RevenueStat[]>(`/stats/revenue${toQuery({ ...params })}`);
}

export function getSummaryStats(params: RangeParams): Promise<SummaryStats> {
  return request<SummaryStats>(`/stats/summary${toQuery({ ...params })}`);
}