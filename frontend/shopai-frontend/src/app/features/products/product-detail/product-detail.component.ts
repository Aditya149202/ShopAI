import { CurrencyPipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { Product } from '../../../core/models/product.model';
import { CartService } from '../../../core/services/cart.service';
import { getErrorMessage } from '../../../core/services/error-message';
import { ProductService } from '../../../core/services/product.service';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './product-detail.component.html',
  styleUrl: './product-detail.component.css',
})
export class ProductDetailComponent implements OnInit {
  product: Product | null = null;
  loading = true;
  errorMessage = '';
  added = false;

  constructor(
    private route: ActivatedRoute,
    private productService: ProductService,
    private cart: CartService,
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const id = Number(params.get('id'));
      this.loadProduct(id);
    });
  }

  addToCart(): void {
    if (!this.product) {
      return;
    }
    this.cart.addToCart(this.product);
    this.added = true;
    setTimeout(() => (this.added = false), 1500);
  }

  private loadProduct(id: number): void {
    this.loading = true;
    this.errorMessage = '';
    this.product = null;

    if (!Number.isInteger(id) || id <= 0) {
      this.errorMessage = 'Product not found.';
      this.loading = false;
      return;
    }

    this.productService.getProduct(id).subscribe({
      next: (product) => {
        this.product = product;
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = getErrorMessage(error);
        this.loading = false;
      },
    });
  }
}
