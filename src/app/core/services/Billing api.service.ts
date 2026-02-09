import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, delay, retry, tap } from 'rxjs/operators';
import { Invoice } from '../models/Invoice.model';
import { PaymentRequest, PaymentResponse } from '../models/Payment.model ';
import { environment } from '../../environments/environment ';

@Injectable({
  providedIn: 'root'
})
export class BillingApiService {
  private readonly apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  /**
   * Obtiene las facturas de un cliente
   * @param customerId ID del cliente
   * @returns Observable con array de facturas
   */
  getInvoicesByCustomer(customerId: string): Observable<Invoice[]> {
    return this.http.get<Invoice[]>(`${this.apiUrl}/invoices?customerId=${customerId}`).pipe(
      retry(2), // Reintenta 2 veces en caso de error
      tap(invoices => console.log(`Facturas obtenidas: ${invoices.length}`)),
      catchError(this.handleError)
    );
  }

  /**
   * Procesa el pago de una factura
   * @param paymentRequest Datos del pago
   * @returns Observable con la respuesta del pago
   */
  payInvoice(paymentRequest: PaymentRequest): Observable<PaymentResponse> {
    // Simular delay de procesamiento
    return this.http.post<PaymentResponse>(`${this.apiUrl}/payments`, paymentRequest).pipe(
      delay(1500), // Simula tiempo de procesamiento
      tap(response => console.log('Pago procesado:', response)),
      catchError(this.handleError)
    );
  }

  /**
   * Actualiza el estado de una factura
   * @param invoiceId ID de la factura
   * @param invoice Datos actualizados
   * @returns Observable con la factura actualizada
   */
  updateInvoiceStatus(invoiceId: string, invoice: Partial<Invoice>): Observable<Invoice> {
    return this.http.patch<Invoice>(`${this.apiUrl}/invoices/${invoiceId}`, invoice).pipe(
      tap(updated => console.log('Factura actualizada:', updated)),
      catchError(this.handleError)
    );
  }

  /**
   * Maneja errores de HTTP
   * @param error Error HTTP
   * @returns Observable con error
   */
  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'Ocurrió un error inesperado';

    if (error.error instanceof ErrorEvent) {
      // Error del lado del cliente
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Error del lado del servidor
      switch (error.status) {
        case 404:
          errorMessage = 'No se encontraron facturas para este cliente';
          break;
        case 400:
          errorMessage = 'Solicitud inválida. Verifique los datos ingresados';
          break;
        case 500:
          errorMessage = 'Error en el servidor. Intente nuevamente más tarde';
          break;
        case 0:
          errorMessage = 'No se pudo conectar al servidor. Verifique su conexión';
          break;
        default:
          errorMessage = `Error ${error.status}: ${error.message}`;
      }
    }

    console.error('Error completo:', error);
    return throwError(() => new Error(errorMessage));
  }
}