import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { AuthService } from '../services/auth.service';

@Component({
    selector: 'app-home',
    standalone: true,
    imports: [CommonModule, FormsModule, HttpClientModule],
    templateUrl: './home.component.html',
    styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit {
    books: any[] = [];
    newBook = {
        title: '',
        author: '',
        status: 'To Read',
        user_id: localStorage.getItem('user_id')
    };
    isLoading = false;

    constructor(private http: HttpClient, private router: Router, private authService: AuthService) { }

    ngOnInit() {
        this.fetchBooks();
    }

    fetchBooks() {
        this.isLoading = true;
        this.http.get<any[]>('http://localhost:3000/api/books/' + localStorage.getItem('user_id')).subscribe({
            next: (data) => {
                this.books = data;
                this.isLoading = false;
            },
            error: (err) => {
                console.error('Error fetching books:', err);
                this.isLoading = false;
            }
        });
    }

    addBook() {
        if (!this.newBook.title || !this.newBook.author) return;

        this.http.post('http://localhost:3000/api/books', this.newBook).subscribe({
            next: () => {
                this.fetchBooks(); // Refresh list
                this.newBook = { title: '', author: '', status: 'To Read', user_id: localStorage.getItem('user_id') }; // Reset form
                // Optional: Toast notification before redirect (nice to have)
                const Toast = Swal.mixin({
                    toast: true,
                    position: 'top-end',
                    showConfirmButton: false,
                    timer: 1500,
                    timerProgressBar: true
                });
                Toast.fire({ icon: 'success', title: 'Book added successfully' });
            },
            error: (err) => {
                console.error('Error adding book:', err);
            }
        });
    }

    deleteBook(id: number) {
        Swal.fire({
            title: 'Are you sure?',
            text: "You won't be able to revert this!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#2563eb',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Yes, delete it!'
        }).then((result) => {
            if (result.isConfirmed) {
                this.http.delete(`http://localhost:3000/api/books/${id}`).subscribe({
                    next: () => {
                        this.fetchBooks();
                        Swal.fire(
                            'Deleted!',
                            'Your book has been deleted.',
                            'success'
                        );
                    },
                    error: (err) => {
                        console.error('Error deleting book:', err);
                        Swal.fire(
                            'Error!',
                            'Failed to delete book.',
                            'error'
                        );
                    }
                });
            }
        });
    }

    // ... (existing code)

    logout() {
        Swal.fire({
            title: 'Logging out...',
            text: 'See you next time!',
            timer: 1500,
            timerProgressBar: true,
            didOpen: () => {
                Swal.showLoading();
            }
        }).then(() => {
            this.authService.logout();
            this.router.navigate(['/login']);

            // Optional: Success toast after redirect (needs to be quick or handled by the next page, 
            // but since it's a redirect, we might miss it. 
            // The "Logging out..." spinner feels professional enough).
        });
    }
}
