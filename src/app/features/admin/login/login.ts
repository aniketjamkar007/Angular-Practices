import { Component ,inject } from '@angular/core';
import { Auth } from '../../../services/auth';
import { Router } from '@angular/router';

@Component({
  imports: [],
  selector: 'app-login',
  styleUrl: './login.scss',
  templateUrl: './login.html',
})
export class Login {
  private authService = inject(Auth);
  private router = inject(Router);

  onLogin() {
    this.authService.loginUser().subscribe(() => {
      this.router.navigate(['/todo-list'])
        .then(result => console.log('Navigation result:', result))
        .catch(err => console.error('Navigation error:', err));
    });
  }
}
