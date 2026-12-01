# 4. Infraestructura y scripts documentados línea por línea

---

## 4.1 `docker-compose.yml`

| Línea | Código | Explicación |
|---|---|---|
| 1 | `services:` | Abre la definición de servicios. |
| 2 | `mysql:` | Servicio de base de datos. |
| 3 | `image: mysql:8.0` | Imagen oficial de MySQL 8.0. |
| 4 | `container_name: catalogo-mysql` | Nombre fijo del contenedor. |
| 5 | `environment:` | Variables de entorno de MySQL. |
| 6 | `MYSQL_ROOT_PASSWORD: rootpass` | Contraseña del usuario root (demo). |
| 7 | `MYSQL_DATABASE: db_catalogo_ms` | BD que MySQL crea automáticamente. |
| 8 | `MYSQL_USER: catalogo` | Usuario del microservicio. |
| 9 | `MYSQL_PASSWORD: catalogo` | Contraseña del usuario (demo). |
| 10 | `volumes:` | Abre los volúmenes del servicio. |
| 11 | `- mysql_data:/var/lib/mysql` | Persistencia de datos en volumen nombrado. |
| 12 | `- ./database/init.sql:/docker-entrypoint-initdb.d/01-init.sql:ro` | Script de inicialización, montado solo para lectura. |
| 13 | `healthcheck:` | Define la comprobación de salud. |
| 14 | `test: ["CMD-SHELL", "mysqladmin ping ..."]` | Comprueba que MySQL acepta conexiones. |
| 15 | `interval: 5s` | Frecuencia entre comprobaciones. |
| 16 | `timeout: 5s` | Tiempo máximo de cada comprobación. |
| 17 | `retries: 90` | Reintentos (la inicialización puede tardar minutos en discos lentos). |
| 18 | `start_period: 30s` | Gracia inicial antes de contar fallos. |
| 19 | *(vacía)* | Separación. |
| 20 | `backend:` | Servicio del microservicio Jakarta EE. |
| 21 | `build: ./backend` | Construye la imagen desde `backend/Dockerfile`. |
| 22 | `container_name: catalogo-backend` | Nombre fijo del contenedor. |
| 23 | `ports:` | Abre mapeo de puertos. |
| 24 | `- "8081:8080"` | Host 8081 → contenedor 8080 (8080 estaba ocupado en este equipo). |
| 25 | `depends_on:` | Define dependencias de arranque. |
| 26 | `mysql:` | Dependencia del servicio MySQL. |
| 27 | `condition: service_healthy` | No arranca hasta que MySQL esté `healthy`. |
| 28 | `healthcheck:` | Comprobación de salud del backend. |
| 29 | `test: ["CMD-SHELL", "wget ... /api/v1/productos ..."]` | Consulta la API real para verificar despliegue completo. |
| 30 | `interval: 10s` | Frecuencia de la comprobación. |
| 31 | `timeout: 5s` | Tiempo máximo. |
| 32 | `retries: 20` | Reintentos. |
| 33 | `start_period: 60s` | Gracia para el arranque de Payara (~20-25 s). |
| 34 | *(vacía)* | Separación. |
| 35 | `frontend:` | Servicio de React. |
| 36 | `build: ./frontend` | Construye la imagen desde `frontend/Dockerfile`. |
| 37 | `container_name: catalogo-frontend` | Nombre fijo del contenedor. |
| 38 | `environment:` | Variables del frontend. |
| 39 | `VITE_API_URL: http://localhost:8081/...` | URL del backend inyectada en tiempo de build de Vite. |
| 40 | `ports:` | Mapeo de puertos. |
| 41 | `- "5173:5173"` | Host 5173 → contenedor 5173. |
| 42 | `depends_on:` | Dependencia de arranque. |
| 43 | `- backend` | El frontend arranca después del backend. |
| 44 | *(vacía)* | Separación. |
| 45 | `volumes:` | Declara volúmenes nombrados. |
| 46 | `mysql_data:` | Volumen persistente de MySQL. |

---

## 4.2 `backend/Dockerfile`

| Línea | Código | Explicación |
|---|---|---|
| 1 | `# Etapa 1: compilación del WAR con Maven y JDK 17.` | Comentario que identifica la etapa de build. |
| 2 | `FROM maven:3.9-eclipse-temurin-17 AS build` | Imagen con Maven y JDK 17, etiquetada `build`. |
| 3 | `WORKDIR /build` | Directorio de trabajo de la etapa. |
| 4 | `COPY pom.xml ./` | Copia el POM primero para aprovechar la caché de Docker. |
| 5 | `RUN mvn -B -q dependency:go-offline` | Precarga dependencias en modo batch y silencioso. |
| 6 | `COPY src ./src` | Copia el código fuente. |
| 7 | `RUN mvn -B -q package \` | Compila y empaqueta el WAR (la barra continúa la instrucción). |
| 8 | `&& mvn -B -q dependency:copy ... -DoutputDirectory=/build/libs` | Copia el driver MySQL a `/build/libs`. |
| 9 | *(vacía)* | Separación entre etapas. |
| 10 | `# Etapa 2: imagen de ejecución mínima con Payara Micro.` | Comentario de la etapa runtime. |
| 11 | `FROM payara/micro:6.2025.11-jdk17` | Servidor Jakarta EE 10 sobre JDK 17. |
| 12 | `COPY --from=build /build/target/catalogo-microservicio.war ${DEPLOY_DIR}/` | Copia el WAR al directorio de despliegue automático. |
| 13 | `COPY --from=build /build/libs/mysql-connector-j-8.3.0.jar /opt/payara/extras/` | Copia el driver al classpath del servidor. |
| 14 | `CMD ["--deploymentDir", ..., "--addlibs", "..."]` | Arranca Payara sin clúster, puerto 8080 y con el driver añadido. |

---

## 4.3 `scripts/verificar.sh`

| Línea | Código | Explicación |
|---|---|---|
| 1 | `#!/usr/bin/env bash` | Intérprete shebang para Bash. |
| 2 | `set -euo pipefail` | Sale si hay error, variable no definida o fallo en tubería. |
| 3 | *(vacía)* | Separación. |
| 4 | `API="${API_URL:-http://localhost:8081/...}"` | URL de la API, sobreescribible con variable de entorno. |
| 5 | *(vacía)* | Separación. |
| 6 | `echo "1) Esperando al microservicio..."` | Mensaje del paso 1. |
| 7 | `for intento in $(seq 1 60); do` | Bucle de hasta 60 intentos. |
| 8 | `if curl -fsS "$API" >/dev/null 2>&1; then` | Prueba silenciosa de que el API responde. |
| 9 | `echo "   Backend listo (intento $intento)"` | Informa en qué intento respondió. |
| 10 | `break` | Sale del bucle. |
| 11 | `fi` | Cierra el `if`. |
| 12 | `sleep 2` | Espera 2 segundos entre intentos. |
| 13 | `done` | Cierra el bucle. |
| 14 | *(vacía)* | Separación. |
| 15 | `echo "2) GET inicial (catálogo semilla)"` | Mensaje del paso 2. |
| 16 | `curl -fsS "$API" \| python3 -m json.tool` | GET y pretty-print del JSON devuelto. |
| 17 | *(vacía)* | Separación. |
| 18 | `echo "3) OPTIONS (preflight CORS)"` | Mensaje del paso 3. |
| 19 | `curl -s -o /dev/null -D - -X OPTIONS "$API" \` | Envía OPTIONS y muestra solo cabeceras (barra de continuación). |
| 20 | `-H 'Origin: http://localhost:5173' \` | Simula el origen del frontend. |
| 21 | `-H 'Access-Control-Request-Method: POST' \| grep -i '^access-control'` | Pide POST y filtra las cabeceras CORS. |
| 22 | *(vacía)* | Separación. |
| 23 | `echo "4) POST (crear producto de prueba)"` | Mensaje del paso 4. |
| 24 | `CREADO=$(curl -fsS -X POST "$API" -H 'Content-Type: application/json' \` | POST capturando la respuesta (continúa). |
| 25 | `-d '{"nombre":"Producto de prueba","precio":12.34,"stock":7}')` | Cuerpo JSON del producto nuevo. |
| 26 | `echo "$CREADO" \| python3 -m json.tool` | Muestra la respuesta formateada. |
| 27 | `ID=$(printf '%s' "$CREADO" \| python3 -c '...["id"])')` | Extrae el ID generado para borrarlo después. |
| 28 | *(vacía)* | Separación. |
| 29 | `echo "5) GET después de crear"` | Mensaje del paso 5. |
| 30 | `curl -fsS "$API" \| python3 -m json.tool` | Verifica que el producto aparece en la lista. |
| 31 | *(vacía)* | Separación. |
| 32 | `echo "6) DELETE del producto $ID"` | Mensaje del paso 6 con el ID dinámico. |
| 33 | `curl -s -o /dev/null -w '   HTTP %{http_code}\n' -X DELETE "$API/$ID"` | Borra y muestra el código HTTP esperado (204). |
| 34 | *(vacía)* | Separación. |
| 35 | `echo "7) GET final (sin el producto de prueba)"` | Mensaje del paso 7. |
| 36 | `curl -fsS "$API" \| python3 -m json.tool` | Confirma que la tabla volvió a su estado inicial. |

---

## 4.4 `tools/capturas.mjs`

| Línea | Código | Explicación |
|---|---|---|
| 1 | `import { chromium } from 'playwright-core';` | API de automatización del navegador. |
| 2 | `import { writeFile } from 'node:fs/promises';` | Escritura asíncrona de archivos. |
| 3 | *(vacía)* | Separación. |
| 4 | `const BASE_URL = process.env.FRONTEND_URL \|\| 'http://localhost:5173';` | URL del frontend, configurable. |
| 5 | `const SALIDA = process.env.EVIDENCIAS_DIR \|\| 'evidencias';` | Carpeta donde se guardan las capturas. |
| 6 | `const modo = process.argv[2] \|\| 'flujo';` | Modo: `flujo` (CRUD) o `resiliencia` (sin backend). |
| 7 | `const navegador = await chromium.launch({` | Lanza Chromium de forma asíncrona. |
| 8 | `executablePath: process.env.CHROMIUM_PATH \|\| '/usr/bin/chromium',` | Usa el Chromium instalado en el sistema. |
| 9 | `headless: true,` | Sin ventana gráfica. |
| 10 | `args: ['--no-sandbox', '--disable-dev-shm-usage']` | Opciones necesarias en contenedores/Linux. |
| 11 | `});` | Cierra la configuración de lanzamiento. |
| 12 | `const pagina = await navegador.newPage({ viewport: { width: 1280, height: 900 } });` | Crea una pestaña con tamaño fijo. |
| 13 | `const peticiones = [];` | Array donde se registran las peticiones a la API. |
| 14 | *(vacía)* | Separación. |
| 15 | `pagina.on('request', (peticion) => {` | Escucha peticiones salientes. |
| 16 | `if (peticion.url().includes('/api/v1/productos')) {` | Filtra solo las del contrato REST. |
| 17 | `peticiones.push({ evento: 'request', metodo: peticion.method(), url: peticion.url() });` | Guarda método y URL. |
| 18 | `}` | Cierra el `if`. |
| 19 | `});` | Cierra el listener. |
| 20 | `pagina.on('response', (respuesta) => {` | Escucha respuestas entrantes. |
| 21 | `if (respuesta.url().includes('/api/v1/productos')) {` | Filtra solo las de la API. |
| 22 | `peticiones.push({ evento: 'response', estado: respuesta.status(), url: respuesta.url() });` | Guarda código HTTP y URL. |
| 23 | `}` | Cierra el `if`. |
| 24 | `});` | Cierra el listener. |
| 25 | *(vacía)* | Separación. |
| 26 | `if (modo === 'resiliencia') {` | Rama de captura del modo resiliencia. |
| 27 | `await pagina.goto(BASE_URL, { waitUntil: 'networkidle' });` | Carga React esperando que termine el tráfico. |
| 28 | `await pagina.locator('.aviso').waitFor();` | Espera al banner rojo de error. |
| 29 | `await pagina.screenshot({ path: \`${SALIDA}/05-resiliencia-sin-backend.png\`, fullPage: true });` | Guarda la captura 05. |
| 30 | `console.log('Captura de resiliencia guardada.');` | Mensaje de confirmación. |
| 31 | `} else {` | Rama del flujo CRUD normal. |
| 32 | `await pagina.goto(BASE_URL, { waitUntil: 'networkidle' });` | Carga la aplicación. |
| 33 | `await pagina.locator('tbody tr').first().waitFor();` | Espera a que aparezcan filas de productos. |
| 34 | `await pagina.screenshot({ path: \`${SALIDA}/01-catalogo-inicial.png\`, fullPage: true });` | Captura 01: catálogo inicial. |
| 35 | *(vacía)* | Separación. |
| 36 | `await pagina.getByPlaceholder('Nombre del producto').fill('Monitor 24 pulgadas');` | Rellena el nombre. |
| 37 | `await pagina.getByPlaceholder('Precio ($)').fill('189.99');` | Rellena el precio. |
| 38 | `await pagina.getByPlaceholder('Stock').fill('14');` | Rellena el stock. |
| 39 | `await pagina.screenshot({ path: \`${SALIDA}/02-formulario-lleno.png\`, fullPage: true });` | Captura 02: formulario listo. |
| 40 | *(vacía)* | Separación. |
| 41 | `await pagina.getByRole('button', { name: 'Guardar producto' }).click();` | Envía el POST desde la UI. |
| 42 | `const filaNueva = pagina.locator('tbody tr', { hasText: 'Monitor 24 pulgadas' });` | Localiza la fila creada. |
| 43 | `await filaNueva.waitFor();` | Espera a que aparezca tras recargar. |
| 44 | `await pagina.screenshot({ path: \`${SALIDA}/03-producto-creado.png\`, fullPage: true });` | Captura 03: producto creado. |
| 45 | *(vacía)* | Separación. |
| 46 | `await filaNueva.getByRole('button', { name: 'Eliminar' }).click();` | Pulsa Eliminar en esa fila. |
| 47 | `await filaNueva.waitFor({ state: 'detached' });` | Espera a que la fila desaparezca. |
| 48 | `await pagina.screenshot({ path: \`${SALIDA}/04-producto-eliminado.png\`, fullPage: true });` | Captura 04: producto eliminado. |
| 49 | `console.log('Capturas del flujo CRUD guardadas.');` | Mensaje de confirmación. |
| 50 | `}` | Cierra el `if`. |
| 51 | *(vacía)* | Separación. |
| 52 | `await writeFile(\`${SALIDA}/06-peticiones-red.json\`, JSON.stringify(peticiones, null, 2));` | Guarda el registro de red como evidencia. |
| 53 | `await navegador.close();` | Cierra el navegador y libera recursos. |

---

## 4.5 `tools/package.json`

| Línea | Código | Explicación |
|---|---|---|
| 1 | `{` | Abre JSON. |
| 2 | `"name": "evidencias-catalogo",` | Nombre del paquete de herramientas. |
| 3 | `"private": true,` | Paquete privado. |
| 4 | `"type": "module",` | Sintaxis ESM para `capturas.mjs`. |
| 5 | `"scripts": {` | Scripts npm. |
| 6 | `"capturas": "node capturas.mjs"` | Atajo para generar capturas. |
| 7 | `},` | Cierra scripts. |
| 8 | `"dependencies": {` | Dependencias. |
| 9 | `"playwright-core": "1.49.1"` | Versión compatible con Node 18 del equipo. |
| 10 | `}` | Cierra dependencias. |
| 11 | `}` | Cierra JSON. |

---

## 4.6 Archivos de apoyo

| Archivo | Línea | Código | Explicación |
|---|---|---|---|
| `.gitignore` | 1 | `node_modules/` | Excluye dependencias instaladas. |
| `.gitignore` | 2 | `dist/` | Excluye builds generados. |
| `.gitignore` | 3 | `target/` | Excluye artefactos Maven. |
| `.gitignore` | 4 | `.env` | Excluye secretos locales. |
| `.gitignore` | 5 | `*.log` | Excluye logs. |
| `backend/.dockerignore` | 1 | `target` | Evita copiar builds al contexto Docker. |
| `backend/.dockerignore` | 2 | `node_modules` | (no aplica, se mantiene por simetría). |
| `backend/.dockerignore` | 3 | `dist` | Excluye builds de frontend. |
| `backend/.dockerignore` | 4 | `.evidence-tmp` | Excluye temporales de evidencias. |
| `frontend/.dockerignore` | 1 | `node_modules` | Evita copiar dependencias del host. |
| `frontend/.dockerignore` | 2 | `dist` | Evita copiar builds previos. |
