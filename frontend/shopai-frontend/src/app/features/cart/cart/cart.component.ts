import { AsyncPipe, CurrencyPipe } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { CartService } from '../../../core/services/cart.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [AsyncPipe, CurrencyPipe, RouterLink],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.css',
})
export class CartComponent {
  constructor(public cart: CartService) {}

  changeQuantity(productId: number, quantity: number): void {
    this.cart.updateQuantity(productId, quantity);
  }

  onQuantityInput(productId: number, event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    this.cart.updateQuantity(productId, value);
  }

  remove(productId: number): void {
    this.cart.removeItem(productId);
  }
}
