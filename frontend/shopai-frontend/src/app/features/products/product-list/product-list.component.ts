import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Product } from '../../../core/models/product.model';
import { ProductService } from '../../../core/services/product.service';
import { ProductCardComponent } from '../../../shared/components/product-card/product-card.component';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [ProductCardComponent],
  templateUrl: './product-list.component.html',
  styleUrl: './product-list.component.css',
})
export class ProductListComponent implements OnInit {
  readonly products = signal<Product[]>([]);
  readonly categories = signal<string[]>([]);
  readonly selectedCategory = signal('');
  readonly loading = signal(true);
  readonly errorMessage = signal('');

  constructor(
    private readonly productService: ProductService,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
  ) {}

  ngOnInit(): void {
    this.selectedCategory.set(this.route.snapshot.queryParamMap.get('category') ?? '');
    this.loadCategories();
  }

  changeCategory(category: string): void {
    this.selectedCategory.set(category);
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { category: category || null },
      queryParamsHandling: 'merge',
    });
    this.loadProducts();
  }

  onCategoryChange(event: Event): void {
    if (event.target instanceof HTMLSelectElement) {
      this.changeCategory(event.target.value);
    }
  }

  loadProducts(): void {
    this.loading.set(true);
    this.errorMessage.set('');
    this.productService.getProducts(this.selectedCategory() || undefined).subscribe({
      next: (products) => {
        this.products.set(products);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.loading.set(false);
        this.errorMessage.set(
          error instanceof HttpErrorResponse
            ? 'Could not load products. Check that the backend is running, then try again.'
            : 'An unexpected error occurred while loading products.',
        );
      },
    });
  }

  private loadCategories(): void {
    this.productService.getProducts().subscribe({
      next: (products) => {
        this.categories.set([...new Set(products.map((product) => product.category))]);
        this.loadProducts();
      },
      error: (error: unknown) => {
        this.loading.set(false);
        this.errorMessage.set(
          error instanceof HttpErrorResponse
            ? 'Could not load categories. Check that the backend is running, then try again.'
            : 'An unexpected error occurred while loading categories.',
        );
      },
    });
  }
}
