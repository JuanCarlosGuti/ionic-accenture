// Firebase configuration
// IMPORTANTE: Reemplaza estos valores con tu propia configuración de Firebase
// Obtén tu configuración en: https://console.firebase.google.com/

export const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Configuración por defecto de Remote Config
export const remoteConfigDefaults = {
  enableCategories: true,
  enableDarkMode: true,
  enableStatistics: true,
  maxTasksPerPage: 50
};
