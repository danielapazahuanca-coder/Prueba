import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Invoice } from '../../../core/models/Invoice.model';
import { PaymentMethod, PaymentRequest } from '../../../core/models/Payment.model ';
import { BillingStateService } from '../services/Billing state.service';

@Component({
  selector: 'app-payment-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="payment-modal" *ngIf="isOpen" (click)="onBackdropClick($event)">
      <div class="payment-modal__content" (click)="$event.stopPropagation()">
        <!-- Header -->
        <div class="payment-modal__header">
          <h3 class="payment-modal__title">Confirmar Pago</h3>
          <button class="payment-modal__close" (click)="onClose()" type="button">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <!-- Invoice Details -->
        <div class="payment-modal__invoice" *ngIf="invoice">
          <h4 class="payment-modal__subtitle">Detalles de la Factura</h4>
          <div class="payment-modal__details">
            <div class="payment-modal__detail">
              <span class="payment-modal__detail-label">ID:</span>
              <span class="payment-modal__detail-value">{{ invoice.id }}</span>
            </div>
            <div class="payment-modal__detail">
              <span class="payment-modal__detail-label">Servicio:</span>
              <span class="payment-modal__detail-value">{{ invoice.service }}</span>
            </div>
            <div class="payment-modal__detail">
              <span class="payment-modal__detail-label">Período:</span>
              <span class="payment-modal__detail-value">{{ invoice.period }}</span>
            </div>
            <div class="payment-modal__detail payment-modal__detail--amount">
              <span class="payment-modal__detail-label">Monto a Pagar:</span>
              <span class="payment-modal__detail-value">{{ invoice.amount | currency:'USD':'symbol':'1.2-2' }}</span>
            </div>
          </div>
        </div>

        <!-- Payment Form -->
        <form [formGroup]="paymentForm" (ngSubmit)="onSubmit()" class="payment-modal__form">
          <div class="payment-modal__field">
            <label for="paymentMethod" class="payment-modal__label">
              Método de Pago
            </label>
            <select
              id="paymentMethod"
              formControlName="paymentMethod"
              class="payment-modal__select"
              [class.payment-modal__select--error]="isFieldInvalid('paymentMethod')"
            >
              <option value="">Seleccione un método</option>
              <option [value]="PaymentMethod.CREDIT_CARD">Tarjeta de Crédito</option>
              <option [value]="PaymentMethod.DEBIT_CARD">Tarjeta de Débito</option>
              <option [value]="PaymentMethod.BANK_TRANSFER">Transferencia Bancaria</option>
              <option [value]="PaymentMethod.CASH">Efectivo</option>
            </select>
            <div class="payment-modal__error" *ngIf="isFieldInvalid('paymentMethod')">
              Seleccione un método de pago
            </div>
          </div>

          <div class="payment-modal__field" *ngIf="showCardInput()">
            <label for="cardNumber" class="payment-modal__label">
              Últimos 4 dígitos de la tarjeta
            </label>
            <input
              type="text"
              id="cardNumber"
              formControlName="cardLastFourDigits"
              class="payment-modal__input"
              [class.payment-modal__input--error]="isFieldInvalid('cardLastFourDigits')"
              placeholder="1234"
              maxlength="4"
            />
            <div class="payment-modal__error" *ngIf="isFieldInvalid('cardLastFourDigits')">
              <span *ngIf="paymentForm.get('cardLastFourDigits')?.errors?.['required']">
                Este campo es obligatorio
              </span>
              <span *ngIf="paymentForm.get('cardLastFourDigits')?.errors?.['pattern']">
                Ingrese solo 4 dígitos
              </span>
            </div>
          </div>

          <!-- Success Message -->
          <div class="payment-modal__success" *ngIf="paymentSuccess">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
            <p>¡Pago procesado exitosamente!</p>
          </div>

          <!-- Error Message -->
          <div class="payment-modal__error-box" *ngIf="paymentError">
            <p>{{ paymentError }}</p>
          </div>

          <!-- Actions -->
          <div class="payment-modal__actions">
            <button
              type="button"
              class="payment-modal__button payment-modal__button--cancel"
              (click)="onClose()"
              [disabled]="isProcessing"
            >
              Cancelar
            </button>
            <button
              type="submit"
              class="payment-modal__button payment-modal__button--confirm"
              [disabled]="paymentForm.invalid || isProcessing || paymentSuccess"
            >
              <span *ngIf="!isProcessing">Confirmar Pago</span>
              <span *ngIf="isProcessing">Procesando...</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .payment-modal {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-color: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      padding: 1rem;
    }

    .payment-modal__content {
      background-color: white;
      border-radius: 12px;
      width: 100%;
      max-width: 500px;
      max-height: 90vh;
      overflow-y: auto;
      box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
    }

    .payment-modal__header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1.5rem;
      border-bottom: 1px solid #e5e7eb;
    }

    .payment-modal__title {
      margin: 0;
      color: #1f2937;
      font-size: 1.25rem;
      font-weight: 700;
    }

    .payment-modal__close {
      background: none;
      border: none;
      cursor: pointer;
      padding: 0.5rem;
      color: #6b7280;
      transition: color 0.2s;

      &:hover {
        color: #1f2937;
      }

      svg {
        width: 20px;
        height: 20px;
        stroke-width: 2;
      }
    }

    .payment-modal__invoice {
      padding: 1.5rem;
      background-color: #f9fafb;
      border-bottom: 1px solid #e5e7eb;
    }

    .payment-modal__subtitle {
      margin: 0 0 1rem 0;
      color: #374151;
      font-size: 0.875rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .payment-modal__details {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .payment-modal__detail {
      display: flex;
      justify-content: space-between;
      align-items: center;

      &--amount {
        padding-top: 0.75rem;
        border-top: 1px solid #e5e7eb;
        margin-top: 0.25rem;

        .payment-modal__detail-value {
          color: #059669;
          font-size: 1.25rem;
          font-weight: 700;
        }
      }
    }

    .payment-modal__detail-label {
      color: #6b7280;
      font-size: 0.875rem;
      font-weight: 500;
    }

    .payment-modal__detail-value {
      color: #1f2937;
      font-weight: 600;
    }

    .payment-modal__form {
      padding: 1.5rem;
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .payment-modal__field {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .payment-modal__label {
      font-size: 0.875rem;
      font-weight: 500;
      color: #374151;
    }

    .payment-modal__select,
    .payment-modal__input {
      width: 100%;
      padding: 0.75rem;
      font-size: 1rem;
      border: 2px solid #e5e7eb;
      border-radius: 8px;
      transition: all 0.2s;
      box-sizing: border-box;

      &:focus {
        outline: none;
        border-color: #3b82f6;
        box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
      }

      &--error {
        border-color: #ef4444;

        &:focus {
          border-color: #ef4444;
          box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
        }
      }
    }

    .payment-modal__error {
      color: #ef4444;
      font-size: 0.75rem;
      font-weight: 500;
    }

    .payment-modal__success {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 1rem;
      background-color: #d1fae5;
      border: 1px solid #a7f3d0;
      border-radius: 8px;
      color: #065f46;

      svg {
        width: 24px;
        height: 24px;
        stroke-width: 2;
        flex-shrink: 0;
      }

      p {
        margin: 0;
        font-weight: 600;
      }
    }

    .payment-modal__error-box {
      padding: 1rem;
      background-color: #fee2e2;
      border: 1px solid #fecaca;
      border-radius: 8px;
      color: #991b1b;

      p {
        margin: 0;
        font-size: 0.875rem;
      }
    }

    .payment-modal__actions {
      display: flex;
      gap: 1rem;
      margin-top: 0.5rem;
    }

    .payment-modal__button {
      flex: 1;
      padding: 0.875rem 1.5rem;
      border: none;
      border-radius: 8px;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;

      &--cancel {
        background-color: white;
        color: #374151;
        border: 2px solid #e5e7eb;

        &:hover:not(:disabled) {
          background-color: #f9fafb;
          border-color: #d1d5db;
        }
      }

      &--confirm {
        background-color: #3b82f6;
        color: white;

        &:hover:not(:disabled) {
          background-color: #2563eb;
        }

        &:active:not(:disabled) {
          background-color: #1d4ed8;
        }
      }

      &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
    }
  `]
})
export class PaymentModalComponent implements OnInit {
  @Input() isOpen = false;
  @Input() invoice: Invoice | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() paymentComplete = new EventEmitter<void>();

  paymentForm!: FormGroup;
  isProcessing = false;
  paymentSuccess = false;
  paymentError: string | null = null;
  PaymentMethod = PaymentMethod;

  constructor(
    private fb: FormBuilder,
    private billingStateService: BillingStateService
  ) {}

  ngOnInit(): void {
    this.initForm();
  }

  private initForm(): void {
    this.paymentForm = this.fb.group({
      paymentMethod: ['', Validators.required],
      cardLastFourDigits: ['']
    });

    // Escuchar cambios en paymentMethod para actualizar validaciones
    this.paymentForm.get('paymentMethod')?.valueChanges.subscribe(method => {
      this.updateCardValidation(method);
    });
  }

  private updateCardValidation(method: PaymentMethod): void {
    const cardControl = this.paymentForm.get('cardLastFourDigits');
    
    if (method === PaymentMethod.CREDIT_CARD || method === PaymentMethod.DEBIT_CARD) {
      cardControl?.setValidators([
        Validators.required,
        Validators.pattern(/^\d{4}$/)
      ]);
    } else {
      cardControl?.clearValidators();
      cardControl?.setValue('');
    }
    
    cardControl?.updateValueAndValidity();
  }

  showCardInput(): boolean {
    const method = this.paymentForm.get('paymentMethod')?.value;
    return method === PaymentMethod.CREDIT_CARD || method === PaymentMethod.DEBIT_CARD;
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.paymentForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  onSubmit(): void {
    if (this.paymentForm.valid && this.invoice) {
      this.isProcessing = true;
      this.paymentError = null;

      const paymentRequest: PaymentRequest = {
        invoiceId: this.invoice.id,
        customerId: this.invoice.customerId,
        amount: this.invoice.amount,
        paymentMethod: this.paymentForm.value.paymentMethod,
        cardLastFourDigits: this.paymentForm.value.cardLastFourDigits || undefined
      };

      this.billingStateService.processPayment(paymentRequest).subscribe({
        next: () => {
          this.paymentSuccess = true;
          this.isProcessing = false;
          
          // Cerrar modal después de 2 segundos
          setTimeout(() => {
            this.paymentComplete.emit();
            this.onClose();
          }, 2000);
        },
        error: (error) => {
          this.paymentError = error.message;
          this.isProcessing = false;
        }
      });
    } else {
      this.markFormGroupTouched(this.paymentForm);
    }
  }

  onBackdropClick(event: MouseEvent): void {
    if (!this.isProcessing) {
      this.onClose();
    }
  }

  onClose(): void {
    if (!this.isProcessing) {
      this.paymentForm.reset();
      this.paymentSuccess = false;
      this.paymentError = null;
      this.close.emit();
    }
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
    });
  }
}