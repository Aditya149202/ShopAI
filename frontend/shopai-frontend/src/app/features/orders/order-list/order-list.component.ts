import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Order } from '../../../core/models/order.model';
import { getErrorMessage } from '../../../core/services/error-message';
import { OrderService } from '../../../core/services/order.service';
import { OrderStatusBadgeComponent } from '../../../shared/components/order-status-badge/order-status-badge.component';

@Component({
  selector: 'app-order-list',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, RouterLink, OrderStatusBadgeComponent],
  templateUrl: './order-list.component.html',
  styleUrl: './order-list.component.css',
})
export class OrderListComponent implements OnInit {
  orders: Order[] = [];
  loading = true;
  errorMessage = '';
  actionError = '';
  cancellingId: number | null = null;

  constructor(private orderService: OrderService) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.loading = true;
    this.errorMessage = '';
    this.orderService.getOrders().subscribe({
      next: (orders) => {
        this.orders = orders;
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = getErrorMessage(error);
        this.loading = false;
      },
    });
  }

  cancel(order: Order): void {
    if (this.cancellingId !== null || order.status !== 'Pending') {
      return;
    }
    if (!confirm(`Cancel order #${order.id}?`)) {
      return;
    }

    this.cancellingId = order.id;
    this.actionError = '';

    this.orderService.cancelOrder(order.id).subscribe({
      next: (updated) => {
        this.orders = this.orders.map((item) => (item.id === updated.id ? updated : item));
        this.cancellingId = null;
      },
      error: (error) => {
        this.actionError = getErrorMessage(error);
        this.cancellingId = null;
        // The status may have changed elsewhere (for example through the chatbot), so refresh.
        this.orderService.getOrders().subscribe({ next: (orders) => (this.orders = orders) });
      },
    });
  }
}
