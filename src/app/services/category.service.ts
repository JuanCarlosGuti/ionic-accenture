import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Category, CreateCategoryDto } from '../models/category.model';

const STORAGE_KEY = 'todo_categories';

const DEFAULT_CATEGORIES: Category[] = [
  { id: '1', name: 'Personal', color: '#3880ff', icon: 'person-outline', createdAt: new Date() },
  { id: '2', name: 'Trabajo', color: '#eb445a', icon: 'briefcase-outline', createdAt: new Date() },
  { id: '3', name: 'Compras', color: '#2dd36f', icon: 'cart-outline', createdAt: new Date() }
];

@Injectable({
  providedIn: 'root'
})
export class CategoryService {
  private categoriesSubject = new BehaviorSubject<Category[]>([]);
  public categories$ = this.categoriesSubject.asObservable();

  constructor() {
    this.loadCategories();
  }

  private loadCategories(): void {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      this.categoriesSubject.next(JSON.parse(stored));
    } else {
      this.saveCategories(DEFAULT_CATEGORIES);
    }
  }

  private saveCategories(categories: Category[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(categories));
    this.categoriesSubject.next(categories);
  }

  getCategories(): Category[] {
    return this.categoriesSubject.getValue();
  }

  getCategoryById(id: string): Category | undefined {
    return this.getCategories().find(c => c.id === id);
  }

  addCategory(dto: CreateCategoryDto): Category {
    const category: Category = {
      id: this.generateId(),
      name: dto.name,
      color: dto.color,
      icon: dto.icon,
      createdAt: new Date()
    };
    const categories = [...this.getCategories(), category];
    this.saveCategories(categories);
    return category;
  }

  updateCategory(id: string, updates: Partial<Category>): Category | undefined {
    const categories = this.getCategories();
    const index = categories.findIndex(c => c.id === id);
    if (index === -1) return undefined;

    categories[index] = { ...categories[index], ...updates };
    this.saveCategories(categories);
    return categories[index];
  }

  deleteCategory(id: string): boolean {
    const categories = this.getCategories();
    const filtered = categories.filter(c => c.id !== id);
    if (filtered.length === categories.length) return false;
    this.saveCategories(filtered);
    return true;
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }
}
