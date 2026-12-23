# Libro de Alabanzas — ICJ Ministerio Multimedia

Sitio web independiente conectado con **ICJ Multimedia** mediante el Navbar, diseñado como un himnario/repertorio digital ágil para el equipo de alabanza y proyección.

## Funcionalidades principales
- **Buscador inteligente tipo libro:** búsqueda instantánea por título, fragmento de letra, autor/banda o tono.
- **Cabecera completa por alabanza:** título, autor, tono, tiempo/BPM, **enlace al video oficial en YouTube** y botón de búsqueda directa en YouTube.
- **Exportador para ProPresenter 7 (`.txt`):** convierte la letra a **MAYÚSCULAS** y separa cada estrofa con **una línea en blanco**, lista para importar o pegar en ProPresenter.
- **Sincronización con Supabase:** comparte la tabla `alabanzas` con el sitio principal de ICJ Multimedia.

## Instalación local
```bash
npm install
npm run dev
```

## Columna opcional en Supabase para video oficial de YouTube
Para guardar el enlace oficial de YouTube en la nube, ejecuta una vez en el **SQL Editor** de Supabase:
```sql
ALTER TABLE alabanzas ADD COLUMN IF NOT EXISTS youtube_url text;
```

## Despliegue en Vercel
1. Mueve esta carpeta `ICJ_Alabanzas` a su propio repositorio en GitHub.
2. Impórtala en Vercel (Framework Preset: **Vite**).
3. Configura `VITE_MULTIMEDIA_URL` en las variables de entorno de Vercel con la URL de tu sitio principal de ICJ Multimedia.
