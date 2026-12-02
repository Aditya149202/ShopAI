import { HttpErrorResponse } from '@angular/common/http';
import { DatePipe, CurrencyPipe } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { Order } from '../../../core/models/order.model';
import { OrderService } from '../../../core/services/order.service';

@Component({
  selector: 'app-order-list',
  standalone: true,
  imports: [CurrencyPipe, DatePipe],
  templateUrl: './order-list.component.html',
  styleUrl: './order-list.component.css',
})
export class OrderListComponent implements OnInit {
  readonly orders = signal<Order[]>([]);
  readonly loading = signal(true);
  readonly errorMessage = signal('');
  readonly cancelErrorMessage = signal('');
  readonly cancellingOrderId = signal<number | null>(null);

  constructor(private readonly orderService: OrderService) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.loading.set(true);
    this.errorMessage.set('');
    this.orderService.getOrders().subscribe({
      next: (orders) => {
        this.orders.set(orders);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.loading.set(false);
        this.errorMessage.set(
          error instanceof HttpErrorResponse &&
          typeof error.error?.detail === 'string'
            ? error.error.detail
            : 'Could not load your orders. Check that the backend is running, then try again.',
        );
      },
    });
  }

  cancelOrder(orderId: number): void {
    if (this.cancellingOrderId() !== null) {
      return;
    }

    this.cancellingOrderId.set(orderId);
    this.cancelErrorMessage.set('');
    this.orderService.cancelOrder(orderId).subscribe({
      next: (updatedOrder) => {
        this.orders.update((orders) =>
          orders.map((order) =>
            order.id === updatedOrder.id ? updatedOrder : order,
          ),
        );
        this.cancellingOrderId.set(null);
      },
      error: (error: unknown) => {
        this.cancellingOrderId.set(null);
        this.cancelErrorMessage.set(
          error instanceof HttpErrorResponse &&
          typeof error.error?.detail === 'string'
            ? error.error.detail
            : 'Could not cancel this order. Please try again.',
        );
      },
    });
  }
}
