# 6. Ejecución y evidencias

## 6.1 Cómo ponerlo en ejecución (desde cero)

```bash
# 1) Ubicarse en la carpeta del programa
cd Tarea2-Microservicio-JakartaEE-React-MySQL/ProgramaMicroservicios

# 2) Construir imágenes y levantar los tres servicios
docker compose up -d --build

# 3) Esperar a que el backend esté healthy (primera vez: MySQL puede tardar varios minutos)
docker compose ps

# 4) Probar la secuencia completa de la API
./scripts/verificar.sh

# 5) Abrir la interfaz
#    http://localhost:5173

# 6) Generar las capturas automáticamente (requiere Chromium en /usr/bin/chromium y Node >= 18)
npm install --prefix ../Documentación/tools
node ../Documentación/tools/capturas.mjs

# 7) Prueba de resiliencia
docker compose stop backend
node ../Documentación/tools/capturas.mjs resiliencia
docker compose start backend

# 8) Apagar (opcional; -v borra los datos semilla)
docker compose down -v
```

**Resultado esperado del paso 4** (registro completo en [`evidencias/07-flujo-api.txt`](../evidencias/07-flujo-api.txt)):

- `GET` inicial → 2 productos semilla.
- `OPTIONS` → 4 cabeceras `Access-Control-Allow-*`.
- `POST` → `201` con `id: 3`.
- `GET` → 3 productos.
- `DELETE /3` → `204`.
- `GET` final → 2 productos.

**Estado de los contenedores** en [`evidencias/08-estado-contenedores.txt`](../evidencias/08-estado-contenedores.txt).

## 6.2 Capturas tomadas

| Captura | Qué demuestra |
|---|---|
| [01-catalogo-inicial.png](../evidencias/01-catalogo-inicial.png) | React cargó el `GET` inicial: Laptop Core i7 y Teclado Mecánico, estado "listo". |
| [02-formulario-lleno.png](../evidencias/02-formulario-lleno.png) | Formulario controlado con "Monitor 24 pulgadas", precio 189.99 y stock 14. |
| [03-producto-creado.png](../evidencias/03-producto-creado.png) | Después del `POST`, la tabla muestra el producto con su ID generado. |
| [04-producto-eliminado.png](../evidencias/04-producto-eliminado.png) | Después del `DELETE`, la fila desaparece y quedan los dos productos originales. |
| [05-resiliencia-sin-backend.png](../evidencias/05-resiliencia-sin-backend.png) | Con el backend detenido, aparece "Microservicio no disponible: Failed to fetch" y la interfaz sigue cargada. |
| [06-peticiones-red.json](../evidencias/06-peticiones-red.json) | Registro de las peticiones HTTP observadas por el navegador durante el flujo. |

### 01 - Catálogo inicial

![Catálogo inicial](../evidencias/01-catalogo-inicial.png)

### 02 - Formulario lleno

![Formulario lleno](../evidencias/02-formulario-lleno.png)

### 03 - Producto creado

![Producto creado](../evidencias/03-producto-creado.png)

### 04 - Producto eliminado

![Producto eliminado](../evidencias/04-producto-eliminado.png)

### 05 - Resiliencia sin backend

![Resiliencia](../evidencias/05-resiliencia-sin-backend.png)

## 6.3 Tráfico de red registrado

`tools/capturas.mjs` escucha los eventos `request`/`response` del navegador y guarda solo las URL que contienen `/api/v1/productos`. En el archivo [06-peticiones-red.json](../evidencias/06-peticiones-red.json) se observa que React interactúa **únicamente** con el contrato JSON: no hay peticiones a MySQL ni referencias a Java.

## 6.4 Incidencias encontradas y soluciones (bitácora real)

| Incidencia | Causa | Solución aplicada |
|---|---|---|
| `failed to bind host port 0.0.0.0:3306` | Ya había un MySQL de otro proyecto en el host. | No publicar MySQL al host; el backend lo alcanza por la red interna de Compose. |
| `failed to bind host port 0.0.0.0:8080` | Contenedor `wp-app` ajeno ocupaba el puerto. | Publicar el backend en el host como `8081:8080`; dentro del contenedor sigue siendo 8080. |
| MySQL marcado `unhealthy` en el primer arranque | La inicialización del volumen tardó ~4 min y el healthcheck tenía solo 20 reintentos. | `retries: 90` y `start_period: 30s`. |
| `Invalid resource : java:comp/env/jdbc/CatalogoDS__pm` (despliegue fallido) | Payara Micro no resuelve datasources `java:comp/env` desde JPA. | Usar `java:global/CatalogoDS` en `@DataSourceDefinition` y en `persistence.xml`. |
| "Teclado MecÃ¡nico" en la BD | El cliente `mysql` del entrypoint usaba latin1 al ejecutar `init.sql`. | `SET NAMES utf8mb4;` en `init.sql` + parámetros UTF-8 en la URL JDBC; se re-creó el volumen. |
| Playwright 1.65 no arranca con Node 18 | Requiere Node 20+. | Fijar `playwright-core@1.49.1`, compatible con Node 18 del equipo. |
| `404` inmediato tras `docker compose up` | Se consultó la API antes de que terminara el despliegue (~23 s). | Esperar a `healthy` (healthcheck) o usar el bucle de `scripts/verificar.sh`. |
| `Source option 5 is no longer supported` al compilar con el Maven 3.8 del host | El compiler-plugin 3.1 ignoraba la propiedad `release`. | Fijar `maven-compiler-plugin:3.13.0` con `<release>17</release>` en `pom.xml`; `mvn package` pasa correctamente. |

## 6.5 Verificación adicional de persistencia

```bash
docker exec catalogo-mysql sh -c \
  'mysql -uroot -prootpass -N -e "SELECT id, nombre, precio, stock FROM db_catalogo_ms.productos;"'
```

Devuelve los dos productos semilla; si se reinicia solo el backend (`docker compose restart backend`), los datos siguen presentes porque MySQL usa el volumen `mysql_data`.

## 6.6 Comandos útiles

| Acción | Comando |
|---|---|
| Ver logs del backend | `docker logs -f catalogo-backend` |
| Ver logs de MySQL | `docker logs -f catalogo-mysql` |
| Reiniciar solo backend | `docker compose restart backend` |
| Reconstruir solo backend tras editar Java | `docker compose up -d --build backend` |
| Consumir API con curl | `curl -s http://localhost:8081/catalogo-microservicio/api/v1/productos` |
| Probar validación `400` | `curl -i -X POST http://localhost:8081/catalogo-microservicio/api/v1/productos -H 'Content-Type: application/json' -d '{"nombre":"","precio":1,"stock":1}'` |
