// product.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { HttpClientModule } from '@angular/common/http';
import { ProductService } from '../services/product.service';
import { Product } from '../models/product.model';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { User } from '../models/user.model';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, HttpClientModule],
  selector: 'app-product',
  templateUrl: './product.component.html',
  styleUrls: ['./product.component.css']
})
export class ProductComponent implements OnInit {
  product: Product | undefined;
  newReview: string = '';
  isInWishlist: boolean = false;
  selectedRating: number = 0; 

  constructor(
    private productService: ProductService,
    private route: ActivatedRoute,
    public authService: AuthService
  ) {}

  ngOnInit() {
    this.loadProduct();
    this.checkWishlistStatus();
  }

  loadProduct() {
    const id = this.route.snapshot.paramMap.get('id');
    console.log('Chargement du produit avec ID :', id);
    if (id) {
      this.productService.getProductById(id).subscribe({
        next: (product) => {
          this.product = product;
          console.log('Produit chargé avec avis :', product?.reviews);
          this.checkWishlistStatus();
        },
        error: (err) => console.error('Erreur lors du chargement du produit :', err)
      });
    } else {
      console.error('L\'ID du produit est indéfini dans la route');
    }
  }

  checkWishlistStatus() {
    if (this.product && this.authService.isLoggedIn()) {
      const favoris = this.authService.getFavoris() || [];
      this.isInWishlist = favoris.includes(this.product.id || '');
    }
  }

  addReview() {
    console.log('addReview called - isLoggedIn:', this.authService.isLoggedIn(), 'newReview:', this.newReview);
    if (this.authService.isLoggedIn() && this.product && this.newReview.trim()) {
      const productId = this.product.id || '';
      if (productId) {
        this.authService.addReview(this.authService.getUserId() || '', productId, this.newReview).subscribe({
          next: () => {
            this.newReview = ''; 
            this.loadProduct();
            this.authService.showSuccess('Review soumise avec succès !');
          },
          error: (error) => {
            this.authService.showError('Échec de la soumission de la review : ' + (error.error?.message || 'Erreur inconnue'));
          }
        });
      } else {
        this.authService.showError('ID du produit manquant');
      }
    } else {
      this.authService.showError('Veuillez vous connecter et saisir une review');
    }
  }

  addToWishlist() {
    if (this.authService.isLoggedIn() && this.product) {
      const productId = this.product.id;
      const userId = this.authService.getUserId() || '';
      if (productId && userId) {
        this.authService.addToFavoris(userId, productId).subscribe({
          next: () => {
            this.isInWishlist = true;
            this.checkWishlistStatus();
          },
          error: (error) => {
            console.error('Erreur lors de l\'ajout au wishlist:', error);
          }
        });
      } else {
        this.authService.showError('ID du produit ou de l\'utilisateur manquant');
      }
    } else {
      this.authService.showError('Veuillez vous connecter pour ajouter aux favoris');
    }
  }

  buyProduct() {
    if (this.authService.isLoggedIn() && this.product) {
      const productId = this.product.id;
      const userId = this.authService.getUserId() || '';
      if (productId && userId) {
        if (confirm('Voulez-vous confirmer l\'achat de ce produit ?')) {
          this.authService.addToPurchaseHistory(userId, productId).subscribe({
            next: () => {
              this.authService.showSuccess('Achat confirmé ! Produit ajouté à l\'historique.');
            },
            error: (error) => {
              this.authService.showError('Échec de l\'ajout à l\'historique : ' + (error.error?.message || 'Erreur inconnue'));
            }
          });
        } else {
          this.authService.showError('Achat annulé.');
        }
      } else {
        this.authService.showError('ID du produit ou de l\'utilisateur manquant');
      }
    } else {
      this.authService.showError('Veuillez vous connecter pour effectuer un achat');
    }
  }

  submitRating() {
    if (this.authService.isLoggedIn() && this.product && this.selectedRating > 0) {
      const userId = this.authService.getUserId() || '';
      const productId = this.product.id || '';
      if (userId && productId) {
        this.authService.addRating(userId, productId, this.selectedRating).subscribe({
          next: () => {
            this.authService.showSuccess('Rating soumis avec succès !');
            this.selectedRating = 0; 
          },
          error: (error) => {
            this.authService.showError('Échec de la soumission du rating : ' + (error.error?.message || 'Erreur inconnue'));
          }
        });
      } else {
        this.authService.showError('ID manquant');
      }
    } else {
      this.authService.showError('Veuillez vous connecter et sélectionner une note');
    }
  }

  getStarClass(index: number, rating: number | undefined): string {
    if (!rating) return 'fa-star-o';
    return index <= rating ? 'fa-star' : 'fa-star-o';
  }
}
