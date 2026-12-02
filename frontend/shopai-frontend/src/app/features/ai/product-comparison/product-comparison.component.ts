import { CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, signal } from '@angular/core';
import { ChatResponse } from '../../../core/models/chat.model';
import { Product } from '../../../core/models/product.model';
import { ChatService } from '../../../core/services/chat.service';
import { ProductService } from '../../../core/services/product.service';

@Component({
  selector: 'app-product-comparison',
  standalone: true,
  imports: [CurrencyPipe],
  templateUrl: './product-comparison.component.html',
  styleUrl: './product-comparison.component.css',
})
export class ProductComparisonComponent implements OnInit {
  readonly products = signal<Product[]>([]);
  readonly selectedProductIds = signal<number[]>([]);
  readonly comparison = signal<ChatResponse | null>(null);
  readonly loadingProducts = signal(true);
  readonly loadingComparison = signal(false);
  readonly errorMessage = signal('');
  readonly productsErrorMessage = signal('');

  constructor(
    private readonly chatService: ChatService,
    private readonly productService: ProductService,
  ) {}

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.loadingProducts.set(true);
    this.productsErrorMessage.set('');
    this.productService.getProducts().subscribe({
      next: (products) => {
        this.products.set(products);
        this.loadingProducts.set(false);
      },
      error: (error: unknown) => {
        this.loadingProducts.set(false);
        this.productsErrorMessage.set(
          error instanceof HttpErrorResponse
            ? 'Could not load products. Check that the backend is running, then try again.'
            : 'An unexpected error occurred while loading products.',
        );
      },
    });
  }

  toggleProduct(productId: number): void {
    const selected = this.selectedProductIds();
    if (selected.includes(productId)) {
      this.selectedProductIds.set(selected.filter((id) => id !== productId));
      return;
    }

    if (selected.length < 3) {
      this.selectedProductIds.set([...selected, productId]);
    }
  }

  compareProducts(): void {
    const productIds = this.selectedProductIds();
    if (productIds.length < 2 || this.loadingComparison()) {
      return;
    }

    const selectedNames = this.products()
      .filter((product) => productIds.includes(product.id))
      .map((product) => product.name);
    this.loadingComparison.set(true);
    this.errorMessage.set('');
    this.comparison.set(null);
    this.chatService
      .sendMessage(
        `Compare these selected products on their features, price, benefits, and limitations, then recommend the best fit: ${selectedNames.join(', ')}.`,
        'compare',
        productIds,
      )
      .subscribe({
        next: (response) => {
          this.comparison.set(response);
          this.loadingComparison.set(false);
        },
        error: (error: unknown) => {
          this.loadingComparison.set(false);
          this.errorMessage.set(
            error instanceof HttpErrorResponse &&
            typeof error.error?.detail === 'string'
              ? error.error.detail
              : 'Could not compare these products. Please try again.',
          );
        },
      });
  }
}
