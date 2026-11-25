# Calidad e integración

## Escenario de rendimiento

| Elemento | Definición |
|---|---|
| Fuente | 50 alumnos autenticados concurrentes. |
| Estímulo | Consultar listas de alimentación durante cinco minutos. |
| Entorno | Servicio con 2 vCPU, 2 GB de RAM, 10000 planes y cachés calientes. |
| Artefacto | Endpoint de consulta y repositorio de planes. |
| Respuesta | Devolver únicamente planes autorizados, con máximo 50 elementos por página. |
| Medida | Percentil 95 menor o igual a 500 ms y menos del 1 % de respuestas 5xx. |

Estas cifras son objetivos de aceptación; la prueba de carga queda pendiente de ejecutarse en el entorno especificado. Aplicar paginación con orden estable por identificador e índice por alumno. Evitar consultas repetidas de relación cuando el adaptador pueda resolverlas en lote. El servidor no descarga imágenes ni videos externos durante la consulta.

## Contratos de integración

| Dependencia | Contrato |
|---|---|
| Autenticación | Crear `Acceso.Identidad` únicamente a partir del JWT validado. Nunca tomar el usuario o rol del cuerpo de la petición. |
| Seguimiento | Implementar `alumnoAsignado(coachId, alumnoId)` con relaciones vigentes. |
| Entrenamiento | Implementar `ejercicioDelCoach` y `ejercicioAsignado` sobre ejercicios y rutinas reales. |
| Persistencia de planes | Filtrar por alumno antes de paginar y mantener orden estable. Reemplazar o eliminar solo si coincide la versión esperada. |
| Persistencia de contenido | Guardar de forma atómica con la versión esperada; -1 representa ausencia de contenido previo. |
| Controladores | Validar tipos, campos, roles exclusivos y parámetros antes de invocar el servicio. |

Los repositorios de memoria existen solamente en pruebas. No proporcionan persistencia para la aplicación. La relación puede revocarse después de crear un plan: cada consulta vuelve a comprobar el acceso.

## Errores

| Situación | HTTP |
|---|---|
| Entrada inválida o identificador mal formado | 400 |
| Token ausente, inválido o vencido | 401 |
| Rol o pertenencia insuficientes | 403 |
| Recurso inexistente | 404 |
| Versión anterior o modificación concurrente | 409 |

El manejador común transforma errores en `codigo`, `mensaje` y `campos`, sin trazas ni detalles internos. Un error 400 conserva el formulario; un 409 permite recargar la versión vigente antes de editar. Los endpoints exclusivos validan su rol aunque el servicio subyacente admita ambos roles para otras rutas.

## Decisiones

Java 17 mantiene el dominio y la aplicación independientes del framework. Los puertos permiten integrar Spring y la base de datos sin trasladar sus dependencias al dominio. El control optimista evita sobrescribir cambios ajenos. La eliminación de planes es física en este alcance y no ofrece auditoría.

Los enlaces HTTPS requieren validación de host y ausencia de credenciales. El cliente no inyecta HTML suministrado por usuarios y abre enlaces externos con aislamiento de la ventana. HTTPS no garantiza que el proveedor externo siga disponible.

La autenticación, hash de contraseñas, caducidad de JWT, CORS, secretos y TLS corresponden a la configuración del backend común. Los escenarios de seguridad y disponibilidad están en `calidad-acceso-rutinas.md`; el patrón Adapter está en `arquitectura.md`. La colección integrada comprueba los flujos funcionales. Las mediciones de carga y recuperación siguen siendo objetivos pendientes de validar en el entorno de despliegue.

## Persistencia integrada

Los adaptadores JDBC guardan agregados completos en JSON y mantienen identificadores, claves foráneas, índice por alumno y versión en columnas relacionales. Cada escritura es una única sentencia SQL. Las pruebas HTTP usan H2 con seguridad real; las pruebas directas de repositorio verifican que una inserción duplicada o una versión obsoleta no sobrescriba el dato vigente. PostgreSQL está soportado por el esquema y el driver, pero esta verificación se ejecutó sobre H2.
