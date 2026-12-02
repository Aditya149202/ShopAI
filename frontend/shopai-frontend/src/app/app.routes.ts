import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'ShopAI | Home',
    loadComponent: () =>
      import('./features/products/home/home.component').then(
        (module) => module.HomeComponent,
      ),
  },
  {
    path: 'login',
    title: 'Sign in | ShopAI',
    loadComponent: () =>
      import('./features/auth/login/login.component').then(
        (module) => module.LoginComponent,
      ),
  },
  {
    path: 'register',
    title: 'Create account | ShopAI',
    loadComponent: () =>
      import('./features/auth/register/register.component').then(
        (module) => module.RegisterComponent,
      ),
  },
  {
    path: 'products',
    title: 'Products | ShopAI',
    loadComponent: () =>
      import('./features/products/product-list/product-list.component').then(
        (module) => module.ProductListComponent,
      ),
  },
  {
    path: 'products/:id',
    title: 'Product details | ShopAI',
    loadComponent: () =>
      import('./features/products/product-detail/product-detail.component').then(
        (module) => module.ProductDetailComponent,
      ),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
