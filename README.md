# Sebaz · Portafolio de Sebastián Sánchez

[sebaz.online](https://sebaz.online/) reúne mis proyectos, mi experiencia y una demostración de desarrollo full stack basada en [ORBIT Audio](https://orbit-audio-sebaz.vercel.app/).

## Contenido

- La portada, las traducciones, las hojas de vida y los proyectos se configuran en `src/components/portfolio/content.ts`.
- La selección de siete trabajos y sus descripciones cortas están en `src/components/portfolio/showcase/ProjectFilmGridTA.tsx`. El catálogo completo conserva los filtros y el buscador móvil.
- La presentación de capacidades está en `src/components/portfolio/lab/FlowLab.tsx`. Tiene ediciones horizontal y vertical, audio original y subtítulos en español, inglés y portugués. Los archivos se encuentran en `public/media/orbit*`.
- La historia parte del configurador 3D de ORBIT Audio y demuestra una arquitectura de eventos, una consulta de PostgreSQL, analítica, IA y un despliegue gradual. Los datos y el despliegue son ilustrativos. La presentación empieza en silencio al entrar en pantalla. El botón «Ver en acción» la inicia con sonido.
- Tras tres segundos de reproducción visible, el video ocupa la ventana. Se puede salir con Escape, el botón de restaurar o al seguir desplazándose. La versión vertical está compuesta para 9:16.
- El retrato utiliza el modelo local de Three.js. Se muestra una imagen de respaldo cuando WebGL no está disponible. La preferencia del sistema para reducir el movimiento detiene el parpadeo y la reproducción automática del video.

## Desarrollo

El proyecto usa React, TypeScript y Vite. Requiere Node.js 22.12 o posterior.

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 5187
```

En localhost, «Visitar la landing» abre la versión local de [ORBIT Audio](https://github.com/Sebasxx44/orbit-audio). Para probar ese enlace, ejecuta el segundo proyecto en otra terminal con `npm run dev -- --host 127.0.0.1 --port 5189`.

## Verificación

```sh
npm run typecheck
npm run lint
npm run test
npm run build
npm run preview -- --host 127.0.0.1 --port 5187
```

La compilación genera la carpeta `dist`. Vercel publica la rama `main`.
