# Conectar la aplicación con MySQL en XAMPP

## Base de datos

1. Inicia **MySQL** en el panel de XAMPP y abre phpMyAdmin.
2. Selecciona la base `ropa`. Si aún no tienes sus tablas, importa `database/schema.sql`.
3. La base conserva exactamente dos tablas: `producto` y `fabricante`. Los pedidos se envían a Formspree y no se guardan en MySQL.

## Configurar y ejecutar la API

1. Copia `backend/.env.example` como `backend/.env`.
2. Abre `backend/.env` y confirma el usuario, contraseña y puerto de MySQL. La configuración de ejemplo usa el usuario habitual `root` de XAMPP y contraseña vacía; cámbiala si configuraste otra.
3. En una terminal, inicia el frontend y la API juntos:

   ```powershell
   Set-Location C:\Users\Admin\Desktop\mipaguinaweb\frontend
   npm install
   npm run dev
   ```

   El comando inicia la API de `backend` y el servidor Vite. Si necesitas iniciar
   solo el frontend, usa `npm run dev:frontend`.

El frontend reenvía `/api` a la API local. Puedes verificar la conexión abriendo
`http://127.0.0.1:3001/api/health`; debe responder
`{"status":"ok","database":"connected"}`.

La contraseña vive únicamente en `backend/.env`; nunca la escribas en componentes React ni la compartas en el chat.
