import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { BillingStateService } from '../services/Billing state.service';
import { Subject, takeUntil } from 'rxjs';
import { LoadingState } from '../../../core/models/Api response.model';

@Component({
  selector: 'app-customer-search',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="customer-search">
      <h2 class="customer-search__title">Consulta de Facturas</h2>
      <p class="customer-search__subtitle">Ingrese su número de cliente para ver sus facturas pendientes</p>
      
      <form [formGroup]="searchForm" (ngSubmit)="onSubmit()" class="customer-search__form">
        <div class="customer-search__field">
          <label for="customerId" class="customer-search__label">
            Número de Cliente
          </label>
          <input
            type="text"
            id="customerId"
            formControlName="customerId"
            class="customer-search__input"
            [class.customer-search__input--error]="isFieldInvalid('customerId')"
            placeholder="Ej: CUST-001"
            autocomplete="off"
          />
          <div class="customer-search__error" *ngIf="isFieldInvalid('customerId')">
            <span *ngIf="searchForm.get('customerId')?.errors?.['required']">
              El número de cliente es obligatorio
            </span>
            <span *ngIf="searchForm.get('customerId')?.errors?.['pattern']">
              Formato inválido. Use: CUST-XXX (Ej: CUST-001)
            </span>
            <span *ngIf="searchForm.get('customerId')?.errors?.['minlength']">
              Mínimo 8 caracteres requeridos
            </span>
          </div>
        </div>

        <button
          type="submit"
          class="customer-search__button"
          [disabled]="searchForm.invalid || isLoading"
        >
          <span *ngIf="!isLoading">Buscar Facturas</span>
          <span *ngIf="isLoading">Buscando...</span>
        </button>
      </form>

      <div class="customer-search__help">
        <p>💡 <strong>Formato esperado:</strong> CUST-XXX donde XXX es un número (Ej: CUST-001, CUST-123)</p>
      </div>
    </div>
  `,
  styles: [`
    .customer-search {
      background-color: white;
      border-radius: 12px;
      padding: 2rem;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
      margin-bottom: 2rem;
    }

    .customer-search__title {
      margin: 0 0 0.5rem 0;
      color: #1f2937;
      font-size: 1.5rem;
      font-weight: 700;
    }

    .customer-search__subtitle {
      margin: 0 0 1.5rem 0;
      color: #6b7280;
      font-size: 0.875rem;
    }

    .customer-search__form {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .customer-search__field {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .customer-search__label {
      font-size: 0.875rem;
      font-weight: 500;
      color: #374151;
    }

    .customer-search__input {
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

    .customer-search__error {
      color: #ef4444;
      font-size: 0.75rem;
      font-weight: 500;
    }

    .customer-search__button {
      background-color: #3b82f6;
      color: white;
      border: none;
      border-radius: 8px;
      padding: 0.875rem 1.5rem;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      transition: background-color 0.2s;

      &:hover:not(:disabled) {
        background-color: #2563eb;
      }

      &:active:not(:disabled) {
        background-color: #1d4ed8;
      }

      &:disabled {
        background-color: #9ca3af;
        cursor: not-allowed;
      }
    }

    .customer-search__help {
      margin-top: 1.5rem;
      padding: 1rem;
      background-color: #f0f9ff;
      border-left: 4px solid #3b82f6;
      border-radius: 4px;

      p {
        margin: 0;
        color: #1e40af;
        font-size: 0.875rem;
        line-height: 1.5;
      }
    }

    @media (min-width: 768px) {
      .customer-search__form {
        flex-direction: row;
        align-items: flex-start;
      }

      .customer-search__field {
        flex: 1;
      }

      .customer-search__button {
        margin-top: 1.625rem;
        white-space: nowrap;
      }
    }
  `]
})
export class CustomerSearchComponent implements OnInit, OnDestroy {
  searchForm!: FormGroup;
  isLoading = false;
  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private billingStateService: BillingStateService
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.subscribeToLoadingState();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initForm(): void {
    this.searchForm = this.fb.group({
      customerId: [
        '',
        [
          Validators.required,
          Validators.minLength(8),
          Validators.pattern(/^CUST-\d{3}$/)
        ]
      ]
    });
  }

  private subscribeToLoadingState(): void {
    this.billingStateService.loadingState$
      .pipe(takeUntil(this.destroy$))
      .subscribe(state => {
        console.log('🔄 Loading state en componente:', state);
        this.isLoading = state === LoadingState.LOADING;
      });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.searchForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  onSubmit(): void {
    console.log('📝 Formulario enviado');
    
    if (this.searchForm.valid) {
      const customerId = this.searchForm.value.customerId.trim();
      console.log('✅ Buscando facturas para:', customerId);
      this.billingStateService.loadInvoices(customerId);
    } else {
      console.log('❌ Formulario inválido');
      this.markFormGroupTouched(this.searchForm);
    }
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
    });
  }
}