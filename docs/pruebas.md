# Verificación de la integración

Ejecución: 24 de noviembre de 2026. Entorno: JDK 17.0.21, Maven 3.9.9 y H2 en modo PostgreSQL. Se ejecutaron los módulos de acceso, rutinas, alimentación y contenido en conjunto.

| Verificación | Resultado |
|---|---|
| Maven / JUnit | 5 pruebas, 0 fallos, 0 errores, 0 omitidas. |
| Dominio y aplicación, incluidas en JUnit | 32 comprobaciones de alimentación y contenido; 66 de acceso y rutinas. |
| Colección Postman con Newman | 67 peticiones y 114 aserciones; 0 fallos. |
| OpenAPI 3.0 | Contrato consolidado de 24 operaciones validado con openapi-spec-validator. |

## Cobertura

Registro, login, identidad, roles, asignación y revocación, CRUD de rutinas y alimentación, contenido de ejercicios, paginación y errores 400, 401, 403, 404 y 409. Las pruebas de repositorio comprueban inserciones duplicadas y versiones obsoletas sin sobrescribir los datos vigentes. La revocación impide consultar los recursos antes asignados.

## Reproducción

Desde `backend`, ejecutar `mvn test`. Para las pruebas sin framework, desde la raíz ejecutar `sh backend/probar.sh`. Para HTTP, iniciar el backend con una cuenta de coach y ejecutar en orden `api/postman/gym.postman_collection.json`, ajustando `baseUrl`, `coachCorreo` y `coachClave`. Los comandos y variables están en los README de backend y API.

En este entorno se cargó explícitamente el agente de Mockito porque la JVM impide la conexión dinámica. La alternativa está documentada en el README del backend.

## Alcance de la evidencia

Newman se ejecutó en una única iteración secuencial. Su tiempo medio de 46 ms no acredita el objetivo de carga de 50 usuarios concurrentes. No se ejecutaron pruebas sobre PostgreSQL, recuperación de contenedores ni un despliegue TLS. El cliente web/móvil corresponde al siguiente prototipo; en esta entrega se verifica su diseño mediante wireframes.
