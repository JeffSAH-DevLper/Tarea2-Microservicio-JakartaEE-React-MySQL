# Microservicio de Catálogo de Productos

Solución completa del caso de estudio **"Implementación en clase de un Microservicio de Gestión de Productos utilizando Jakarta EE con conexión a MySQL, consumido por un frontend moderno en React"**.

Arquitectura desacoplada de tres contenedores:

```
Navegador (React, :5173) ──JSON/HTTP──▶ Payara Micro (Jakarta EE 10, :8081→8080) ──JDBC/JPA──▶ MySQL 8.0 (:3306 interno)
```

## Ejecución rápida

Requisitos: Docker Engine + Docker Compose v2.

```bash
cd ProgramaMicroservicios
docker compose up -d --build   # construye y levanta MySQL, backend y frontend
./scripts/verificar.sh         # prueba GET, OPTIONS/CORS, POST y DELETE
docker compose ps              # estado y healthchecks
docker compose down -v         # apaga y borra el volumen (datos semilla)
```

Abrir: http://localhost:5173 · API: http://localhost:8081/catalogo-microservicio/api/v1/productos

> En este equipo el puerto 8080 estaba ocupado por otro contenedor, por eso el host publica el backend en **8081** (dentro del contenedor sigue siendo 8080). Si tienes el 8080 libre, cambia `"8081:8080"` por `"8080:8080"` en `docker-compose.yml` y actualiza `VITE_API_URL` y `API_URL` en `frontend/src/App.jsx`.

## Contrato de la API

| Método | Ruta | Respuesta |
|---|---|---|
| `GET` | `/api/v1/productos` | `200` + array JSON de productos |
| `POST` | `/api/v1/productos` | `201` + producto creado (validación → `400`) |
| `DELETE` | `/api/v1/productos/{id}` | `204` sin cuerpo |
| `OPTIONS` | `/api/v1/productos` | `200` + cabeceras CORS |

Ejemplo: `curl -s http://localhost:8081/catalogo-microservicio/api/v1/productos`

## Documentación

| Documento | Contenido |
|---|---|
| **[ESTRUCTURA_Y_EJECUCION.md](ESTRUCTURA_Y_EJECUCION.md)** | **Estructura de carpetas y guía paso a paso para correr el programa** |
| **[INFORME_FINAL.md](INFORME_FINAL.md)** | **Informe completo del proyecto: análisis, arquitectura, ejecución, evidencias y conclusiones** |
| **[INFORME_FINAL.odt](INFORME_FINAL.odt)** | **El mismo informe en formato OpenDocument Text (LibreOffice), con capturas incrustadas** |
| [docs/01-Arquitectura.md](docs/01-Arquitectura.md) | Arquitectura, decisiones y documentación de cada proceso |
| [docs/02-CodigoBackend.md](docs/02-CodigoBackend.md) | Explicación línea por línea del backend y la base de datos |
| [docs/03-CodigoFrontend.md](docs/03-CodigoFrontend.md) | Explicación línea por línea del frontend React |
| [docs/04-CodigoInfraestructura.md](docs/04-CodigoInfraestructura.md) | Explicación línea por línea de Docker, Compose y scripts |
| [docs/05-FlujoSecuencia.md](docs/05-FlujoSecuencia.md) | Flujo completo de la secuencia del programa (diagramas) |
| [docs/06-EjecucionEvidencias.md](docs/06-EjecucionEvidencias.md) | Pasos ejecutados, capturas y resultados |

## Capturas

Las evidencias están en [`evidencias/`](evidencias): catálogo inicial, formulario, producto creado, producto eliminado, resiliencia sin backend y tráfico de red.

## Prueba de resiliencia

```bash
cd ProgramaMicroservicios
docker compose stop backend
# recargar http://localhost:5173 → aviso rojo, la interfaz no colapsa
docker compose start backend
```

## Estructura

```
ProgramaMicroservicios/
  backend/       Microservicio Jakarta EE 10 (WAR) + Payara Micro + datasource JTA
  database/      init.sql: base de datos privada del microservicio
  frontend/      React 18 + Vite 5 (dev server)
  scripts/       verificar.sh: flujo de prueba de la API
  docker-compose.yml

Documentación/
  README.md      Este documento
  docs/          Documentación didáctica y línea por línea
  evidencias/    Capturas y registro de peticiones HTTP
  tools/         capturas.mjs: generación automatizada de evidencias
```
