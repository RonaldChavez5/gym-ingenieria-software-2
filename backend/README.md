# Backend

Dominio y servicios de aplicación para alimentación y contenido de ejercicios en Java 17, sin dependencias externas.

## Pruebas

Con un JDK 17 o superior, desde la raíz del repositorio:

```sh
sh backend/probar.sh
```

En Windows con PowerShell:

```powershell
Set-Location backend
New-Item -ItemType Directory -Force build/classes | Out-Null
Get-ChildItem src/main/java,src/test/java -Recurse -Filter *.java | ForEach-Object { $_.FullName } | Set-Content build/fuentes.txt
javac --release 17 -encoding UTF-8 -d build/classes '@build/fuentes.txt'
java -cp build/classes co.edu.unal.gym.ModuloTest
```

Las 32 pruebas verifican validación de agregados, permisos, relaciones revocadas, aislamiento, paginación y conflictos de versión. Los repositorios en memoria pertenecen a las pruebas. Las pruebas de dominio y aplicación no sustituyen las pruebas HTTP con Postman.

## Integración

Implementar los puertos `Acceso`, `ServicioAlimentacion.Repositorio` y `ServicioContenido.Repositorio` con los módulos de alumnos, rutinas y persistencia. La identidad debe proceder del JWT validado. Reemplazar, guardar y eliminar requieren comparación atómica de la versión esperada.

Este módulo todavía no inicia un servidor HTTP y no incluye autenticación ni base de datos. El [contrato OpenAPI](../api/openapi-alimentacion.yaml) define las operaciones para los controladores. Consultar [calidad e integración](../docs/calidad-alimentacion.md).
