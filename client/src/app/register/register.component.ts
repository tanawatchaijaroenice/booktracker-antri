import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../services/auth.service';
import Swal from 'sweetalert2';

@Component({
    selector: 'app-register',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterModule],
    templateUrl: './register.component.html',
    styleUrls: ['./register.component.css']
})
export class RegisterComponent {
    userData = {
        username: '',
        email: '',
        password: ''
    };
    errorMessage = '';
    isLoading = false;

    constructor(private authService: AuthService, private router: Router) { }

    onSubmit() {
        this.isLoading = true;
        this.authService.register(this.userData).subscribe({
            next: () => {
                Swal.fire({
                    title: 'Success!',
                    text: 'Registration successful! Please login.',
                    icon: 'success',
                    confirmButtonColor: '#2563eb'
                }).then(() => {
                    this.router.navigate(['/login']);
                });
                this.isLoading = false;
            },
            error: (err) => {
                console.error('Registration failed:', err);
                if (err.status === 409) {
                    this.errorMessage = 'Username or email already exists.';
                } else {
                    this.errorMessage = 'Registration failed. Please try again.';
                }
                this.isLoading = false;
            }
        });
    }
}
