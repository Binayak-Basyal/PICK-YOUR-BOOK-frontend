import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { CategoryService, Category } from 'src/app/services/category.service';
import { BookService, Book } from 'src/app/services/book.service';

interface HeroSlide {
  imageUrl: string;
  title: string;
  description: string;
  buttonText: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit, OnDestroy {
  // Hero carousel properties
  heroSlides: HeroSlide[] = [
    {
      imageUrl: '../../assets/hero/1.png',
      title: 'Discover Your Next Favorite Book',
      description: 'Browse through thousands of quality pre-owned books at great prices',
      buttonText: 'Explore Books'
    },
    {
      imageUrl: '../../assets/hero/2.png',
      title: 'Turn Your Old Books Into Cash',
      description: 'Sell your used books quickly and easily on our platform',
      buttonText: 'Sell Now'
    },
    {
      imageUrl: '../../assets/hero/3.png',
      title: 'Join Our Book Loving Community',
      description: 'Connect with fellow readers and book enthusiasts',
      buttonText: 'Join Now'
    }
  ];
  currentSlide = 0;
  private slideInterval: number | null = null;
  readonly autoSlideInterval = 5000;

  categories: Category[] = [];
  latestBooks: any[] = []; 
  currentUserEmail: string = ''; 
  constructor(
    private router: Router,
    private categoryService: CategoryService,
    private bookService: BookService
  ) { }

  ngOnInit(): void {
    this.startAutoSlide();
    this.fetchLatestBooks();
    this.setCurrentUserEmail();
  }

  ngOnDestroy(): void {
    this.stopAutoSlide();
  }

  private startAutoSlide(): void {
    this.stopAutoSlide();
    this.slideInterval = window.setInterval(() => {
      this.nextSlide(false);
    }, this.autoSlideInterval);
  }

  private stopAutoSlide(): void {
    if (this.slideInterval !== null) {
      clearInterval(this.slideInterval);
      this.slideInterval = null;
    }
  }

  nextSlide(resetTimer = true): void {
    this.currentSlide = (this.currentSlide + 1) % this.heroSlides.length;
    if (resetTimer) this.resetAutoSlideTimer();
  }

  prevSlide(): void {
    this.currentSlide = (this.currentSlide - 1 + this.heroSlides.length) % this.heroSlides.length;
    this.resetAutoSlideTimer();
  }

  setCurrentSlide(index: number): void {
    this.currentSlide = index;
    this.resetAutoSlideTimer();
  }

  private resetAutoSlideTimer(): void {
    this.startAutoSlide();
  }

  private loadCategories(): void {
    this.categoryService.getcategories().subscribe({
      next: (categories) => {
        this.categories = categories.slice(0, 8);
      },
      error: (error) => {
        console.error('Error loading categories:', error);
      }
    });
  }

  handleHeroButtonClick(): void {
    const routes = [
      '/user-feature/all-books',
      '/user-feature/sell-here',
      '/auth/signup'
    ];
    const route = routes[this.currentSlide];
    if (route) {
      this.router.navigate([route]);
    }
  }

  fetchLatestBooks() {
    this.bookService.getLatestBooks(5).subscribe((books: Book[]) => {
      this.latestBooks = books;
    });
  }
    goToBookDetails(bookId: number): void {
    this.router.navigate(['/user-feature/book', bookId]);
  }

  setCurrentUserEmail() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    this.currentUserEmail = user.email || '';
  }

  isNotCurrentUserBook(book: any): boolean {
    return book.owner_email !== this.currentUserEmail;
  }

}