import { Component } from '@angular/core';
import { AsyncPipe, CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartService } from '../../../core/services/cart.service';
import { CartItem } from '../../../core/models/cart-item.model';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [AsyncPipe, CurrencyPipe, RouterLink],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.css',
})
export class CartComponent {
  readonly items$ = this.cartService.items$;

  constructor(private readonly cartService: CartService) {}

  updateQuantity(item: CartItem, quantity: number): void {
    this.cartService.updateQuantity(item.product.id, quantity);
  }

  removeProduct(productId: number): void {
    this.cartService.removeProduct(productId);
  }

  subtotal(item: CartItem): number {
    return item.product.price * item.quantity;
  }

  total(items: CartItem[]): number {
    return items.reduce((sum, item) => sum + this.subtotal(item), 0);
  }

  totalQuantity(items: CartItem[]): number {
    return items.reduce((count, item) => count + item.quantity, 0);
  }
}
