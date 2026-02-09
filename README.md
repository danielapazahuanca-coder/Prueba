#  Sistema de Gestión de Facturas

> Aplicación web para consultar y pagar facturas de servicios - Prueba Técnica Frontend

![Angular](https://img.shields.io/badge/Angular-17+-red?logo=angular)
![TypeScript](https://img.shields.io/badge/TypeScript-5.2+-blue?logo=typescript)
![License](https://img.shields.io/badge/license-MIT-green)

##  Tabla de Contenidos

- [Descripción](#descripción)
- [Características](#características)
- [Tecnologías](#tecnologías)
- [Requisitos Previos](#requisitos-previos)
- [Instalación](#instalación)
- [Configuración](#configuración)
- [Ejecución](#ejecución)
- [Uso de la Aplicación](#uso-de-la-aplicación)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [API Mock](#api-mock)
- [Scripts Disponibles](#scripts-disponibles)
- [Testing](#testing)
- [Troubleshooting](#troubleshooting)
- [Contribución](#contribución)

---

##  Descripción

Sistema web desarrollado con Angular que permite a los usuarios:
- Buscar facturas por número de cliente
- Visualizar facturas pendientes y pagadas
- Procesar pagos de facturas
- Ver el historial de pagos en tiempo real

La aplicación está diseñada siguiendo las mejores prácticas de desarrollo frontend, con una arquitectura escalable y código limpio.

---

##  Características

### Funcionalidades Principales

-  **Búsqueda de Facturas**: Sistema de búsqueda con validación de formato
-  **Visualización Dinámica**: Tabla responsive con información detallada de facturas
-  **Procesamiento de Pagos**: Modal interactivo para confirmar y procesar pagos
-  **Actualización en Tiempo Real**: La UI se actualiza automáticamente sin recargar la página
-  **Manejo de Estados**: Loading, error, empty y success correctamente implementados
-  **Diseño Responsive**: Optimizado para desktop, tablet y móvil
-  **Validaciones**: Formularios con validación en tiempo real
-  **Feedback Visual**: Mensajes claros y concisos para cada operación

### Características Técnicas

-  **TypeScript Strict Mode**: Máxima seguridad de tipos
-  **Standalone Components**: Arquitectura moderna de Angular 17+
-  **Reactive Programming**: Manejo de estado con RxJS
-  **SCSS con BEM**: Metodología clara de estilos
-  **Mobile First**: Diseño responsive desde el principio
-  **Accesibilidad**: Navegación por teclado y ARIA labels
-  **Type Safety**: Interfaces y enums bien definidos

---

##  Tecnologías

| Tecnología | Versión | Propósito |
|------------|---------|-----------|
| **Angular** | 17.0+ | Framework principal |
| **TypeScript** | 5.2+ | Lenguaje de programación |
| **RxJS** | 7.8+ | Programación reactiva |
| **SCSS** | - | Preprocesador CSS |
| **JSON Server** | 0.17+ | Mock API REST |
| **Concurrently** | 8.2+ | Ejecución de múltiples comandos |

---

##  Requisitos Previos

Antes de comenzar, asegúrate de tener instalado:

- **Node.js** >= 18.x ([Descargar](https://nodejs.org/))
- **npm** >= 9.x (incluido con Node.js)
- **Git** (opcional, para clonar el repositorio)

### Verificar Instalación

```bash
node -v    # Debe mostrar v18.x.x o superior
npm -v     # Debe mostrar 9.x.x o superior
```

---

##  Instalación

### 1. Clonar o Descargar el Proyecto

```bash
# Si usas Git
git clone <url-del-repositorio>
cd billing-management

# O simplemente descomprime el archivo ZIP en una carpeta
```

### 2. Instalar Dependencias

```bash
npm install
```

**Tiempo estimado**: 2-3 minutos

**Nota**: Si encuentras errores, intenta:
```bash
npm install --legacy-peer-deps
```

---

## ⚙️ Configuración

### Configuración del Mock API

El proyecto incluye un servidor mock (JSON Server) para simular una API REST.

**Archivo de configuración**: `db.json` (raíz del proyecto)

Este archivo contiene:
- 4 clientes de prueba
- 10 facturas de ejemplo
- Historial de pagos vacío (se llena al procesar pagos)

### Configuración de Angular

**Archivo**: `src/environments/environment.ts`

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000'  // ← URL del Mock API
};
```

**Importante**: No modificar esta configuración a menos que cambies el puerto del Mock API.

### Puertos Utilizados

| Servicio | Puerto | URL |
|----------|--------|-----|
| **Mock API** | 3000 | http://localhost:3000 |
| **Angular Dev Server** | 4200 | http://localhost:4200 |

**Nota**: Si los puertos están ocupados, consulta la sección [Troubleshooting](#troubleshooting).

---

## ▶️ Ejecución

### Opción 1: Iniciar Todo con un Comando (Recomendado)

```bash
npm run dev
```

Este comando inicia automáticamente:
1. Mock API en `http://localhost:3000`
2. Angular Dev Server en `http://localhost:4200`

**Ventaja**: Solo necesitas una terminal

### Opción 2: Iniciar Servicios por Separado

**Terminal 1 - Mock API**:
```bash
npm run api
```

**Terminal 2 - Angular**:
```bash
npm start
```

**Ventaja**: Logs separados para cada servicio

### Verificar que Todo Funciona

1. **Mock API**: Abre http://localhost:3000/invoices
   - Deberías ver un JSON con las facturas

2. **Angular**: Abre http://localhost:4200
   - Deberías ver la aplicación cargada

---

##  Uso de la Aplicación

### Flujo Básico de Usuario

#### 1️⃣ Búsqueda de Facturas

1. Ingresa un **ID de cliente** en el formato: `CUST-XXX`
   - Ejemplo: `CUST-001`, `CUST-002`, `CUST-003`

2. Haz clic en **"Buscar Facturas"**

3. El sistema buscará y mostrará las facturas del cliente

#### 2️⃣ Visualización de Facturas

La tabla muestra:
- **ID de Factura**: Identificador único
- **Servicio**: Tipo de servicio (Internet, Telefonía, etc.)
- **Período**: Mes de facturación
- **Monto**: Cantidad a pagar
- **Vencimiento**: Fecha límite de pago
- **Estado**: Pendiente, Pagado, o Vencido
- **Acciones**: Botón para pagar (solo en facturas pendientes)

#### 3️⃣ Realizar un Pago

1. Haz clic en **"Pagar"** en una factura pendiente

2. Se abrirá un modal con:
   - Detalles de la factura
   - Selector de método de pago
   - Campo para últimos 4 dígitos (si es tarjeta)

3. Selecciona un método de pago:
   - Tarjeta de Crédito
   - Tarjeta de Débito
   - Transferencia Bancaria
   - Efectivo

4. Si seleccionaste tarjeta, ingresa los últimos 4 dígitos

5. Haz clic en **"Confirmar Pago"**

6. El sistema procesará el pago (simulación de 1.5 segundos)

7. La factura se actualizará automáticamente a estado "Pagado"

### Datos de Prueba

| ID Cliente | Facturas | Total Pendiente | Escenario |
|------------|----------|----------------|-----------|
| `CUST-001` | 3 | $400.00 | 2 pendientes, 1 pagada |
| `CUST-002` | 3 | $770.00 | 2 pendientes, 1 vencida |
| `CUST-003` | 2 | $215.00 | Ambas pendientes |
| `CUST-004` | 2 | $380.00 | 1 pendiente, 1 pagada |

### Validaciones Implementadas

**Campo ID de Cliente**:
-  Obligatorio
-  Mínimo 8 caracteres
-  Formato: `CUST-XXX` donde XXX es un número de 3 dígitos
-  Ejemplos inválidos: `CUST-1`, `cust-001`, `CLIENTE-001`

**Formulario de Pago**:
-  Método de pago obligatorio
-  Últimos 4 dígitos (solo si es tarjeta)
-  Solo números en campo de tarjeta

---

##  Estructura del Proyecto

```
billing-management/
│
├── src/
│   ├── app/
│   │   ├── core/                          # Servicios singleton y modelos
│   │   │   ├── models/                    # Interfaces TypeScript
│   │   │   │   ├── invoice.model.ts       # Modelo de factura
│   │   │   │   ├── customer.model.ts      # Modelo de cliente
│   │   │   │   ├── payment.model.ts       # Modelo de pago
│   │   │   │   └── api-response.model.ts  # Respuestas genéricas
│   │   │   ├── services/                  # Servicios HTTP
│   │   │   │   └── billing-api.service.ts # Comunicación con API
│   │   │   └── interceptors/              # HTTP Interceptors
│   │   │       └── logging.interceptor.ts # Logging de requests
│   │   │
│   │   ├── shared/                        # Componentes reutilizables
│   │   │   └── components/
│   │   │       ├── loading-spinner/       # Indicador de carga
│   │   │       ├── error-message/         # Mensajes de error
│   │   │       └── empty-state/           # Estado vacío
│   │   │
│   │   ├── features/                      # Módulos de funcionalidades
│   │   │   └── billing/                   # Módulo de facturación
│   │   │       ├── components/
│   │   │       │   ├── customer-search/   # Búsqueda de cliente
│   │   │       │   ├── invoices-table/    # Tabla de facturas
│   │   │       │   └── payment-modal/     # Modal de pago
│   │   │       ├── services/
│   │   │       │   └── billing-state.service.ts  # Manejo de estado
│   │   │       ├── billing.component.ts   # Componente principal
│   │   │       └── billing.routes.ts      # Rutas del módulo
│   │   │
│   │   ├── app.component.ts               # Componente raíz
│   │   ├── app.routes.ts                  # Configuración de rutas
│   │   └── app.config.ts                  # Configuración de la app
│   │
│   ├── environments/                      # Configuración de entornos
│   │   ├── environment.ts                 # Desarrollo
│   │   └── environment.prod.ts            # Producción
│   │
│   ├── assets/                            # Recursos estáticos
│   ├── styles.scss                        # Estilos globales
│   ├── main.ts                            # Punto de entrada
│   └── index.html                         # HTML principal
│
├── db.json                                # Base de datos mock
├── package.json                           # Dependencias del proyecto
├── tsconfig.json                          # Configuración TypeScript
├── angular.json                           # Configuración Angular CLI
└── README.md                              # Este archivo
```

### Arquitectura del Proyecto

**Patrón**: Feature-Based Architecture

**Beneficios**:
-  Alta cohesión
-  Bajo acoplamiento
-  Fácil de escalar
-  Equipos pueden trabajar en features independientes

---

## 🔌 API Mock

### Endpoints Disponibles

**Base URL**: `http://localhost:3000`

| Método | Endpoint | Descripción | Ejemplo |
|--------|----------|-------------|---------|
| GET | `/customers` | Listar todos los clientes | - |
| GET | `/customers/:id` | Obtener un cliente | `/customers/CUST-001` |
| GET | `/invoices` | Listar todas las facturas | - |
| GET | `/invoices?customerId=X` | Filtrar por cliente | `/invoices?customerId=CUST-001` |
| POST | `/invoices` | Crear factura | - |
| PATCH | `/invoices/:id` | Actualizar factura | `/invoices/INV-001` |
| POST | `/payments` | Registrar pago | - |

### Ejemplos de Uso

**Obtener facturas de un cliente:**
```bash
curl http://localhost:3000/invoices?customerId=CUST-001
```

**Actualizar estado de factura:**
```bash
curl -X PATCH http://localhost:3000/invoices/INV-001 \
  -H "Content-Type: application/json" \
  -d '{"status": "paid"}'
```

**Registrar un pago:**
```bash
curl -X POST http://localhost:3000/payments \
  -H "Content-Type: application/json" \
  -d '{
    "invoiceId": "INV-001",
    "customerId": "CUST-001",
    "amount": 250.00,
    "paymentMethod": "credit_card"
  }'
```

### Características del Mock API

-  **Persistencia**: Los cambios se guardan automáticamente en `db.json`
-  **CORS**: Habilitado por defecto
-  **Delays**: Simula latencia de red realista (configurado en el servicio)
-  **Validación**: JSON Server valida automáticamente los datos

---

## 📝 Scripts Disponibles

### Desarrollo

```bash
# Iniciar todo (API + Angular)
npm run dev

# Solo Angular Dev Server
npm start

# Solo Mock API
npm run api
```

### Producción

```bash
# Build optimizado
npm run build

# El build se genera en: dist/billing-management/
```

### Testing

```bash
# Ejecutar tests unitarios
npm test

# Tests con coverage
npm run test -- --code-coverage

# Tests en modo watch
npm run test -- --watch
```

### Calidad de Código

```bash
# Formatear código con Prettier
npm run format

# Análisis de código con ESLint
npm run lint
```

### Utilidades

```bash
# Ver versión de Angular CLI
ng version

# Generar nuevo componente
ng generate component nombre-componente

# Servir build de producción
npx http-server dist/billing-management
```

---

## 🧪 Testing

### Estructura de Tests

```
src/
├── app/
│   ├── core/
│   │   └── services/
│   │       └── billing-api.service.spec.ts
│   ├── features/
│   │   └── billing/
│   │       ├── components/
│   │       │   └── customer-search/
│   │       │       └── customer-search.component.spec.ts
│   │       └── services/
│   │           └── billing-state.service.spec.ts
```

### Ejecutar Tests

```bash
# Todos los tests
npm test

# Con coverage
npm run test -- --code-coverage

# Coverage report en: coverage/index.html
```

### Cobertura Objetivo

- **Servicios**: > 80%
- **Componentes**: > 70%
- **General**: > 70%

---

## 🔧 Troubleshooting

### Problema: Puerto 3000 o 4200 ocupado

**Solución 1: Cambiar puerto de Angular**
```bash
ng serve --port 4300
```

Actualiza `environment.ts` si es necesario.

**Solución 2: Cambiar puerto del Mock API**
```bash
json-server --watch db.json --port 3001
```

Actualiza `environment.ts`:
```typescript
apiUrl: 'http://localhost:3001'
```

**Solución 3: Liberar puerto ocupado**

Windows:
```bash
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

Mac/Linux:
```bash
lsof -ti:3000 | xargs kill -9
```

### Problema: Error "Cannot find module"

```bash
# Limpiar node_modules
rm -rf node_modules package-lock.json
npm install
```

### Problema: TypeScript errors

```bash
# Verificar versión
npm list typescript

# Reinstalar si es necesario
npm install typescript@~5.2.2 --save-dev
```

### Problema: La tabla no muestra datos

1. **Verifica el Mock API**:
   - Abre http://localhost:3000/invoices?customerId=CUST-001
   - Deberías ver un JSON con facturas

2. **Verifica la consola del navegador** (F12):
   - Busca errores en rojo
   - Verifica que el request se complete con status 200

3. **Verifica el Network tab**:
   - Debe haber un request a `/invoices?customerId=...`
   - La respuesta debe ser un array con facturas

### Problema: CORS errors

El Mock API maneja CORS automáticamente. Si tienes problemas:

```bash
# Iniciar con headers CORS explícitos
json-server --watch db.json --port 3000 --no-cors
```

---

## 🚀 Deployment

### Build de Producción

```bash
npm run build
```

**Output**: `dist/billing-management/`

### Servir Build Localmente

```bash
# Instalar http-server globalmente
npm install -g http-server

# Servir build
cd dist/billing-management
http-server -p 8080
```

Abre: http://localhost:8080

### Deployment en Servicios Cloud

#### Netlify / Vercel

```bash
# Build
npm run build

# Deploy (seguir instrucciones del servicio)
```

**Importante**: Configurar redirect rules para SPA:
```
/*    /index.html   200
```

#### GitHub Pages

```bash
# Instalar angular-cli-ghpages
npm install -g angular-cli-ghpages

# Build con base href
ng build --base-href /nombre-repo/

# Deploy
npx angular-cli-ghpages --dir=dist/billing-management
```

---

## 📊 Métricas del Proyecto

| Métrica | Valor |
|---------|-------|
| **Componentes** | 7 |
| **Servicios** | 2 |
| **Modelos** | 4 |
| **Líneas de Código** | ~3,500 |
| **Bundle Size** | ~500KB |
| **TypeScript Strict** | ✅ 100% |


---

## Autor

**Daniel Apaza*


