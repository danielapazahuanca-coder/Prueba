import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-error-message',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="error-message" *ngIf="message">
      <div class="error-message__content">
        <svg class="error-message__icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="8" x2="12" y2="12"></line>
          <line x1="12" y1="16" x2="12.01" y2="16"></line>
        </svg>
        <div class="error-message__text">
          <h4 class="error-message__title">{{ title }}</h4>
          <p class="error-message__description">{{ message }}</p>
        </div>
      </div>
      <button 
        *ngIf="showRetry" 
        class="error-message__retry"
        (click)="onRetry()"
        type="button">
        Reintentar
      </button>
    </div>
  `,
  styles: [`
    .error-message {
      background-color: #fee;
      border: 1px solid #fcc;
      border-radius: 8px;
      padding: 1rem;
      margin: 1rem 0;
    }

    .error-message__content {
      display: flex;
      gap: 0.75rem;
      margin-bottom: 0.75rem;
    }

    .error-message__icon {
      width: 24px;
      height: 24px;
      color: #dc2626;
      flex-shrink: 0;
      stroke-width: 2;
    }

    .error-message__text {
      flex: 1;
    }

    .error-message__title {
      margin: 0 0 0.25rem 0;
      color: #991b1b;
      font-size: 0.875rem;
      font-weight: 600;
    }

    .error-message__description {
      margin: 0;
      color: #dc2626;
      font-size: 0.875rem;
      line-height: 1.5;
    }

    .error-message__retry {
      background-color: #dc2626;
      color: white;
      border: none;
      border-radius: 6px;
      padding: 0.5rem 1rem;
      font-size: 0.875rem;
      font-weight: 500;
      cursor: pointer;
      transition: background-color 0.2s;

      &:hover {
        background-color: #b91c1c;
      }

      &:active {
        background-color: #991b1b;
      }
    }
  `]
})
export class ErrorMessageComponent {
  @Input() title: string = 'Error';
  @Input() message: string = '';
  @Input() showRetry: boolean = false;
  @Output() retry = new EventEmitter<void>();

  onRetry(): void {
    this.retry.emit();
  }
}