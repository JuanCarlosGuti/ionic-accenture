import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject, takeUntil, combineLatest } from 'rxjs';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonList,
  IonItem,
  IonLabel,
  IonCheckbox,
  IonButton,
  IonIcon,
  IonFab,
  IonFabButton,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
  IonBadge,
  IonRefresher,
  IonRefresherContent,
  IonItemSliding,
  IonItemOptions,
  IonItemOption,
  IonChip,
  IonButtons,
  IonNote,
  AlertController,
  ToastController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  addOutline,
  trashOutline,
  createOutline,
  checkmarkCircle,
  ellipseOutline,
  flagOutline,
  calendarOutline,
  filterOutline,
  chevronDownOutline,
  checkboxOutline,
  closeCircle
} from 'ionicons/icons';

import { TaskService, CategoryService, FeatureFlagService } from '@app/core/services';
import { Task, TaskPriority } from '@app/core/models/task.model';
import { Category } from '@app/core/models/category.model';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonList,
    IonItem,
    IonLabel,
    IonCheckbox,
    IonButton,
    IonIcon,
    IonFab,
    IonFabButton,
    IonSearchbar,
    IonSegment,
    IonSegmentButton,
    IonBadge,
    IonRefresher,
    IonRefresherContent,
    IonItemSliding,
    IonItemOptions,
    IonItemOption,
    IonChip,
    IonButtons,
    IonNote
  ],
  template: `
    <ion-header [translucent]="true">
      <ion-toolbar>
        <ion-title>Mis Tareas</ion-title>
        <ion-buttons slot="end">
          <ion-button (click)="goToAddTask()">
            <ion-icon slot="icon-only" name="add-outline"></ion-icon>
          </ion-button>
          <ion-button (click)="showFilterOptions()">
            <ion-icon slot="icon-only" name="filter-outline"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
      
      <ion-toolbar>
        <ion-searchbar
          [(ngModel)]="searchTerm"
          (ionInput)="onSearchChange($event)"
          placeholder="Buscar tareas..."
          [debounce]="300"
          animated
        ></ion-searchbar>
      </ion-toolbar>

      <ion-toolbar>
        <ion-segment [(ngModel)]="selectedFilter" (ionChange)="onFilterChange()">
          <ion-segment-button value="all">
            <ion-label>Todas</ion-label>
            <ion-badge *ngIf="totalCount > 0">{{ totalCount }}</ion-badge>
          </ion-segment-button>
          <ion-segment-button value="pending">
            <ion-label>Pendientes</ion-label>
            <ion-badge *ngIf="pendingCount > 0" color="warning">{{ pendingCount }}</ion-badge>
          </ion-segment-button>
          <ion-segment-button value="completed">
            <ion-label>Completadas</ion-label>
            <ion-badge *ngIf="completedCount > 0" color="success">{{ completedCount }}</ion-badge>
          </ion-segment-button>
        </ion-segment>
      </ion-toolbar>

      <ion-toolbar *ngIf="selectedCategoryId">
        <ion-chip (click)="clearCategoryFilter()">
          <ion-icon name="chevron-down-outline"></ion-icon>
          <ion-label>{{ getSelectedCategoryName() }}</ion-label>
          <ion-icon name="close-circle"></ion-icon>
        </ion-chip>
      </ion-toolbar>
    </ion-header>

    <ion-content [fullscreen]="true">
      <ion-refresher slot="fixed" (ionRefresh)="onRefresh($event)">
        <ion-refresher-content></ion-refresher-content>
      </ion-refresher>

      <!-- Estado vacío -->
      <div class="empty-state" *ngIf="filteredTasks.length === 0 && !isLoading">
        <ion-icon name="checkbox-outline" size="large"></ion-icon>
        <h2>No hay tareas</h2>
        <p *ngIf="selectedFilter === 'all'">Toca el botón + para crear tu primera tarea</p>
        <p *ngIf="selectedFilter === 'pending'">¡Todas tus tareas están completadas!</p>
        <p *ngIf="selectedFilter === 'completed'">Aún no has completado ninguna tarea</p>
      </div>

      <!-- Lista de tareas -->
      <ion-list *ngIf="filteredTasks.length > 0" lines="full">
        <ion-item-sliding *ngFor="let task of filteredTasks; trackBy: trackByTaskId">
          <ion-item [class.completed]="task.completed" (click)="toggleTask(task)" button>
            <ion-checkbox 
              slot="start" 
              [checked]="task.completed"
              (ionChange)="toggleTask(task)"
            ></ion-checkbox>
            
            <ion-label>
              <h2 [class.task-completed-text]="task.completed">{{ task.title }}</h2>
              <p *ngIf="task.description">{{ task.description }}</p>
              
              <div class="task-meta">
                <ion-chip 
                  *ngIf="task.categoryId && getCategoryById(task.categoryId) as category"
                  [style.--background]="category.color + '20'"
                  [style.--color]="category.color"
                  size="small"
                >
                  <ion-icon [name]="category.icon"></ion-icon>
                  <ion-label>{{ category.name }}</ion-label>
                </ion-chip>

                <ion-chip 
                  *ngIf="task.priority && featureFlagService.getValue('enableTaskPriority')"
                  [color]="getPriorityColor(task.priority)"
                  size="small"
                >
                  <ion-icon name="flag-outline"></ion-icon>
                  <ion-label>{{ getPriorityLabel(task.priority) }}</ion-label>
                </ion-chip>

                <ion-note 
                  *ngIf="task.dueDate && featureFlagService.getValue('enableDueDate')"
                  [color]="isOverdue(task) ? 'danger' : 'medium'"
                >
                  <ion-icon name="calendar-outline"></ion-icon>
                  {{ formatDate(task.dueDate) }}
                </ion-note>
              </div>
            </ion-label>
          </ion-item>

          <ion-item-options side="end">
            <ion-item-option color="primary" (click)="editTask(task)">
              <ion-icon slot="icon-only" name="create-outline"></ion-icon>
            </ion-item-option>
            <ion-item-option color="danger" (click)="deleteTask(task)">
              <ion-icon slot="icon-only" name="trash-outline"></ion-icon>
            </ion-item-option>
          </ion-item-options>
        </ion-item-sliding>
      </ion-list>

      <!-- FAB -->
      <ion-fab vertical="bottom" horizontal="end" slot="fixed">
        <ion-fab-button (click)="goToAddTask()">
          <ion-icon name="add-outline"></ion-icon>
        </ion-fab-button>
      </ion-fab>
    </ion-content>
  `,
  styles: [`
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 60%;
      text-align: center;
      padding: 2rem;
      color: var(--ion-color-medium);
    }

    .empty-state ion-icon {
      font-size: 64px;
      margin-bottom: 1rem;
      opacity: 0.5;
    }

    .empty-state h2 {
      margin: 0;
      font-size: 1.25rem;
      font-weight: 600;
    }

    .empty-state p {
      margin: 0.5rem 0 0;
      font-size: 0.875rem;
    }

    ion-item.completed {
      --background: var(--ion-color-light);
      opacity: 0.7;
    }

    .task-completed-text {
      text-decoration: line-through;
      color: var(--ion-color-medium);
    }

    .task-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      margin-top: 0.5rem;
      align-items: center;
    }

    .task-meta ion-chip {
      margin: 0;
      height: 24px;
      font-size: 11px;
    }

    .task-meta ion-chip ion-icon {
      font-size: 14px;
    }

    .task-meta ion-note {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 12px;
    }

    .task-meta ion-note ion-icon {
      font-size: 14px;
    }

    ion-segment-button ion-badge {
      margin-left: 4px;
      font-size: 10px;
      padding: 2px 6px;
    }

    ion-searchbar {
      --background: var(--ion-color-light);
      --border-radius: 10px;
      padding: 8px 16px;
    }
  `]
})
export class TaskListPage implements OnInit, OnDestroy {
  private router = inject(Router);
  private taskService = inject(TaskService);
  private categoryService = inject(CategoryService);
  public featureFlagService = inject(FeatureFlagService);
  private alertController = inject(AlertController);
  private toastController = inject(ToastController);

  private destroy$ = new Subject<void>();

  tasks: Task[] = [];
  filteredTasks: Task[] = [];
  categories: Category[] = [];
  
  searchTerm = '';
  selectedFilter: 'all' | 'pending' | 'completed' = 'all';
  selectedCategoryId: string | null = null;
  
  isLoading = true;
  totalCount = 0;
  pendingCount = 0;
  completedCount = 0;

  constructor() {
    addIcons({
      addOutline,
      trashOutline,
      createOutline,
      checkmarkCircle,
      ellipseOutline,
      flagOutline,
      calendarOutline,
      filterOutline,
      chevronDownOutline,
      checkboxOutline,
      closeCircle
    });
  }

  ngOnInit(): void {
    this.loadData();
    this.subscribeToChanges();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadData(): void {
    this.isLoading = true;
    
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
      this.isLoading = false;
    });
  }

  private subscribeToChanges(): void {
    this.taskService.tasks$
      .pipe(takeUntil(this.destroy$))
      .subscribe(tasks => {
        this.tasks = tasks;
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
      if (a.completed !== b.completed) {
        return a.completed ? 1 : -1;
      }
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

  clearCategoryFilter(): void {
    this.selectedCategoryId = null;
    this.applyFilters();
  }

  async showFilterOptions(): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Filtrar por categoría',
      inputs: [
        {
          name: 'category',
          type: 'radio',
          label: 'Todas las categorías',
          value: null,
          checked: !this.selectedCategoryId
        },
        ...this.categories.map(cat => ({
          name: 'category',
          type: 'radio' as const,
          label: cat.name,
          value: cat.id,
          checked: this.selectedCategoryId === cat.id
        }))
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Aplicar',
          handler: (data) => {
            this.selectedCategoryId = data;
            this.applyFilters();
          }
        }
      ]
    });

    await alert.present();
  }

  async onRefresh(event: any): Promise<void> {
    await this.taskService.init();
    await this.categoryService.init();
    event.target.complete();
  }

  trackByTaskId(index: number, task: Task): string {
    return task.id;
  }

  getCategoryById(id: string): Category | undefined {
    return this.categories.find(c => c.id === id);
  }

  getSelectedCategoryName(): string {
    const category = this.categories.find(c => c.id === this.selectedCategoryId);
    return category?.name || 'Categoría';
  }

  getPriorityColor(priority: TaskPriority): string {
    switch (priority) {
      case TaskPriority.HIGH: return 'danger';
      case TaskPriority.MEDIUM: return 'warning';
      case TaskPriority.LOW: return 'success';
      default: return 'medium';
    }
  }

  getPriorityLabel(priority: TaskPriority): string {
    switch (priority) {
      case TaskPriority.HIGH: return 'Alta';
      case TaskPriority.MEDIUM: return 'Media';
      case TaskPriority.LOW: return 'Baja';
      default: return '';
    }
  }

  isOverdue(task: Task): boolean {
    if (!task.dueDate || task.completed) return false;
    return new Date(task.dueDate) < new Date();
  }

  formatDate(date: Date | string): string {
    const d = new Date(date);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (d.toDateString() === today.toDateString()) {
      return 'Hoy';
    }
    if (d.toDateString() === tomorrow.toDateString()) {
      return 'Mañana';
    }
    return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
  }

  async toggleTask(task: Task): Promise<void> {
    await this.taskService.toggleComplete(task.id);
    
    const message = task.completed 
      ? 'Tarea marcada como pendiente'
      : '¡Tarea completada!';
    
    const toast = await this.toastController.create({
      message,
      duration: 1500,
      position: 'bottom',
      color: task.completed ? 'medium' : 'success'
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
      message: `¿Estás seguro de que deseas eliminar "${task.title}"?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: async () => {
            await this.taskService.deleteTask(task.id);
            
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
}
