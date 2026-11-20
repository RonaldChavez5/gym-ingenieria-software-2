# Gym · Ingeniería de Software II

Aplicación para que un coach gestione sus alumnos, asigne rutinas y planes de alimentación, y comparta imágenes o videos de ejercicios. Cada alumno consulta sus indicaciones asignadas.

## Estado

El módulo de alimentación y contenido incluye dominio y servicios de aplicación en Java 17, validaciones, permisos por pertenencia, control optimista de versiones y 32 pruebas. Los adaptadores HTTP, la autenticación JWT, la persistencia y el cliente funcional están pendientes de integración.

## Ejecución de pruebas

Requiere un JDK 17 o superior:

```sh
git clone https://github.com/RonaldChavez5/gym-ingenieria-software-2.git
cd gym-ingenieria-software-2
git switch feature/alimentacion-contenido
sh backend/probar.sh
```

[Instrucciones de backend y PowerShell](backend/README.md).

## Documentación

| Entregable | Archivo |
|---|---|
| División del trabajo | [Responsabilidades](Division_trabajo_Gym_Prototipo1.pdf) |
| Historias HU06–HU10 | [Requisitos y aceptación](docs/requisitos-alimentacion.md) |
| MVP y versiones | [Story map](docs/story-map.md) |
| Glosario, contextos, agregados, clases y Builder | [Dominio](docs/dominio.md) |
| Rendimiento e integración | [Calidad](docs/calidad-alimentacion.md) |
| Navegación y estados | [Experiencia de usuario](docs/experiencia-usuario.md) |
| Diseño web y móvil | [Wireframes](frontend/README.md) |
| Contrato de ocho operaciones | [OpenAPI](api/openapi-alimentacion.yaml) |
| Requisitos de entrega global | [Lista de verificación](docs/README.md) |

## Equipo

| Responsable | Alcance |
|---|---|
| Integrante 1 | Acceso, JWT, alumnos, rutinas, arquitectura y configuración común. |
| Integrante 2 | Alimentación, contenido, DDD, wireframes de su módulo y consolidación de OpenAPI, Postman y documento. |
| Ambos | MVP, Planning Poker, revisión de pull requests, integración y sustentación. |

Seguir la [guía de contribución](CONTRIBUTING.md). Trabajar en ramas y revisar los cambios antes de integrarlos. No subir secretos ni archivos `.env`.

## Integración pendiente

Completar las historias y vistas de acceso y rutinas; acordar versiones de Spring Boot y base de datos; implementar los puertos de acceso y persistencia; conectar los controladores; ejecutar Postman y pruebas de calidad sobre la API. Registrar nombres, estimaciones del equipo y tablero GitHub Projects. Consolidar el documento final y el segundo patrón GoF con el trabajo del otro módulo.
