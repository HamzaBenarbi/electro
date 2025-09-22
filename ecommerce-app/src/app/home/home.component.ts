// home.component.ts
import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { HttpClientModule } from '@angular/common/http';
import { Product } from '../models/product.model';
import { ProductService } from '../services/product.service';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, HttpClientModule],
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit {
  @ViewChild('productList') productList!: ElementRef; 
  products: Product[] = []; 
  searchResults: Product[] = []; 
  searchQuery: string = '';
  isLoggedIn: boolean = false; 

  constructor(
    private productService: ProductService,
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.isLoggedIn = this.authService.isLoggedIn(); 
    this.loadProducts();
  }

  loadProducts() {
    if (this.isLoggedIn) {
     
      const userId = this.authService.getUserId();
      if (userId) {
        this.productService.getRecommendedProducts(userId).subscribe({
          next: (data) => {
            this.products = data.length > 0 ? data : this.getDefaultProducts();
          },
          error: (err) => {
            console.error('Erreur lors du chargement des recommandations', err);
            this.products = this.getDefaultProducts(); 
          }
        });
      } else {
        this.products = this.getDefaultProducts(); 
      }
    } else {
      
      this.products = this.getDefaultProducts();
    }
  }

 
  private getDefaultProducts(): Product[] {
    this.productService.getAllProducts().subscribe({
      next: (data) => {
        this.products = data;
      },
      error: (err) => console.error('Erreur lors du chargement des produits par défaut', err)
    });
    return this.products; 
  }

  getStarClass(index: number, rating: number | undefined): string {
    if (!rating) return 'fa-star-o';
    return index <= rating ? 'fa-star' : 'fa-star-o';
  }

  navigateToProduct(product: Product) {
    if (product.id) {
      this.router.navigate(['/product', product.id]).then(() => {
        console.log('Navigated to product ID:', product.id);
      }).catch(err => {
        console.error('Navigation failed:', err);
      });
    } else {
      console.error('Product ID is undefined');
    }
  }

  onSearch() {
    console.log('Recherche lancée avec :', this.searchQuery);
    if (this.searchQuery.trim()) {
      this.router.navigate(['/search-results'], { queryParams: { query: this.searchQuery } });
    } else {
      alert('Veuillez entrer un terme de recherche.');
    }
  }

  scrollLeft() {
    if (this.productList) {
      this.productList.nativeElement.scrollBy({
        left: -300, 
        behavior: 'smooth'
      });
    }
  }

  scrollRight() {
    if (this.productList) {
      this.productList.nativeElement.scrollBy({
        left: 300, 
        behavior: 'smooth'
      });
    }
  }
}