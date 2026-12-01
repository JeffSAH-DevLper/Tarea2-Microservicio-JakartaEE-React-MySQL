# Estructura del proyecto y guía de ejecución

## 1. Estructura de carpetas

```
Tarea2-Microservicio-JakartaEE-React-MySQL/
│
├── ProgramaMicroservicios/              ← CÓDIGO Y EJECUCIÓN
│   ├── docker-compose.yml               Orquesta MySQL + backend + frontend
│   ├── backend/                         Microservicio Jakarta EE 10
│   │   ├── Dockerfile                   Build Maven + runtime Payara Micro
│   │   ├── .dockerignore
│   │   ├── pom.xml                      WAR, Java 17, Jakarta EE 10, MySQL driver
│   │   └── src/main/
│   │       ├── java/ec/edu/instituto/catalogo/
│   │       │   ├── config/
│   │       │   │   ├── CatalogoDataSourceConfig.java   @DataSourceDefinition JTA
│   │       │   │   ├── CorsFilter.java                 CORS + preflight OPTIONS
│   │       │   │   └── JaxRsConfig.java                Base /api/v1
│   │       │   ├── model/Producto.java                 Entidad JPA
│   │       │   ├── repository/ProductoRepository.java  JPQL + persist/remove
│   │       │   └── resource/ProductoResource.java      GET / POST / DELETE
│   │       └── resources/META-INF/persistence.xml      CatalogoPU
│   ├── database/
│   │   └── init.sql                     BD, usuario, tabla y 2 productos semilla
│   ├── frontend/                        React 18 + Vite 5
│   │   ├── Dockerfile
│   │   ├── index.html
│   │   ├── package.json / package-lock.json
│   │   ├── vite.config.js
│   │   └── src/
│   │       ├── main.jsx                 Entrada React
│   │       ├── App.jsx                  CRUD + estados + resiliencia
│   │       └── styles.css
│   └── scripts/
│       └── verificar.sh                 Prueba GET → OPTIONS → POST → DELETE
│
└── Documentación/                       ← DOCUMENTOS Y EVIDENCIAS
    ├── README.md                        Guía rápida
    ├── INFORME_FINAL.md                 Informe completo
    ├── INFORME_FINAL.odt                Informe en LibreOffice (con capturas)
    ├── docs/
    │   ├── 01-Arquitectura.md            Arquitectura y procesos A-F
    │   ├── 02-CodigoBackend.md           Backend línea por línea
    │   ├── 03-CodigoFrontend.md          Frontend línea por línea
    │   ├── 04-CodigoInfraestructura.md   Docker/Compose/scripts línea por línea
    │   ├── 05-FlujoSecuencia.md          Diagramas Mermaid de la secuencia
    │   └── 06-EjecucionEvidencias.md     Ejecución, capturas e incidencias
    ├── evidencias/
    │   ├── 01-catalogo-inicial.png
    │   ├── 02-formulario-lleno.png
    │   ├── 03-producto-creado.png
    │   ├── 04-producto-eliminado.png
    │   ├── 05-resiliencia-sin-backend.png
    │   ├── 06-peticiones-red.json
    │   ├── 07-flujo-api.txt
    │   └── 08-estado-contenedores.txt
    └── tools/
        ├── capturas.mjs                 Generador de capturas (Playwright)
        └── package.json / package-lock.json
```

---

## 2. Requisitos

- Docker Engine y Docker Compose v2 (`docker compose version`).
- Navegador web.
- Opcional: Node.js ≥ 18 y Chromium en `/usr/bin/chromium` para regenerar capturas.

**Puertos:**

| Servicio | Puerto en tu PC |
|---|---|
| Frontend React | **5173** |
| Backend Jakarta EE | **8081** |
| MySQL | interno (no publicado) |

> El backend usa 8081 en el host porque el 8080 estaba ocupado por otro contenedor. Dentro del contenedor sigue escuchando en 8080.

---

## 3. Cómo correr el programa

### 3.1 Desde el repositorio clonado

```bash
git clone https://github.com/JeffSAH-DevLper/Tarea2-Microservicio-JakartaEE-React-MySQL.git
cd Tarea2-Microservicio-JakartaEE-React-MySQL/ProgramaMicroservicios
docker compose up -d --build
```

Primera vez: MySQL puede tardar unos minutos en inicializar. Espera a que el backend esté `healthy`:

```bash
docker compose ps
```

### 3.2 Verificar que todo funciona

```bash
./scripts/verificar.sh
```

Debe imprimir 7 pasos: GET inicial, OPTIONS/CORS, POST `201`, GET con 3 productos, DELETE `204`, GET final con 2 productos.

### 3.3 Abrir la interfaz

```
http://localhost:5173
```

Verás la tabla con:

| ID | Producto | Precio | Stock |
|---|---|---|---|
| 1 | Laptop Core i7 | $950.00 | 10 |
| 2 | Teclado Mecánico | $65.50 | 25 |

Desde la interfaz puedes crear productos, eliminarlos y usar "Recargar".

### 3.4 Consumir la API directamente

```bash
curl -s http://localhost:8081/catalogo-microservicio/api/v1/productos
```

| Método | Ruta | Resultado |
|---|---|---|
| `GET` | `/api/v1/productos` | `200` + JSON |
| `POST` | `/api/v1/productos` | `201` + producto creado |
| `DELETE` | `/api/v1/productos/{id}` | `204` |
| `OPTIONS` | `/api/v1/productos` | `200` + cabeceras CORS |

---

## 4. Prueba de resiliencia

```bash
cd ProgramaMicroservicios
docker stop catalogo-backend
# Recarga http://localhost:5173 → aparece aviso rojo "Microservicio no disponible"
docker start catalogo-backend
# Espera ~25 s a que despliegue y vuelve a funcionar
```

---

## 5. Regenerar capturas

```bash
cd Documentación
npm install --prefix tools
node tools/capturas.mjs             # flujo CRUD (capturas 01-04 y red 06)
docker stop catalogo-backend
node tools/capturas.mjs resiliencia # captura 05
docker start catalogo-backend
```

---

## 6. Comandos útiles

| Acción | Comando |
|---|---|
| Ver contenedores | `docker ps` |
| Ver estado Compose | `cd ProgramaMicroservicios && docker compose ps` |
| Logs del backend | `docker logs -f catalogo-backend` |
| Logs de MySQL | `docker logs -f catalogo-mysql` |
| Reconstruir tras editar Java | `cd ProgramaMicroservicios && docker compose up -d --build backend` |
| Reiniciar backend | `docker restart catalogo-backend` |
| Apagar sin borrar datos | `cd ProgramaMicroservicios && docker compose down` |
| Apagar y borrar BD semilla | `cd ProgramaMicroservicios && docker compose down -v` |

---

## 7. Nota sobre la sesión actual

En esta PC los contenedores se crearon originalmente desde la raíz (`tarea2`) y siguen activos con los nombres `catalogo-mysql`, `catalogo-backend` y `catalogo-frontend`. Si ejecutas `docker compose ps` desde `ProgramaMicroservicios/`, Compose buscará el proyecto `programamicroservicios` y puede mostrar la lista vacía; usa `docker ps` para ver los contenedores reales. Al clonar en una máquina limpia, Compose creará todo normalmente desde `ProgramaMicroservicios/`.

---

**Repositorio:** https://github.com/JeffSAH-DevLper/Tarea2-Microservicio-JakartaEE-React-MySQL
