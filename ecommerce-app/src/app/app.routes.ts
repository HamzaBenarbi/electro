import { Routes } from '@angular/router';
import { BlankComponent } from './blank/blank.component';
import { CheckoutComponent } from './checkout/checkout.component';
import { HomeComponent } from './home/home.component';
import { ProductComponent } from './product/product.component';
import { StoreComponent } from './store/store.component';
import { SigninComponent } from './signin/signin.component';
import { SignupComponent } from './signup/signup.component';
import { SearchResultsPageComponent } from './search-results-page/search-results-page.component';

export const routes: Routes = [
  { path: '', component: HomeComponent, title: 'Accueil', pathMatch: 'full' }, // Route par défaut explicite
  { path: 'blank', component: BlankComponent, title: 'Blank' },
  { path: 'checkout', component: CheckoutComponent, title: 'Checkout' },
  { path: 'product/:id', component: ProductComponent },
  { path: 'store', component: StoreComponent, title: 'Store' },
  { path: 'signin', component: SigninComponent },
  { path: 'signup', component: SignupComponent },
  { path: 'search-results', component: SearchResultsPageComponent }, 
  { path: '**', component: HomeComponent } 
  
];
