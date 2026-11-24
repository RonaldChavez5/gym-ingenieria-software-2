# Acceso, alumnos y rutinas

## Visión del producto

Los coaches de gimnasio suelen organizar el entrenamiento y la alimentación de sus alumnos con hojas sueltas, chats y fotos, así que las indicaciones se pierden, se desactualizan o llegan a quien no corresponde. **Gym** es una aplicación web y móvil en la que cada coach gestiona a sus alumnos asignados, les arma rutinas con ejercicios de su propio catálogo y planes de alimentación, y comparte imágenes o videos de cómo ejecutar cada ejercicio. Cada alumno consulta solo lo que su coach le asignó, siempre en su versión vigente. El valor está en tener un solo lugar confiable y privado para las indicaciones: el coach ahorra tiempo de seguimiento y el alumno sabe exactamente qué hacer cada día.

## Roles y permisos

| Rol | Cómo se obtiene | Puede | No puede |
|---|---|---|---|
| Alumno | Registro público (`POST /auth/registro`). | Iniciar sesión, ver su perfil, consultar sus rutinas y planes y ver los ejercicios incluidos en sus rutinas. | Crear o modificar rutinas, planes o ejercicios; ver datos de otros alumnos; elegir su rol. |
| Coach | Cuenta controlada que prepara el equipo (`COACH_EMAIL` / `COACH_PASSWORD`). | Asignarse alumnos registrados sin coach, listar y consultar sus alumnos, revocar asignaciones, administrar su catálogo de ejercicios y crear, editar y eliminar rutinas y planes de sus alumnos. | Ver o modificar alumnos, rutinas o ejercicios de otro coach; usar los endpoints exclusivos del alumno. |

### Matriz de permisos (API)

| Operación | Público | Alumno | Coach |
|---|---|---|---|
| `POST /auth/registro`, `POST /auth/login` | ✓ | ✓ | ✓ |
| `GET /auth/yo` | 401 | ✓ | ✓ |
| `GET /alumnos`, `POST /alumnos/asignaciones`, `GET /alumnos/{id}`, `DELETE /alumnos/{id}/asignacion` | 401 | 403 | ✓ solo alumnos propios |
| `POST /ejercicios`, `GET /ejercicios` | 401 | 403 | ✓ catálogo propio |
| `GET /ejercicios/{id}` | 401 | ✓ si está en su rutina | ✓ si es suyo |
| `POST /alumnos/{id}/rutinas`, `GET /alumnos/{id}/rutinas` | 401 | 403 | ✓ alumno asignado |
| `GET /alumno/rutinas` (exclusivo del alumno) | 401 | ✓ las propias | 403 |
| `GET /rutinas/{id}` | 401 | ✓ la propia | ✓ de un alumno asignado |
| `PUT /rutinas/{id}`, `DELETE /rutinas/{id}` | 401 | 403 | ✓ de un alumno asignado |

Los permisos se comprueban dos veces: primero la configuración de seguridad bloquea por rol y luego cada servicio verifica la pertenencia (relación coach–alumno vigente y propiedad del ejercicio).

## Historias de usuario

### HU01 · Registrarme como alumno

Como alumno, quiero crear mi cuenta con nombre, correo y clave para que mi coach pueda asignarme y yo pueda consultar mis indicaciones.

- Dado un correo no registrado y una clave de 8 a 72 caracteres con letras y números, cuando me registro, entonces se crea una cuenta con rol ALUMNO, la clave se guarda con BCrypt y la respuesta no incluye la clave ni su hash.
- Dado un correo mal formado, un nombre vacío o una clave débil, cuando envío el registro, entonces recibo 400 con cada campo inválido y no se crea la cuenta.
- Dado un correo ya registrado, cuando intento registrarme de nuevo, entonces recibo 409.
- Dado que envío el campo `rol` con valor COACH, cuando me registro, entonces recibo 400: el rol nunca se toma de la petición.

### HU02 · Iniciar sesión

Como coach o alumno, quiero iniciar sesión con mi correo y clave para acceder solo a las funciones de mi rol.

- Dadas credenciales válidas, cuando inicio sesión, entonces recibo un access token Bearer que vence en 15 minutos y contiene mi identificador y mi rol.
- Dada una clave incorrecta o un correo inexistente, cuando inicio sesión, entonces recibo 401 con el mismo mensaje en ambos casos («Credenciales inválidas»).
- Dado un token vencido, alterado o ausente, cuando llamo a un recurso protegido, entonces recibo 401 y la cabecera `WWW-Authenticate: Bearer`.

### HU03 · Gestionar mis alumnos

Como coach, quiero asignarme alumnos registrados y consultar su lista y detalle para organizar a quién le preparo indicaciones.

- Dado un alumno registrado sin coach, cuando lo asigno con su correo, entonces recibo 201 y aparece en mi lista de alumnos; si ya era mío, recibo 200 sin duplicarlo.
- Dado un alumno que ya tiene otro coach, cuando intento asignarlo, entonces recibo 409 y la asignación existente no cambia.
- Dado un alumno que no me pertenece, cuando consulto su detalle o sus rutinas, entonces recibo 403 sin revelar si existe.
- Dada una sesión de alumno, cuando intenta listar alumnos, entonces recibe 403.
- Dado que revoco una asignación, cuando consulto las rutinas de ese alumno, entonces recibo 403.

### HU04 · Asignar y mantener rutinas

Como coach, quiero crear, editar y eliminar rutinas con ejercicios de mi catálogo para mis alumnos, para organizar su entrenamiento semana a semana.

- Dado un alumno asignado y ejercicios de mi catálogo, cuando creo una rutina con nombre, días (1–7) y de 1 a 20 ejercicios con series (1–10), repeticiones (1–100) y descanso (0–600 s), entonces obtengo una rutina con identificador propio, los ejercicios en el orden enviado y versión 0.
- Dado un ejercicio repetido, una serie fuera de rango o una rutina sin días, cuando la guardo, entonces recibo 400 con los campos inválidos y no se guarda nada.
- Dado un ejercicio de otro coach o un alumno no asignado, cuando intento crear la rutina, entonces recibo 403.
- Dada una rutina y su versión vigente, cuando la edito, entonces conserva su identificador, coach y alumno e incrementa la versión; si envío una versión anterior recibo 409 y se conserva el cambio más reciente.
- Dada una rutina y su versión vigente, cuando la elimino, entonces recibo 204 y su consulta responde 404.

### HU05 · Consultar mi rutina

Como alumno, quiero ver las rutinas que me asignó mi coach, con sus ejercicios, series, repeticiones y descansos, para saber qué hacer en cada entrenamiento.

- Dado un alumno con relación vigente con su coach, cuando abre sus rutinas, entonces ve nombre, días, objetivo y ejercicios en orden con su prescripción y notas.
- Dado un alumno sin rutinas, cuando abre la sección, entonces ve un estado vacío sin datos de otras personas.
- Dado el identificador de la rutina de otro alumno, cuando intenta consultarla, entonces recibe 403; sin sesión recibe 401.
- Dada una sesión de coach, cuando usa el endpoint exclusivo `GET /alumno/rutinas`, entonces recibe 403.

## Reglas de negocio

| Regla | Condición |
|---|---|
| RA01 | El registro público solo crea alumnos. La cuenta de coach se configura por variables de entorno. |
| RA02 | Correo único, sin distinguir mayúsculas; clave de 8 caracteres a 72 bytes con letras y números, guardada con BCrypt (costo 12). |
| RA03 | El access token vence en 15 minutos (configurable hasta 1 hora) y solo lleva identificador y rol. |
| RA04 | Un alumno tiene como máximo un coach vigente; solo ese coach puede revocar la asignación. |
| RA05 | Una rutina tiene de 1 a 7 días y de 1 a 20 ejercicios; cada ejercicio aparece una vez y debe pertenecer al coach. |
| RA06 | Editar y eliminar rutinas exige la versión vigente, comparada de forma atómica en la base de datos. |
| RA07 | Al revocar la asignación, coach y alumno pierden el acceso a las rutinas y planes existentes, sin borrarlos. |
| RA08 | Mismas reglas de paginación que alimentación (RN08): offset ≥ 0 y límite de 1 a 50. |

## INVEST

| Historia | Independiente y negociable | Valor | Estimable y pequeña | Verificable |
|---|---|---|---|---|
| HU01 | No depende de otras historias; los campos extra del perfil son negociables. | Permite que el alumno exista en el sistema. | Un formulario y un endpoint. | Creación, validación, duplicado y rol forzado. |
| HU02 | Usa cuentas sembradas; la duración del token es negociable. | Protege toda la API. | Un endpoint y la configuración JWT. | Token válido, credenciales erróneas, token vencido o alterado. |
| HU03 | Usa alumnos registrados; asignar por correo o por código es negociable. | El coach delimita a quién atiende. | Asignar, listar, detalle y revocar sobre una relación. | 201/200, 409, 403 por pertenencia y rol. |
| HU04 | Usa un catálogo y alumnos sembrados; la forma de ordenar ejercicios en la interfaz es negociable. | Núcleo del producto para el coach. | CRUD de un agregado; si el equipo la estima en más de 8 puntos, se divide en «asignar» y «mantener», como HU06 y HU07. | Invariantes, permisos, versión y eliminación. |
| HU05 | Usa rutinas precargadas; la presentación por día es negociable. | El alumno sabe qué entrenar. | Lista y detalle del mismo recurso. | Datos propios, estado vacío, 401 y 403. |

La estimación con Planning Poker se registra en el [story map](story-map.md) después de la sesión del equipo.
