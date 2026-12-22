export interface Customer {
  id: number;
  name: string;
}

export interface Order {
  id: number;
  customerId: number | null;
  /** Cents. */
  amount: number;
  status: 'paid' | 'pending' | 'cancelled';
}

export interface ReportRow {
  id: number;
  name: string;
  paidOrders: number;
  total: number;
}

/** Each customer's paid orders, for those who spent at least minTotal; biggest spenders first. */
export function customerReport(customers: Customer[], orders: Order[], minTotal: number): ReportRow[] {
  throw new Error('Not implemented');
}
