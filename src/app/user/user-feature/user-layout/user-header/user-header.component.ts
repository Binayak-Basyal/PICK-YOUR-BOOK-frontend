import { CommonModule } from '@angular/common';
import { Component, OnInit, ElementRef, ViewChild, HostListener } from '@angular/core';
import { RouterModule, Router } from '@angular/router';
import { FilterService } from 'src/app/services/filter.service';
import { FormGroup, FormsModule, FormBuilder, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-user-header',
  imports: [CommonModule, RouterModule, ReactiveFormsModule, FormsModule],
  standalone: true,
  templateUrl: './user-header.component.html',
  styleUrls: ['./user-header.component.scss']
})
export class UserHeaderComponent implements OnInit {
  @ViewChild('userDropdown') userDropdown!: ElementRef;
  @ViewChild('dropdownToggle') dropdownToggle!: ElementRef;

  bookSearchForm: FormGroup;
  isDropdownOpen = false;
  isSearchOpen = false;
  isMobile = false;
  private resizeListener: () => void;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private filterService: FilterService,
  ) {
    this.bookSearchForm = this.fb.group({
      search: ['']
    });

    this.handleResize();
    this.resizeListener = this.handleResize.bind(this);
    window.addEventListener('resize', this.resizeListener);
  }

  ngOnInit(): void {
  }

  ngOnDestroy(): void {
    window.removeEventListener('resize', this.resizeListener);
  }

  private handleResize(): void {
    this.isMobile = window.innerWidth < 640;
    if (this.isMobile) {
      this.isSearchOpen = true;
    }
  }

  toggleSearch(): void {
    const searchValue = this.bookSearchForm.get('search')?.value?.trim();
    if (this.isSearchOpen && searchValue) {
      this.performSearch(searchValue);
    } else {
      this.isSearchOpen = !this.isSearchOpen;
    }
  }

  onSubmit(): void {
    const searchTerm = this.bookSearchForm.get('search')?.value?.trim();
    this.performSearch(searchTerm);
  }

  private performSearch(searchTerm: string): void {
    if (searchTerm) {
      this.filterService.setSearchTerm(searchTerm);
      this.router.navigate(['user-feature/all-books']);
    }
    this.isSearchOpen = false;
    this.bookSearchForm.reset();
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    if (this.isDropdownOpen) {
      const target = event.target as HTMLElement;

      if (this.dropdownToggle && this.userDropdown) {
        const clickedOnToggle = this.dropdownToggle.nativeElement.contains(target);
        const clickedInDropdown = this.userDropdown.nativeElement.contains(target);

        if (!clickedOnToggle && !clickedInDropdown) {
          this.closeDropdown();
        }
      }
    }
  }

  toggleDropdown(event: Event): void {
    event.stopPropagation();
    this.isDropdownOpen = !this.isDropdownOpen;
  }

  closeDropdown(): void {
    this.isDropdownOpen = false;
  }

  navigateAndClose(route?: string): void {
    this.closeDropdown();
  }

  logout(): void {
    this.closeDropdown();
    localStorage.removeItem('token');
    localStorage.removeItem('userData');
    localStorage.removeItem('isLoggedIn');
    window.location.href = '/auth/login';
  }

  goToMessages(): void {
    this.router.navigate(['/user-feature/messaging']);
  }
}