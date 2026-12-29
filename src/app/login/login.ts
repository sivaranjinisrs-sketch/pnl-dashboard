import { Component, inject, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { LoginService } from '../services/login/login.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class LoginComponent {
  private loginService = inject(LoginService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  username = '';
  password = '';
  showPassword = false;
  submitted = false;
  isLoading = false;
  loginError = '';

  onLogin(): void {
    this.submitted = true;
    this.loginError = '';

    if (!this.username.trim() || !this.password.trim()) {
      return;
    }

    if (this.isLoading) {
      return;
    }

    this.isLoading = true;

    this.loginService.login({
      username: this.username.trim(),
      password: this.password
    }).subscribe({
      next: (res) => {
        sessionStorage.setItem('token', res.token);
        sessionStorage.setItem('role', res.role);
        sessionStorage.setItem('email', this.username.trim()); 
        this.isLoading = false;
        this.router.navigate(['/dashboard']);
      },
      error: (error) => {
        this.isLoading = false;
        this.loginError = error.status === 401
          ? 'Invalid email or password.'
          : 'Unable to sign in. Please try again.';
        this.cdr.detectChanges();
      }
    });
  }
}