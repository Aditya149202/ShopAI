import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Order, PlaceOrderRequest } from '../models/order.model';

@Injectable({
  providedIn: 'root',
})
export class OrderService {
  private readonly ordersUrl = `${environment.apiUrl}/order`;

  constructor(private readonly http: HttpClient) {}

  placeOrder(request: PlaceOrderRequest): Observable<Order> {
    return this.http.post<Order>(this.ordersUrl, request);
  }

  getOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(this.ordersUrl);
  }

  cancelOrder(orderId: number): Observable<Order> {
    return this.http.patch<Order>(
      `${this.ordersUrl}/${orderId}/cancel`,
      {},
    );
  }
}
