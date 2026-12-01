# 3. Código del frontend documentado línea por línea

El frontend usa **React 18 + Vite 5**. La URL de la API se inyecta en tiempo de construcción mediante `VITE_API_URL` (definida en `docker-compose.yml`); si no existe, usa el valor por defecto del caso de estudio (puerto 8080).

---

## 3.1 `frontend/package.json`

| Línea | Código | Explicación |
|---|---|---|
| 1 | `{` | Abre el manifiesto npm en formato JSON. |
| 2 | `"name": "frontend-catalogo",` | Nombre del paquete. |
| 3 | `"private": true,` | Evita publicarlo accidentalmente en npm. |
| 4 | `"version": "1.0.0",` | Versión del frontend. |
| 5 | `"type": "module",` | Habilita sintaxis ESM (`import`/`export`). |
| 6 | `"scripts": {` | Abre los scripts ejecutables con `npm run`. |
| 7 | `"dev": "vite",` | Inicia el servidor de desarrollo. |
| 8 | `"build": "vite build",` | Genera los archivos estáticos de producción. |
| 9 | `"preview": "vite preview"` | Sirve localmente el build de producción. |
| 10 | `},` | Cierra los scripts. |
| 11 | `"dependencies": {` | Dependencias de ejecución. |
| 12 | `"react": "18.3.1",` | Librería de interfaces de React. |
| 13 | `"react-dom": "18.3.1"` | Renderizado de React en el DOM. |
| 14 | `},` | Cierra dependencias de ejecución. |
| 15 | `"devDependencies": {` | Dependencias solo para desarrollo/construcción. |
| 16 | `"@vitejs/plugin-react": "4.3.4",` | Plugin que transforma JSX y habilita Fast Refresh. |
| 17 | `"vite": "5.4.11"` | Servidor de desarrollo y empaquetador. |
| 18 | `}` | Cierra devDependencies. |
| 19 | `}` | Cierra el JSON. |

---

## 3.2 `frontend/vite.config.js`

| Línea | Código | Explicación |
|---|---|---|
| 1 | `import { defineConfig } from 'vite';` | Helper tipado para la configuración de Vite. |
| 2 | `import react from '@vitejs/plugin-react';` | Importa el plugin de React. |
| 3 | *(vacía)* | Separación. |
| 4 | `export default defineConfig({` | Exporta la configuración del proyecto. |
| 5 | `plugins: [react()],` | Activa la transformación de JSX. |
| 6 | `server: {` | Configura el servidor de desarrollo. |
| 7 | `host: '0.0.0.0',` | Escucha en todas las interfaces (necesario dentro del contenedor). |
| 8 | `port: 5173` | Puerto del frontend. |
| 9 | `}` | Cierra `server`. |
| 10 | `});` | Cierra la configuración. |

---

## 3.3 `frontend/index.html`

| Línea | Código | Explicación |
|---|---|---|
| 1 | `<!doctype html>` | Declara documento HTML5. |
| 2 | `<html lang="es">` | Idioma español para accesibilidad. |
| 3 | `<head>` | Abre la cabecera. |
| 4 | `<meta charset="UTF-8" />` | Codificación UTF-8 (tildes correctas). |
| 5 | `<meta name="viewport" ... />` | Adapta la vista a móviles. |
| 6 | `<title>Catálogo de productos ...</title>` | Título de la pestaña. |
| 7 | `</head>` | Cierra la cabecera. |
| 8 | `<body>` | Abre el cuerpo. |
| 9 | `<div id="root"></div>` | Punto de montaje de React. |
| 10 | `<script type="module" src="/src/main.jsx"></script>` | Carga el entrypoint como módulo ES. |
| 11 | `</body>` | Cierra el cuerpo. |
| 12 | `</html>` | Cierra el documento. |

---

## 3.4 `frontend/src/main.jsx`

| Línea | Código | Explicación |
|---|---|---|
| 1 | `import React from 'react';` | Importa React para `StrictMode`. |
| 2 | `import ReactDOM from 'react-dom/client';` | API moderna de renderizado (React 18). |
| 3 | `import App from './App.jsx';` | Importa el componente principal. |
| 4 | *(vacía)* | Separación. |
| 5 | `ReactDOM.createRoot(document.getElementById('root')).render(` | Crea la raíz React sobre `<div id="root">`. |
| 6 | `<React.StrictMode>` | Activa comprobaciones de desarrollo. |
| 7 | `<App />` | Monta la aplicación. |
| 8 | `</React.StrictMode>` | Cierra StrictMode. |
| 9 | `);` | Cierra `render`. |

---

## 3.5 `frontend/src/App.jsx`

| Línea | Código | Explicación |
|---|---|---|
| 1 | `import { useCallback, useEffect, useState } from 'react';` | Hooks de estado, efecto y función memorizada. |
| 2 | `import './styles.css';` | Importa la hoja de estilos. |
| 3 | *(vacía)* | Separación. |
| 4 | `const API_URL = import.meta.env.VITE_API_URL` | Toma la URL del entorno inyectada por Vite. |
| 5 | `\|\| 'http://localhost:8080/catalogo-microservicio/api/v1/productos';` | Valor por defecto del caso (se usa si no hay variable). |
| 6 | *(vacía)* | Separación. |
| 7 | `const FORMULARIO_VACIO = { nombre: '', precio: '', stock: '' };` | Estado inicial del formulario; reutilizado para limpiarlo. |
| 8 | *(vacía)* | Separación. |
| 9 | `export default function App() {` | Componente funcional principal. |
| 10 | `const [productos, setProductos] = useState([]);` | Estado de la tabla de productos. |
| 11 | `const [formulario, setFormulario] = useState(FORMULARIO_VACIO);` | Estado controlado de los tres campos. |
| 12 | `const [estado, setEstado] = useState('cargando');` | Estado de conexión: cargando/listo/error. |
| 13 | `const [error, setError] = useState('');` | Mensaje de error para el aviso rojo. |
| 14 | *(vacía)* | Separación. |
| 15 | `const cargarProductos = useCallback(async () => {` | Función memorizada que consume el `GET`. |
| 16 | `setEstado('cargando');` | Marca la carga en la interfaz. |
| 17 | `setError('');` | Limpia errores anteriores. |
| 18 | `try {` | Inicia manejo de errores. |
| 19 | `const respuesta = await fetch(API_URL);` | Petición HTTP GET al microservicio. |
| 20 | `if (!respuesta.ok) {` | Detecta respuestas 4xx/5xx (fetch no las lanza por sí solo). |
| 21 | `throw new Error(...respuesta.status...);` | Lanza error con el código HTTP. |
| 22 | `}` | Cierra el `if`. |
| 23 | `const datos = await respuesta.json();` | Convierte el cuerpo JSON a array JS. |
| 24 | `setProductos(datos);` | Guarda los productos en el estado. |
| 25 | `setEstado('listo');` | Interfaz en estado correcto. |
| 26 | `} catch (fallo) {` | Captura errores de red o de estado. |
| 27 | `setError(...fallo.message...);` | Muestra "Microservicio no disponible". |
| 28 | `setEstado('error');` | Cambia el indicador a error, sin borrar la tabla (resiliencia). |
| 29 | `}` | Cierra el `catch`. |
| 30 | `}, []);` | Memoriza la función sin dependencias. |
| 31 | *(vacía)* | Separación. |
| 32 | `useEffect(() => {` | Efecto que se ejecuta tras el montaje. |
| 33 | `cargarProductos();` | Carga inicial del catálogo. |
| 34 | `}, [cargarProductos]);` | Se vuelve a ejecutar si la función cambia. |
| 35 | *(vacía)* | Separación. |
| 36 | `const cambiarCampo = (evento) => {` | Maneja los `onChange` de los inputs. |
| 37 | `const { name, value } = evento.target;` | Extrae el nombre y valor del campo modificado. |
| 38 | `setFormulario((anterior) => ({ ...anterior, [name]: value }));` | Actualiza solo la clave correspondiente del estado. |
| 39 | `};` | Cierra el manejador. |
| 40 | *(vacía)* | Separación. |
| 41 | `const agregarProducto = async (evento) => {` | Maneja el envío del formulario (POST). |
| 42 | `evento.preventDefault();` | Evita que el navegador recargue la página. |
| 43 | `const nuevoProducto = {` | Construye el objeto que exige la API. |
| 44 | `nombre: formulario.nombre.trim(),` | Quita espacios extremos al nombre. |
| 45 | `precio: Number(formulario.precio),` | Convierte el texto a número decimal. |
| 46 | `stock: Number(formulario.stock)` | Convierte el texto a número entero. |
| 47 | `};` | Cierra el objeto. |
| 48 | `try {` | Inicia manejo de errores del POST. |
| 49 | `const respuesta = await fetch(API_URL, {` | Envía la petición POST a la misma URL base. |
| 50 | `method: 'POST',` | Verbo HTTP. |
| 51 | `headers: { 'Content-Type': 'application/json' },` | Indica que el cuerpo es JSON. |
| 52 | `body: JSON.stringify(nuevoProducto)` | Serializa el objeto al cuerpo. |
| 53 | `});` | Cierra las opciones y `fetch`. |
| 54 | `if (!respuesta.ok) {` | Comprueba que el backend devolvió 201. |
| 55 | `throw new Error(...);` | Lanza error si no fue exitoso. |
| 56 | `}` | Cierra el `if`. |
| 57 | `setFormulario(FORMULARIO_VACIO);` | Limpia los campos tras guardar. |
| 58 | `await cargarProductos();` | Recarga la tabla para ver el producto nuevo. |
| 59 | `} catch (fallo) {` | Captura fallos del POST. |
| 60 | `setError(...);` | Muestra "No se pudo guardar". |
| 61 | `setEstado('error');` | Marca el estado de error. |
| 62 | `}` | Cierra el `catch`. |
| 63 | `};` | Cierra el manejador. |
| 64 | *(vacía)* | Separación. |
| 65 | `const eliminarProducto = async (id) => {` | Maneja el borrado por ID. |
| 66 | `try {` | Inicia manejo de errores del DELETE. |
| 67 | `const respuesta = await fetch(\`${API_URL}/${id}\`, { method: 'DELETE' });` | Concatena el ID a la URL y envía DELETE. |
| 68 | `if (!respuesta.ok) {` | Verifica el código de respuesta. |
| 69 | `throw new Error(...);` | Lanza error si falla. |
| 70 | `}` | Cierra el `if`. |
| 71 | `await cargarProductos();` | Refresca la tabla tras borrar. |
| 72 | `} catch (fallo) {` | Captura fallos del DELETE. |
| 73 | `setError(...);` | Muestra "No se pudo eliminar". |
| 74 | `setEstado('error');` | Marca error. |
| 75 | `}` | Cierra el `catch`. |
| 76 | `};` | Cierra el manejador. |
| 77 | *(vacía)* | Separación. |
| 78 | `return (` | Inicia el JSX renderizado. |
| 79 | `<main className="contenedor">` | Contenedor principal con estilo. |
| 80 | `<header>` | Cabecera de la página. |
| 81 | `<h1>Microservicio de Catálogo</h1>` | Título visible. |
| 82 | `<p>Jakarta EE 10 + MySQL + React ...</p>` | Subtítulo con la tecnología usada. |
| 83 | `<p className="endpoint">Contrato HTTP: ... {API_URL}</p>` | Muestra al estudiante la URL consumida. |
| 84 | `</header>` | Cierra la cabecera. |
| 85 | *(vacía)* | Separación. |
| 86 | `{error && <div className="aviso" role="alert">{error}</div>}` | Renderiza el aviso rojo solo si hay error. |
| 87 | `<div className={\`estado estado-${estado}\`}>` | Clase CSS dinámica según el estado. |
| 88 | `Estado del microservicio: <strong>{estado}</strong>` | Muestra cargando/listo/error. |
| 89 | `</div>` | Cierra el indicador. |
| 90 | *(vacía)* | Separación. |
| 91 | `<form onSubmit={agregarProducto} className="formulario">` | Formulario enlazado al POST. |
| 92 | `<input name="nombre" value={formulario.nombre} onChange={cambiarCampo}` | Input controlado de nombre. |
| 93 | `placeholder="Nombre del producto" required />` | Texto ayudante y validación HTML. |
| 94 | `<input name="precio" type="number" step="0.01" min="0"` | Input numérico con dos decimales y no negativo. |
| 95 | `value={formulario.precio} onChange={cambiarCampo}` | Vincula valor y manejador. |
| 96 | `placeholder="Precio ($)" required />` | Placeholder y campo obligatorio. |
| 97 | `<input name="stock" type="number" min="0"` | Input de stock entero no negativo. |
| 98 | `value={formulario.stock} onChange={cambiarCampo}` | Vincula valor y manejador. |
| 99 | `placeholder="Stock" required />` | Placeholder y obligatoriedad. |
| 100 | `<button type="submit">Guardar producto</button>` | Botón que dispara el POST. |
| 101 | `<button type="button" ... onClick={cargarProductos}>Recargar</button>` | Botón que fuerza un GET manual. |
| 102 | `</form>` | Cierra el formulario. |
| 103 | *(vacía)* | Separación. |
| 104 | `<table>` | Inicia la tabla del catálogo. |
| 105 | `<thead>` | Cabecera de la tabla. |
| 106 | `<tr>` | Fila de títulos. |
| 107 | `<th>ID</th><th>Producto</th><th>Precio</th><th>Stock</th><th>Acción</th>` | Columnas visibles. |
| 108 | `</tr>` | Cierra la fila de títulos. |
| 109 | `</thead>` | Cierra la cabecera. |
| 110 | `<tbody>` | Cuerpo dinámico. |
| 111 | `{productos.map((producto) => (` | Itera el array devuelto por la API. |
| 112 | `<tr key={producto.id}>` | Fila con clave única por ID. |
| 113 | `<td>{producto.id}</td>` | Muestra el ID. |
| 114 | `<td>{producto.nombre}</td>` | Muestra el nombre. |
| 115 | `<td>${Number(producto.precio).toFixed(2)}</td>` | Formatea el precio con dos decimales. |
| 116 | `<td>{producto.stock}</td>` | Muestra el stock. |
| 117 | `<td>` | Celda de acciones. |
| 118 | `<button className="peligro" onClick={() => eliminarProducto(producto.id)}>` | Botón que llama al DELETE con el ID de la fila. |
| 119 | `Eliminar` | Texto del botón. |
| 120 | `</button>` | Cierra el botón. |
| 121 | `</td>` | Cierra la celda. |
| 122 | `</tr>` | Cierra la fila. |
| 123 | `))}` | Cierra el `map`. |
| 124 | `{productos.length === 0 && estado === 'listo' && (` | Si no hay datos y la carga terminó, muestra mensaje vacío. |
| 125 | `<tr><td colSpan="5">No hay productos registrados.</td></tr>` | Fila de estado vacío ocupando 5 columnas. |
| 126 | `)}` | Cierra la condición. |
| 127 | `</tbody>` | Cierra el cuerpo de la tabla. |
| 128 | `</table>` | Cierra la tabla. |
| 129 | *(vacía)* | Separación. |
| 130 | `<footer>Arquitectura desacoplada: ...</footer>` | Refuerza el concepto didáctico del desacoplamiento. |
| 131 | `</main>` | Cierra el contenedor. |
| 132 | `);` | Cierra el `return`. |
| 133 | `}` | Cierra el componente `App`. |

---

## 3.6 `frontend/src/styles.css`

| Línea | Código | Explicación |
|---|---|---|
| 1 | `:root {` | Variables/estilos globales aplicados al documento. |
| 2 | `font-family: system-ui, sans-serif;` | Tipografía del sistema. |
| 3 | `color: #14213d;` | Color de texto azul oscuro. |
| 4 | `background: #f4f6fb;` | Fondo claro. |
| 5 | `}` | Cierra `:root`. |
| 6 | *(vacía)* | Separación. |
| 7 | `body { margin: 0; }` | Quita el margen por defecto del navegador. |
| 8 | *(vacía)* | Separación. |
| 9 | `.contenedor { max-width: 860px; ... }` | Ancho máximo y centrado del contenido. |
| 10 | *(vacía)* | Separación. |
| 11 | `header h1 { ... }` | Estilo del título. |
| 12 | *(vacía)* | Separación. |
| 13 | `header p { ... }` | Estilo de los párrafos de la cabecera. |
| 14 | *(vacía)* | Separación. |
| 15 | `.endpoint { font-size: 12px; word-break: break-all; }` | URL larga legible y pequeña. |
| 16 | *(vacía)* | Separación. |
| 17 | `.aviso {` | Estilo del banner de error. |
| 18 | `background: #ffe3e3;` | Fondo rojo claro. |
| 19 | `border: 1px solid #ff8787;` | Borde rojo. |
| 20 | `border-radius: 8px;` | Esquinas redondeadas. |
| 21 | `padding: 10px 14px;` | Espaciado interior. |
| 22 | `margin: 16px 0;` | Espaciado exterior. |
| 23 | `}` | Cierra `.aviso`. |
| 24 | *(vacía)* | Separación. |
| 25 | `.estado { margin: 16px 0; font-size: 14px; }` | Estilo del indicador de estado. |
| 26 | *(vacía)* | Separación. |
| 27 | `.estado-listo strong { color: #2b8a3e; }` | Verde cuando el servicio responde. |
| 28 | `.estado-cargando strong { color: #e67700; }` | Ámbar mientras carga. |
| 29 | `.estado-error strong { color: #c92a2a; }` | Rojo cuando falla. |
| 30 | *(vacía)* | Separación. |
| 31 | `.formulario { display: flex; gap: 10px; flex-wrap: wrap; ... }` | Formulario flexible con separación entre campos. |
| 32 | *(vacía)* | Separación. |
| 33 | `input {` | Estilo común de los tres inputs. |
| 34 | `flex: 1 1 150px;` | Crecen y se reparten el espacio disponible. |
| 35 | `padding: 10px;` | Espaciado interior. |
| 36 | `border: 1px solid #ced4da;` | Borde gris. |
| 37 | `border-radius: 6px;` | Esquinas redondeadas. |
| 38 | `}` | Cierra `input`. |
| 39 | *(vacía)* | Separación. |
| 40 | `button {` | Estilo común de botones. |
| 41 | `padding: 10px 16px;` | Espaciado interior. |
| 42 | `border: 0;` | Sin borde. |
| 43 | `border-radius: 6px;` | Esquinas redondeadas. |
| 44 | `background: #1d3557;` | Azul oscuro. |
| 45 | `color: white;` | Texto blanco. |
| 46 | `cursor: pointer;` | Cursor de mano. |
| 47 | `}` | Cierra `button`. |
| 48 | *(vacía)* | Separación. |
| 49 | `button.secundario { background: #495057; }` | Botón "Recargar" en gris. |
| 50 | `button.peligro { background: #c92a2a; ... }` | Botón "Eliminar" en rojo y más pequeño. |
| 51 | *(vacía)* | Separación. |
| 52 | `table { width: 100%; border-collapse: collapse; ... }` | Tabla completa con bordes unificados. |
| 53 | *(vacía)* | Separación. |
| 54 | `th, td { border: 1px solid #dee2e6; padding: 10px; ... }` | Celdas con borde y texto a la izquierda. |
| 55 | *(vacía)* | Separación. |
| 56 | `th { background: #e9ecef; }` | Cabecera gris clara. |
| 57 | *(vacía)* | Separación. |
| 58 | `footer { margin-top: 18px; font-size: 12px; ... }` | Nota final pequeña y gris. |

---

## 3.7 `frontend/Dockerfile`

| Línea | Código | Explicación |
|---|---|---|
| 1 | `FROM node:20-alpine` | Imagen base ligera con Node 20. |
| 2 | `WORKDIR /app` | Directorio de trabajo dentro del contenedor. |
| 3 | `COPY package*.json ./` | Copia `package.json` y su lockfile para instalar dependencias. |
| 4 | `RUN npm install` | Instala React, Vite y el plugin. |
| 5 | `COPY . .` | Copia el resto de archivos del frontend. |
| 6 | `EXPOSE 5173` | Documenta el puerto del servidor de desarrollo. |
| 7 | `CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]` | Arranca Vite accesible desde fuera del contenedor. |
