import { Component, OnInit, Input } from '@angular/core';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { RecommendationService } from 'src/app/services/recommendation.service';
import { Book } from 'src/app/services/book.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-recommended-books',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './recommended-books.component.html',
  styleUrls: ['./recommended-books.component.scss']
})
export class RecommendedBooksComponent implements OnInit {
  @Input() bookId!: number;
  book!: Book;

  recommendedBooks_TFIDF: { book: Book, similarity: number }[] = [];
  recommendedBooks_BM25: { book: Book, score: number }[] = [];
  sameBooks: any[] = [];

  isLoading = true;
  errorMessage = '';

  constructor(
    private router: Router,
    private recommendationService: RecommendationService
  ) { }

  ngOnInit(): void {
    if (this.bookId) {
      this.fetchRecommendations();
    } else {
      this.errorMessage = 'Book ID is required to fetch recommendations.';
      this.isLoading = false;
    }
  }

  fetchRecommendations(): void {
    this.recommendationService.getRecommendations(this.bookId)
      .subscribe({
        next: (response) => {
          this.book = response.book;

          if (response.algorithm === 'both') {
            this.recommendedBooks_TFIDF = response.recommendedBooks_TFIDF ?? [];
            this.recommendedBooks_BM25 = response.recommendedBooks_BM25 ?? [];
          } else if (response.algorithm === 'tfidf') {
            this.recommendedBooks_TFIDF = response.recommendedBooks_TFIDF ?? [];
            this.recommendedBooks_BM25 = [];
          } else if (response.algorithm === 'bm25') {
            this.recommendedBooks_TFIDF = [];
            this.recommendedBooks_BM25 = response.recommendedBooks_BM25 ?? [];
          }

          this.isLoading = false;
        },
        error: (error: HttpErrorResponse) => {
          this.errorMessage = 'Failed to load recommendations.';
          console.error(error);
          this.isLoading = false;
        }
      });
  }

  getBookImageUrl(book: Book): string {
    if (!book.book_image) {
      return '/assets/images/default-book.png';
    }
    if (book.book_image.startsWith('http')) {
      return book.book_image;
    }
    return `http://localhost:8000/storage/${book.book_image}`;
  }

  viewBookDetails(bookId: number): void {
    this.router.navigate(['/user-feature/book', bookId]).then(() => {
      window.location.reload();
    });
  }
}