import { Injectable } from '@angular/core';
import { BehaviorSubject, distinctUntilChanged, map } from 'rxjs';
import { CartItem } from '../models/cart-item.model';
import { Product } from '../models/product.model';

const CART_STORAGE_KEY = 'shopai_cart';

function isProduct(value: unknown): value is Product {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const product = value as Record<string, unknown>;
  return (
    typeof product['id'] === 'number' &&
    typeof product['name'] === 'string' &&
    typeof product['category'] === 'string' &&
    typeof product['description'] === 'string' &&
    (typeof product['image_url'] === 'string' ||
      product['image_url'] === null) &&
    typeof product['price'] === 'number' &&
    Number.isFinite(product['price'])
  );
}

function isCartItem(value: unknown): value is CartItem {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const item = value as Record<string, unknown>;
  return (
    isProduct(item['product']) &&
    typeof item['quantity'] === 'number' &&
    Number.isInteger(item['quantity']) &&
    item['quantity'] > 0
  );
}

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private readonly itemsSubject = new BehaviorSubject<CartItem[]>(
    this.readStoredItems(),
  );

  readonly items$ = this.itemsSubject.asObservable();
  readonly itemCount$ = this.items$.pipe(
    map((items) => items.reduce((count, item) => count + item.quantity, 0)),
    distinctUntilChanged(),
  );

  get items(): CartItem[] {
    return this.itemsSubject.value;
  }

  addProduct(product: Product): void {
    const existing = this.items.find((item) => item.product.id === product.id);
    const items = existing
      ? this.items.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        )
      : [...this.items, { product, quantity: 1 }];

    this.saveItems(items);
  }

  updateQuantity(productId: number, quantity: number): void {
    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new RangeError('Cart quantity must be a positive integer.');
    }

    this.saveItems(
      this.items.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item,
      ),
    );
  }

  removeProduct(productId: number): void {
    this.saveItems(
      this.items.filter((item) => item.product.id !== productId),
    );
  }

  clear(): void {
    this.saveItems([]);
  }

  private saveItems(items: CartItem[]): void {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    this.itemsSubject.next(items);
  }

  private readStoredItems(): CartItem[] {
    const storedItems = localStorage.getItem(CART_STORAGE_KEY);
    if (!storedItems) {
      return [];
    }

    try {
      const items: unknown = JSON.parse(storedItems);
      if (Array.isArray(items) && items.every(isCartItem)) {
        return items;
      }
    } catch (error: unknown) {
      if (!(error instanceof SyntaxError)) {
        throw error;
      }
    }

    localStorage.removeItem(CART_STORAGE_KEY);
    return [];
  }
}
