import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { Product } from '../../../core/models/product.model';
import { getErrorMessage } from '../../../core/services/error-message';
import { ProductService } from '../../../core/services/product.service';
import { ProductCardComponent } from '../../../shared/components/product-card/product-card.component';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [ProductCardComponent],
  templateUrl: './product-list.component.html',
})
export class ProductListComponent implements OnInit {
  products: Product[] = [];
  categories: string[] = [];
  selectedCategory: string | null = null;
  loading = true;
  errorMessage = '';

  constructor(
    private productService: ProductService,
    private route: ActivatedRoute,
    private router: Router,
  ) {}

  ngOnInit(): void {
    // The full list is loaded once to build the category filter.
    this.productService.getProducts().subscribe({
      next: (all) => (this.categories = [...new Set(all.map((product) => product.category))]),
      error: () => (this.categories = []),
    });

    // Re-run whenever the ?category= query parameter changes.
    this.route.queryParamMap.subscribe((params) => {
      this.selectedCategory = params.get('category');
      this.loadProducts();
    });
  }

  selectCategory(category: string | null): void {
    this.router.navigate(['/products'], { queryParams: { category } });
  }

  private loadProducts(): void {
    this.loading = true;
    this.errorMessage = '';
    this.productService.getProducts(this.selectedCategory).subscribe({
      next: (products) => {
        this.products = products;
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = getErrorMessage(error);
        this.loading = false;
      },
    });
  }
}
