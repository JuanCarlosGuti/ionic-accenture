import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonItem, IonLabel,
  IonInput, IonTextarea, IonButton, IonButtons, IonBackButton,
  IonSelect, IonSelectOption, ToastController
} from '@ionic/angular/standalone';

import { TaskService } from '../services/task.service';
import { CategoryService } from '../services/category.service';
import { FeatureFlagService } from '../services/feature-flag.service';
import { Task } from '../models/task.model';
import { Category } from '../models/category.model';

@Component({
  selector: 'app-task-form',
  templateUrl: 'task-form.page.html',
  styleUrls: ['task-form.page.scss'],
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    IonHeader, IonToolbar, IonTitle, IonContent, IonItem, IonLabel,
    IonInput, IonTextarea, IonButton, IonButtons, IonBackButton,
    IonSelect, IonSelectOption
  ]
})
export class TaskFormPage implements OnInit {
  taskId: string | null = null;
  isEditing = false;

  title = '';
  description = '';
  categoryId: string | null = null;

  categories: Category[] = [];

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private taskService: TaskService,
    private categoryService: CategoryService,
    public featureFlagService: FeatureFlagService,
    private toastController: ToastController
  ) {}

  ngOnInit(): void {
    this.categories = this.categoryService.getCategories();

    this.taskId = this.route.snapshot.paramMap.get('id');
    if (this.taskId) {
      this.isEditing = true;
      this.loadTask(this.taskId);
    }
  }

  private loadTask(id: string): void {
    const task = this.taskService.getTaskById(id);
    if (task) {
      this.title = task.title;
      this.description = task.description || '';
      this.categoryId = task.categoryId || null;
    }
  }

  async saveTask(): Promise<void> {
    if (!this.title.trim()) {
      const toast = await this.toastController.create({
        message: 'El título es requerido',
        duration: 2000,
        color: 'warning'
      });
      await toast.present();
      return;
    }

    if (this.isEditing && this.taskId) {
      this.taskService.updateTask(this.taskId, {
        title: this.title.trim(),
        description: this.description.trim() || undefined,
        categoryId: this.categoryId || undefined
      });
    } else {
      this.taskService.addTask({
        title: this.title.trim(),
        description: this.description.trim() || undefined,
        categoryId: this.categoryId || undefined
      });
    }

    const toast = await this.toastController.create({
      message: this.isEditing ? 'Tarea actualizada' : 'Tarea creada',
      duration: 2000,
      color: 'success'
    });
    await toast.present();

    this.router.navigate(['/home']);
  }

  cancel(): void {
    this.router.navigate(['/home']);
  }
}
