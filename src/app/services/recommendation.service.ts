import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Book } from './book.service';

export interface RecommendationResponse {
  book: Book;
  algorithm: 'tfidf' | 'bm25' | 'both';
  recommendedBooks_TFIDF?: { book: Book; similarity: number }[];
  recommendedBooks_BM25?: { book: Book; score: number }[];
}

@Injectable({
  providedIn: 'root'
})
export class RecommendationService {
  private apiUrl = 'http://localhost:8000/api';

  constructor(private http: HttpClient) {}

  getRecommendations(bookId: number): Observable<RecommendationResponse> {
    // Fetch batch evaluation data in the background
    this.http.get(`${this.apiUrl}/books/evaluate/batch`)
      .subscribe({
        next: (data) => console.log('Batch evaluation completed:', data),
        error: (err) => console.error('Batch evaluation error:', err)
      });
      
    // Return the main recommendations observable as before
    return this.http.get<RecommendationResponse>(`${this.apiUrl}/books/${bookId}/recommend`).pipe(
      map(res => ({
        ...res,
        recommendedBooks_TFIDF: res.recommendedBooks_TFIDF ?? [],
        recommendedBooks_BM25: res.recommendedBooks_BM25 ?? []
      }))
    );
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
}