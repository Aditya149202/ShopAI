import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-order-status-badge',
  standalone: true,
  template: `<span class="status-badge" [class]="'status-badge ' + statusClass">{{ status }}</span>`,
  styles: `
    .status-badge {
      display: inline-block;
      padding: 2px 10px;
      border-radius: 999px;
      font-size: 13px;
      font-weight: 600;
      background: #f3f4f6;
      color: #374151;
    }
    .status-pending { background: #fef9c3; color: #854d0e; }
    .status-confirmed { background: #dcfce7; color: #166534; }
    .status-cancelled { background: #fee2e2; color: #991b1b; }
  `,
})
export class OrderStatusBadgeComponent {
  @Input({ required: true }) status = '';

  get statusClass(): string {
    return `status-${this.status.toLowerCase()}`;
  }
}
