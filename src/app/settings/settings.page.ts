import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem,
  IonLabel, IonToggle, IonButtons, IonBackButton, IonNote, IonButton,
  ToastController
} from '@ionic/angular/standalone';

import { FeatureFlagService, FeatureFlags } from '../services/feature-flag.service';

@Component({
  selector: 'app-settings',
  templateUrl: 'settings.page.html',
  styleUrls: ['settings.page.scss'],
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem,
    IonLabel, IonToggle, IonButtons, IonBackButton, IonNote, IonButton
  ]
})
export class SettingsPage implements OnInit {
  enableCategories = true;
  enableDarkMode = true;
  enableStatistics = true;
  isFirebaseConnected = false;

  constructor(
    private featureFlagService: FeatureFlagService,
    private toastController: ToastController
  ) {}

  ngOnInit(): void {
    this.loadFlags();
    this.isFirebaseConnected = this.featureFlagService.isFirebaseInitialized();
  }

  private loadFlags(): void {
    this.enableCategories = this.featureFlagService.getFlag('enableCategories') as boolean;
    this.enableDarkMode = this.featureFlagService.getFlag('enableDarkMode') as boolean;
    this.enableStatistics = this.featureFlagService.getFlag('enableStatistics') as boolean;
  }

  onToggleCategories(event: any): void {
    this.featureFlagService.setFlag('enableCategories', event.detail.checked);
  }

  onToggleDarkMode(event: any): void {
    this.featureFlagService.setFlag('enableDarkMode', event.detail.checked);
    document.body.classList.toggle('dark', event.detail.checked);
  }

  onToggleStatistics(event: any): void {
    this.featureFlagService.setFlag('enableStatistics', event.detail.checked);
  }

  async syncRemoteConfig(): Promise<void> {
    await this.featureFlagService.fetchRemoteConfig();
    this.loadFlags();
    
    const toast = await this.toastController.create({
      message: 'Configuración sincronizada',
      duration: 2000,
      color: 'success'
    });
    await toast.present();
  }
}
