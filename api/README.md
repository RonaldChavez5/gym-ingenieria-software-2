# Contrato API

Swagger UI en ejecución: <http://localhost:8080/swagger-ui.html>.

| Contrato | Responsable | Estado |
|---|---|---|
| [Acceso, alumnos, ejercicios y rutinas](openapi-acceso-rutinas.yaml) | Integrante 1 | Implementado y probado. |
| [Alimentación y contenido](openapi-alimentacion.yaml) | Integrante 2 | Servicios listos; adaptadores HTTP pendientes. |

Ambos son OpenAPI 3.0.3 válidos (verificados con `openapi-spec-validator`), comparten `bearerAuth`, el esquema `Error` y las respuestas 400, 401, 403, 404 y 409. La consolidación en un único `openapi.yaml` queda a cargo del integrante 2.

## Acceso, alumnos y rutinas

| Método | Ruta relativa a /api | Rol |
|---|---|---|
| POST | /auth/registro | Público (crea ALUMNO) |
| POST | /auth/login | Público |
| GET | /auth/yo | COACH o ALUMNO |
| GET | /alumnos | COACH |
| POST | /alumnos/asignaciones | COACH |
| GET | /alumnos/{alumnoId} | COACH |
| DELETE | /alumnos/{alumnoId}/asignacion | COACH |
| POST | /ejercicios | COACH |
| GET | /ejercicios | COACH |
| GET | /ejercicios/{ejercicioId} | COACH dueño o ALUMNO con el ejercicio en su rutina |
| POST | /alumnos/{alumnoId}/rutinas | COACH |
| GET | /alumnos/{alumnoId}/rutinas | COACH |
| GET | /alumno/rutinas | ALUMNO (exclusivo) |
| GET | /rutinas/{rutinaId} | COACH o ALUMNO autorizado |
| PUT | /rutinas/{rutinaId} | COACH |
| DELETE | /rutinas/{rutinaId}?version= | COACH |

## Alimentación y contenido

| Método | Ruta relativa a /api | Rol |
|---|---|---|
| POST | /alumnos/{alumnoId}/planes | COACH |
| GET | /alumnos/{alumnoId}/planes | COACH |
| GET | /alumno/planes | ALUMNO |
| GET | /planes/{planId} | COACH o ALUMNO autorizado |
| PUT | /planes/{planId} | COACH |
| DELETE | /planes/{planId} | COACH |
| GET | /ejercicios/{ejercicioId}/contenido | COACH o ALUMNO autorizado |
| PUT | /ejercicios/{ejercicioId}/contenido | COACH |

## Postman

[`postman/gym-acceso-rutinas.postman_collection.json`](postman/gym-acceso-rutinas.postman_collection.json): 39 peticiones con pruebas automáticas en cuatro carpetas (Acceso, Alumnos, Ejercicios, Rutinas). Cubre login, CRUD de rutinas, 400, 401 (sin token y token alterado), 403 (rol y pertenencia), 404 y 409.

1. Arrancar el backend (ver [backend](../backend/README.md)).
2. Importar la colección y ajustar `coachCorreo` y `coachClave` a `COACH_EMAIL` y `COACH_PASSWORD`.
3. Ejecutar el Collection Runner en orden; cada corrida registra un alumno nuevo, así que puede repetirse.

Las pruebas de alimentación se agregarán a la colección cuando existan sus controladores.
