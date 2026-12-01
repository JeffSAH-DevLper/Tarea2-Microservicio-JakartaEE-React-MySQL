# 1. Arquitectura y documentación de procesos

## 1.1 Vista general

```mermaid
flowchart LR
    U[Usuario] -->|HTTP :5173| F[React + Vite\nfrontend]
    F -->|JSON sobre HTTP| B[Payara Micro\nJakarta EE 10 :8080]
    B -->|JPA / JDBC| D[(MySQL 8.0\ndb_catalogo_ms)]
    subgraph Docker Compose
        F
        B
        D
    end
```

**Principios aplicados**

1. **Desacoplamiento**: React solo conoce el contrato JSON `/api/v1/productos`; no sabe si detrás hay Java, MySQL u otra tecnología.
2. **Base de datos propiedad del servicio**: `db_catalogo_ms` es privada del microservicio de catálogo; nadie más la comparte.
3. **Independencia de despliegue**: cada contenedor se construye y se reinicia por separado.
4. **Contrato explícito**: JAX-RS expone `/api/v1`, CORS permite el consumo desde otro origen.
5. **Resiliencia**: si el backend cae, el frontend muestra el error y sigue cargado; no es un monolito que se cae por completo.
6. **Infraestructura como código**: `docker-compose.yml`, Dockerfiles y `init.sql` versionados.

## 1.2 Documentación de cada proceso

### Proceso A: construcción (build)

| Paso | Acción | Resultado |
|---|---|---|
| A1 | `docker compose up -d --build` | Compose lee `docker-compose.yml` y crea red, volumen y tres contenedores. |
| A2 | Etapa `build` de `backend/Dockerfile` | Maven descarga dependencias y empaqueta `catalogo-microservicio.war` (Java 17). |
| A3 | Etapa `build` copia el driver | `mysql-connector-j-8.3.0.jar` se copia a `/opt/payara/extras` para el datasource. |
| A4 | Etapa runtime del backend | Imagen `payara/micro:6.2025.11-jdk17` despliega el WAR en `/opt/payara/deployments`. |
| A5 | Construcción del frontend | `npm install` instala React/Vite; el contenedor ejecuta `vite --host 0.0.0.0`. |

### Proceso B: arranque ordenado

1. MySQL inicia. El entrypoint oficial crea `db_catalogo_ms`, el usuario `catalogo` y ejecuta `database/init.sql` (solo la primera vez, porque el volumen `mysql_data` persiste).
2. El healthcheck de MySQL (`mysqladmin ping`) pasa a `healthy`; recién entonces Compose inicia el backend (`depends_on: condition: service_healthy`).
3. Payara Micro lee `@DataSourceDefinition` y registra `java:global/CatalogoDS` contra `mysql:3306`.
4. `persistence.xml` enlaza `CatalogoPU` con ese datasource; EclipseLink crea el `EntityManagerFactory`.
5. JAX-RS detecta `JaxRsConfig`, `ProductoResource`, `CorsFilter` y publica los endpoints bajo `/catalogo-microservicio/api/v1`.
6. El healthcheck del backend consulta `GET /productos` y pasa a `healthy`.
7. El frontend arranca en `:5173` y su variable `VITE_API_URL` apunta al backend publicado en `:8081`.

### Proceso C: petición de lectura (GET)

1. El usuario abre `http://localhost:5173`.
2. React monta `App`, `useEffect` llama a `cargarProductos()`.
3. `fetch(API_URL)` envía `GET` al backend; el navegador añade `Origin`.
4. `CorsFilter` responde `OPTIONS` (si hay preflight) y añade cabeceras `Access-Control-Allow-*` a todas las respuestas.
5. `ProductoResource.obtenerProductos()` invoca `ProductoRepository.listarTodos()`.
6. JPQL `SELECT p FROM Producto p` se traduce a SQL y MySQL devuelve las filas.
7. JAX-RS serializa la lista a JSON; React actualiza el estado `productos` y renderiza la tabla.

### Proceso D: creación (POST)

1. El usuario escribe nombre, precio y stock; `onChange` actualiza el estado controlado `formulario`.
2. `submit` ejecuta `agregarProducto`, que convierte precio/stock a `Number` y hace `fetch` con `Content-Type: application/json`.
3. El resource valida que los campos obligatorios existan; si falta algo devuelve `400`.
4. `repository.guardar()` ejecuta `em.persist()` dentro de una transacción JTA.
5. MySQL asigna el `id` autoincremental (`GenerationType.IDENTITY`); el objeto se devuelve con `201 Created`.
6. React limpia el formulario y vuelve a llamar a `cargarProductos()` para refrescar la tabla.

### Proceso E: eliminación (DELETE)

1. El botón "Eliminar" pasa el `id` del producto a `eliminarProducto`.
2. Se envía `DELETE /api/v1/productos/{id}`.
3. El repository busca la entidad con `em.find()`; si existe la borra con `em.remove()` en una transacción.
4. El servicio responde `204 No Content`; React recarga la lista.

### Proceso F: resiliencia

1. `docker compose stop backend` simula la caída del microservicio.
2. Al recargar React, `fetch` falla; el `catch` fija `estado = 'error'` y muestra un aviso.
3. La página HTML del frontend sigue disponible porque es otro contenedor: hay aislamiento real entre servicios.

## 1.3 Puertos y nombres

| Servicio | Contenedor | Puerto interno | Puerto en el host |
|---|---|---|---|
| MySQL | `catalogo-mysql` | 3306 | no publicado (aislamiento) |
| Backend | `catalogo-backend` | 8080 | 8081 |
| Frontend | `catalogo-frontend` | 5173 | 5173 |

## 1.4 Decisiones técnicas frente al PDF

| Tema | PDF | Implementación ejecutable |
|---|---|---|
| Servidor | WildFly / Payara Micro / Open Liberty | Payara Micro 6.2025.11-jdk17 (Jakarta EE 10) |
| DataSource | `java:jboss/datasources/CatalogoDS` (WildFly) | `@DataSourceDefinition` → `java:global/CatalogoDS`, sin configuración manual del servidor |
| Empaquetado | WAR | WAR generado por Maven dentro de la imagen Docker |
| CORS | Filtro de respuesta | Filtro de respuesta + filtro `OPTIONS` preflight |
| Frontend | Vite en la máquina local | Vite dentro de contenedor con `VITE_API_URL` configurable |
| Persistencia | SQL manual en Workbench | `init.sql` montado en `/docker-entrypoint-initdb.d` |
