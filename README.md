<div align="center">

# 🏢 PDC — Sistema de Gestión de Recursos Humanos

**Plataforma web fullstack para la administración integral de colaboradores, vínculos corporativos y segmentación geográfica.**
<br/>*Construida con Next.js 16, Prisma 5 y MySQL. Desplegada en Vercel + Railway.*

<br/>

[![Desplegado en Vercel](https://img.shields.io/badge/Estado-En_Producci%C3%B3n-2ecc71?style=for-the-badge&logo=vercel)](https://sistema-gestion-de-recursos-humanos.vercel.app/login)

![Next.js](https://img.shields.io/badge/Next.js-16.2.2-black?style=flat-square&logo=nextdotjs)
![Prisma](https://img.shields.io/badge/Prisma-5.22.0-3982CE?style=flat-square&logo=prisma&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL_Railway-005C84?style=flat-square&logo=mysql&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-4.x-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white)

</div>

---

## 📋 Tabla de contenidos

- [🌐 Demo en producción](#-demo-en-producción)
- [💡 ¿Qué es este proyecto?](#-qué-es-este-proyecto)
- [🛠️ Tecnologías](#️-tecnologías)
- [✨ Funcionalidades](#-funcionalidades)
- [📁 Arquitectura del proyecto](#-arquitectura-del-proyecto)
- [🗃️ Modelo de datos](#️-modelo-de-datos)
- [💻 Levantar localmente](#-levantar-localmente)
- [🔐 Variables de entorno](#-variables-de-entorno)
- [🚀 Deploy en Vercel](#-deploy-en-vercel)
- [🔑 Credenciales de prueba](#-credenciales-de-prueba)

---

## 🌐 Demo en producción

> Acceso inmediato — sin instalación. El sistema está desplegado y operando en producción.

### 🔗 **[sistema-gestion-de-recursos-humanos.vercel.app](https://sistema-gestion-de-recursos-humanos.vercel.app/login)**

* **Infraestructura:** Vercel (Frontend/API) + Railway (Base de datos MySQL).
* **Deploy automático:** Cada `git push` a `main` dispara un nuevo deploy en Vercel.
* **Base de datos persistente:** Railway mantiene la integridad de los datos entre deploys.

---

## 💡 ¿Qué es este proyecto?

**El sistema** resuelve la complejidad estructural de las organizaciones modernas. Es un sistema diseñado para centralizar la información de empresas, la asignación de colaboradores y el control geográfico exacto de las operaciones.

El sistema opera bajo un modelo de **responsabilidad dividida**:

| 📍 Entorno | 🔗 Rutas | 🛡️ Acceso |
|---|---|---|
| **Panel Administrativo** | `/paises`, `/departamentos`, `/municipios`, `/empresas`, `/colaboradores` | 🔒 Privado (Requiere login) |
| **Portal de Autoregistro** | `/registro` | 🌍 Público — colaboradores se autoregistran |
| **Punto de Entrada** | `/login` | 🌍 Público |

> **Seguridad:** El panel admin está protegido por autenticación JWT. Cada petición pasa por `proxy.ts` (middleware), que verifica la sesión antes de dar acceso.

---

## 🛠️ Tecnologías

| Capa | Tecnología | Rol / Propósito |
|---|---|---|
| **Framework** | Next.js (App Router) | Servidor, rutas, Server Actions |
| **Lenguaje** | TypeScript | Tipado estático en todo el proyecto |
| **Base de datos** | MySQL en Railway | Almacenamiento persistente en producción |
| **ORM** | Prisma | Modelos, migraciones, queries tipadas |
| **Validación** | Zod  | Formularios con validación en tiempo real compartida |
| **Estilos y UI** | Tailwind CSS + Radix UI | Diseño responsive y componentes accesibles |
| **Autenticación** | JWT + `bcryptjs` | Sesiones encriptadas seguras sin librerías pesadas |
| **Utilidades** | `jsPDF`, `SheetJS` | Reportería  |

---

## ✨ Funcionalidades

### 🏢 Panel Administrativo (Protegido)
* 📝 **CRUD completo:** Operaciones para Países, Departamentos, Municipios, Empresas y Colaboradores.
* 🧠 **Selects en cascada inteligentes:**  Filtros inteligentes (Departamento según País, Municipio según Departamento) que se limpian automáticamente al cambiar la selección padre.
* ⚡ **DataTable Genérico Reutilizable:** Búsqueda en tiempo real (*debounce* de 300 ms) y paginación nativa.
* 📊 **Reportería Integrada:** Exportación a **PDF y Excel** con carga diferida (*lazy load*) para no impactar el bundle inicial.

### 👥 Gestión Avanzada de Colaboradores
* 🏢 **Multiempleador:** Relación (N:M) permitiendo que un colaborador pertenezca a múltiples empresas.
* 🎂 **Validación de Edad:** Cálculo dinámico exigiendo mayoría de edad (≥ 18 años).
* ⏱️ **Líneas de Tiempo Precisas:** Separación entre el `createdAt` del sistema y la `fechaIngreso` operativa (Rango: ±15 días).
* 🌍 **Teléfonos Internacionales:** Captura en formato E.164 con banderas y formateo visual (`+502 5555 1234`).

### 🌐 Portal de Autoregistro (`/registro`)
* Flujo público simplificado para reducir la carga de RRHH.
* Exposición segura: El frontend público solo conoce el `id` y `nombreComercial` de las empresas.

### 🔐 Seguridad
* **Autenticación JWT** (HS256) en cookies seguras
* **Zero-Fallback:** El sistema aborta si no detecta la variable `AUTH_SECRET`.
* **Rate Limiting:** Bloqueo anti-fuerza bruta en el login (Máx. 5 intentos por IP cada 15 min).

---

## 📁 Arquitectura del proyecto

<details>
<summary><strong>👉 Haz clic aquí para explorar el árbol de directorios</strong></summary>

```text
evaluacion-pdc/
├── actions/                      # Server Actions — Lógica de negocio en servidor
│   ├── auth.actions.ts           # Login, logout, getSession + rate limiting por IP
│   ├── empresa.actions.ts        # CRUD de Empresas y Colaboradores
│   └── geo.actions.ts            # CRUD de Países, Departamentos y Municipios
├── app/
│   ├── (admin)/                  # Rutas protegidas (layout con sidebar)
│   ├── (public)/                 # Rutas públicas (login, registro)
│   ├── error.tsx                 # Error boundary global
│   └── not-found.tsx             # Página 404
├── components/
│   ├── forms/                    # Formularios RHF + Zod
│   ├── ui/                       # Primitivos UI (Button, Input, Dialog...)
│   ├── app-shell.tsx             # Client Component: estado del hamburger menu
│   ├── data-table.tsx            # DataTable genérico reutilizable
│   └── export-buttons.tsx        # Botones PDF/Excel con lazy import
├── lib/                          # Utilidades (Auth, Phone, Prisma, Rate Limit)
├── prisma/                       # Capa de Datos (Esquema y Migraciones)
├── schemas/                      # Schemas Zod compartidos (cliente y servidor)
└── proxy.ts                      # Interceptor de seguridad (Middleware)
```
</details>

---

## 🗃️ Modelo de datos

<details>
<summary><strong>👉 Haz clic aquí para ver el Diagrama y Detalles</strong></summary>

<div align="center">
  <br>
  <img src="./public/images/DiagramaEntidadRelacion.png" alt="Diagrama de Entidad Relación (ER)" width="100%">
  <br>
  <em>Diagrama lógico de la base de datos del proyecto</em>
</div>
<br>
</details>


---

## 💻 Levantar localmente

### Prerrequisitos
- **Node.js 18+**
- **Git**
- Una base de datos **MySQL** accesible (local o nube)

### Pasos

```bash
# 1. Clonar el repositorio
git clone [https://github.com/rchajon/-Sistema-gestion-de-recursos-humanos.git](https://github.com/rchajon/-Sistema-gestion-de-recursos-humanos.git)
cd -Sistema-gestion-de-recursos-humanos

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno (Crear .env)
cp .env.example .env 

# 4. Sincronizar el schema con la base de datos
npx prisma migrate deploy

# 5. Cargar datos iniciales (admin + empresas + colaboradores de ejemplo)
npx prisma db seed

# 6. Iniciar el servidor de desarrollo
npm run dev
```
> La aplicación estará disponible en **`http://localhost:3000`**.

---

## 🔐 Variables de entorno

Crea un archivo `.env` en la raíz. **(Asegúrate de que esté en tu `.gitignore`)**

```env
# Conexión a MySQL (Railway u otro proveedor)
DATABASE_URL="mysql://usuario:contraseña@host:puerto/nombre_db"

# Secret para firmar los JWT de sesión (Mínimo 32 caracteres)
# Generar con: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
AUTH_SECRET="tu_secret_aqui_minimo_32_caracteres"
```

---

## 🚀 Deploy en Vercel

1. **Sube tu código** a GitHub.
2. **Importa** el repositorio en [Vercel](https://vercel.com/new). (El framework Next.js se detecta automáticamente).
3. **Configura** las variables de entorno en *Settings → Environment Variables* (`DATABASE_URL` y `AUTH_SECRET`).
4. **Despliega**. Vercel ejecutará `prisma generate && next build` automáticamente.

> ⚠️ **Importante:** Las migraciones (`prisma migrate deploy`) deben ejecutarse **una sola vez** desde tu máquina local apuntando a la base de datos de producción.

---

## 🔑 Credenciales de prueba

El script de *seed* inyecta este usuario para facilitar la evaluación de la plataforma:

| 🌐 URL de Acceso | 📧 Email | 🔒 Contraseña |
|---|---|---|
| **[/login](https://sistema-gestion-de-recursos-humanos.vercel.app/login)** | `admin@rrhh.com` | `admin123` |

> ⚠️ *Cambia estas credenciales en producción actualizando el hash bcrypt en la base de datos.*

---
<div align="center">
  <small>Desarrollado con Next.js · Desplegado en Vercel · Base de datos en Railway</small>
</div>
