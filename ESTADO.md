# Estado del proyecto — Fran TV

**Versión:** 3.1.1 (2026-12-18)

RCN y Caracol se reproducen en el mismo espacio de Fran TV con el reproductor integrado de las señales digitales oficiales. La programación puede diferir de la TDT. El botón alterna entre emisión, directo por canal y HLS. Los dos enlaces HLS de respaldo devolvieron 403 en la comprobación remota. No se abren apps externas. Mantener las equivalencias de antiguos favoritos. Verificar las emisiones en las pestañas de directos de ambas cadenas cuando cambien de identificador. Pruebas con node --test tests/*.mjs.
 
## Hecho en 3.0.0
- Rediseño completo estilo app de iPhone: barra de pestañas inferior, reproductor fijo arriba, barra "En vivo", hojas inferiores con `<dialog>`, modo claro/oscuro, safe areas y diseño en dos columnas en horizontal y computadora.
- Listas separadas en `data/*.m3u` (antes estaban dentro del HTML de 500 KB); nombres con acentos corregidos; entradas con la URL pegada al nombre ahora se leen.
- Categorías traducidas al español y filtros por categoría; calidad (HD, Full HD) y avisos (No 24/7, bloqueo regional).
- Favoritos, recientes y canales/listas propios guardados en el teléfono.
- Errores de canal con Reintentar / Siguiente y tiempo límite de 20 s.
- PWA: manifest, service worker, funciona sin conexión, auto-actualización, iconos nuevos sin transparencia (mismo concepto FRAN TV).
- Librerías del catálogo Repos: Motion (animaciones), guías Modern Web Guidance y Hallmark; iconos Lucide; hls.js fijado a 1.5.20 (antes `@latest`).


Mi señal permite configurar una fuente HLS HTTPS del proveedor por canal en este navegador. No se copia a favoritos ni al botón Compartir. Los módulos y estilos llevan versión en HTML, imports y caché.
