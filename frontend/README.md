# Cliente

Referencias de diseño de solo lectura (abrir los SVG en el navegador).

| Módulo | Web (960 px) | Móvil (390 px) | Pantallas |
|---|---|---|---|
| Acceso, alumnos y rutinas | [Web](wireframes-acceso-rutinas-web.svg) | [Móvil](wireframes-acceso-rutinas-movil.svg) | Registro, inicio de sesión, mis alumnos, detalle de alumno, crear/editar rutina y mi rutina. |
| Alimentación y contenido | [Web](wireframes-web.svg) | [Móvil](wireframes-movil.svg) | Inicio del alumno, consulta de alimentación, edición del plan, detalle del ejercicio y edición de contenido. |

## Recorridos

```mermaid
flowchart TD
    R[Registro] --> L[Iniciar sesión]
    L -->|rol COACH| MA[Mis alumnos]
    L -->|rol ALUMNO| IA[Inicio del alumno]
    MA --> DA[Detalle de alumno]
    DA --> ER[Crear / editar rutina]
    ER -->|guardado| DA
    ER -->|409| ER
    DA --> EA[Editar alimentación]
    IA --> MR[Mi rutina]
    IA --> MAl[Mi alimentación]
    MR --> DE[Detalle del ejercicio]
```

Cualquier pantalla con sesión vencida (401) vuelve a «Iniciar sesión»; un 403 muestra «Acceso no autorizado» sin datos del recurso. Navegación, estados y modelo de cliente: [experiencia de usuario](../docs/experiencia-usuario.md) y [arquitectura](../docs/arquitectura.md#modelo-de-cliente-web-adaptable-instalable-pwa).

El enlace de solo lectura del entregable puede ser el de estos archivos en GitHub o un tablero de Figma o Penpot que los importe.
