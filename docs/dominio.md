# Diseño del dominio

## Lenguaje ubicuo

| Término | Significado |
|---|---|
| Coach | Usuario que organiza los planes de sus alumnos. |
| Alumno | Usuario que consulta las indicaciones asignadas. |
| Asignación | Relación vigente que autoriza al coach sobre un alumno. |
| Rutina | Conjunto de ejercicios asignados a un alumno. |
| Ejercicio | Actividad de entrenamiento perteneciente a un coach. |
| Plan de alimentación | Agregado con vigencia, comidas e indicaciones para un alumno. |
| Comida | Entidad identificada dentro del plan, con nombre y hora. |
| Porción | Valor formado por alimento, cantidad y unidad. |
| Unidad | Gramos, mililitros o unidades. |
| Vigencia | Intervalo inclusivo entre inicio y fin del plan. |
| Indicaciones | Texto adicional asociado al plan. |
| Contenido de ejercicio | Nombre, instrucciones y recurso asociado a un ejercicio. |
| Recurso multimedia | Valor con tipo, URL HTTPS y descripción accesible. |
| Versión | Contador que detecta modificaciones concurrentes. |

## Contextos delimitados

| Contexto | Responsabilidad | Datos publicados |
|---|---|---|
| Identidad y acceso | Autenticación y rol. | Identidad verificada. |
| Seguimiento | Relación entre coach y alumno. | Consulta de relación vigente. |
| Entrenamiento | Rutinas, ejercicios y asignaciones. | Propiedad y asignación de ejercicio. |
| Alimentación | Planes, comidas y porciones. | Plan autorizado. |
| Contenido | Instrucciones y referencias multimedia. | Contenido autorizado. |

```mermaid
flowchart TD
    I["Identidad y acceso<br/>U · Open Host Service"]
    S["Seguimiento<br/>U · Open Host Service"]
    E["Entrenamiento<br/>D de Identidad y Seguimiento · U de Contenido"]
    A["Alimentación<br/>D · ACL (puerto Acceso)"]
    C["Contenido<br/>D · ACL (puerto Acceso)"]
    I -->|identidad verificada| E
    I -->|identidad verificada| A
    I -->|identidad verificada| C
    S -->|relación vigente| E
    S -->|relación vigente| A
    S -->|relación vigente| C
    E -->|Customer/Supplier: propiedad y asignación| C
```

| Relación | Tipo | Cómo se implementa |
|---|---|---|
| Identidad y acceso → todos | Open Host Service (U) | Identidad publicada como JWT validado; `ResolutorIdentidad` la traduce a `Acceso.Identidad`. |
| Seguimiento → Entrenamiento, Alimentación, Contenido | Open Host Service (U) | Consulta de relación vigente `alumnoAsignado(coachId, alumnoId)`. |
| Entrenamiento → Contenido | Customer/Supplier | Contenido pide `ejercicioDelCoach` y `ejercicioAsignado`; Entrenamiento los provee sobre sus tablas. |
| Alimentación y Contenido como consumidores | Anticorruption Layer (D) | El puerto `Acceso` y su adaptador `AccesoJdbc` impiden que entidades o tablas externas entren en sus agregados. |

U = upstream (proveedor), D = downstream (consumidor). Identidad, Seguimiento y Entrenamiento son proveedores de contratos. Alimentación y Contenido consumen esos contratos sin compartir entidades ni tablas. Las implementaciones del puerto `Acceso` deben consultar las fuentes reales y fallar de forma cerrada si no pueden verificar el permiso.

## Agregados e invariantes

`PlanAlimentacion` es raíz del agregado. Conserva su identificador, coach y alumno. Contiene entidades `Comida`, identificadas por UUID, y valores `Porcion`. Las listas se copian para impedir modificaciones externas. Ninguna comida se guarda separadamente del plan.

- Nombre del plan: 1–100 caracteres después de eliminar espacios exteriores.
- Fecha final igual o posterior a la inicial.
- Entre 1 y 8 comidas, con identificadores únicos.
- Nombre de comida de 1–80 caracteres y hora obligatoria.
- Entre 1 y 20 porciones por comida; alimento de 1–120 caracteres.
- Cantidad mayor que cero, hasta 10000 y máximo dos decimales.
- Indicaciones no nulas de hasta 2000 caracteres; versión no negativa.

`ContenidoEjercicio` es raíz identificada por el ejercicio. Su nombre tiene 1–100 caracteres y sus instrucciones 1–2000. Contiene un valor `RecursoMultimedia`: tipo IMAGEN o VIDEO, URL HTTPS absoluta con host, sin credenciales y de hasta 2048 caracteres, y descripción de 1–200 caracteres. La versión es no negativa. La propiedad del ejercicio y la autorización se validan en aplicación mediante `Acceso`.

## Modelo de clases

```mermaid
classDiagram
    class PlanAlimentacion {
        UUID id
        UUID coachId
        UUID alumnoId
        String nombre
        LocalDate inicio
        LocalDate fin
        String indicaciones
        long version
    }
    class Comida {
        UUID id
        String nombre
        LocalTime hora
    }
    class Porcion {
        String alimento
        BigDecimal cantidad
        Unidad unidad
    }
    class Builder {
        nombre(valor) Builder
        vigencia(inicio, fin) Builder
        comida(valor) Builder
        indicaciones(valor) Builder
        version(valor) Builder
        build() PlanAlimentacion
    }
    PlanAlimentacion "1" *-- "1..8" Comida
    Comida "1" *-- "1..20" Porcion
    Builder ..> PlanAlimentacion : construye
```

```mermaid
classDiagram
    class ContenidoEjercicio {
        UUID ejercicioId
        UUID coachId
        String nombre
        String instrucciones
        long version
    }
    class RecursoMultimedia {
        Tipo tipo
        URI url
        String descripcion
    }
    class ServicioAlimentacion {
        crear(identidad, alumnoId, datos)
        consultar(identidad, planId)
        listar(identidad, alumnoId, offset, limite)
        actualizar(identidad, planId, version, datos)
        eliminar(identidad, planId, version)
    }
    class ServicioContenido {
        guardar(identidad, ejercicioId, version, datos)
        consultar(identidad, ejercicioId)
    }
    class Acceso {
        <<interface>>
        alumnoAsignado(coachId, alumnoId) boolean
        ejercicioDelCoach(coachId, ejercicioId) boolean
        ejercicioAsignado(alumnoId, ejercicioId) boolean
    }
    ContenidoEjercicio "1" *-- "1" RecursoMultimedia
    ServicioContenido ..> ContenidoEjercicio
    ServicioContenido --> Acceso
    ServicioAlimentacion --> Acceso
```

Los nombres de parámetros muestran la responsabilidad de cada operación. Los tipos y firmas definitivos se encuentran en las clases Java. Cada servicio define su propio puerto `Repositorio`; el de alimentación ofrece buscar, listar, insertar, reemplazar y eliminar; el de contenido ofrece buscar y guardar.

## SOLID

| Principio | Aplicación |
|---|---|
| Responsabilidad única | Los agregados validan estructura; los servicios coordinan permisos y persistencia. |
| Abierto/cerrado | Implementaciones nuevas de repositorio o acceso se conectan sin cambiar reglas de dominio. |
| Sustitución | Todo repositorio debe respetar ausencia, paginación y comparación atómica de versión; una implementación que omita estas condiciones incumple el contrato. |
| Segregación | Cada servicio depende de su repositorio específico; no depende de operaciones de autenticación o rutinas completas. |
| Inversión de dependencias | Los servicios reciben interfaces de repositorio y acceso por constructor; el dominio no importa Spring ni clases de base de datos. |

## Patrón GoF: Builder

La creación de un plan reúne datos obligatorios, vigencia y una cantidad variable de comidas. `PlanAlimentacion.Builder` fija identidad, coach y alumno al iniciar la construcción, acumula los valores y crea un agregado validado en `build()`. `ServicioAlimentacion` utiliza el Builder para crear y actualizar, conservando la identidad en la actualización. Así la secuencia de ensamblaje queda separada de la validación del objeto resultante. Las validaciones también permanecen en el constructor del agregado para impedir estados inválidos por otras vías.

El segundo patrón GoF es Adapter: `AccesoJdbc` adapta las consultas de pertenencia y `ResolutorIdentidad` adapta el JWT validado al puerto `Acceso`. Los participantes y el problema se detallan en `arquitectura.md`.
