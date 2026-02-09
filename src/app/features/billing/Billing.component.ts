import { Component, OnInit, HostListener, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CustomerSearchComponent } from './components/customer-search.component';
import { InvoicesTableComponent } from './components/invoices-table.component';
import { PaymentModalComponent } from './components/payment-modal.component ';
import { Invoice } from '../../core/models/Invoice.model';
import { isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-billing',
  standalone: true,
  imports: [
    CommonModule,
    CustomerSearchComponent,
    InvoicesTableComponent,
    PaymentModalComponent
  ],
  template: `
    <div class="billing">
      <div class="billing__container">
        <header class="billing__header">
          <h1 class="billing__title">Sistema de Gestión de Facturas</h1>
          <p class="billing__description">
            Consulte y pague sus facturas de servicios de manera rápida y segura
          </p>
        </header>

        <main class="billing__main">
          <app-customer-search></app-customer-search>
          <app-invoices-table></app-invoices-table>
        </main>
      </div>

      <app-payment-modal
        [isOpen]="isPaymentModalOpen"
        [invoice]="selectedInvoice"
        (close)="closePaymentModal()"
        (paymentComplete)="handlePaymentComplete()"
      ></app-payment-modal>
    </div>
  `,
  styles: [`
    .billing {
      min-height: 100vh;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 2rem 1rem;
    }

    .billing__container {
      max-width: 1200px;
      margin: 0 auto;
    }

    .billing__header {
      text-align: center;
      margin-bottom: 3rem;
      color: white;
    }

    .billing__title {
      margin: 0 0 0.5rem 0;
      font-size: 2.5rem;
      font-weight: 800;
      text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }

    .billing__description {
      margin: 0;
      font-size: 1.125rem;
      opacity: 0.9;
    }

    .billing__main {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    @media (max-width: 768px) {
      .billing {
        padding: 1rem 0.5rem;
      }

      .billing__title {
        font-size: 1.75rem;
      }

      .billing__description {
        font-size: 1rem;
      }
    }
  `]
})
export class BillingComponent implements OnInit {
  isPaymentModalOpen = false;
  selectedInvoice: Invoice | null = null;
  private isBrowser: boolean;

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    if (this.isBrowser) {
      this.setupEventListeners();
    }
  }

  private setupEventListeners(): void {
    // Escuchar evento personalizado para abrir modal de pago
    window.addEventListener('openPaymentModal', this.handleOpenPaymentModal.bind(this));
  }

  @HostListener('window:beforeunload')
  ngOnDestroy(): void {
    if (this.isBrowser) {
      window.removeEventListener('openPaymentModal', this.handleOpenPaymentModal.bind(this));
    }
  }

  private handleOpenPaymentModal(event: Event): void {
    const customEvent = event as CustomEvent;
    this.selectedInvoice = customEvent.detail;
    this.isPaymentModalOpen = true;
  }

  closePaymentModal(): void {
    this.isPaymentModalOpen = false;
    this.selectedInvoice = null;
  }

  handlePaymentComplete(): void {
    console.log('Pago completado exitosamente');
    // Aquí puedes agregar lógica adicional post-pago
  }
}