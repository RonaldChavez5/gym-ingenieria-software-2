# Experiencia de usuario

[Wireframes web](../frontend/wireframes-web.svg) · [Wireframes móvil](../frontend/wireframes-movil.svg)

## Vistas

| Vista | Rol | Acciones |
|---|---|---|
| Inicio | Alumno | Abrir alimentación o rutina. |
| Mi alimentación | Alumno | Leer planes, comidas, horarios e indicaciones. |
| Crear / editar alimentación | Coach | Elegir alumno, componer comidas y porciones, guardar, cancelar o confirmar eliminación. |
| Detalle del ejercicio | Alumno | Leer instrucciones y abrir el recurso asignado. |
| Editar contenido | Coach | Indicar nombre, instrucciones, tipo, URL HTTPS y descripción. |

## Navegación

```mermaid
flowchart TD
    A[Inicio del alumno] --> B[Mi alimentación]
    A --> C[Mi rutina]
    C --> D[Detalle del ejercicio]
    B --> A
    D --> C
```

```mermaid
flowchart TD
    A[Detalle de alumno] --> B[Editar alimentación]
    B --> C{Datos válidos}
    C -->|Sí| A
    C -->|No| B
    D[Detalle de ejercicio] --> E[Editar contenido]
    E --> D
```

El inicio de sesión, listado de alumnos y pantallas completas de rutinas se integran con sus módulos. Las cinco vistas cubren alimentación y contenido, no la totalidad del MVP.

## Estados y criterios de interfaz

| Estado | Comportamiento |
|---|---|
| Carga | Mostrar progreso sin presentar datos de otro usuario. |
| Sin planes | Mostrar mensaje vacío y navegación al inicio. |
| Validación | Asociar error con campo y conservar valores ingresados. |
| Guardado | Deshabilitar envío mientras se procesa y mostrar confirmación al terminar. |
| Eliminación | Pedir confirmación mostrando el nombre del plan. |
| Sesión vencida | Solicitar iniciar sesión nuevamente. |
| Sin permiso | Mostrar acceso no autorizado, sin contenido del recurso. |
| Conflicto | Explicar que existe una versión más reciente y ofrecer recarga. |
| Recurso externo fallido | Mantener instrucciones y enlace alternativo. |

## Modelo de cliente y estilo

Un cliente web adaptable reutiliza navegación y componentes entre escritorio y móvil. Escritorio admite menú lateral y área de contenido; móvil apila los campos y conserva controles táctiles de al menos 44 px. Los wireframes usan escala de grises, tipografía sans serif, etiquetas visibles y mensajes textuales. La implementación debe admitir navegación por teclado, foco visible y descripciones accesibles para recursos multimedia. Los SVG son referencias de diseño de solo lectura; todavía no son un cliente funcional.
