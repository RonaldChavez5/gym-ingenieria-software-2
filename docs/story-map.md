# Story map

| Actividad | MVP del semestre | Evolución posterior |
|---|---|---|
| Acceder | HU01: registro de alumno; HU02: inicio de sesión y roles. | Recuperación de acceso, refresh token. |
| Gestionar alumnos | HU03: asignación coach–alumno, lista, detalle y revocación. | Invitación por código, seguimiento de progreso. |
| Organizar entrenamiento | HU04: asignar y mantener rutinas; HU05: consultar mi rutina. | Historial de entrenamiento. |
| Explicar ejercicios | HU09: instrucciones y referencia HTTPS. | Carga directa de archivos. |
| Organizar alimentación | HU06: asignar; HU07: editar y eliminar. | Historial de cambios. |
| Consultar indicaciones | HU08: alimentación; HU10: ejercicio asignado. | Recordatorios. |

## Versiones

| Versión | Resultado |
|---|---|
| Prototipo 1 | Requisitos, wireframes web/móvil, diseño, API segura y CRUD de rutinas y alimentación. |
| Prototipo 2 | Integración de clientes con autenticación y operaciones del MVP. |
| Prototipos 3 y 4 | Verificación integral, calidad, correcciones y entrega del MVP. |

## Estimación y seguimiento

| Historia | Estimación del equipo | Aspectos para discutir |
|---|---|---|
| HU01 | Pendiente | Política de clave, correo duplicado y rol forzado. |
| HU02 | Pendiente | Duración del token, 401 frente a 403, mensaje único de error. |
| HU03 | Pendiente | Asignación por correo, conflicto con otro coach y revocación. |
| HU04 | Pendiente | Catálogo de ejercicios, invariantes, versión; dividir si supera 8 puntos. |
| HU05 | Pendiente | Endpoint exclusivo del alumno, estado vacío y orden de ejercicios. |
| HU06 | Pendiente | Composición de comidas, validación y asignación. |
| HU07 | Pendiente | Edición, eliminación y conflictos concurrentes. |
| HU08 | Pendiente | Paginación, estado vacío y permisos. |
| HU09 | Pendiente | Propiedad del ejercicio y validación de enlaces. |
| HU10 | Pendiente | Asignación de rutina y fallos del recurso externo. |

Usar Planning Poker con 1, 2, 3, 5, 8 y 13 puntos: presentar la historia, votar de forma independiente, discutir extremos y repetir hasta acordar. Registrar en GitHub Projects la estimación acordada, responsable, versión y estado: Pendiente, En curso, En revisión o Terminado. El [tablero Gym · Prototipo 1](https://github.com/users/RonaldChavez5/projects/2) contiene HU01–HU10, con responsable y versión en cada tarjeta. Las historias permanecen en curso hasta la revisión e integración. Los puntos siguen pendientes de la sesión conjunta; los valores no representan horas.
