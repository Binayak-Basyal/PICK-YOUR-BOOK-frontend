import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { BookService, Book } from 'src/app/services/book.service';

@Component({
  selector: 'app-managebooks',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './managebooks.component.html',
  styleUrl: './managebooks.component.scss'
})
export class ManagebooksComponent implements OnInit {
  books: Book[] = [];
  loading = true;
  searchTerm = '';
  currentPage = 1;
  pageSize = 10; // Number of books per page

  constructor(private bookService: BookService) {}

  ngOnInit(): void {
    this.loadBooks();
  }

  loadBooks(): void {
    this.loading = true;
    this.bookService.getBooks().subscribe({
      next: (data: Book[]) => {
        this.books = data;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading books:', error);
        this.books = [];
        this.loading = false;
      }
    });
  }

  get paginatedBooks(): Book[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.books.slice(start, start + this.pageSize);
  }

  get totalPages(): number {
    return Math.ceil(this.books.length / this.pageSize);
  }

  changePage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }
}