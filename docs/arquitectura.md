# Arquitectura y diseño

## Componentes

```mermaid
flowchart LR
    subgraph Clientes
        W[Cliente web<br/>SPA adaptable · MVVM]
        M[Cliente móvil<br/>PWA instalable · MVVM]
    end
    subgraph Backend[Backend Spring Boot · hexagonal]
        direction TB
        S[Seguridad<br/>JWT · roles · CORS]
        C[Adaptadores web<br/>controladores REST]
        A[Aplicación<br/>casos de uso y puertos]
        D[Dominio<br/>agregados e invariantes]
        P[Adaptadores de persistencia<br/>JDBC · AccesoJdbc]
        S --> C --> A --> D
        A -. puertos .-> P
    end
    DB[(PostgreSQL<br/>H2 en desarrollo)]
    W -- HTTPS · JSON · Bearer --> S
    M -- HTTPS · JSON · Bearer --> S
    P --> DB
```

| Parte | Estilo | Justificación |
|---|---|---|
| Sistema | Cliente-servidor con API REST sin estado | Un solo backend atiende web y móvil con el mismo contrato OpenAPI. Al no guardar sesión en el servidor, el JWT permite agregar réplicas detrás de un balanceador. |
| Backend | Hexagonal (puertos y adaptadores) | `dominio` y `aplicacion` son Java puro: no importan Spring ni JDBC, así que se prueban en milisegundos con `probar.sh`. Spring, JDBC y JWT viven en `infraestructura` como adaptadores intercambiables (H2 o PostgreSQL, por ejemplo, sin tocar reglas). Es la misma decisión que ya tomó el módulo de alimentación, así que ambos módulos se integran sin traducciones. |
| Backend, organización interna | Capas dentro del hexágono | Controladores → casos de uso → dominio → repositorios, como pide la guía. Las dependencias apuntan hacia el dominio. |
| Clientes web y móvil | MVVM | La vista se enlaza a un ViewModel que expone estados (cargando, vacío, error 400, 401, 403, 409) y llama a la API. Así se reutiliza la lógica de presentación entre escritorio y móvil, y los estados de interfaz definidos en [experiencia de usuario](experiencia-usuario.md) quedan en un solo lugar. |

### Modelo de cliente: web adaptable instalable (PWA)

Se elige un solo cliente web adaptable que se instala como PWA en el teléfono, en vez de una app nativa o híbrida. Con los criterios vistos en clase:

| Criterio | Evaluación |
|---|---|
| Funcionalidades del dispositivo | El MVP solo necesita formularios, listas y abrir enlaces de imagen o video; no usa cámara, sensores ni Bluetooth. |
| Costo y tiempo | Un equipo de dos personas mantiene un solo código para escritorio y móvil, en vez de dos o tres. |
| Distribución | Se publica por URL sin tiendas de aplicaciones; el coach comparte el enlace con sus alumnos. |
| Rendimiento | Las pantallas son de consulta y formularios ligeros; el rendimiento web es suficiente. |
| Experiencia | Diseño adaptable (menú lateral en escritorio, barra inferior en móvil, controles táctiles de al menos 44 px), como muestran los wireframes. |

Riesgo aceptado: sin acceso sin conexión en el MVP. La PWA puede agregar caché de la última rutina consultada en el Prototipo 3.

## Seguridad de la API

| Requisito | Implementación |
|---|---|
| Registro e inicio de sesión | `POST /api/auth/registro` (siempre ALUMNO) y `POST /api/auth/login`. |
| Access token de vida corta | JWT HS256 de 15 minutos con `iss`, `sub` (id), `iat`, `exp` y `rol`. Se valida firma, emisor y vencimiento (`ConfiguracionJwt`). |
| Contraseñas | BCrypt con costo 12 (`CifradorBCrypt`). El login compara contra un hash señuelo cuando el correo no existe, para no revelar por tiempo de respuesta qué correos están registrados. |
| 401 frente a 403 | `RespuestasSeguridad` responde 401 cuando no hay token válido y 403 cuando el rol o la pertenencia no alcanzan, siempre con el formato `{codigo, mensaje, campos}`. |
| Roles exclusivos | `/api/alumno/**` solo ALUMNO; `/api/alumnos/**`, la creación de ejercicios y todo `PUT` o `DELETE`, solo COACH. |
| Secretos | `JWT_SECRET`, credenciales de base de datos y cuenta de coach se leen de variables de entorno o de `backend/.env` (ignorado por git). La aplicación **no arranca** si `JWT_SECRET` falta o tiene menos de 32 bytes. |
| Validación | Bean Validation en los DTO, invariantes en el dominio y rechazo de campos desconocidos (`additionalProperties: false`). |
| Errores | `ManejadorErrores` traduce todas las excepciones a `{codigo, mensaje, campos}` sin trazas; el resto queda en el log del servidor. |
| CORS | Solo los orígenes de `CORS_ORIGINS`, métodos GET/POST/PUT/DELETE y cabeceras `Authorization` y `Content-Type`; sin credenciales de navegador. |

### HTTPS y TLS

El backend todavía no está desplegado. La configuración prevista para el entorno final es la siguiente:

1. **Proxy inverso con TLS (recomendada).** Caddy o Nginx en el servidor termina TLS con certificados de Let's Encrypt renovados automáticamente, redirige el puerto 80 al 443 y reenvía a Spring por `localhost:8080`. El puerto 8080 no se expone a internet. Spring respeta `X-Forwarded-Proto` (`server.forward-headers-strategy=framework`).
2. **TLS directo en Spring.** El perfil `https` (`SPRING_PROFILES_ACTIVE=https`) activa `server.ssl` con un almacén PKCS12 tomado de `SSL_KEYSTORE`, solo TLS 1.2 y 1.3, y el servidor escucha solo por HTTPS en el puerto 8443.

En ambos casos se mantiene HSTS, que Spring Security agrega en respuestas seguras.

## Modelo de dominio de acceso y entrenamiento

Complementa el [glosario y context map](dominio.md). Los contextos **Identidad y acceso**, **Seguimiento** y **Entrenamiento** de ese mapa se implementan en este módulo. El puerto `Acceso` que consumen alimentación y contenido lo implementa `AccesoJdbc` sobre las tablas reales.

Términos adicionales del lenguaje ubicuo: **Prescripción** (series, repeticiones y descanso de un ejercicio dentro de una rutina), **Día de entrenamiento** (lunes a domingo), **Catálogo** (ejercicios propios del coach), **Token de acceso** (credencial de vida corta que acredita identidad y rol).

### Agregado Rutina

```mermaid
classDiagram
    class Rutina {
        <<raíz del agregado>>
        UUID id
        UUID coachId
        UUID alumnoId
        String nombre
        String objetivo
        Set~Dia~ dias
        long version
        reemplazar(nombre, objetivo, dias, ejercicios) Rutina
        incluye(ejercicioId) boolean
    }
    class EjercicioRutina {
        <<entidad>>
        UUID id
        UUID ejercicioId
        String notas
    }
    class Prescripcion {
        <<value object>>
        int series
        int repeticiones
        int descansoSegundos
    }
    class Dia {
        <<enumeración>>
        LUNES … DOMINGO
    }
    class Ejercicio {
        <<raíz · otro agregado>>
        UUID id
        UUID coachId
        String nombre
        GrupoMuscular grupo
    }
    Rutina "1" *-- "1..20" EjercicioRutina
    EjercicioRutina "1" *-- "1" Prescripcion
    Rutina ..> Dia
    EjercicioRutina ..> Ejercicio : referencia por id
```

- **Raíz:** `Rutina`. Es el único punto de entrada. `EjercicioRutina` no se consulta ni se guarda por separado; `RutinasJdbc` reemplaza los ítems junto con la raíz en una transacción.
- **Entidad:** `EjercicioRutina`, identificada por UUID dentro de la rutina. Su posición en la lista es el orden de ejecución.
- **Value objects:** `Prescripcion` (inmutable, igualdad por valor) y `Dia`.
- **Referencia a otro agregado:** `Ejercicio` se referencia solo por id (no se embebe), porque pertenece al catálogo del coach y tiene su propio ciclo de vida. Su contenido multimedia es el agregado `ContenidoEjercicio` del módulo de contenido, con el mismo id.
- **Invariantes:**
  - id, coach y alumno se conservan siempre, y coach ≠ alumno;
  - nombre de 1–100 caracteres y objetivo de hasta 500;
  - entre 1 y 7 días;
  - entre 1 y 20 ejercicios, sin identificadores repetidos y sin repetir el mismo ejercicio;
  - series 1–10, repeticiones 1–100, descanso 0–600 s y notas de hasta 300 caracteres;
  - versión ≥ 0, que aumenta en 1 en cada reemplazo;
  - todo ejercicio pertenece al coach de la rutina (lo garantiza `ServicioRutinas` con el puerto `Acceso`, porque requiere consultar otro agregado).

## Clases de dominio y aplicación

```mermaid
classDiagram
    direction LR
    class Usuario {
        <<record>>
        UUID id
        String nombre
        String correo
        String hashClave
        Rol rol
        Instant creado
        normalizarCorreo(correo)$ String
        validarClave(clave)$ void
    }
    class Asignacion {
        <<record>>
        UUID alumnoId
        UUID coachId
        Instant desde
    }
    class ServicioAutenticacion {
        registrarAlumno(nombre, correo, clave) Usuario
        asegurarCoach(nombre, correo, clave) Usuario
        iniciarSesion(correo, clave) Sesion
        perfil(identidad) Usuario
    }
    class ServicioAlumnos {
        asignar(identidad, correo) Resultado
        listar(identidad, offset, limite) List
        consultar(identidad, alumnoId) AlumnoAsignado
        revocar(identidad, alumnoId) void
    }
    class ServicioEjercicios {
        crear(identidad, nombre, grupo) Ejercicio
        listar(identidad, offset, limite) List
        consultar(identidad, id) Ejercicio
    }
    class ServicioRutinas {
        crear(identidad, alumnoId, datos) Rutina
        consultar(identidad, id) Rutina
        listar(identidad, alumnoId, offset, limite) List
        listarMias(identidad, offset, limite) List
        actualizar(identidad, id, version, datos) Rutina
        eliminar(identidad, id, version) void
    }
    class Acceso {
        <<interface · puerto>>
        alumnoAsignado(coachId, alumnoId) boolean
        ejercicioDelCoach(coachId, ejercicioId) boolean
        ejercicioAsignado(alumnoId, ejercicioId) boolean
    }
    class Usuarios
    <<interface>> Usuarios
    class Claves
    <<interface>> Claves
    class Tokens
    <<interface>> Tokens
    class RepositorioRutinas
    <<interface>> RepositorioRutinas
    class AccesoJdbc
    <<adaptador>> AccesoJdbc
    class CifradorBCrypt
    <<adaptador>> CifradorBCrypt
    class EmisorTokensJwt
    <<adaptador>> EmisorTokensJwt
    class RutinasJdbc
    <<adaptador>> RutinasJdbc
    class UsuariosJdbc
    <<adaptador>> UsuariosJdbc

    ServicioAutenticacion --> Usuarios
    ServicioAutenticacion --> Claves
    ServicioAutenticacion --> Tokens
    ServicioAutenticacion ..> Usuario
    ServicioAlumnos ..> Asignacion
    ServicioRutinas --> RepositorioRutinas
    ServicioRutinas --> Acceso
    ServicioEjercicios --> Acceso
    ServicioAlimentacion --> Acceso
    ServicioContenido --> Acceso
    AccesoJdbc ..|> Acceso
    CifradorBCrypt ..|> Claves
    EmisorTokensJwt ..|> Tokens
    UsuariosJdbc ..|> Usuarios
    RutinasJdbc ..|> RepositorioRutinas
```

`RepositorioRutinas` es `ServicioRutinas.Repositorio` en el código. Cada servicio declara sus puertos como interfaces anidadas, igual que en alimentación.

## SOLID

| Principio | Dónde se aplica |
|---|---|
| Responsabilidad única | `Rutina` valida su estructura; `ServicioRutinas` coordina permisos y persistencia; `RutinasControlador` traduce HTTP; `RutinasJdbc` solo guarda; `ManejadorErrores` solo traduce errores. |
| Abierto/cerrado | Cambiar BCrypt por Argon2 es una nueva clase que implemente `Claves`; pasar de H2 a PostgreSQL solo cambia `DB_URL`. Ninguna regla de negocio se modifica. |
| Sustitución de Liskov | Las implementaciones en memoria de las pruebas y las JDBC cumplen el mismo contrato (`false` ante versión distinta, filtro antes de paginar), por eso las mismas reglas funcionan con ambas. |
| Segregación de interfaces | `Claves`, `Tokens` y `Usuarios` son puertos separados de una o dos operaciones; `ServicioRutinas` no depende de nada de autenticación, solo de `Acceso` y de su repositorio. |
| Inversión de dependencias | Los servicios reciben interfaces por constructor (`ConfiguracionAplicacion` los compone). El dominio no importa Spring, JDBC ni JWT. |

## Patrón GoF: Adapter

**Problema real.** Las reglas de autorización de cuatro servicios (rutinas, ejercicios, alimentación y contenido) necesitan responder «¿este coach tiene asignado a este alumno?» o «¿este ejercicio está en una rutina del alumno?». Esa información vive en tablas relacionales (`asignaciones`, `ejercicios`, `rutinas`, `rutina_ejercicios`) y la identidad llega como un `Jwt` de Spring Security. Si los servicios consultaran SQL o `Jwt` directamente, el dominio quedaría acoplado al framework y a la base de datos, y alimentación tendría que conocer las tablas de entrenamiento (rompiendo el context map).

**Solución.** Dos adaptadores convierten interfaces incompatibles en las que esperan los servicios:

| Rol en el patrón | Clase |
|---|---|
| Target (interfaz que espera el cliente) | `Acceso` y `Acceso.Identidad` |
| Client | `ServicioRutinas`, `ServicioEjercicios`, `ServicioAlimentacion`, `ServicioContenido` |
| Adaptee | Tablas relacionales vía `JdbcClient`; `JwtAuthenticationToken` de Spring Security |
| Adapter | `AccesoJdbc` (consultas SQL → `boolean` de pertenencia); `ResolutorIdentidad` (`Jwt` → `Acceso.Identidad`) |

**Resultado.** El módulo de alimentación, escrito antes que la persistencia, funciona sin cambios con datos reales. Las pruebas sustituyen el adaptador por una implementación en memoria. Si mañana la relación coach–alumno se moviera a otro servicio, solo cambiaría `AccesoJdbc`. El primer patrón del proyecto es Builder (`PlanAlimentacion.Builder`, ver [dominio](dominio.md)).

## Decisiones y riesgos

| Decisión | Motivo | Riesgo y mitigación |
|---|---|---|
| JDBC (`JdbcClient`) en vez de JPA | El control optimista exige `UPDATE … WHERE version = ?` atómico y los agregados son records inmutables; el SQL explícito es más simple de verificar que mapear records con JPA. | Más SQL manual. Mitigación: pruebas de integración HTTP sobre H2 en modo PostgreSQL. |
| H2 en desarrollo, PostgreSQL previsto | Ejecutar sin instalar nada; `schema.sql` es compatible con ambos. | Diferencias de dialecto. Mitigación: probar con PostgreSQL antes del Prototipo 2. |
| HS256 con secreto compartido | Un solo backend emite y valida los tokens. | Si el secreto se filtra, se pueden forjar tokens. Mitigación: secreto de 32 bytes o más fuera del repositorio y vida corta; pasar a RS256 si aparecen más servicios. |
| Sin refresh token en el MVP | Lo pide la guía (access token de vida corta) y reduce superficie de ataque. | El usuario reingresa la clave cada 15 minutos. Se evaluará un refresh token rotativo en el Prototipo 2. |
| Registro revela si un correo existe (409) | Mensaje claro para el usuario. | Enumeración de correos. Mitigación prevista: limitar intentos por IP en el proxy. |
| Asignación por correo | Simple para la demostración. | Un coach podría asignarse a un alumno ajeno si conoce su correo. Mitigación prevista: código de invitación generado por el alumno. |
