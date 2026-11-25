# Calidad: seguridad y disponibilidad

Complementa el [escenario de rendimiento](calidad-alimentacion.md). Con los tres escenarios se cubren seguridad, disponibilidad y rendimiento.

## Escenario de seguridad

| Parte | Definición |
|---|---|
| Fuente | Usuario autenticado como alumno, o un atacante que obtuvo un token de alumno o construyó uno falso. |
| Estímulo | Intenta crear, modificar o eliminar una rutina, consultar la rutina de otro alumno o usar un token alterado o vencido. |
| Artefacto | API REST: cadena de seguridad, servicios de rutinas y alumnos, y base de datos. |
| Entorno | Operación normal, con el sistema desplegado y en uso. |
| Respuesta | Rechaza la petición antes de tocar datos: 401 si el token falta, está alterado o venció, y 403 si el rol o la pertenencia no alcanzan. No modifica ni revela datos ajenos y responde con el formato de error sin trazas. |
| Medida | 100 % de los intentos rechazados y 0 registros modificados en las pruebas automáticas (MockMvc y Postman). Un token robado deja de servir como máximo 15 minutos después de emitido. |

**Tácticas:**

- *Autenticar actores:* JWT firmado con HS256 y validación de firma, emisor y vencimiento.
- *Autorizar actores:* rol en la cadena de seguridad, más pertenencia en cada caso de uso (defensa en profundidad).
- *Limitar el tiempo de exposición:* tokens de 15 minutos.
- *Mantener la confidencialidad:* BCrypt para claves, TLS en tránsito, secretos fuera del código.
- *Limitar la exposición:* CORS restringido, errores sin trazas y cuerpo estricto sin campos desconocidos.

## Escenario de disponibilidad

| Parte | Definición |
|---|---|
| Fuente | Falla interna: el proceso del backend se cae por falta de memoria o un error no controlado. |
| Estímulo | La instancia deja de responder durante el horario de uso (alumnos consultando sus rutinas antes de entrenar). |
| Artefacto | Proceso del backend y su contenedor. |
| Entorno | Operación normal, con una instancia y base de datos disponible. |
| Respuesta | El orquestador detecta la falla con el health check, reinicia el contenedor y el servicio vuelve sin pérdida de datos confirmados. Las operaciones en curso se revierten (transacciones), sin rutinas a medio guardar. Los clientes muestran «Servicio no disponible, reintenta» y reintentan las consultas. |
| Medida | Detección en 30 s o menos y servicio restablecido en 60 s o menos. Disponibilidad mensual de al menos 99,5 % (unas 3,6 h de caída máxima al mes). 0 rutinas con ítems incompletos tras la recuperación. |

**Tácticas:**

- *Detectar fallas, ping/echo:* `GET /actuator/health` (público, sin detalles internos), consultado por Docker o por el proxy cada 10 s.
- *Recuperarse, reinicio:* política `restart: unless-stopped` o reinicio por health check fallido.
- *Prevenir fallas, transacciones:* `RutinasJdbc` guarda raíz e ítems en una sola transacción.
- *Redundancia, preparada:* la API es sin estado (JWT), así que se pueden agregar réplicas detrás del proxy sin sesiones compartidas.

Las cifras son objetivos de aceptación; se medirán cuando el backend esté desplegado. La prueba de recuperación consiste en detener el contenedor (`docker kill`) y cronometrar hasta que `/actuator/health` vuelva a responder `UP`.
