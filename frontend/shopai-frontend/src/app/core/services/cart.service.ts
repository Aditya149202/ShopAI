import { Injectable } from '@angular/core';
import { BehaviorSubject, map } from 'rxjs';

import { CartItem } from '../models/cart-item.model';
import { Product } from '../models/product.model';

const CART_KEY = 'shopai_cart';
const MAX_QUANTITY = 100; // same limit the backend enforces per order item

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly itemsSubject = new BehaviorSubject<CartItem[]>(this.readStoredCart());

  readonly items$ = this.itemsSubject.asObservable();
  readonly count$ = this.items$.pipe(
    map((items) => items.reduce((total, item) => total + item.quantity, 0)),
  );
  // Display only: the backend recalculates the real total from database prices.
  readonly total$ = this.items$.pipe(
    map((items) => items.reduce((total, item) => total + item.product.price * item.quantity, 0)),
  );

  get items(): CartItem[] {
    return this.itemsSubject.value;
  }

  addToCart(product: Product, quantity = 1): void {
    const items = this.itemsSubject.value.map((item) => ({ ...item }));
    const existing = items.find((item) => item.product.id === product.id);
    if (existing) {
      existing.quantity = Math.min(existing.quantity + quantity, MAX_QUANTITY);
    } else {
      items.push({ product, quantity });
    }
    this.save(items);
  }

  updateQuantity(productId: number, quantity: number): void {
    if (!Number.isFinite(quantity)) {
      return;
    }
    const safeQuantity = Math.min(Math.max(Math.floor(quantity), 1), MAX_QUANTITY);
    const items = this.itemsSubject.value.map((item) =>
      item.product.id === productId ? { ...item, quantity: safeQuantity } : item,
    );
    this.save(items);
  }

  removeItem(productId: number): void {
    this.save(this.itemsSubject.value.filter((item) => item.product.id !== productId));
  }

  clear(): void {
    this.save([]);
  }

  private save(items: CartItem[]): void {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    this.itemsSubject.next(items);
  }

  private readStoredCart(): CartItem[] {
    try {
      const raw = localStorage.getItem(CART_KEY);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  }
}
