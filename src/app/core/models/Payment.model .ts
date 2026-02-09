export interface PaymentRequest {
  invoiceId: string;
  customerId: string;
  amount: number;
  paymentMethod: PaymentMethod;
  cardLastFourDigits?: string;
}

export enum PaymentMethod {
  CREDIT_CARD = 'credit_card',
  DEBIT_CARD = 'debit_card',
  BANK_TRANSFER = 'bank_transfer',
  CASH = 'cash'
}

export interface PaymentResponse {
  success: boolean;
  transactionId: string;
  message: string;
  paidAt: string;
}