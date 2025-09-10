# RepFlow - Plataforma de Entrenamiento CrossFit

RepFlow es una aplicación web moderna para la gestión y seguimiento de entrenamientos de CrossFit. Permite crear, administrar y ejecutar planes de entrenamiento personalizados con un sistema completo de seguimiento de progreso.

## 🚀 Características Principales

- **Gestión de Planes de Entrenamiento**: Crea y administra planes de entrenamiento completos con semanas y sesiones estructuradas
- **Sistema de Activación de Planes**: Activa/desactiva planes y lleva un seguimiento del progreso
- **Seguimiento en Tiempo Real**: Ejecuta entrenamientos con cronómetros integrados y logging de ejercicios
- **Diccionario de Movimientos**: Base de datos completa de ejercicios de CrossFit con descripciones detalladas
- **Historial y Métricas**: Seguimiento completo del progreso y estadísticas de entrenamiento
- **Interfaz Moderna**: Diseño responsive con Tailwind CSS

## 🛠️ Tecnologías Utilizadas

- **Frontend**: React 18 + TypeScript
- **Styling**: Tailwind CSS
- **Build Tool**: Vite
- **Backend**: Supabase (Base de datos y autenticación)
- **State Management**: React Context + Local Storage
- **Icons**: Lucide React

## 📦 Instalación

1. Clona el repositorio:
```bash
git clone https://github.com/repflowcrossfit-beep/repflow.v2.git
cd repflow.v2
```

2. Instala las dependencias:
```bash
npm install
```

3. Configura las variables de entorno:
```bash
cp .env.example .env
```
Edita el archivo `.env` con tus credenciales de Supabase.

4. Inicia el servidor de desarrollo:
```bash
npm run dev
```

## 🎯 Funcionalidades

### Gestión de Planes
- Crear planes de entrenamiento personalizados
- Organizar entrenamientos por semanas y sesiones
- Configurar bloques de entrenamiento (Calentamiento, Fuerza, MetCon, etc.)
- Asignar fechas y programar entrenamientos

### Ejecución de Entrenamientos
- Cronómetros integrados para diferentes tipos de workout
- Logging automático de ejercicios completados
- Seguimiento de series, repeticiones, pesos y tiempos
- Interfaz optimizada para uso durante el entrenamiento

### Seguimiento y Progreso
- Historial completo de entrenamientos realizados
- Métricas de rendimiento y estadísticas
- Seguimiento de récords personales (PRs)
- Análisis de progreso a lo largo del tiempo

## 📱 Navegación

- **Dashboard**: Vista principal con entrenamientos del día
- **Planes**: Gestión completa de planes de entrenamiento
- **Historial**: Registro de entrenamientos completados
- **Métricas**: Estadísticas y análisis de rendimiento
- **Movimientos**: Diccionario de ejercicios de CrossFit

## 🔧 Scripts Disponibles

- `npm run dev` - Inicia el servidor de desarrollo
- `npm run build` - Construye la aplicación para producción
- `npm run preview` - Previsualiza la build de producción
- `npm run lint` - Ejecuta el linter

## 📄 Licencia

Este proyecto está bajo la Licencia MIT.

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor, abre un issue primero para discutir qué te gustaría cambiar.
