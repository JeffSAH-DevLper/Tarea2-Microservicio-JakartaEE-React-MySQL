# 5. Flujo de toda la secuencia del programa

## 5.1 Secuencia completa (arranque → CRUD → resiliencia)

```mermaid
sequenceDiagram
    autonumber
    actor U as Usuario
    participant F as React (:5173)
    participant B as Payara Micro (JAX-RS/JPA)
    participant D as MySQL 8.0

    Note over D: docker compose init.sql crea BD, usuario y 2 productos semilla
    U->>F: Abre http://localhost:5173
    F->>B: GET /api/v1/productos (Origin: :5173)
    B->>B: CorsFilter (preflight/respuesta)
    B->>D: JPQL SELECT p FROM Producto p → SELECT * FROM productos
    D-->>B: Filas id, nombre, precio, stock
    B-->>F: 200 + JSON (CORS *)
    F-->>U: Tabla con Laptop y Teclado

    U->>F: Escribe nombre, precio, stock
    F->>F: onChange → estado controlado
    U->>F: Clic en "Guardar producto"
    F->>B: POST /api/v1/productos (JSON)
    B->>B: Validación de campos obligatorios
    B->>D: em.persist() → INSERT (JTA)
    D-->>B: ID autoincremental generado
    B-->>F: 201 + producto creado
    F->>B: GET /api/v1/productos (recarga)
    B->>D: SELECT ...
    D-->>B: 3 filas
    B-->>F: 200 + JSON
    F-->>U: Tabla con el producto nuevo

    U->>F: Clic en "Eliminar" de un producto
    F->>B: DELETE /api/v1/productos/{id}
    B->>D: em.find() + em.remove() → DELETE
    D-->>B: Filas afectadas
    B-->>F: 204 No Content
    F->>B: GET /api/v1/productos (recarga)
    B-->>D: SELECT ...
    D-->>B: 2 filas
    B-->>F: 200 + JSON
    F-->>U: Tabla actualizada

    Note over B: docker compose stop backend
    U->>F: Recarga la página
    F->>B: GET (falla: conexión rechazada)
    F-->>U: Aviso rojo + interfaz sigue cargada
    Note over B: docker compose start backend
```

## 5.2 Flujo interno de cada capa

| # | Capa | Entrada | Proceso | Salida |
|---|---|---|---|---|
| 1 | Navegador | Clic/tecleo | Eventos React | Llamadas `fetch` |
| 2 | Frontend | Respuesta JSON | `setProductos` / `setEstado` | JSX renderizado |
| 3 | Red | HTTP + CORS | Preflight `OPTIONS`, cabeceras | Acceso autorizado desde otro puerto |
| 4 | JAX-RS | JSON/URL | `@Path`, `@GET`, `@POST`, `@DELETE` | Objeto `Producto` / `Response` |
| 5 | CDI | Inyección | `@Inject ProductoRepository` | Repositorio disponible |
| 6 | JPA | Entidad | `persist`, `find`, `remove`, JPQL | SQL JTA |
| 7 | MySQL | SQL | Ejecución transaccional | Filas / ID |

## 5.3 Diagrama de estados del frontend

```mermaid
stateDiagram-v2
    [*] --> cargando: montar App
    cargando --> listo: GET 200 + JSON
    cargando --> error: fetch falla
    listo --> cargando: POST / DELETE / Recargar
    error --> cargando: Recargar o reintentar
    listo --> error: operación fallida
```

## 5.4 Secuencia de arranque de contenedores

```mermaid
sequenceDiagram
    participant C as Docker Compose
    participant M as MySQL
    participant B as Backend
    participant F as Frontend
    C->>M: start (volumen + init.sql)
    M-->>C: healthcheck healthy
    C->>B: start (build WAR + Payara)
    B->>M: DataSource java:global/CatalogoDS
    B-->>C: healthcheck healthy (GET 200)
    C->>F: start (Vite :5173)
    F-->>C: HTTP 200 en navegador
```

## 5.5 Flujo de datos del POST (detalle didáctico)

```
"189.99" (input type=text del estado)
   → Number("189.99") = 189.99 (JS)
   → JSON.stringify → {"nombre":"Monitor 24 pulgadas","precio":189.99,"stock":14}
   → Content-Type: application/json
   → JSON-B crea Producto (BigDecimal 189.99, Integer 14)
   → em.persist() dentro de JTA
   → INSERT INTO productos (nombre, precio, stock) VALUES (..., 189.99, 14)
   → id = 3 (AUTO_INCREMENT)
   → Response 201 + {"id":3,...}
   → React recarga GET y renderiza la nueva fila
```

## 5.6 Cómo demostrar el desacoplamiento en clase

1. Abrir DevTools → pestaña **Network** y recargar: solo aparece `GET .../api/v1/productos`; no aparece ningún detalle de Java ni MySQL.
2. Cambiar el backend por otro servicio que devuelva el mismo JSON: React no necesita cambios (contrato).
3. Detener el backend: React muestra el error, pero la página HTML del frontend sigue viva porque está en otro contenedor.
4. Ejecutar `./scripts/verificar.sh`: se aprecia que la API es independiente del navegador (curl consume el mismo contrato).
