import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject, takeUntil } from 'rxjs';
import { Invoice, InvoiceStatus } from '../../../core/models/Invoice.model';
import { LoadingState } from '../../../core/models/Api response.model';
import { BillingStateService } from '../services/Billing state.service';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner.component';
import { ErrorMessageComponent } from '../../../shared/components/error-message.component ';
import { EmptyStateComponent } from '../../../shared/components/empty-state.component';

@Component({
  selector: 'app-invoices-table',
  standalone: true,
  imports: [
    CommonModule,
    LoadingSpinnerComponent,
    ErrorMessageComponent,
    EmptyStateComponent
  ],
  template: `
    <div class="invoices-table">
      <!-- Debug Info -->
      <div style="background: #f0f0f0; padding: 10px; margin-bottom: 10px; border-radius: 4px; font-size: 12px;">
        <strong>Debug:</strong> 
        Loading State: {{ loadingState }} | 
        Invoices Count: {{ invoices.length }} |
        Error: {{ errorMessage || 'None' }}
      </div>

      <!-- Loading State -->
      <div *ngIf="loadingState === 'loading'">
        <app-loading-spinner message="Cargando facturas..."></app-loading-spinner>
      </div>

      <!-- Error State -->
      <div *ngIf="loadingState === 'error' && errorMessage">
        <app-error-message
          title="Error al cargar facturas"
          [message]="errorMessage"
          [showRetry]="true"
          (retry)="onRetry()"
        ></app-error-message>
      </div>

      <!-- Empty State -->
      <div *ngIf="loadingState === 'success' && invoices.length === 0">
        <app-empty-state
          title="No hay facturas"
          message="No se encontraron facturas pendientes para este cliente"
        ></app-empty-state>
      </div>

      <!-- Success State - Table -->
      <div *ngIf="loadingState === 'success' && invoices.length > 0" class="invoices-table__container">
        <div class="invoices-table__header">
          <h3 class="invoices-table__title">Facturas Encontradas</h3>
          <span class="invoices-table__count">{{ invoices.length }} factura(s)</span>
        </div>

        <div class="invoices-table__wrapper">
          <table class="invoices-table__table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Servicio</th>
                <th>Período</th>
                <th>Monto</th>
                <th>Vencimiento</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let invoice of invoices; trackBy: trackByInvoiceId" 
                  [class.invoices-table__row--paid]="invoice.status === 'paid'">
                <td class="invoices-table__cell--id">{{ invoice.id }}</td>
                <td class="invoices-table__cell--service">{{ invoice.service }}</td>
                <td>{{ invoice.period }}</td>
                <td class="invoices-table__cell--amount">{{ invoice.amount | currency:'USD':'symbol':'1.2-2' }}</td>
                <td class="invoices-table__cell--date">{{ invoice.dueDate | date:'dd/MM/yyyy' }}</td>
                <td>
                  <span [class]="'invoices-table__status invoices-table__status--' + invoice.status">
                    {{ getStatusLabel(invoice.status) }}
                  </span>
                </td>
                <td>
                  <button
                    *ngIf="invoice.status === 'pending'"
                    class="invoices-table__pay-button"
                    (click)="onPayInvoice(invoice)"
                    [disabled]="isProcessingPayment"
                  >
                    Pagar
                  </button>
                  <span *ngIf="invoice.status === 'paid'" class="invoices-table__paid-label">
                    ✓ Pagado
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Summary -->
        <div class="invoices-table__summary">
          <div class="invoices-table__summary-item">
            <span class="invoices-table__summary-label">Total Pendiente:</span>
            <span class="invoices-table__summary-value">{{ getTotalPending() | currency:'USD':'symbol':'1.2-2' }}</span>
          </div>
          <div class="invoices-table__summary-item">
            <span class="invoices-table__summary-label">Facturas Pendientes:</span>
            <span class="invoices-table__summary-value">{{ getPendingCount() }}</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .invoices-table {
      background-color: white;
      border-radius: 12px;
      padding: 2rem;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }

    .invoices-table__header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
    }

    .invoices-table__title {
      margin: 0;
      color: #1f2937;
      font-size: 1.25rem;
      font-weight: 700;
    }

    .invoices-table__count {
      color: #6b7280;
      font-size: 0.875rem;
      font-weight: 500;
    }

    .invoices-table__wrapper {
      overflow-x: auto;
      margin-bottom: 1.5rem;
    }

    .invoices-table__table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.875rem;

      thead {
        background-color: #f9fafb;
        
        th {
          padding: 0.75rem 1rem;
          text-align: left;
          font-weight: 600;
          color: #374151;
          border-bottom: 2px solid #e5e7eb;
          white-space: nowrap;
        }
      }

      tbody {
        tr {
          border-bottom: 1px solid #e5e7eb;
          transition: background-color 0.2s;

          &:hover {
            background-color: #f9fafb;
          }

          &.invoices-table__row--paid {
            opacity: 0.6;
          }
        }

        td {
          padding: 1rem;
          color: #1f2937;
        }
      }
    }

    .invoices-table__cell--id {
      font-family: monospace;
      font-size: 0.8125rem;
      color: #6b7280;
    }

    .invoices-table__cell--service {
      font-weight: 500;
    }

    .invoices-table__cell--amount {
      font-weight: 600;
      color: #059669;
    }

    .invoices-table__cell--date {
      color: #6b7280;
    }

    .invoices-table__status {
      display: inline-block;
      padding: 0.25rem 0.75rem;
      border-radius: 9999px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;

      &--pending {
        background-color: #fef3c7;
        color: #92400e;
      }

      &--paid {
        background-color: #d1fae5;
        color: #065f46;
      }

      &--overdue {
        background-color: #fee2e2;
        color: #991b1b;
      }
    }

    .invoices-table__pay-button {
      background-color: #3b82f6;
      color: white;
      border: none;
      border-radius: 6px;
      padding: 0.5rem 1rem;
      font-size: 0.875rem;
      font-weight: 500;
      cursor: pointer;
      transition: background-color 0.2s;

      &:hover:not(:disabled) {
        background-color: #2563eb;
      }

      &:disabled {
        background-color: #9ca3af;
        cursor: not-allowed;
      }
    }

    .invoices-table__paid-label {
      color: #059669;
      font-weight: 500;
      font-size: 0.875rem;
    }

    .invoices-table__summary {
      display: flex;
      gap: 2rem;
      padding-top: 1.5rem;
      border-top: 2px solid #e5e7eb;
    }

    .invoices-table__summary-item {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    .invoices-table__summary-label {
      color: #6b7280;
      font-size: 0.875rem;
      font-weight: 500;
    }

    .invoices-table__summary-value {
      color: #1f2937;
      font-size: 1.25rem;
      font-weight: 700;
    }

    @media (max-width: 768px) {
      .invoices-table {
        padding: 1rem;
      }

      .invoices-table__table {
        font-size: 0.8125rem;

        thead th,
        tbody td {
          padding: 0.5rem;
        }
      }

      .invoices-table__summary {
        flex-direction: column;
        gap: 1rem;
      }
    }
  `]
})
export class InvoicesTableComponent implements OnInit, OnDestroy {
  invoices: Invoice[] = [];
  loadingState: LoadingState = LoadingState.IDLE;
  errorMessage: string | null = null;
  isProcessingPayment = false;

  private destroy$ = new Subject<void>();

  constructor(
    private billingStateService: BillingStateService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    console.log('🎬 InvoicesTableComponent inicializado');
    this.subscribeToState();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private subscribeToState(): void {
    // Suscribirse a los cambios de facturas
    this.billingStateService.invoices$
      .pipe(takeUntil(this.destroy$))
      .subscribe(invoices => {
        console.log('📊 Facturas actualizadas en componente:', invoices.length, invoices);
        this.invoices = [...invoices]; // Crear nuevo array para forzar detección
        this.cdr.detectChanges(); // FORZAR detección de cambios
        console.log('🔄 Change detection ejecutado');
      });

    // Suscribirse a los cambios de estado de carga
    this.billingStateService.loadingState$
      .pipe(takeUntil(this.destroy$))
      .subscribe(state => {
        console.log('🔄 Estado de carga en tabla:', state);
        this.loadingState = state;
        this.cdr.detectChanges(); // FORZAR detección de cambios
      });

    // Suscribirse a los errores
    this.billingStateService.error$
      .pipe(takeUntil(this.destroy$))
      .subscribe(error => {
        console.log('⚠️ Error en tabla:', error);
        this.errorMessage = error;
        this.cdr.detectChanges(); // FORZAR detección de cambios
      });
  }

  trackByInvoiceId(index: number, invoice: Invoice): string {
    return invoice.id;
  }

  getStatusLabel(status: InvoiceStatus): string {
    const labels: Record<InvoiceStatus, string> = {
      [InvoiceStatus.PENDING]: 'Pendiente',
      [InvoiceStatus.PAID]: 'Pagado',
      [InvoiceStatus.OVERDUE]: 'Vencido'
    };
    return labels[status] || status;
  }

  getTotalPending(): number {
    return this.invoices
      .filter(invoice => invoice.status === InvoiceStatus.PENDING)
      .reduce((sum, invoice) => sum + invoice.amount, 0);
  }

  getPendingCount(): number {
    return this.invoices.filter(invoice => invoice.status === InvoiceStatus.PENDING).length;
  }

  onPayInvoice(invoice: Invoice): void {
    console.log('💳 Iniciando pago para factura:', invoice.id);
    window.dispatchEvent(new CustomEvent('openPaymentModal', { detail: invoice }));
  }

  onRetry(): void {
    console.log('🔄 Reintentando carga');
    this.errorMessage = null;
  }
}