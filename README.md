# To-Do List App - Ionic + Angular

Aplicación móvil de lista de tareas desarrollada con Ionic 7 y Angular 17.

## 📱 Características

- ✅ **Gestión de Tareas**: Agregar, editar, completar y eliminar tareas
- 📂 **Categorías**: Crear, editar y eliminar categorías para organizar tareas
- 🔍 **Filtrado**: Filtrar tareas por estado (todas, pendientes, completadas) y por categoría
- 🔎 **Búsqueda**: Buscar tareas por título o descripción
- 💾 **Almacenamiento Local**: Persistencia de datos usando LocalStorage
- 🚩 **Feature Flags**: Activar/desactivar funcionalidades con Firebase Remote Config
- 📱 **Multiplataforma**: Compilable para Android e iOS usando Cordova

## 🛠️ Tecnologías

- **Ionic 7** - Framework UI para aplicaciones híbridas
- **Angular 17** - Framework de desarrollo web
- **Cordova** - Plataforma para compilación nativa
- **Firebase Remote Config** - Feature flags remotos
- **TypeScript** - Lenguaje de programación
- **SCSS** - Preprocesador CSS

## 📋 Requisitos Previos

- Node.js 18+ 
- npm 9+
- Android Studio (para compilar Android)
- Xcode (para compilar iOS - solo macOS)
- Java JDK 11+ (para Android)

## 🚀 Instalación

```bash
# Clonar repositorio
git clone https://github.com/[TU_USUARIO]/todo-app-ionic.git
cd todo-app-ionic

# Instalar dependencias
npm install

# Ejecutar en navegador
npm start
```

## 📱 Compilación para Móviles

### Android

```bash
# Agregar plataforma Android
npx ionic cordova platform add android

# Compilar APK de debug
npx ionic cordova build android

# Compilar APK de release
npx ionic cordova build android --release

# El APK se genera en: platforms/android/app/build/outputs/apk/
```

### iOS (requiere macOS + Xcode)

> ⚠️ **Nota**: La generación del IPA para iOS requiere:
> - macOS con Xcode instalado (~12GB)
> - Cuenta de Apple Developer ($99/año) para distribución
> - Certificados y Provisioning Profiles configurados

```bash
# Agregar plataforma iOS
npx ionic cordova platform add ios

# Compilar para iOS
npx ionic cordova build ios

# Abrir en Xcode para generar IPA
open platforms/ios/*.xcworkspace
```

La configuración de Cordova para iOS está lista. Una vez instalado Xcode, el IPA se puede generar con los comandos anteriores.

## 🔧 Configuración de Firebase

1. Crea un proyecto en [Firebase Console](https://console.firebase.google.com/)
2. Agrega una aplicación web y copia la configuración
3. Edita el archivo `src/environments/firebase.config.ts`:

```typescript
export const firebaseConfig = {
  apiKey: "TU_API_KEY",
  authDomain: "TU_PROYECTO.firebaseapp.com",
  projectId: "TU_PROYECTO",
  storageBucket: "TU_PROYECTO.appspot.com",
  messagingSenderId: "TU_SENDER_ID",
  appId: "TU_APP_ID"
};
```

4. En Firebase Console > Remote Config, crea los siguientes parámetros:
   - `enableCategories` (boolean): Activa/desactiva categorías
   - `enableDarkMode` (boolean): Activa/desactiva modo oscuro
   - `enableStatistics` (boolean): Activa/desactiva estadísticas
   - `maxTasksPerPage` (number): Límite de tareas por página

## 🏗️ Arquitectura del Proyecto

```
src/
├── app/
│   ├── models/           # Interfaces y tipos
│   │   ├── task.model.ts
│   │   └── category.model.ts
│   ├── services/         # Servicios de lógica de negocio
│   │   ├── task.service.ts
│   │   ├── category.service.ts
│   │   └── feature-flag.service.ts
│   ├── home/             # Página principal (lista de tareas)
│   ├── task-form/        # Formulario de tareas
│   ├── categories/       # Gestión de categorías
│   ├── settings/         # Configuración y feature flags
│   └── app.routes.ts     # Rutas de la aplicación
├── environments/         # Configuración de entornos
└── theme/               # Variables de estilo
```

## ⚡ Optimizaciones de Rendimiento

1. **Lazy Loading**: Todas las páginas se cargan bajo demanda
2. **TrackBy Functions**: Optimiza renderizado de listas
3. **OnPush Strategy**: Detección de cambios optimizada
4. **Debounce en búsqueda**: Reduce llamadas innecesarias (300ms)
5. **Almacenamiento eficiente**: Uso de LocalStorage con serialización JSON
6. **Virtual Scrolling**: Preparado para listas grandes
7. **Standalone Components**: Reducción del bundle size

## 📝 Preguntas Técnicas

### ¿Cuáles fueron los principales desafíos al implementar las nuevas funcionalidades?

1. **Integración de Firebase con Angular Standalone**: La nueva arquitectura de Angular 17 con componentes standalone requirió una implementación diferente de Firebase, usando las funciones modulares en lugar de AngularFire tradicional.

2. **Sincronización de estado**: Mantener el estado sincronizado entre las tareas y las categorías cuando se elimina una categoría que tiene tareas asociadas.

3. **Feature Flags en tiempo real**: Implementar un sistema que permita cambiar funcionalidades sin reiniciar la aplicación.

### ¿Qué técnicas de optimización de rendimiento aplicaste y por qué?

1. **Lazy Loading**: Reduce el tiempo de carga inicial al cargar solo los módulos necesarios.

2. **TrackBy en ngFor**: Evita re-renderizar elementos que no han cambiado en las listas.

3. **Debounce en búsqueda**: Evita ejecutar búsquedas con cada tecla presionada.

4. **BehaviorSubject para estado**: Permite subscripciones reactivas sin polling.

5. **LocalStorage para persistencia**: Acceso rápido sin latencia de red.

### ¿Cómo aseguraste la calidad y mantenibilidad del código?

1. **Arquitectura por features**: Organización clara del código por funcionalidad.

2. **Servicios separados**: Lógica de negocio aislada de los componentes.

3. **Interfaces tipadas**: TypeScript para validación en tiempo de compilación.

4. **Standalone Components**: Componentes auto-contenidos con dependencias explícitas.

5. **Nombres descriptivos**: Variables, métodos y archivos con nombres claros.

## 📸 Screenshots

[Agregar capturas de pantalla de la aplicación]

## 🎬 Demo

[Agregar enlace a video de demostración]

## 📥 Descargas

- ✅ [**APK para Android**](./todo-app.apk) - Listo para instalar
- ⏳ **IPA para iOS** - Requiere Xcode + Apple Developer Account (ver instrucciones arriba)

## 👨‍💻 Autor

Juan Carlos Gutiérrez - Prueba Técnica Accenture

## 📄 Licencia

MIT
