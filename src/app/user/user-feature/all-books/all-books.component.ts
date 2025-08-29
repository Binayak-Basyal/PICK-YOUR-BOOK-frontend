import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import { ActivatedRoute, RouterModule, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { BookService, Book } from 'src/app/services/book.service';
import { FilterService } from 'src/app/services/filter.service';
import { AuthService } from 'src/app/services/auth.service';
import { Subject, Observable, takeUntil } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { UserSidebarComponent } from "../user-layout/user-sidebar/user-sidebar.component";

@Component({
  selector: 'app-all-books',
  standalone: true,
  imports: [RouterModule, CommonModule, FormsModule, UserSidebarComponent],
  templateUrl: './all-books.component.html',
  styleUrl: './all-books.component.scss'
})
export class AllBooksComponent implements OnInit, OnDestroy {
  isLoading = false;
  books: Book[] = [];
  filteredBooks: Book[] = [];
  currentUserEmail: string | null = null;
  searchTerm: string = '';
  currentPage = 1;
  pageSize = 20;
  selectedCondition: 'all' | 'new' | 'used' = 'all';
  minPrice: number | null = null;
  maxPrice: number | null = null;
  sidebarOpen = false;

  private destroy$ = new Subject<void>();

  constructor(
    private bookService: BookService,
    private router: Router,
    private filterService: FilterService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.getCurrentUserEmail();

    this.filterService.currentFilterCriteria
      .pipe(takeUntil(this.destroy$))
      .subscribe(criteria => {
        this.applyFilters(criteria);
      });

    this.filterService.searchTerm$
      .pipe(takeUntil(this.destroy$))
      .subscribe(term => {
        this.searchTerm = term || '';
        this.updateFilteredBooks();
      });

  }

  getCurrentUserEmail(): void {
    const storedUserData = localStorage.getItem('userData');
    if (storedUserData) {
      try {
        const userData = JSON.parse(storedUserData);
        if (userData?.email) {
          this.currentUserEmail = userData.email;
          return;
        }
      } catch (e) {
        console.error('Error parsing userData from localStorage:', e);
      }
    }

    this.authService.getUser().pipe(takeUntil(this.destroy$)).subscribe({
      next: (user) => {
        this.currentUserEmail = user?.email || null;
        this.loadAllBooks();
      },
      error: (error) => {
        console.error('Error getting user from auth service:', error);
        this.loadAllBooks();
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadAllBooks(): void {
    this.isLoading = true;
    this.bookService.getBooks().pipe(takeUntil(this.destroy$)).subscribe({
      next: (data) => {
        let books = this.currentUserEmail
          ? data.filter(book => book.owner_email !== this.currentUserEmail)
          : data;
        books = books.sort((a, b) =>
          (a.book_name || '').toLowerCase().localeCompare((b.book_name || '').toLowerCase())
        );
        this.books = books;
        this.updateFilteredBooks();
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error fetching books:', error);
        this.books = [];
        this.filteredBooks = [];
        this.isLoading = false;
      }
    });
  }

  applyFilters(criteria: any): void {
    if (!criteria || Object.keys(criteria).length === 0) {
      // this.updateFilteredBooks();
      this.loadAllBooks();
      return;
    }

    this.isLoading = true;
    const { categoryId, subcategoryId, subsubcategoryId } = criteria;

    let bookObservable: Observable<Book[]>;
    if (subsubcategoryId) {
      bookObservable = this.bookService.getBooksBySubsubcategory(subsubcategoryId);
    } else if (subcategoryId) {
      bookObservable = this.bookService.getBooksBySubcategory(subcategoryId);
    } else if (categoryId) {
      bookObservable = this.bookService.getBooksByCategory(categoryId);
    } else {
      bookObservable = this.bookService.getBooks();
    }

    bookObservable.pipe(takeUntil(this.destroy$)).subscribe({
      next: (data) => {
        this.books = this.currentUserEmail
          ? data.filter(book => book.owner_email !== this.currentUserEmail)
          : data;
        this.updateFilteredBooks();
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error fetching filtered books:', error);
        this.isLoading = false;
      }
    });
  }

  setConditionFilter(condition: 'all' | 'new' | 'used') {
    this.selectedCondition = condition;
    this.updateFilteredBooks();
  }

  applyPriceFilter() {
    this.currentPage = 1;
    this.filterBooks();
  }

  clearPriceFilter() {
    this.minPrice = null;
    this.maxPrice = null;
    this.currentPage = 1;
    this.filterBooks();
  }

  filterBooks() {
    this.filteredBooks = this.books.filter(book => {
      const matchesCondition = this.selectedCondition === 'all' || book.book_condition === this.selectedCondition;
      const matchesMin = this.minPrice == null || book.book_price >= this.minPrice;
      const matchesMax = this.maxPrice == null || book.book_price <= this.maxPrice;
      return matchesCondition && matchesMin && matchesMax;
    });
    this.currentPage = 1;
  }

  updateFilteredBooks(): void {
    let filtered = this.books;
    if (this.searchTerm) {
      const searchTerm = this.searchTerm.toLowerCase();
      filtered = filtered.filter(book =>
        (book.book_name && book.book_name.toLowerCase().includes(searchTerm)) ||
        (book.book_author && book.book_author.toLowerCase().includes(searchTerm))
      );
    }
    if (this.selectedCondition !== 'all') {
      filtered = filtered.filter(book =>
        book.book_condition && book.book_condition.toLowerCase() === this.selectedCondition
      );
    }
    if (this.minPrice != null) {
      filtered = filtered.filter(book => book.book_price >= this.minPrice!);
    }
    if (this.maxPrice != null) {
      filtered = filtered.filter(book => book.book_price <= this.maxPrice!);
    }
    this.filteredBooks = filtered;
    this.currentPage = 1;
  }

  getBookImageUrl(book: Book): string {
    return this.bookService.getBookImageUrl(book);
  }

  goToBookDetails(bookId: number): void {
    this.router.navigate(['/user-feature/book', bookId]);
  }

  get paginatedBooks() {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredBooks.slice(start, start + this.pageSize);
  }

  get totalPages() {
    return Math.ceil(this.filteredBooks.length / this.pageSize);
  }

  changePage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }
  resetPriceFilter(): void {
  this.minPrice = null;
  this.maxPrice = null;
  this.applyFilters({});
}
}