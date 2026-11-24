# Alimentación y contenido de ejercicios

## HU06 · Asignar alimentación

Como coach, quiero asignar un plan con comidas y porciones a un alumno para organizar su alimentación.

- Dado un coach autenticado y un alumno asignado, cuando registra nombre, vigencia, comidas y porciones válidas, entonces obtiene un plan con identificador propio y versión 0.
- Dado un alumno que no pertenece al coach, cuando intenta asignarle un plan, entonces recibe 403 y no se guarda información.
- Dada una cantidad no positiva, una vigencia invertida o un plan sin comidas, cuando intenta guardarlo, entonces recibe 400 con los campos inválidos.

## HU07 · Mantener alimentación

Como coach, quiero modificar o eliminar los planes de mis alumnos para mantener sus indicaciones actualizadas.

- Dado un plan propio y su versión vigente, cuando reemplaza sus comidas, entonces conserva los identificadores del plan, coach y alumno e incrementa la versión.
- Dado un plan propio y su versión vigente, cuando confirma su eliminación, entonces deja de aparecer en la lista y su consulta responde 404.
- Dado un plan modificado desde otra sesión, cuando envía una versión anterior, entonces recibe 409 y se conserva la modificación más reciente.
- Dado un alumno autenticado u otro coach, cuando intenta modificar o eliminar el plan, entonces recibe 403.

## HU08 · Consultar mi alimentación

Como alumno, quiero consultar los planes que me asignó mi coach para conocer las comidas, cantidades y horarios.

- Dado un alumno con relación vigente con su coach, cuando abre su alimentación, entonces ve nombre, vigencia, comidas, cantidades, unidades e indicaciones de sus planes.
- Dado un alumno sin planes, cuando abre la sección, entonces ve un estado vacío sin datos de otras personas.
- Dado el identificador de un plan ajeno, cuando intenta consultarlo, entonces recibe 403; sin autenticación recibe 401.

## HU09 · Mantener contenido de un ejercicio

Como coach, quiero añadir instrucciones y una imagen o video a mis ejercicios para explicar cómo realizarlos.

- Dado un ejercicio del coach, cuando guarda instrucciones, tipo, URL HTTPS y descripción válidos con versión -1, entonces se crea el contenido con versión 0.
- Dado contenido existente del coach, cuando lo actualiza con su versión vigente, entonces se reemplaza el recurso y aumenta la versión; una versión anterior produce 409.
- Dado un ejercicio de otro coach o una sesión de alumno, cuando intenta guardar contenido, entonces recibe 403.
- Dada una URL relativa, con credenciales o con protocolo distinto de HTTPS, cuando intenta guardarla, entonces recibe 400.

## HU10 · Consultar un ejercicio asignado

Como alumno, quiero leer las instrucciones y abrir el recurso de un ejercicio de mi rutina para entender su ejecución.

- Dado un ejercicio asignado y una relación vigente con su coach, cuando abre el detalle, entonces ve el nombre, instrucciones, tipo y descripción del recurso.
- Dado un ejercicio no asignado o una relación revocada, cuando solicita su contenido, entonces recibe 403.
- Dado un recurso externo que no carga, cuando abre el detalle, entonces conserva las instrucciones y obtiene una opción para abrir el enlace externamente.

## Reglas de negocio

| Regla | Condición |
|---|---|
| RN01 | La identidad y el rol proceden exclusivamente de un token validado. |
| RN02 | Toda operación comprueba la relación vigente coach–alumno o la pertenencia del ejercicio. |
| RN03 | Un plan conserva coach y alumno; pueden coexistir planes con fechas superpuestas. No se selecciona automáticamente un plan activo. |
| RN04 | Un plan tiene 1–8 comidas; cada comida tiene 1–20 porciones. Cantidad mayor que 0 y hasta 10000, con máximo dos decimales. |
| RN05 | Actualizar y eliminar comprueban la versión de forma atómica en persistencia. |
| RN06 | El alumno solo consulta contenido de ejercicios asignados y de su coach vigente. |
| RN07 | Se guardan referencias HTTPS, sin descargar recursos desde el servidor ni aceptar HTML arbitrario. |
| RN08 | Las listas admiten offset no negativo y un límite de 1–50 elementos. |

## INVEST

| Historia | Independiente y negociable | Valor | Estimable y pequeña | Verificable |
|---|---|---|---|---|
| HU06 | Datos de alumno simulables mediante el puerto de acceso; composición visual negociable. | Asignar alimentación. | Una creación de agregado. | Creación, validación y pertenencia. |
| HU07 | Parte de un plan precargado; edición completa o por formulario negociable. | Mantener indicaciones. | Actualización y eliminación del mismo agregado. | Versión, permisos y eliminación. |
| HU08 | Usa planes precargados; orden visual negociable. | Consultar indicaciones propias. | Lista y detalle del mismo recurso. | Datos, vacío y aislamiento. |
| HU09 | Parte de un ejercicio existente; proveedor multimedia negociable. | Explicar ejercicios. | Un recurso por ejercicio. | Propiedad, URL y versión. |
| HU10 | Contenido y asignación precargables; vista previa negociable. | Comprender la rutina. | Un detalle de consulta. | Asignación y recurso inaccesible. |

Las cinco historias cubren alimentación y contenido. Las historias de acceso, alumnos y rutinas completan el backlog global. La estimación se registra después de la sesión de Planning Poker del equipo.
