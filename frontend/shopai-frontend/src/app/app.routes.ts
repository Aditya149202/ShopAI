import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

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
    path: 'cart',
    title: 'Shopping cart | ShopAI',
    loadComponent: () =>
      import('./features/cart/cart/cart.component').then(
        (module) => module.CartComponent,
      ),
  },
  {
    path: 'checkout',
    title: 'Checkout | ShopAI',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/cart/checkout/checkout.component').then(
        (module) => module.CheckoutComponent,
      ),
  },
  {
    path: 'orders',
    title: 'Your orders | ShopAI',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/orders/order-list/order-list.component').then(
        (module) => module.OrderListComponent,
      ),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
