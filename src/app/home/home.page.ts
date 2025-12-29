import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject, takeUntil, combineLatest } from 'rxjs';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem,
  IonLabel, IonCheckbox, IonButton, IonIcon, IonFab, IonFabButton,
  IonSearchbar, IonSegment, IonSegmentButton, IonBadge, IonRefresher,
  IonRefresherContent, IonItemSliding, IonItemOptions, IonItemOption,
  IonChip, IonButtons, AlertController, ToastController, IonSelect, IonSelectOption
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  addOutline, trashOutline, createOutline, checkmarkCircle,
  ellipseOutline, checkboxOutline, filterOutline, listOutline, settingsOutline
} from 'ionicons/icons';

import { TaskService } from '../services/task.service';
import { CategoryService } from '../services/category.service';
import { FeatureFlagService } from '../services/feature-flag.service';
import { Task } from '../models/task.model';
import { Category } from '../models/category.model';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem,
    IonLabel, IonCheckbox, IonButton, IonIcon, IonFab, IonFabButton,
    IonSearchbar, IonSegment, IonSegmentButton, IonBadge, IonRefresher,
    IonRefresherContent, IonItemSliding, IonItemOptions, IonItemOption,
    IonChip, IonButtons, IonSelect, IonSelectOption
  ]
})
export class HomePage implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  tasks: Task[] = [];
  filteredTasks: Task[] = [];
  categories: Category[] = [];

  searchTerm = '';
  selectedFilter: 'all' | 'pending' | 'completed' = 'all';
  selectedCategoryId: string | null = null;

  isLoading = false;
  totalCount = 0;
  pendingCount = 0;
  completedCount = 0;

  constructor(
    private router: Router,
    private taskService: TaskService,
    private categoryService: CategoryService,
    public featureFlagService: FeatureFlagService,
    private alertController: AlertController,
    private toastController: ToastController
  ) {
    addIcons({
      addOutline, trashOutline, createOutline, checkmarkCircle,
      ellipseOutline, checkboxOutline, filterOutline, listOutline, settingsOutline
    });
  }

  ngOnInit(): void {
    this.loadData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadData(): void {
    combineLatest([
      this.taskService.tasks$,
      this.categoryService.categories$
    ])
    .pipe(takeUntil(this.destroy$))
    .subscribe(([tasks, categories]) => {
      this.tasks = tasks;
      this.categories = categories;
      this.updateCounts();
      this.applyFilters();
    });
  }

  private updateCounts(): void {
    this.totalCount = this.tasks.length;
    this.pendingCount = this.tasks.filter(t => !t.completed).length;
    this.completedCount = this.tasks.filter(t => t.completed).length;
  }

  private applyFilters(): void {
    let filtered = [...this.tasks];

    if (this.selectedFilter === 'pending') {
      filtered = filtered.filter(t => !t.completed);
    } else if (this.selectedFilter === 'completed') {
      filtered = filtered.filter(t => t.completed);
    }

    if (this.selectedCategoryId) {
      filtered = filtered.filter(t => t.categoryId === this.selectedCategoryId);
    }

    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase().trim();
      filtered = filtered.filter(t =>
        t.title.toLowerCase().includes(term) ||
        t.description?.toLowerCase().includes(term)
      );
    }

    filtered.sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    this.filteredTasks = filtered;
  }

  onSearchChange(event: any): void {
    this.searchTerm = event.detail.value || '';
    this.applyFilters();
  }

  onFilterChange(): void {
    this.applyFilters();
  }

  onCategoryChange(event: any): void {
    this.selectedCategoryId = event.detail.value || null;
    this.applyFilters();
  }

  async onRefresh(event: any): Promise<void> {
    await this.featureFlagService.fetchRemoteConfig();
    event.target.complete();
  }

  trackByTaskId(index: number, task: Task): string {
    return task.id;
  }

  getCategoryById(id: string): Category | undefined {
    return this.categories.find(c => c.id === id);
  }

  async toggleTask(task: Task): Promise<void> {
    this.taskService.toggleComplete(task.id);
    const message = !task.completed ? '¡Tarea completada!' : 'Tarea pendiente';
    const toast = await this.toastController.create({
      message,
      duration: 1500,
      position: 'bottom',
      color: !task.completed ? 'success' : 'medium'
    });
    await toast.present();
  }

  goToAddTask(): void {
    this.router.navigate(['/task-form']);
  }

  editTask(task: Task): void {
    this.router.navigate(['/task-form', task.id]);
  }

  async deleteTask(task: Task): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Eliminar tarea',
      message: `¿Eliminar "${task.title}"?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: async () => {
            this.taskService.deleteTask(task.id);
            const toast = await this.toastController.create({
              message: 'Tarea eliminada',
              duration: 2000,
              position: 'bottom',
              color: 'danger'
            });
            await toast.present();
          }
        }
      ]
    });
    await alert.present();
  }

  goToCategories(): void {
    this.router.navigate(['/categories']);
  }

  goToSettings(): void {
    this.router.navigate(['/settings']);
  }
}
