# Backend

API REST en Java 17 con Spring Boot 3.5, arquitectura hexagonal:

| Paquete | Contenido | Depende de Spring |
|---|---|---|
| `dominio` | Agregados e invariantes: `Usuario`, `Asignacion`, `Ejercicio`, `Rutina`, `PlanAlimentacion`, `ContenidoEjercicio`. | No |
| `aplicacion` | Casos de uso y puertos: `ServicioAutenticacion`, `ServicioAlumnos`, `ServicioEjercicios`, `ServicioRutinas`, `ServicioAlimentacion`, `ServicioContenido`, `Acceso`, `Fallo`. | No |
| `infraestructura.web` | Controladores REST, `ResolutorIdentidad` (JWT → `Acceso.Identidad`) y `ManejadorErrores`. | Sí |
| `infraestructura.seguridad` | Cadena de seguridad, JWT, BCrypt, CORS, respuestas 401/403. | Sí |
| `infraestructura.persistencia` | Adaptadores JDBC y `AccesoJdbc`. | Sí |
| `infraestructura.configuracion` | Composición de servicios, propiedades y cuenta de coach. | Sí |

## Ejecutar en local

Requiere JDK 17 o superior y Maven 3.9.

```sh
cd backend
cp .env.example .env      # y cambiar los valores; JWT_SECRET: openssl rand -base64 48
mvn spring-boot:run
```

- API: <http://localhost:8080/api>
- Swagger UI: <http://localhost:8080/swagger-ui.html> (selector con los dos contratos de `api/`)
- Health check: <http://localhost:8080/actuator/health>

Sin `DB_URL` se usa H2 en memoria: los datos se pierden al reiniciar y la cuenta de coach se crea de nuevo en cada arranque.

### Variables de entorno

| Variable | Obligatoria | Ejemplo | Uso |
|---|---|---|---|
| `JWT_SECRET` | Sí | salida de `openssl rand -base64 48` | Clave HMAC de los JWT (mínimo 32 bytes). Sin ella la aplicación no arranca. |
| `JWT_DURACION` | No | `PT15M` | Vida del access token (máximo `PT1H`). |
| `CORS_ORIGINS` | No | `http://localhost:5173` | Orígenes permitidos, separados por comas. |
| `COACH_EMAIL`, `COACH_PASSWORD`, `COACH_NOMBRE` | Para la demo | `coach@gym.local` | Cuenta de coach controlada. |
| `DB_URL`, `DB_USER`, `DB_PASSWORD` | No | `jdbc:postgresql://localhost:5432/gym` | PostgreSQL; si faltan se usa H2. |
| `SPRING_PROFILES_ACTIVE=https`, `SSL_KEYSTORE`, `SSL_KEYSTORE_PASSWORD` | No | `file:/ruta/gym.p12` | TLS directo en el puerto 8443. |

`backend/.env` se carga automáticamente y está en `.gitignore`. Las variables reales del sistema tienen prioridad sobre ese archivo.

## Pruebas

```sh
cd backend
mvn test
```

- `ApiAccesoRutinasTest`: pruebas HTTP de extremo a extremo con la seguridad real (registro, login, 400, 401, 403, 404, 409, CRUD de rutinas, CORS, health check).
- `ModulosSinFrameworkTest`: ejecuta las suites sin dependencias de ambos módulos.

Pruebas rápidas sin Maven (solo dominio y aplicación):

```sh
sh backend/probar.sh
```

Sale `32 pruebas aprobadas` (alimentación y contenido) y `66 pruebas aprobadas (acceso y rutinas)`.

La colección Postman está en [`api/postman`](../api/postman). Con el backend en marcha, impórtela, ajuste `coachCorreo` y `coachClave` a sus variables `COACH_*` y ejecute el Collection Runner en orden.

## Integración del módulo de alimentación y contenido

Ya existen el bean `Acceso` (`AccesoJdbc`), la identidad por parámetro (`Acceso.Identidad` en cualquier controlador) y el manejo de `Fallo` (401/403/404/409). Falta:

1. Implementar `ServicioAlimentacion.Repositorio` y `ServicioContenido.Repositorio` con JDBC, siguiendo `RutinasJdbc` (UPDATE con `WHERE version = :esperada`) y agregar sus tablas a `schema.sql`.
2. Registrar `ServicioAlimentacion` y `ServicioContenido` en `ConfiguracionAplicacion`.
3. Escribir sus controladores según `api/openapi-alimentacion.yaml`. Las reglas de rol de `ConfiguracionSeguridad` ya cubren `/api/alumnos/{id}/planes` (COACH), `/api/alumno/planes` (ALUMNO) y `PUT`/`DELETE` (COACH).
