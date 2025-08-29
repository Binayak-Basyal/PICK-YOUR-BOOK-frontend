import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { CategoryService, Category, SubCategory, SubSubCategory } from 'src/app/services/category.service';
import { RouterModule } from '@angular/router';
import { Router } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { FilterService } from 'src/app/services/filter.service';

@Component({
  selector: 'app-user-sidebar',
  standalone: true,
  imports: [CommonModule, HttpClientModule, RouterModule],
  templateUrl: './user-sidebar.component.html',
  styleUrls: ['./user-sidebar.component.scss']
})
export class UserSidebarComponent implements OnInit {
  categories: Category[] = [];
  subcategories: SubCategory[] = [];
  subsubcategories: SubSubCategory[] = [];
  openCategories = new Set<number>();
  openSubcategories = new Set<number>();
  isLoading = true;
  currentFilter: any = {};

  constructor(
    private categoryService: CategoryService,
    private router: Router,
    private filterService: FilterService
  ) {}

  ngOnInit(): void {
    this.isLoading = true;
    this.loadAllData();
    this.filterService.currentFilterCriteria.subscribe(criteria => {
      this.currentFilter = criteria || {};
    });
  }

  loadAllData(): void {
    forkJoin({
      categories: this.categoryService.getcategories().pipe(
        catchError(error => {
          console.error('Error loading categories:', error);
          return of([]);
        })
      ),
      subcategories: this.categoryService.getsubcategories().pipe(
        catchError(error => {
          console.error('Error loading subcategories:', error);
          return of([]);
        })
      ),
      subsubcategories: this.categoryService.getsubsubcategories().pipe(
        catchError(error => {
          console.error('Error loading subsubcategories:', error);
          return of([]);
        })
      )
    }).subscribe(({ categories, subcategories, subsubcategories }) => {
      this.categories = (categories || []).map((c: any) => ({
        id: Number(c.id),
        category_name: c.category_name
      }));
      this.subcategories = (subcategories || []).map((s: any) => ({
        id: Number(s.id),
        subcategory_name: s.subcategory_name,
        category_id: Number(s.category_id)
      }));
      this.subsubcategories = (subsubcategories || []).map((ss: any) => ({
        id: Number(ss.id),
        subsubcategory_name: ss.subsubcategory_name,
        subcategory_id: Number(ss.subcategory_id),
        category_id: Number(ss.category_id)
      }));
      this.isLoading = false;
    });
  }

  toggleCategory(categoryId: number): void {
    this.openCategories.has(categoryId)
      ? this.openCategories.delete(categoryId)
      : this.openCategories.add(categoryId);
  }

  getSubcategoriesForCategory(categoryId: number): SubCategory[] {
    return this.subcategories.filter(s => s.category_id === categoryId);
  }

  toggleSubcategory(subcategoryId: number): void {
    this.openSubcategories.has(subcategoryId)
      ? this.openSubcategories.delete(subcategoryId)
      : this.openSubcategories.add(subcategoryId);
  }

  hasSubsubcategories(subcategoryId: number): boolean {
    return this.subsubcategories.some(ss => ss.subcategory_id === subcategoryId);
  }

  getSubsubcategoriesForSubcategory(subcategoryId: number): SubSubCategory[] {
    return this.subsubcategories.filter(ss => ss.subcategory_id === subcategoryId);
  }

  filterByCategory(categoryId: number): void {
    this.filterService.updateFilter({ categoryId });
  }

  filterBySubcategory(categoryId: number, subcategoryId: number): void {
    this.filterService.updateFilter({ categoryId, subcategoryId });
  }

  filterBySubsubcategory(categoryId: number, subcategoryId: number, subsubcategoryId: number): void {
    this.filterService.updateFilter({ categoryId, subcategoryId, subsubcategoryId });
  }

  showAllBooks(): void {
    this.filterService.clearFilters();
  }
}