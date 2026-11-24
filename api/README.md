# Contrato API

[OpenAPI 3.0.3 de alimentación y contenido](openapi-alimentacion.yaml).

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

El contrato incluye bearerAuth, paginación, modelos, validaciones y errores 400, 401, 403, 404 y 409. Las operaciones se integran con `ServicioAlimentacion` y `ServicioContenido`. Todavía no hay adaptadores HTTP ni Swagger UI en ejecución.

La especificación global debe incorporar acceso, alumnos y rutinas. La colección Postman queda pendiente del servidor integrado y debe cubrir login, CRUD, datos inválidos, token ausente o vencido, rol incorrecto, pertenencia y conflictos. No se incluyen resultados HTTP simulados.
