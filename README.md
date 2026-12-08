# UrbanFix · Civic Technology

**Plataforma de gestión inteligente de infraestructura urbana para Morelia, Michoacán, México.**

UrbanFix conecta a los ciudadanos con el Ayuntamiento de Morelia mediante un ecosistema unificado (aplicación móvil ciudadana, servidor de sincronización en tiempo real y panel administrativo web) con identidad institucional inspirada en la arquitectura de Morelia (*Verde petróleo `#253B36`*, *Cantera `#A85E50`* y *Marfil `#F5F4F0`*).

---

## Funcionalidades Principales

### 1. Aplicación Móvil Ciudadana (`mobile/` — Flutter / Android)
- **Autenticación ciudadana:** Registro e inicio de sesión con contraseñas cifradas y sesión persistente para vincular cada reporte con su autor.
- **Evidencia fotográfica real:** Captura directa desde la cámara del dispositivo o selección desde la galería (`image_picker`), con envío en vivo al panel administrativo.
- **Ubicación precisa (GPS + Mapa interactivo):**
  - Detección automática por GPS y geocodificación inversa (`geolocator` + `geocoding`).
  - **Selector interactivo en mapa estilo Uber** (`flutter_map` + `latlong2`) con pin central fijo, vista de **Calles** y **Satélite HD**, ideal para reportar desde casa con precisión exacta.
- **Categorías urbanas:** Baches, Luminarias, Fugas de agua potable, Semáforos, Basura/escombros y **Otro Problema**.
- **Detección inteligente de duplicados (<35 m):** Fórmula de Haversine que detecta reportes cercanos y permite sumar apoyo ciudadano (`+1`).
- **Seguimiento en 5 etapas:** *Recibido → Validado → Asignado → En atención → Resuelto*.
- **Configuración de servidor en red local:** IP configurable y persistente desde el Login o el Perfil.

### 2. Panel Administrativo Web (`admin/` — React 19 + Vite + Leaflet)
- **Dashboard ejecutivo:** Indicadores compactos (*Total, Pendientes, En atención, Resueltos, Críticas*), mapa integrado, actividad por categoría e incidencias recientes con autor visible.
- **Mapa operativo de Morelia:** Mapas institucionales sin API key (*Esri Light Gray Canvas*, *OpenStreetMap* y *Esri Satélite HD*), **agrupación espacial de marcadores por zoom**, filtros de estado/categoría y panel de inspección.
- **Gestión completa (9 módulos):** *Dashboard*, *Mapa operativo*, *Incidencias* (tabla con búsqueda, filtros, ordenamiento y paginación), *Tablero de despacho (Kanban)*, *Cuadrillas de campo*, *Dependencias municipales*, *Métricas y analíticas*, *Ciudadanos* y *Configuración* (incluye selector de tema claro/oscuro e IP local de conexión).
- **Notificaciones en vivo:** Recepción instantánea por Server-Sent Events (SSE) al crearse un reporte o registrarse un ciudadano.

### 3. Servidor en Vivo y Esquema Geoespacial (`server/` y `supabase/`)
- **`server/`:** Microservicio ligero en Node.js nativo (`puerto 3001`) con API REST, canal en vivo SSE, autenticación con `crypto.scryptSync`, detección automática de IPs Wi-Fi locales y persistencia en JSON.
- **`supabase/`:** Esquema PostgreSQL + PostGIS (`schema.sql` y `seed.sql`) preparado para despliegue en la nube con índice espacial `GIST` y función RPC `find_nearby_reports`.

---

## Estructura del Repositorio

```text
UrbanFix/
├── admin/          # Panel Administrativo Web (React + Vite + Leaflet)
├── mobile/         # Aplicación Móvil Ciudadana (Flutter / Android APK)
├── server/         # Servidor REST + SSE en vivo y autenticación (Node.js)
├── supabase/       # Esquema SQL + PostGIS para despliegue en la nube
├── docs/           # Documentación técnica y arquitectura
└── iniciar.bat     # Lanzador rápido para Windows (Servidor + Panel Web)
```

---

## Ejecución Rápida (Windows)

1. **Iniciar Servidor en Vivo y Panel Web:**
   Ejecuta `iniciar.bat` (doble clic). Esto inicia:
   - Servidor REST/SSE en `http://localhost:3001` (mostrando tu IP Wi-Fi local en consola).
   - Panel Administrativo Web en `http://localhost:5173`.

2. **Ejecutar o Compilar la App Móvil:**
   ```powershell
   cd mobile
   flutter pub get
   flutter run -d chrome          # Vista web
   flutter build apk --release    # Generar APK para Android
   ```

3. **Conectar tu celular Android por Wi-Fi:**
   Asegúrate de que tu celular y laptop estén en la misma red (o usa Hotspot del celular), copia la IP mostrada en `iniciar.bat` o en la pestaña **Configuración** del panel web (ej. `192.168.1.95:3001`) e ingrésala en el apartado **Servidor** dentro de la app.

---

## Nota sobre el Entorno
Esta instancia opera actualmente como un **entorno demostrativo** diseñado para la gestión de infraestructura urbana del Ayuntamiento de Morelia, Michoacán. Las integraciones productivas con sistemas municipales externos pueden habilitarse posteriormente mediante el esquema Supabase incluido.
