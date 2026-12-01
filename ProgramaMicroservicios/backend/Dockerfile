# Etapa 1: compilación del WAR con Maven y JDK 17.
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /build
COPY pom.xml ./
RUN mvn -B -q dependency:go-offline
COPY src ./src
RUN mvn -B -q package \
 && mvn -B -q dependency:copy -Dartifact=com.mysql:mysql-connector-j:8.3.0 -DoutputDirectory=/build/libs

# Etapa 2: imagen de ejecución mínima con Payara Micro.
FROM payara/micro:6.2025.11-jdk17
COPY --from=build /build/target/catalogo-microservicio.war ${DEPLOY_DIR}/
COPY --from=build /build/libs/mysql-connector-j-8.3.0.jar /opt/payara/extras/
CMD ["--deploymentDir", "/opt/payara/deployments", "--port", "8080", "--nocluster", "--addlibs", "/opt/payara/extras/mysql-connector-j-8.3.0.jar"]
