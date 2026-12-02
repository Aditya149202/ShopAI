import { AsyncPipe, CurrencyPipe } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { Order, OrderCreate, PAYMENT_METHODS } from '../../../core/models/order.model';
import { CartService } from '../../../core/services/cart.service';
import { getErrorMessage } from '../../../core/services/error-message';
import { OrderService } from '../../../core/services/order.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [AsyncPipe, CurrencyPipe, ReactiveFormsModule, RouterLink],
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.css',
})
export class CheckoutComponent {
  readonly paymentMethods = PAYMENT_METHODS;

  form = this.fb.nonNullable.group({
    full_name: ['', [Validators.required, Validators.maxLength(100)]],
    address_line: ['', [Validators.required, Validators.maxLength(200)]],
    city: ['', [Validators.required, Validators.maxLength(80)]],
    postal_code: ['', [Validators.required, Validators.pattern(/^[A-Za-z0-9][A-Za-z0-9 -]{2,9}$/)]],
    phone: ['', [Validators.required, Validators.pattern(/^\+?[0-9][0-9 ()-]{6,17}$/)]],
    payment_method: [PAYMENT_METHODS[0] as string, [Validators.required]],
  });

  placing = false;
  errorMessage = '';
  placedOrder: Order | null = null;

  constructor(
    private fb: FormBuilder,
    public cart: CartService,
    private orderService: OrderService,
  ) {}

  placeOrder(): void {
    if (this.placing) {
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const items = this.cart.items;
    if (items.length === 0) {
      this.errorMessage = 'Your cart is empty.';
      return;
    }

    const value = this.form.getRawValue();
    // The backend stores one address string, so the form fields are joined here.
    const shippingAddress = [
      value.full_name.trim(),
      value.address_line.trim(),
      `${value.city.trim()} ${value.postal_code.trim()}`,
      `Phone: ${value.phone.trim()}`,
    ].join(', ');

    // Only ids and quantities are sent. The server loads prices and calculates the total.
    const request: OrderCreate = {
      items: items.map((item) => ({ product_id: item.product.id, quantity: item.quantity })),
      shipping_address: shippingAddress,
      payment_method: value.payment_method as OrderCreate['payment_method'],
    };

    this.placing = true;
    this.errorMessage = '';

    this.orderService.placeOrder(request).subscribe({
      next: (order) => {
        this.cart.clear();
        this.placedOrder = order;
        this.placing = false;
      },
      error: (error) => {
        this.errorMessage = getErrorMessage(error);
        this.placing = false;
      },
    });
  }
}
