export interface Invoice {
  id: string;
  customerId: string;
  service: string;
  period: string;
  amount: number;
  status: InvoiceStatus;
  dueDate: string;
  createdAt?: string;
}

export enum InvoiceStatus {
  PENDING = 'pending',
  PAID = 'paid',
  OVERDUE = 'overdue'
}

export interface InvoiceResponse {
  data: Invoice[];
  total: number;
  message?: string;
}