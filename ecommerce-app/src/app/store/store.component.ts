import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-store',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './store.component.html',
  styleUrls: ['./store.component.css']
})
export class StoreComponent {
  
  products = [
    {
      id: 1,
      name: 'Product 1',
      category: 'Laptops',
      price: 980,
      oldPrice: 990,
      image: 'product01.png',
      rating: 5,
      discount: 30,
      isNew: true
    },
   
  ];

  
  categories = [
    { id: 1, name: 'Laptops', count: 120 },
    { id: 2, name: 'Smartphones', count: 740 },
 
  ];

  brands = [
    { id: 1, name: 'SAMSUNG', count: 578 },
    { id: 2, name: 'LG', count: 125 },
    
  ];

  
  addToCart(product: any) {
    console.log('Added to cart:', product);
    
  }

  addToWishlist(product: any) {
    console.log('Added to wishlist:', product);
    
  }

  quickView(product: any) {
    console.log('Quick view:', product);
    
  }
}