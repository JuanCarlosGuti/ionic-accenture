import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem,
  IonLabel, IonIcon, IonFab, IonFabButton, IonButtons,
  IonBackButton, IonItemSliding, IonItemOptions, IonItemOption,
  IonChip, AlertController, ToastController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { addOutline, trashOutline, createOutline } from 'ionicons/icons';

import { CategoryService } from '../services/category.service';
import { Category } from '../models/category.model';

@Component({
  selector: 'app-categories',
  templateUrl: 'categories.page.html',
  styleUrls: ['categories.page.scss'],
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem,
    IonLabel, IonIcon, IonFab, IonFabButton, IonButtons,
    IonBackButton, IonItemSliding, IonItemOptions, IonItemOption, IonChip
  ]
})
export class CategoriesPage implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  categories: Category[] = [];

  constructor(
    private router: Router,
    private categoryService: CategoryService,
    private alertController: AlertController,
    private toastController: ToastController
  ) {
    addIcons({ addOutline, trashOutline, createOutline });
  }

  ngOnInit(): void {
    this.categoryService.categories$
      .pipe(takeUntil(this.destroy$))
      .subscribe(categories => this.categories = categories);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  async addCategory(): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Nueva Categoría',
      inputs: [
        { name: 'name', type: 'text', placeholder: 'Nombre de la categoría' },
        { name: 'color', type: 'text', placeholder: 'Color (ej: #3880ff)', value: '#3880ff' }
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Crear',
          handler: async (data) => {
            if (!data.name?.trim()) return false;
            this.categoryService.addCategory({
              name: data.name.trim(),
              color: data.color || '#3880ff',
              icon: 'folder-outline'
            });
            const toast = await this.toastController.create({
              message: 'Categoría creada',
              duration: 2000,
              color: 'success'
            });
            await toast.present();
            return true;
          }
        }
      ]
    });
    await alert.present();
  }

  async editCategory(category: Category): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Editar Categoría',
      inputs: [
        { name: 'name', type: 'text', placeholder: 'Nombre', value: category.name },
        { name: 'color', type: 'text', placeholder: 'Color', value: category.color }
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Guardar',
          handler: async (data) => {
            if (!data.name?.trim()) return false;
            this.categoryService.updateCategory(category.id, {
              name: data.name.trim(),
              color: data.color || category.color
            });
            const toast = await this.toastController.create({
              message: 'Categoría actualizada',
              duration: 2000,
              color: 'success'
            });
            await toast.present();
            return true;
          }
        }
      ]
    });
    await alert.present();
  }

  async deleteCategory(category: Category): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Eliminar Categoría',
      message: `¿Eliminar "${category.name}"?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: async () => {
            this.categoryService.deleteCategory(category.id);
            const toast = await this.toastController.create({
              message: 'Categoría eliminada',
              duration: 2000,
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
