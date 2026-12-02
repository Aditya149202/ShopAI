import { HttpErrorResponse } from '@angular/common/http';
import { AsyncPipe, CurrencyPipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CartItem } from '../../../core/models/cart-item.model';
import { PlaceOrderRequest } from '../../../core/models/order.model';
import { CartService } from '../../../core/services/cart.service';
import { OrderService } from '../../../core/services/order.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [AsyncPipe, CurrencyPipe, ReactiveFormsModule, RouterLink],
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.css',
})
export class CheckoutComponent {
  readonly items$ = this.cartService.items$;
  readonly submitting = signal(false);
  readonly errorMessage = signal('');
  readonly successOrderId = signal<number | null>(null);
  readonly paymentMethods = [
    'Cash on Delivery',
    'Credit/Debit Card (demo)',
    'UPI (demo)',
  ];

  readonly form = this.formBuilder.nonNullable.group({
    full_name: [
      '',
      [
        Validators.required,
        Validators.pattern(/\S/),
        Validators.maxLength(100),
      ],
    ],
    address_line: [
      '',
      [
        Validators.required,
        Validators.pattern(/\S/),
        Validators.maxLength(200),
      ],
    ],
    city: [
      '',
      [
        Validators.required,
        Validators.pattern(/\S/),
        Validators.maxLength(100),
      ],
    ],
    postal_code: [
      '',
      [
        Validators.required,
        Validators.pattern(/\S/),
        Validators.maxLength(20),
      ],
    ],
    phone: [
      '',
      [
        Validators.required,
        Validators.pattern(/^(?=.*[0-9])[0-9+() -]{7,20}$/),
      ],
    ],
    payment_method: [this.paymentMethods[0], Validators.required],
  });

  constructor(
    private readonly formBuilder: FormBuilder,
    private readonly cartService: CartService,
    private readonly orderService: OrderService,
  ) {}

  submit(): void {
    if (this.form.invalid || this.submitting()) {
      this.form.markAllAsTouched();
      return;
    }

    const items = this.cartService.items;
    if (items.length === 0) {
      this.errorMessage.set('Your cart is empty.');
      return;
    }

    const formValue = this.form.getRawValue();
    const request: PlaceOrderRequest = {
      items: items.map((item) => ({
        product_id: item.product.id,
        quantity: item.quantity,
      })),
      shipping_address: [
        formValue.full_name.trim(),
        formValue.address_line.trim(),
        formValue.city.trim(),
        formValue.postal_code.trim(),
        formValue.phone.trim(),
      ].join(', '),
      payment_method: formValue.payment_method,
    };

    this.submitting.set(true);
    this.errorMessage.set('');
    this.orderService.placeOrder(request).subscribe({
      next: (order) => {
        this.cartService.clear();
        this.successOrderId.set(order.id);
        this.submitting.set(false);
      },
      error: (error: unknown) => {
        this.submitting.set(false);
        this.errorMessage.set(
          error instanceof HttpErrorResponse &&
          typeof error.error?.detail === 'string'
            ? error.error.detail
            : 'Could not place your order. Check that the backend is running, then try again.',
        );
      },
    });
  }

  total(items: CartItem[]): number {
    return items.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0,
    );
  }
}
