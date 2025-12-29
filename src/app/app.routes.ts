import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'home',
    loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
  },
  {
    path: 'task-form',
    loadComponent: () => import('./task-form/task-form.page').then((m) => m.TaskFormPage),
  },
  {
    path: 'task-form/:id',
    loadComponent: () => import('./task-form/task-form.page').then((m) => m.TaskFormPage),
  },
  {
    path: 'categories',
    loadComponent: () => import('./categories/categories.page').then((m) => m.CategoriesPage),
  },
  {
    path: 'settings',
    loadComponent: () => import('./settings/settings.page').then((m) => m.SettingsPage),
  },
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
];
