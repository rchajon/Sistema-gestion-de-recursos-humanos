# Gestión de colaboradores

Sistema de recursos humanos para llevar colaboradores y las empresas en las que trabajan, con registro público y reportes en PDF y Excel.

**[Ver la demostración](https://sistema-gestion-de-recursos-humanos.vercel.app/login)**: se entra con un botón, sin contraseña. Permite ver, buscar y descargar; los cambios no se guardan.

![Colaboradores](docs/capturas/colaboradores.webp)

|  |  |
| --- | --- |
| ![Empresas](docs/capturas/empresas.webp) | ![En el teléfono](docs/capturas/telefono.webp) |

**Hecho con** Next.js 16, React 19, TypeScript, Prisma, MySQL y Tailwind CSS. Publicado en Vercel con la base en Railway.

Las personas y empresas de las capturas son inventadas.

## Qué hace

- **Colaboradores** que pueden pertenecer a varias empresas, cada una con su fecha de ingreso.
- **Empresas** ubicadas por país, departamento y municipio, con listas que dependen una de otra.
- **Registro público** para que cada colaborador se inscriba solo.
- **Reportes** de cualquier tabla en PDF y Excel.
- **Validaciones** de mayoría de edad, teléfonos con código de país y fechas de ingreso.

## Seguridad

| Riesgo | Cómo se evita |
| --- | --- |
| Llamar a una acción sin pasar por el panel | Todas las que guardan se crean con [`lib/acciones.ts`](lib/acciones.ts), que revisa la sesión antes de tocar la base. Una prueba recorre todas las acciones y falla si alguna se la salta |
| Probar contraseñas en serie | Cinco intentos por dirección IP cada 15 minutos |
| Averiguar qué correos tienen cuenta | La respuesta es la misma y tarda lo mismo, exista o no el correo |
| Robar la sesión desde un script | El token va en una cookie `HttpOnly` y vence en 8 horas |
| Exponer datos personales en la demostración | Teléfono, correo y fecha de nacimiento salen del servidor ya ocultos |
| Un enlace que después de entrar manda a otro sitio | Solo se aceptan rutas de esta aplicación |

## Cómo probarlo

Necesitas [Node.js 22](https://nodejs.org) o posterior y una base MySQL 8.

```bash
git clone https://github.com/rchajon/Sistema-gestion-de-recursos-humanos.git
cd Sistema-gestion-de-recursos-humanos
npm install
cp .env.example .env          # en Windows: copy .env.example .env
```

Llena el `.env`: la conexión, un `AUTH_SECRET` propio y el correo y la contraseña del primer administrador. Después:

```bash
npx prisma migrate deploy     # crea las tablas
npx prisma db seed            # administrador, departamentos, municipios y ejemplos
npm run dev                   # http://localhost:3000
```

La contraseña se cambia desde el menú, en **Cambiar contraseña**. Con `DEMO_PUBLICA=1` el inicio de sesión ofrece la demostración.

## Pruebas

```bash
npm test
```

Cubren permisos, fechas, validaciones y rutas. GitHub Actions las corre con cada cambio y además aplica las migraciones y los datos de ejemplo en un MySQL vacío.

## Cómo está organizado

```text
app/(admin)/     páginas del panel
app/(public)/    inicio de sesión y registro
actions/         acciones que guardan
components/      formularios, tabla con búsqueda y piezas reutilizables
lib/             sesión, permisos, consultas y fechas
schemas/         validaciones que comparten el formulario y el servidor
prisma/          modelo, migraciones y datos de ejemplo
tests/
```

```mermaid
erDiagram
    PAIS ||--o{ DEPARTAMENTO : tiene
    DEPARTAMENTO ||--o{ MUNICIPIO : tiene
    MUNICIPIO ||--o{ EMPRESA : ubica
    EMPRESA ||--o{ EMPRESA_COLABORADOR : contrata
    COLABORADOR ||--o{ EMPRESA_COLABORADOR : "trabaja en"
```

El [diagrama completo](docs/modelo-de-datos.png) muestra todos los campos.

## Qué le falta

- **Recuperar la contraseña por correo.**
- **Varios administradores con permisos distintos.** Hoy todos pueden lo mismo.
- **Contar los intentos en un lugar común.** Ahora cada instancia de Vercel lleva su propia cuenta; con Redis sería una sola.
- **Buscar y paginar en la base.** Las tablas se traen completas, lo que alcanza para cientos de registros pero no para miles.

---

Hecho por [Brandon Chajón](https://github.com/rchajon) en abril de 2026. En diciembre de 2026 cerré los permisos de las acciones, corregí las fechas y agregué la demostración y las pruebas.
