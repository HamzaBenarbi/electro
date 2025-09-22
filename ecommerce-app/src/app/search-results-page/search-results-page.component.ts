import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductService } from '../services/product.service';
import { Product } from '../models/product.model';
import { ActivatedRoute } from '@angular/router';
import { HttpClientModule } from '@angular/common/http';
import { RouterModule } from '@angular/router';

@Component({
  standalone: true,
  imports: [CommonModule, HttpClientModule, RouterModule],
  selector: 'app-search-results-page',
  templateUrl: './search-results-page.component.html',
  styleUrls: ['./search-results-page.component.css']
})
export class SearchResultsPageComponent implements OnInit {
  searchResults: Product[] = [];
  query: string = '';

  constructor(private productService: ProductService, private route: ActivatedRoute) {}

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      this.query = params['query'] || '';
      console.log('Paramètre query :', this.query); 
      if (this.query.trim()) {
        this.productService.searchProducts(this.query).subscribe({
          next: (results) => {
            console.log('Résultats reçus :', results); 
            
            this.searchResults = results.map(product => ({
              id: product.id || '',
              name: product.name || '',
              imagePath: product.imagePath || '' 
            }));
          },
          error: (err) => {
            console.error('Erreur lors de la recherche :', err); 
            this.searchResults = [];
          }
        });
      } else {
        this.searchResults = [];
      }
    });
  }
}