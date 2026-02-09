import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, finalize } from 'rxjs';
import { Invoice, InvoiceStatus } from '../../../core/models/Invoice.model';
import { LoadingState } from '../../../core/models/Api response.model';
import { BillingApiService } from '../../../core/services/Billing api.service';
import { PaymentRequest } from '../../../core/models/Payment.model ';

interface BillingState {
  invoices: Invoice[];
  loadingState: LoadingState;
  error: string | null;
  selectedCustomerId: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class BillingStateService {
  private readonly initialState: BillingState = {
    invoices: [],
    loadingState: LoadingState.IDLE,
    error: null,
    selectedCustomerId: null
  };

  private stateSubject = new BehaviorSubject<BillingState>(this.initialState);
  public state$ = this.stateSubject.asObservable();

  // Selectores individuales
  public invoices$ = new BehaviorSubject<Invoice[]>([]);
  public loadingState$ = new BehaviorSubject<LoadingState>(LoadingState.IDLE);
  public error$ = new BehaviorSubject<string | null>(null);

  constructor(private billingApiService: BillingApiService) {}

  /**
   * Carga las facturas de un cliente
   */
  loadInvoices(customerId: string): void {
    console.log('🔍 Iniciando búsqueda de facturas para:', customerId);
    
    // Establecer estado de carga
    this.setLoadingState(LoadingState.LOADING);
    this.setError(null);
    this.setInvoices([]); // Limpiar facturas anteriores

    this.billingApiService.getInvoicesByCustomer(customerId)
      .pipe(
        finalize(() => {
          console.log('✅ Finalizando request');
        })
      )
      .subscribe({
        next: (invoices) => {
          console.log('✅ Facturas recibidas:', invoices.length, invoices);
          this.setInvoices(invoices);
          this.setLoadingState(LoadingState.SUCCESS);
          this.updateState({ selectedCustomerId: customerId });
        },
        error: (error) => {
          console.error('❌ Error al cargar facturas:', error);
          this.setError(error.message);
          this.setLoadingState(LoadingState.ERROR);
          this.setInvoices([]);
        }
      });
  }

  /**
   * Procesa el pago de una factura
   */
  processPayment(paymentRequest: PaymentRequest): Observable<void> {
    return new Observable(observer => {
      console.log('💳 Procesando pago:', paymentRequest);
      
      this.setLoadingState(LoadingState.LOADING);
      this.setError(null);

      this.billingApiService.payInvoice(paymentRequest)
        .subscribe({
          next: (paymentResponse) => {
            console.log('✅ Pago procesado:', paymentResponse);
            
            // Actualizar estado de la factura localmente primero
            this.updateInvoiceStatus(paymentRequest.invoiceId, InvoiceStatus.PAID);
            
            // Actualizar en el backend
            this.billingApiService.updateInvoiceStatus(
              paymentRequest.invoiceId,
              { status: InvoiceStatus.PAID }
            ).subscribe({
              next: () => {
                console.log('✅ Estado actualizado en backend');
                this.setLoadingState(LoadingState.SUCCESS);
                observer.next();
                observer.complete();
              },
              error: (error) => {
                console.error('❌ Error al actualizar backend:', error);
                this.setError(error.message);
                this.setLoadingState(LoadingState.ERROR);
                observer.error(error);
              }
            });
          },
          error: (error) => {
            console.error('❌ Error al procesar pago:', error);
            this.setError(error.message);
            this.setLoadingState(LoadingState.ERROR);
            observer.error(error);
          }
        });
    });
  }

  /**
   * Actualiza el estado de una factura en la lista local
   */
  private updateInvoiceStatus(invoiceId: string, status: InvoiceStatus): void {
    const currentInvoices = this.invoices$.value;
    const updatedInvoices = currentInvoices.map(invoice =>
      invoice.id === invoiceId ? { ...invoice, status } : invoice
    );
    this.setInvoices(updatedInvoices);
  }

  /**
   * Resetea el estado a inicial
   */
  resetState(): void {
    console.log('🔄 Reseteando estado');
    this.stateSubject.next(this.initialState);
    this.invoices$.next([]);
    this.loadingState$.next(LoadingState.IDLE);
    this.error$.next(null);
  }

  // Métodos privados para actualizar estado
  private setInvoices(invoices: Invoice[]): void {
    console.log('📝 Actualizando invoices:', invoices.length);
    this.invoices$.next(invoices);
    this.updateState({ invoices });
  }

  private setLoadingState(loadingState: LoadingState): void {
    console.log('🔄 Actualizando loadingState:', loadingState);
    this.loadingState$.next(loadingState);
    this.updateState({ loadingState });
  }

  private setError(error: string | null): void {
    console.log('⚠️ Actualizando error:', error);
    this.error$.next(error);
    this.updateState({ error });
  }

  private updateState(partialState: Partial<BillingState>): void {
    const currentState = this.stateSubject.value;
    const newState = { ...currentState, ...partialState };
    console.log('🔄 Estado actualizado:', newState);
    this.stateSubject.next(newState);
  }

  // Getters para acceso sincrónico
  get currentInvoices(): Invoice[] {
    return this.invoices$.value;
  }

  get isLoading(): boolean {
    return this.loadingState$.value === LoadingState.LOADING;
  }

  get hasError(): boolean {
    return this.loadingState$.value === LoadingState.ERROR;
  }
}