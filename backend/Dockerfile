# syntax=docker/dockerfile:1
#
# Imagen del backend en dos etapas. Se construye desde la RAÍZ del repositorio porque el pom.xml
# publica los contratos de api/*.yaml en /docs (Swagger UI):
#
#   docker build -f backend/Dockerfile -t gym-api .
#
# Las pruebas no corren aquí: las corre el workflow de CI antes de construir la imagen.

# ---------- Etapa 1: compilar con Maven ----------
FROM maven:3.9-eclipse-temurin-17 AS construccion
WORKDIR /app/backend

# Primero solo el pom: mientras no cambien las dependencias, esta capa queda en caché.
COPY backend/pom.xml ./
RUN --mount=type=cache,target=/root/.m2 mvn -B -q dependency:go-offline

COPY api/ /app/api/
COPY backend/src/main ./src/main
RUN --mount=type=cache,target=/root/.m2 mvn -B -q package -DskipTests \
    && cp target/gym-api-*.jar /app/gym-api.jar

# ---------- Etapa 2: solo el JRE y el jar ----------
FROM eclipse-temurin:17-jre

# Locale UTF-8: Java decodifica las variables de entorno con la codificación del sistema.
# Sin esto, «Ana Pérez» llega como «Ana P?rez» (el mismo tipo de fallo que corregimos en el Prototipo 2).
ENV LANG=C.UTF-8 \
    LC_ALL=C.UTF-8

# Usuario sin privilegios: si alguien compromete la aplicación, no es root dentro del contenedor.
RUN groupadd --system gym && useradd --system --gid gym --no-create-home --shell /usr/sbin/nologin gym

WORKDIR /app
COPY --from=construccion --chown=gym:gym /app/gym-api.jar ./gym-api.jar
USER gym

EXPOSE 8080
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "/app/gym-api.jar"]
