import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="empty-state">
      <svg class="empty-state__icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
        <line x1="9" y1="9" x2="15" y2="9"></line>
        <line x1="9" y1="15" x2="15" y2="15"></line>
      </svg>
      <h3 class="empty-state__title">{{ title }}</h3>
      <p class="empty-state__message">{{ message }}</p>
    </div>
  `,
  styles: [`
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 3rem 1rem;
      text-align: center;
    }

    .empty-state__icon {
      width: 64px;
      height: 64px;
      color: #9ca3af;
      stroke-width: 1.5;
      margin-bottom: 1rem;
    }

    .empty-state__title {
      margin: 0 0 0.5rem 0;
      color: #4b5563;
      font-size: 1.125rem;
      font-weight: 600;
    }

    .empty-state__message {
      margin: 0;
      color: #6b7280;
      font-size: 0.875rem;
      max-width: 400px;
      line-height: 1.5;
    }
  `]
})
export class EmptyStateComponent {
  @Input() title: string = 'No hay datos';
  @Input() message: string = 'No se encontraron resultados';
}