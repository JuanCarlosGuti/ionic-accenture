import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { initializeApp } from 'firebase/app';
import { getRemoteConfig, fetchAndActivate, getValue, RemoteConfig } from 'firebase/remote-config';
import { firebaseConfig, remoteConfigDefaults } from '../../environments/firebase.config';

export interface FeatureFlags {
  enableCategories: boolean;
  enableDarkMode: boolean;
  enableStatistics: boolean;
  maxTasksPerPage: number;
}

const DEFAULT_FLAGS: FeatureFlags = {
  enableCategories: true,
  enableDarkMode: true,
  enableStatistics: true,
  maxTasksPerPage: 50
};

@Injectable({
  providedIn: 'root'
})
export class FeatureFlagService {
  private flagsSubject = new BehaviorSubject<FeatureFlags>(DEFAULT_FLAGS);
  public flags$ = this.flagsSubject.asObservable();
  private remoteConfig: RemoteConfig | null = null;
  private isInitialized = false;

  constructor() {
    this.initializeFirebase();
  }

  private async initializeFirebase(): Promise<void> {
    try {
      // Verificar si la configuración de Firebase está configurada
      if (firebaseConfig.apiKey === "YOUR_API_KEY") {
        console.warn('Firebase no configurado. Usando valores por defecto locales.');
        this.loadLocalFlags();
        return;
      }

      const app = initializeApp(firebaseConfig);
      this.remoteConfig = getRemoteConfig(app);
      
      // Configurar defaults
      this.remoteConfig.defaultConfig = remoteConfigDefaults;
      
      // En desarrollo, fetch más frecuente (5 minutos)
      this.remoteConfig.settings.minimumFetchIntervalMillis = 300000;

      await this.fetchRemoteConfig();
      this.isInitialized = true;
    } catch (error) {
      console.error('Error inicializando Firebase:', error);
      this.loadLocalFlags();
    }
  }

  private loadLocalFlags(): void {
    const stored = localStorage.getItem('feature_flags');
    if (stored) {
      this.flagsSubject.next(JSON.parse(stored));
    }
  }

  getFlag(key: keyof FeatureFlags): boolean | number {
    return this.flagsSubject.getValue()[key];
  }

  setFlag(key: keyof FeatureFlags, value: boolean | number): void {
    const flags = { ...this.flagsSubject.getValue(), [key]: value };
    localStorage.setItem('feature_flags', JSON.stringify(flags));
    this.flagsSubject.next(flags);
  }

  async fetchRemoteConfig(): Promise<void> {
    try {
      if (this.remoteConfig) {
        await fetchAndActivate(this.remoteConfig);
        
        const flags: FeatureFlags = {
          enableCategories: getValue(this.remoteConfig, 'enableCategories').asBoolean(),
          enableDarkMode: getValue(this.remoteConfig, 'enableDarkMode').asBoolean(),
          enableStatistics: getValue(this.remoteConfig, 'enableStatistics').asBoolean(),
          maxTasksPerPage: getValue(this.remoteConfig, 'maxTasksPerPage').asNumber()
        };
        
        this.flagsSubject.next(flags);
        localStorage.setItem('feature_flags', JSON.stringify(flags));
        console.log('Remote Config actualizado:', flags);
      }
    } catch (error) {
      console.error('Error fetching Remote Config:', error);
    }
  }

  isFirebaseInitialized(): boolean {
    return this.isInitialized;
  }
}
