# Gym · Ingeniería de Software II

Aplicación para que un coach gestione sus alumnos, asigne rutinas y planes de alimentación, y comparta imágenes o enlaces a videos de ejercicios. Cada alumno consulta únicamente su contenido asignado.

## Estado inicial

Repositorio preparado para comenzar el Prototipo 1. **Todavía no contiene un backend ejecutable, autenticación implementada ni pruebas que hayan pasado.** La guía exige requisitos, wireframes web/móvil, diseño y una API segura funcionando.

## Equipo y responsabilidades

| Responsable | Trabajo principal |
| --- | --- |
| Integrante 1 (nombre pendiente) | Acceso, JWT, rutinas, arquitectura, configuración y pruebas de su módulo. |
| Integrante 2 (nombre pendiente) | Alimentación, contenido de ejercicios, DDD, integración de OpenAPI, Postman y documento. |
| Ambos | Definir MVP, estimar historias, acordar contratos, revisar pull requests y preparar sustentación. |

Consultar [División del trabajo](Division_trabajo_Gym_Prototipo1.pdf) y [guía de contribución](CONTRIBUTING.md).

## Alcance propuesto

- Roles: coach y alumno.
- CRUD de rutinas y planes de alimentación.
- Registro de alumnos y login con JWT de vida corta; hash de contraseñas.
- Control de acceso por rol y por pertenencia: un coach administra sus alumnos; un alumno solo consulta sus planes.
- Imágenes/videos mediante enlaces para el primer alcance.
- Un endpoint exclusivo por rol, errores 400/401/403 y pruebas automáticas Postman.

## Organización

- `backend/`: implementación de la API, pendiente de iniciar.
- `frontend/`: cliente y referencias de wireframes web/móvil.
- `docs/`: requisitos, arquitectura, DDD y documento de entrega.
- `api/`: especificación OpenAPI y colección Postman.

## Primeros pasos

```bash
git clone https://github.com/RonaldChavez5/gym-ingenieria-software-2.git
cd gym-ingenieria-software-2
git switch -c feature/descripcion-de-la-tarea
```

1. Completar nombres y acordar qué integrante asume cada parte.
2. Confirmar tecnologías. La guía recomienda Java 17+, Spring Boot, Spring Security y PostgreSQL o H2; la decisión está pendiente.
3. Definir al menos 10 historias INVEST con 2 criterios Given–When–Then cada una, incluyendo error/permisos.
4. Crear story map, marcar MVP, estimar con Fibonacci y organizar GitHub Projects.
5. Acordar entidades, rutas y formato de errores antes de desarrollar los módulos.
6. Abrir pull requests y solicitar revisión al compañero.

## Ejecución y configuración

No hay comandos de ejecución disponibles todavía. Quien inicialice el backend debe añadir las versiones exactas, dependencias, comandos de compilación, ejecución y pruebas, y las variables realmente utilizadas.

Variables previstas (nombres por confirmar): `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET` y `CORS_ALLOWED_ORIGINS`. Usar valores locales propios; jamás subir secretos ni archivos `.env`. No incluir un secreto JWT predeterminado en el código.

## Enlaces de entrega pendientes

- Wireframes web/móvil (solo lectura): pendiente.
- Swagger UI / OpenAPI: pendiente.
- GitHub Projects: pendiente de crear.
- Documento final del Prototipo 1: pendiente.

## Antes de entregar

Consultar [lista de verificación](docs/README.md). Dar acceso al profesor según la guía y confirmar que el equipo de dos personas está autorizado. La API externa es una bonificación opcional y queda fuera del alcance inicial.
