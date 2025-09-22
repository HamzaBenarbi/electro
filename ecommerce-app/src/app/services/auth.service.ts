// auth.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { User } from '../models/user.model';

interface AuthResponse {
  status: string;
  name?: string;
  favoris?: string[];
  historiqueAchat?: string[];
  id?: string;
  ratings?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly API_URL = 'http://localhost:8080/api/auth';
  private readonly PRODUCT_API_URL = 'http://localhost:8080/api/products';
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(false);
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  constructor(
    private http: HttpClient,
    private router: Router,
    private snackBar: MatSnackBar
  ) {
    this.checkAuthStatus();
  }

  private checkAuthStatus(): void {
    const token = this.getToken();
    this.isAuthenticatedSubject.next(!!token);
  }

  register(userData: { name: string; email: string; password: string }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.API_URL}/register`, userData).pipe(
      tap({
        next: (response: AuthResponse) => {
          if (response.status === 'success') {
            localStorage.setItem('userName', response.name || '');
            if (response.favoris) localStorage.setItem('favoris', JSON.stringify(response.favoris));
            if (response.historiqueAchat) localStorage.setItem('historiqueAchat', JSON.stringify(response.historiqueAchat));
            if (response.id) localStorage.setItem('userId', response.id);
            this.handleAuthSuccess(response, 'Inscription réussie !');
          } else {
            this.showError('Échec de l\'inscription');
          }
        },
        error: (error: any) => {
          this.showError(error.error?.message || 'Échec de l\'inscription');
        }
      })
    );
  }

  login(credentials: { email: string; password: string }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.API_URL}/login`, credentials).pipe(
      tap({
        next: (response: AuthResponse) => {
          if (response.status === 'success') {
            localStorage.setItem('userName', response.name || '');
            if (response.favoris) localStorage.setItem('favoris', JSON.stringify(response.favoris));
            if (response.historiqueAchat) localStorage.setItem('historiqueAchat', JSON.stringify(response.historiqueAchat));
            if (response.id) localStorage.setItem('userId', response.id);
            this.handleAuthSuccess(response, 'Connexion réussie !');
          } else {
            this.showError('Échec de la connexion');
          }
        },
        error: (error: any) => {
          this.showError(error.error?.message || 'Identifiants incorrects');
        }
      })
    );
  }

  private handleAuthSuccess(response: AuthResponse, message: string): void {
    this.isAuthenticatedSubject.next(true);
    this.showSuccess(message);
    this.router.navigate(['/dashboard']);
  }

  logout(): void {
    this.clearToken();
    localStorage.removeItem('userName');
    localStorage.removeItem('favoris');
    localStorage.removeItem('historiqueAchat');
    localStorage.removeItem('userId');
    this.isAuthenticatedSubject.next(false);
    this.showSuccess('Déconnexion réussie');
    this.router.navigate(['/login']);
  }

  setToken(token: string): void {
    localStorage.setItem('token', token);
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  clearToken(): void {
    localStorage.removeItem('token');
  }

  getUserName(): string | null {
    return localStorage.getItem('userName');
  }

  getUserId(): string | null {
    return localStorage.getItem('userId');
  }

  getFavoris(): string[] | null {
    const favoris = localStorage.getItem('favoris');
    return favoris ? JSON.parse(favoris) : null;
  }

  getHistoriqueAchat(): string[] | null {
    const historique = localStorage.getItem('historiqueAchat');
    return historique ? JSON.parse(historique) : null;
  }

  isLoggedIn(): boolean {
    return this.isAuthenticatedSubject.value;
  }

  addToFavoris(userId: string, productId: string): Observable<any> {
    return this.http.post(`${this.API_URL}/addToFavoris/${userId}/${productId}`, {}).pipe(
      tap({
        next: () => {
          const favoris = this.getFavoris() || [];
          if (!favoris.includes(productId)) {
            favoris.push(productId);
            localStorage.setItem('favoris', JSON.stringify(favoris));
            this.showSuccess('Produit ajouté aux favoris !');
          } else {
            this.showError('Produit déjà dans les favoris !');
          }
        },
        error: (error) => {
          this.showError('Échec de l\'ajout aux favoris : ' + (error.error?.message || 'Erreur inconnue'));
        }
      })
    );
  }

  addToPurchaseHistory(userId: string, productId: string): Observable<any> {
    return this.http.post(`${this.API_URL}/addToPurchaseHistory/${userId}/${productId}`, {}).pipe(
      tap({
        next: () => {
          const historique = this.getHistoriqueAchat() || [];
          if (!historique.includes(productId)) {
            historique.push(productId);
            localStorage.setItem('historiqueAchat', JSON.stringify(historique));
            this.showSuccess('Produit ajouté à l\'historique d\'achat !');
          } else {
            this.showError('Produit déjà dans l\'historique d\'achat !');
          }
        },
        error: (error) => {
          this.showError('Échec de l\'ajout à l\'historique : ' + (error.error?.message || 'Erreur inconnue'));
        }
      })
    );
  }

  addRating(userId: string, productId: string, rating: number): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.API_URL}/addRating/${userId}/${productId}/${rating}`, {}).pipe(
      tap({
        next: (response: AuthResponse) => {
          if (response.status === 'success') {
            const storedUser = this.getUserFromLocalStorage();
            const user: User = storedUser || {
              name: this.getUserName() || 'Unknown',
              email: '',
              ratings: [],
              favoris: [],
              historiqueAchat: []
            };
            const ratingPair = { [productId]: rating.toString() };
            user.ratings = user.ratings || [];
            const existingRatingIndex = user.ratings.findIndex((r: { [key: string]: string }) => Object.keys(r)[0] === productId);
            if (existingRatingIndex > -1) {
              user.ratings[existingRatingIndex] = ratingPair;
            } else {
              user.ratings.push(ratingPair);
            }
            this.updateUserInLocalStorage(user);
            this.showSuccess('Rating ajouté avec succès !');
          }
        },
        error: (error) => {
          this.showError('Échec de l\'ajout du rating : ' + (error.error?.message || 'Erreur inconnue'));
        }
      })
    );
  }

  addReview(userId: string, productId: string, review: string): Observable<any> {
    const body = { review };
    return this.http.post(`${this.PRODUCT_API_URL}/addReview/${productId}`, body).pipe(
      tap({
        next: (response: any) => {
          if (response.status === 'success') {
            this.showSuccess('Review ajoutée avec succès !');
          }
        },
        error: (error) => {
          this.showError('Échec de l\'ajout de la review : ' + (error.error?.message || 'Erreur inconnue'));
        }
      })
    );
  }

  private getUserFromLocalStorage(): User | null {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  }

  private updateUserInLocalStorage(user: User): void {
    localStorage.setItem('user', JSON.stringify(user));
  }

  public showSuccess(message: string): void {
    this.snackBar.open(message, 'Fermer', {
      duration: 3000,
      panelClass: ['success-snackbar']
    });
  }

  public showError(message: string): void {
    this.snackBar.open(message, 'Fermer', {
      duration: 3000,
      panelClass: ['error-snackbar']
    });
  }
}