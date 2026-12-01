# Informe Final del Proyecto — Microservicio de Catálogo de Productos

**Asignatura:** Tendencias Actuales de Desarrollo Software  
**Tarea:** Análisis de caso de estudio — Aplicación de prácticas modernas  
**Estudiante / propietario del repositorio:** `JeffSAH-DevLper`  
**Fecha:** 01 de diciembre de 2026  
**Repositorio:** https://github.com/JeffSAH-DevLper/Tarea2-Microservicio-JakartaEE-React-MySQL

---

## 1. Resumen ejecutivo

Se implementó, documentó y verificó de extremo a extremo una **arquitectura de microservicios** para la gestión de productos, tomando como base el caso de estudio del archivo `Microservicio-Java-React-Mysql.pdf`.

La solución separa claramente tres responsabilidades:

| Capa | Tecnología | Función |
|---|---|---|
| Presentación | React 18 + Vite 5 | Interfaz web que consume únicamente JSON |
| Servicio | Jakarta EE 10 sobre Payara Micro 6 | API REST JAX-RS + JPA/CDI + CORS |
| Datos | MySQL 8.0 | Base de datos privada del microservicio |

Todo el sistema se ejecuta con **Docker Compose**, con healthchecks, volumen persistente, arranque ordenado y manejo de resiliencia en el frontend. El código fuente, la documentación línea por línea, los diagramas de flujo y las capturas están publicados en GitHub.

**Resultado:** proyecto ejecutándose correctamente en la PC local (frontend HTTP 200, backend HTTP 200, API CRUD validada) y repositorio sincronizado (`main...origin/main`).

---

## 2. Análisis del caso de estudio

El PDF propone un microservicio de gestión de productos con:

- **Base de datos propia:** `db_catalogo_ms` con tabla `productos(id, nombre, precio, stock)` y dos filas semilla.
- **Backend Jakarta EE 10:** WAR con `jakarta.jakartaee-api:10.0.0`, driver MySQL, `persistence.xml`, entidad `Producto`, repositorio JPA, configuración JAX-RS `/api/v1`, filtro CORS y recurso REST con `GET`, `POST` y `DELETE`.
- **Frontend React:** proyecto Vite con hooks `useState`/`useEffect`, consumo de `fetch`, formulario de creación y botón de eliminación.
- **Guía didáctica:** demostrar desacoplamiento (DevTools Network), resiliencia (detener Java) y contenerización (Dockerfile + Compose).

**Problema que resuelve:** evitar el acoplamiento de un monolito donde la interfaz, la lógica y la base de datos comparten despliegue; aquí cada servicio es autónomo y se comunica mediante un contrato HTTP/JSON estable.

---

## 3. Solución arquitectónica

### 3.1 Vista general

```mermaid
flowchart LR
    U[Usuario] -->|HTTP :5173| F[React + Vite]
    F -->|JSON / HTTP| B[Payara Micro\nJakarta EE 10 :8080]
    B -->|JPA / JDBC| D[(MySQL 8.0\ndb_catalogo_ms)]
    subgraph Docker Compose
        F
        B
        D
    end
```

### 3.2 Componentes y puertos

| Servicio | Contenedor | Interno | Host | Observación |
|---|---|---|---|---|
| MySQL | `catalogo-mysql` | 3306 | no publicado | Aislamiento de red;acceso solo desde backend |
| Backend | `catalogo-backend` | 8080 | **8081** | El puerto 8080 estaba ocupado por otro contenedor ajeno |
| Frontend | `catalogo-frontend` | 5173 | 5173 | Vite dev server |

### 3.3 Decisiones técnicas

| Decisión | Justificación |
|---|---|
| Payara Micro 6.2025.11-jdk17 | Cumple Jakarta EE 10 y Java 17 solicitados en el PDF; arranque rápido en contenedor. |
| `@DataSourceDefinition` con nombre `java:global/CatalogoDS` | Evita configuración manual del servidor; `java:comp/env` no fue resuelto por JPA en Payara Micro. |
| `init.sql` montado en `/docker-entrypoint-initdb.d` | Infraestructura como código; el esquema se crea automáticamente la primera vez. |
| Healthchecks en MySQL y backend | Arranque ordenado y espera real hasta que la API responde. |
| Filtro CORS con preflight `OPTIONS` | Necesario porque React corre en otro puerto/origen. |
| Frontend con estado `cargando/listo/error` | Permite demostrar resiliencia: si el backend cae, la UI no colapsa. |
| Separación en carpetas `ProgramaMicroservicios/` y `Documentación/` | Entrega ordenada: código ejecutable por un lado, evidencias y explicaciones por otro. |

---

## 4. Documentación de procesos

El detalle completo está en [`docs/01-Arquitectura.md`](docs/01-Arquitectura.md). Resumen:

| Proceso | Descripción |
|---|---|
| **A. Construcción** | Maven genera `catalogo-microservicio.war`; el driver MySQL se copia al classpath de Payara; Vite instala dependencias. |
| **B. Arranque** | MySQL crea BD/usuario/tablas → healthcheck healthy → Payara registra datasource y despliega WAR → healthcheck API → Vite arranca. |
| **C. GET** | React `useEffect` → `fetch` → `CorsFilter` → `ProductoResource` → `repository.listarTodos()` → JPQL → MySQL → JSON → tabla. |
| **D. POST** | Formulario controlado → `Number()` → JSON → validación 400 → `em.persist()` JTA → `201` con ID → recarga. |
| **E. DELETE** | Botón con ID → `DELETE /{id}` → `em.find` + `em.remove` → `204` → recarga. |
| **F. Resiliencia** | Backend detenido → `fetch` falla → aviso rojo, frontend sigue disponible. |

---

## 5. Documentación línea por línea

Se documentó **cada línea** de todos los archivos fuente y de configuración (incluidas líneas en blanco). Verificación automática: se comparó el número máximo de línea documentada contra el total real de líneas de cada archivo; todos coinciden.

| Documento | Archivos cubiertos |
|---|---|
| [`docs/02-CodigoBackend.md`](docs/02-CodigoBackend.md) | `pom.xml` (56), `persistence.xml` (13), `init.sql` (22), `CatalogoDataSourceConfig.java` (17), `JaxRsConfig.java` (8), `CorsFilter.java` (30), `Producto.java` (62), `ProductoRepository.java` (33), `ProductoResource.java` (46) |
| [`docs/03-CodigoFrontend.md`](docs/03-CodigoFrontend.md) | `package.json` (19), `vite.config.js` (10), `index.html` (12), `main.jsx` (9), `App.jsx` (133), `styles.css` (58), `Dockerfile` (7) |
| [`docs/04-CodigoInfraestructura.md`](docs/04-CodigoInfraestructura.md) | `docker-compose.yml` (46), `backend/Dockerfile` (14), `scripts/verificar.sh` (36), `tools/capturas.mjs` (53), `tools/package.json` (11), ignores |

---

## 6. Flujo de toda la secuencia

El diagrama completo (arranque, CRUD, resiliencia) está en [`docs/05-FlujoSecuencia.md`](docs/05-FlujoSecuencia.md). Secuencia resumida:

```mermaid
sequenceDiagram
    autonumber
    actor U as Usuario
    participant F as React (:5173)
    participant B as Payara/JAX-RS/JPA
    participant D as MySQL
    U->>F: Abrir aplicación
    F->>B: GET /api/v1/productos
    B->>D: SELECT * FROM productos
    D-->>B: Filas
    B-->>F: 200 + JSON
    F-->>U: Tabla (2 productos)
    U->>F: Llenar formulario y Guardar
    F->>B: POST (JSON)
    B->>D: INSERT (JTA)
    D-->>B: ID generado
    B-->>F: 201 + producto
    F->>B: GET (recarga)
    F-->>U: Tabla (3 productos)
    U->>F: Eliminar
    F->>B: DELETE /{id}
    B->>D: DELETE
    B-->>F: 204
    F->>B: GET (recarga)
    F-->>U: Tabla (2 productos)
    Note over B: docker stop backend
    U->>F: Recargar
    F-->>U: Aviso de error (UI viva)
```

---

## 7. Ejecución y verificación en la PC

### 7.1 Comandos ejecutados

```bash
cd ProgramaMicroservicios
docker compose up -d --build
./scripts/verificar.sh
docker ps
curl -s http://localhost:8081/catalogo-microservicio/api/v1/productos
```

### 7.2 Resultados reales

| Comprobación | Resultado |
|---|---|
| Contenedores | `catalogo-frontend` Up, `catalogo-backend` Up (healthy), `catalogo-mysql` Up (healthy) |
| Frontend | `http://localhost:5173/` → **HTTP 200** |
| API GET | `http://localhost:8081/catalogo-microservicio/api/v1/productos` → **HTTP 200**, 2 productos con UTF-8 correcto |
| CORS preflight | `OPTIONS` → cabeceras `Access-Control-Allow-*` presentes |
| POST | **201**, producto `id=6` creado |
| GET posterior | 3 productos |
| DELETE | **204**, producto eliminado |
| GET final | 2 productos semilla |
| Compilación | `mvn package` OK (WAR 4.1 MB) |
| Build frontend | `npm run build` OK (Vite, 31 módulos) |

> Nota: en esta sesión los contenedores se crearon originalmente desde la raíz del proyecto (nombre de proyecto Compose `tarea2`) y siguen activos. Al ejecutar Compose desde `ProgramaMicroservicios/`, el nombre de proyecto sería `programamicroservicios`; para detener/arrancar los contenedores actuales se usó `docker stop/start catalogo-backend`.

El registro completo está en [`evidencias/07-flujo-api.txt`](evidencias/07-flujo-api.txt) y [`evidencias/08-estado-contenedores.txt`](evidencias/08-estado-contenedores.txt).

---

## 8. Evidencias capturadas

Capturas regeneradas el 01/12/2026 con el sistema en ejecución:

| Archivo | Qué demuestra |
|---|---|
| [`01-catalogo-inicial.png`](evidencias/01-catalogo-inicial.png) | Carga inicial del catálogo (Laptop y Teclado), estado "listo". |
| [`02-formulario-lleno.png`](evidencias/02-formulario-lleno.png) | Formulario controlado con Monitor 24 pulgadas, 189.99, stock 14. |
| [`03-producto-creado.png`](evidencias/03-producto-creado.png) | Producto nuevo visible en la tabla tras el POST. |
| [`04-producto-eliminado.png`](evidencias/04-producto-eliminado.png) | Fila eliminada; tabla vuelve a 2 productos. |
| [`05-resiliencia-sin-backend.png`](evidencias/05-resiliencia-sin-backend.png) | Backend detenido: aviso rojo, interfaz sigue cargada. |
| [`06-peticiones-red.json`](evidencias/06-peticiones-red.json) | Peticiones HTTP observadas desde el navegador. |
| [`07-flujo-api.txt`](evidencias/07-flujo-api.txt) | Salida de `scripts/verificar.sh`. |
| [`08-estado-contenedores.txt`](evidencias/08-estado-contenedores.txt) | Estado de contenedores, URLs y codificación UTF-8. |

Las capturas se generaron con Playwright sobre Chromium mediante [`tools/capturas.mjs`](tools/capturas.mjs).

---

## 9. Repositorio GitHub

- **URL:** https://github.com/JeffSAH-DevLper/Tarea2-Microservicio-JakartaEE-React-MySQL
- **Rama:** `main`
- **Commits:**
  - `27e39f0` — `refactor: separar programa y documentación en dos carpetas`
  - `dbe2004` — `feat: microservicio catalogo Jakarta EE + MySQL + React`
- **Estado Git:** `main...origin/main` (sincronizado, sin cambios pendientes).

### Estructura publicada

```
ProgramaMicroservicios/
  backend/        Código Jakarta EE, pom.xml, persistence.xml, Dockerfile
  database/       init.sql
  frontend/       React + Vite, Dockerfile
  scripts/        verificar.sh
  docker-compose.yml

Documentación/
  README.md       Guía rápida
  docs/           01-Arquitectura ... 06-EjecucionEvidencias
  evidencias/     01 ... 08 (capturas y registros)
  tools/          capturas.mjs + dependencias declaradas
  INFORME_FINAL.md (este documento)
```

---

## 10. Incidencias encontradas y soluciones

| Incidencia | Solución |
|---|---|
| Puerto 3306 ocupado por otro proyecto | MySQL no se publica al host; se usa red interna de Compose. |
| Puerto 8080 ocupado por `wp-app` | Backend publicado en host 8081 → contenedor 8080. |
| MySQL `unhealthy` en primer arranque lento | Healthcheck con `retries: 90` y `start_period: 30s`. |
| `Invalid resource: java:comp/env/jdbc/CatalogoDS__pm` | Datasource renombrado a `java:global/CatalogoDS`. |
| Acentos guardados como `MecÃ¡nico` | `SET NAMES utf8mb4` en `init.sql` + parámetros UTF-8 en JDBC; volumen recreado. |
| Maven 3.8 del host: `Source option 5` | `maven-compiler-plugin:3.13.0` con `<release>17</release>`. |
| Playwright 1.65 requiere Node 20 | Fijado `playwright-core@1.49.1`. |
| `404` inmediato tras arrancar | Esperar healthcheck / bucle en `verificar.sh`. |
| Confusión de nombres `Documentación` vs `Documentacion` | Normalizado a `Documentación/` y subido. |

---

## 11. Conclusiones y recomendaciones

### Objetivos cumplidos

1. Aplicar microservicios desacoplando presentación, lógica y datos. ✅
2. Documentar cada proceso y cada línea del programa. ✅
3. Ejecutar el programa y tomar capturas. ✅
4. Crear un flujo de toda la secuencia. ✅
5. Publicar código, documentos y evidencias en GitHub. ✅

### Aprendizajes

- El contrato HTTP/JSON es el único acoplamiento entre React y el backend; el frontend desconoce Java y MySQL.
- Los healthchecks y `depends_on` son esenciales para arranques distribuidos fiables.
- La configuración declarativa (`@DataSourceDefinition`) simplifica el despliegue, pero el ámbito JNDI debe ser compatible con el servidor.
- La codificación UTF-8 debe configurarse en la BD, en el script de init y en la conexión JDBC.
- La resiliencia se demuestra de forma objetiva al detener un contenedor y ver que la UI sigue funcionando.

### Trabajo futuro sugerido

- Añadir pruebas automatizadas (JUnit + REST Assured) y tests de React.
- Sustituir credenciales embebidas por secretos de Docker/GitHub.
- Servir el frontend con Nginx en producción en lugar del dev server.
- Incorporar API Gateway, observabilidad (logs/métricas) y CI/CD con GitHub Actions.
- Publicar el backend en HTTPS y endurecer CORS a orígenes específicos.

---

## 12. Anexo: comandos útiles

| Acción | Comando |
|---|---|
| Levantar todo | `cd ProgramaMicroservicios && docker compose up -d --build` |
| Verificar flujo API | `./scripts/verificar.sh` |
| Abrir frontend | `http://localhost:5173` |
| Consultar API | `curl -s http://localhost:8081/catalogo-microservicio/api/v1/productos` |
| Logs backend | `docker logs -f catalogo-backend` |
| Detener backend (resiliencia) | `docker stop catalogo-backend` |
| Reiniciar backend | `docker start catalogo-backend` |
| Apagar y borrar datos | `docker compose down -v` |
| Regenerar capturas | `cd Documentación && node tools/capturas.mjs` |

---

**Fin del informe.**
