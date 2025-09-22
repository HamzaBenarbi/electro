import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service'; 

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [], 
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent implements OnInit {
  userName: string | null = null;

  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit() {
    
    this.authService.isAuthenticated$.subscribe((isAuthenticated: boolean) => {
      this.userName = isAuthenticated ? this.authService.getUserName() : null;
    });
    
    this.userName = this.authService.isLoggedIn() ? this.authService.getUserName() : null;
  }

  navigateToSignin() {
    this.router.navigate(['/signin']);
  }

  logout() {
    this.authService.logout(); 
  }
}