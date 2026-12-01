# 2. Código del backend documentado línea por línea

Cada tabla reproduce el archivo real y explica **todas y cada una de sus líneas**, incluidas las líneas en blanco (separadores visuales sin efecto en ejecución).

---

## 2.1 `backend/pom.xml`

| Línea | Código | Explicación |
|---|---|---|
| 1 | `<?xml version="1.0" encoding="UTF-8"?>` | Declara documento XML con codificación UTF-8. |
| 2 | `<project xmlns="http://maven.apache.org/POM/4.0.0"` | Abre el POM y declara el espacio de nombres Maven 4.0.0. |
| 3 | `xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"` | Declara el espacio de nombres para los atributos de esquema. |
| 4 | `xsi:schemaLocation="...maven-4.0.0.xsd">` | Indica el XSD que valida el POM. |
| 5 | `<modelVersion>4.0.0</modelVersion>` | Versión del modelo del POM (obligatoria). |
| 6 | *(vacía)* | Separación entre modelo y coordenadas. |
| 7 | `<groupId>ec.edu.instituto</groupId>` | Identificador de organización del proyecto. |
| 8 | `<artifactId>catalogo-microservicio</artifactId>` | Nombre del artefacto. |
| 9 | `<version>1.0-SNAPSHOT</version>` | Versión en desarrollo. |
| 10 | `<packaging>war</packaging>` | Empaquetado como WAR, no JAR, porque es una aplicación Jakarta EE. |
| 11 | *(vacía)* | Separación. |
| 12 | `<name>catalogo-microservicio</name>` | Nombre legible para Maven. |
| 13 | `<description>...</description>` | Descripción del propósito del microservicio. |
| 14 | *(vacía)* | Separación. |
| 15 | `<properties>` | Abre propiedades de compilación. |
| 16 | `<maven.compiler.release>17</maven.compiler.release>` | Compila con API y bytecode de Java 17 (igual que el PDF). |
| 17 | `<project.build.sourceEncoding>UTF-8</...>` | Codificación de los fuentes (evita problemas con "Mecánico"). |
| 18 | `<project.reporting.outputEncoding>UTF-8</...>` | Codificación de informes generados. |
| 19 | `</properties>` | Cierra propiedades. |
| 20 | *(vacía)* | Separación. |
| 21 | `<dependencies>` | Abre la lista de dependencias. |
| 22 | `<dependency>` | Inicia dependencia de la API Jakarta EE. |
| 23 | `<groupId>jakarta.platform</groupId>` | Grupo de la API Jakarta EE 10. |
| 24 | `<artifactId>jakarta.jakartaee-api</artifactId>` | Artefacto que contiene JPA, JAX-RS, CDI, etc. |
| 25 | `<version>10.0.0</version>` | Versión de la API (Jakarta EE 10). |
| 26 | `<scope>provided</scope>` | El servidor ya la aporta; no se empaqueta en el WAR. |
| 27 | `</dependency>` | Cierra la dependencia. |
| 28 | `<dependency>` | Inicia dependencia del driver MySQL. |
| 29 | `<groupId>com.mysql</groupId>` | Grupo oficial del conector MySQL. |
| 30 | `<artifactId>mysql-connector-j</artifactId>` | Driver JDBC moderno de MySQL. |
| 31 | `<version>8.3.0</version>` | Versión fijada del driver. |
| 32 | `</dependency>` | Cierra la dependencia. |
| 33 | `</dependencies>` | Cierra la lista de dependencias. |
| 34 | *(vacía)* | Separación. |
| 35 | `<build>` | Abre configuración de construcción. |
| 36 | `<finalName>catalogo-microservicio</finalName>` | Nombre del WAR generado: `catalogo-microservicio.war`. |
| 37 | `<plugins>` | Abre plugins de build. |
| 38 | `<plugin>` | Inicia el plugin del compilador. |
| 39 | `<groupId>org.apache.maven.plugins</groupId>` | Grupo oficial de plugins Maven. |
| 40 | `<artifactId>maven-compiler-plugin</artifactId>` | Plugin que compila el código Java. |
| 41 | `<version>3.13.0</version>` | Versión moderna que respeta `release` (evita el error "Source option 5" con Maven 3.8). |
| 42 | `<configuration>` | Abre la configuración del compilador. |
| 43 | `<release>${maven.compiler.release}</release>` | Compila contra la API de Java 17 definida en propiedades. |
| 44 | `</configuration>` | Cierra configuración. |
| 45 | `</plugin>` | Cierra el plugin del compilador. |
| 46 | `<plugin>` | Inicia el plugin de empaquetado WAR. |
| 47 | `<groupId>org.apache.maven.plugins</groupId>` | Grupo oficial de plugins Maven. |
| 48 | `<artifactId>maven-war-plugin</artifactId>` | Plugin que genera el WAR. |
| 49 | `<version>3.4.0</version>` | Versión del plugin. |
| 50 | `<configuration>` | Abre su configuración. |
| 51 | `<failOnMissingWebXml>false</...>` | Permite WAR sin `web.xml` (Jakarta EE moderno usa anotaciones). |
| 52 | `</configuration>` | Cierra configuración. |
| 53 | `</plugin>` | Cierra plugin. |
| 54 | `</plugins>` | Cierra plugins. |
| 55 | `</build>` | Cierra build. |
| 56 | `</project>` | Cierra el POM. |

---

## 2.2 `backend/src/main/resources/META-INF/persistence.xml`

| Línea | Código | Explicación |
|---|---|---|
| 1 | `<?xml version="1.0" encoding="UTF-8"?>` | Cabecera XML UTF-8. |
| 2 | `<persistence version="3.0"` | Abre descriptor de persistencia JPA 3.0 (Jakarta EE 10). |
| 3 | `xmlns="https://jakarta.ee/xml/ns/persistence"` | Espacio de nombres oficial de Jakarta Persistence. |
| 4 | `xmlns:xsi="...XMLSchema-instance"` | Espacio de nombres de esquema. |
| 5 | `xsi:schemaLocation="...persistence_3_0.xsd">` | Ruta del XSD de validación. |
| 6 | `<persistence-unit name="CatalogoPU" transaction-type="JTA">` | Define la unidad de persistencia con transacciones JTA del servidor. |
| 7 | `<jta-data-source>java:global/CatalogoDS</jta-data-source>` | JNDI global del datasource creado por `@DataSourceDefinition`. |
| 8 | `<exclude-unlisted-classes>false</...>` | Permite descubrir automáticamente todas las entidades `@Entity` del WAR. |
| 9 | `<properties>` | Abre propiedades específicas del proveedor JPA. |
| 10 | `<property name="jakarta.persistence.schema-generation.database.action" value="none"/>` | No crear/modificar tablas: `init.sql` es la fuente del esquema. |
| 11 | `</properties>` | Cierra propiedades. |
| 12 | `</persistence-unit>` | Cierra la unidad de persistencia. |
| 13 | `</persistence>` | Cierra el descriptor. |

---

## 2.3 `database/init.sql`

| Línea | Código | Explicación |
|---|---|---|
| 1 | `-- Script idempotente: ...` | Comentario: la BD pertenece solo a este microservicio. |
| 2 | `SET NAMES utf8mb4;` | Fija UTF-8 en la sesión para que "Mecánico" no se guarde como "MecÃ¡nico". |
| 3 | *(vacía)* | Separación. |
| 4 | `CREATE DATABASE IF NOT EXISTS db_catalogo_ms` | Crea la base de datos privada solo si no existe. |
| 5 | `CHARACTER SET utf8mb4` | Juego de caracteres completo (incluye acentos y emoji). |
| 6 | `COLLATE utf8mb4_unicode_ci;` | Regla de comparación Unicode insensible a mayúsculas. |
| 7 | *(vacía)* | Separación. |
| 8 | `CREATE USER IF NOT EXISTS 'catalogo'@'%' ...` | Crea el usuario del microservicio para cualquier host del contenedor. |
| 9 | `GRANT ALL PRIVILEGES ON db_catalogo_ms.* ...` | Le da permisos **solo** sobre su base de datos (aislamiento). |
| 10 | *(vacía)* | Separación. |
| 11 | `USE db_catalogo_ms;` | Selecciona la base de datos para las sentencias siguientes. |
| 12 | *(vacía)* | Separación. |
| 13 | `CREATE TABLE IF NOT EXISTS productos (` | Crea la tabla si no existe. |
| 14 | `id BIGINT AUTO_INCREMENT PRIMARY KEY,` | Clave primaria numérica generada por MySQL. |
| 15 | `nombre VARCHAR(100) NOT NULL,` | Nombre obligatorio de hasta 100 caracteres. |
| 16 | `precio DECIMAL(10, 2) NOT NULL,` | Precio exacto con 2 decimales (no usar `float` en dinero). |
| 17 | `stock INT NOT NULL` | Unidades disponibles, obligatorias. |
| 18 | `);` | Cierra la definición de tabla. |
| 19 | *(vacía)* | Separación. |
| 20 | `INSERT INTO productos (nombre, precio, stock) VALUES` | Inserta datos semilla para la demostración. |
| 21 | `('Laptop Core i7', 950.00, 10),` | Primer producto; la coma indica que sigue otro. |
| 22 | `('Teclado Mecánico', 65.50, 25);` | Segundo producto; el punto y coma termina la sentencia. |

---

## 2.4 `CatalogoDataSourceConfig.java`

| Línea | Código | Explicación |
|---|---|---|
| 1 | `package ec.edu.instituto.catalogo.config;` | Paquete de configuración de infraestructura. |
| 2 | *(vacía)* | Separación. |
| 3 | `import jakarta.annotation.sql.DataSourceDefinition;` | Importa la anotación que crea un datasource JTA. |
| 4 | `import jakarta.enterprise.context.ApplicationScoped;` | Importa el ámbito CDI de aplicación (una sola instancia). |
| 5 | *(vacía)* | Separación. |
| 6 | `@ApplicationScoped` | El bean de configuración vive durante toda la aplicación. |
| 7 | `@DataSourceDefinition(` | Inicia la definición declarativa del datasource. |
| 8 | `name = "java:global/CatalogoDS",` | Nombre JNDI global; así JPA puede resolverlo en Payara Micro. |
| 9 | `className = "com.mysql.cj.jdbc.Driver",` | Clase del driver JDBC incluido en la imagen. |
| 10 | `url = "jdbc:mysql://mysql:3306/db_catalogo_ms?...",` | Cadena de conexión: host del servicio Compose, BD, sin SSL, UTF-8. |
| 11 | `user = "catalogo",` | Usuario creado en `init.sql`. |
| 12 | `password = "catalogo",` | Contraseña del usuario (demo; en producción usar secretos). |
| 13 | `minPoolSize = 2,` | Mínimo de conexiones del pool. |
| 14 | `maxPoolSize = 10` | Máximo de conexiones del pool. |
| 15 | `)` | Cierra la anotación. |
| 16 | `public class CatalogoDataSourceConfig {` | Clase marcadora: no tiene lógica, solo debe ser descubierta. |
| 17 | `}` | Cierra la clase. |

---

## 2.5 `JaxRsConfig.java`

| Línea | Código | Explicación |
|---|---|---|
| 1 | `package ec.edu.instituto.catalogo.config;` | Paquete de configuración. |
| 2 | *(vacía)* | Separación. |
| 3 | `import jakarta.ws.rs.ApplicationPath;` | Importa la anotación de ruta base de JAX-RS. |
| 4 | `import jakarta.ws.rs.core.Application;` | Importa la clase abstracta de configuración JAX-RS. |
| 5 | *(vacía)* | Separación. |
| 6 | `@ApplicationPath("/api/v1")` | Prefija todos los recursos REST con `/api/v1`. |
| 7 | `public class JaxRsConfig extends Application {` | Clase de arranque JAX-RS; el contenedor la detecta automáticamente. |
| 8 | `}` | Cierra la clase (no necesita código adicional). |

---

## 2.6 `CorsFilter.java`

| Línea | Código | Explicación |
|---|---|---|
| 1 | `package ec.edu.instituto.catalogo.config;` | Paquete de configuración. |
| 2 | *(vacía)* | Separación. |
| 3 | `import jakarta.ws.rs.container.ContainerRequestContext;` | Contexto de la petición entrante. |
| 4 | `import jakarta.ws.rs.container.ContainerRequestFilter;` | Interfaz del filtro de petición. |
| 5 | `import jakarta.ws.rs.container.ContainerResponseContext;` | Contexto de la respuesta saliente. |
| 6 | `import jakarta.ws.rs.container.ContainerResponseFilter;` | Interfaz del filtro de respuesta. |
| 7 | `import jakarta.ws.rs.container.PreMatching;` | Permite ejecutar el filtro antes de resolver el recurso. |
| 8 | `import jakarta.ws.rs.core.Response;` | Usado para construir la respuesta `OPTIONS`. |
| 9 | `import jakarta.ws.rs.ext.Provider;` | Marca la clase como proveedor JAX-RS descubrible. |
| 10 | `import java.io.IOException;` | Excepción declarada por los métodos de filtro. |
| 11 | *(vacía)* | Separación. |
| 12 | `@Provider` | Registra el filtro en el runtime JAX-RS. |
| 13 | `@PreMatching` | Garantiza que `OPTIONS` se intercepte aunque no exista método `OPTIONS`. |
| 14 | `public class CorsFilter implements ContainerRequestFilter, ContainerResponseFilter {` | Implementa ambos filtros en una sola clase. |
| 15 | *(vacía)* | Separación. |
| 16 | `@Override` | Implementa el método de la interfaz de petición. |
| 17 | `public void filter(ContainerRequestContext request) throws IOException {` | Método ejecutado antes de llegar al recurso. |
| 18 | `if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {` | Detecta una petición de preflight CORS del navegador. |
| 19 | `request.abortWith(Response.ok().build());` | Responde `200` sin ejecutar el recurso REST. |
| 20 | `}` | Cierra el `if`. |
| 21 | `}` | Cierra el filtro de petición. |
| 22 | *(vacía)* | Separación. |
| 23 | `@Override` | Implementa el método de la interfaz de respuesta. |
| 24 | `public void filter(ContainerRequestContext request, ContainerResponseContext response) throws IOException {` | Método ejecutado antes de enviar la respuesta. |
| 25 | `response.getHeaders().add("Access-Control-Allow-Origin", "*");` | Autoriza a cualquier origen (React en otro puerto). |
| 26 | `response.getHeaders().add("Access-Control-Allow-Headers", "...");` | Autoriza las cabeceras que React puede enviar. |
| 27 | `response.getHeaders().add("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");` | Declara los métodos HTTP permitidos. |
| 28 | `response.getHeaders().add("Access-Control-Max-Age", "3600");` | Cachea el preflight durante una hora. |
| 29 | `}` | Cierra el filtro de respuesta. |
| 30 | `}` | Cierra la clase. |

---

## 2.7 `Producto.java`

| Línea | Código | Explicación |
|---|---|---|
| 1 | `package ec.edu.instituto.catalogo.model;` | Paquete del modelo de dominio. |
| 2 | *(vacía)* | Separación. |
| 3 | `import jakarta.persistence.Column;` | Anotación de mapeo de columna. |
| 4 | `import jakarta.persistence.Entity;` | Marca la clase como entidad JPA. |
| 5 | `import jakarta.persistence.GeneratedValue;` | Indica que el ID lo genera la BD. |
| 6 | `import jakarta.persistence.GenerationType;` | Enumera las estrategias de generación. |
| 7 | `import jakarta.persistence.Id;` | Marca la clave primaria. |
| 8 | `import jakarta.persistence.Table;` | Define el nombre de tabla. |
| 9 | `import java.math.BigDecimal;` | Tipo exacto para dinero. |
| 10 | *(vacía)* | Separación. |
| 11 | `@Entity` | Esta clase se persiste en la tabla `productos`. |
| 12 | `@Table(name = "productos")` | Nombre de la tabla creada en `init.sql`. |
| 13 | `public class Producto {` | Declara la entidad. |
| 14 | *(vacía)* | Separación. |
| 15 | `@Id` | `id` es la clave primaria. |
| 16 | `@GeneratedValue(strategy = GenerationType.IDENTITY)` | MySQL genera el valor con `AUTO_INCREMENT`. |
| 17 | `private Long id;` | Campo ID (objeto para poder ser nulo antes de persistir). |
| 18 | *(vacía)* | Separación. |
| 19 | `@Column(nullable = false, length = 100)` | `nombre` obligatorio y máximo 100 caracteres. |
| 20 | `private String nombre;` | Campo nombre. |
| 21 | *(vacía)* | Separación. |
| 22 | `@Column(nullable = false)` | `precio` obligatorio. |
| 23 | `private BigDecimal precio;` | Campo precio con precisión decimal exacta. |
| 24 | *(vacía)* | Separación. |
| 25 | `@Column(nullable = false)` | `stock` obligatorio. |
| 26 | `private Integer stock;` | Campo de existencias. |
| 27 | *(vacía)* | Separación. |
| 28 | `public Producto() {` | Constructor vacío exigido por JPA para instanciar la entidad. |
| 29 | `}` | Cierra el constructor. |
| 30 | *(vacía)* | Separación. |
| 31 | `public Long getId() {` | Getter del ID (también lo usa JSON-B al serializar). |
| 32 | `return id;` | Devuelve el ID. |
| 33 | `}` | Cierra getter. |
| 34 | *(vacía)* | Separación. |
| 35 | `public void setId(Long id) {` | Setter del ID (lo usa JPA). |
| 36 | `this.id = id;` | Asigna el valor al campo de instancia. |
| 37 | `}` | Cierra setter. |
| 38 | *(vacía)* | Separación. |
| 39 | `public String getNombre() {` | Getter del nombre. |
| 40 | `return nombre;` | Devuelve el nombre. |
| 41 | `}` | Cierra getter. |
| 42 | *(vacía)* | Separación. |
| 43 | `public void setNombre(String nombre) {` | Setter del nombre (JSON-B lo usa al deserializar el POST). |
| 44 | `this.nombre = nombre;` | Asigna el nombre. |
| 45 | `}` | Cierra setter. |
| 46 | *(vacía)* | Separación. |
| 47 | `public BigDecimal getPrecio() {` | Getter del precio. |
| 48 | `return precio;` | Devuelve el precio. |
| 49 | `}` | Cierra getter. |
| 50 | *(vacía)* | Separación. |
| 51 | `public void setPrecio(BigDecimal precio) {` | Setter del precio (convierte el número JSON a `BigDecimal`). |
| 52 | `this.precio = precio;` | Asigna el precio. |
| 53 | `}` | Cierra setter. |
| 54 | *(vacía)* | Separación. |
| 55 | `public Integer getStock() {` | Getter del stock. |
| 56 | `return stock;` | Devuelve el stock. |
| 57 | `}` | Cierra getter. |
| 58 | *(vacía)* | Separación. |
| 59 | `public void setStock(Integer stock) {` | Setter del stock. |
| 60 | `this.stock = stock;` | Asigna el stock. |
| 61 | `}` | Cierra setter. |
| 62 | `}` | Cierra la clase. |

---

## 2.8 `ProductoRepository.java`

| Línea | Código | Explicación |
|---|---|---|
| 1 | `package ec.edu.instituto.catalogo.repository;` | Paquete de acceso a datos. |
| 2 | *(vacía)* | Separación. |
| 3 | `import ec.edu.instituto.catalogo.model.Producto;` | Entidad sobre la que opera el repositorio. |
| 4 | `import jakarta.enterprise.context.ApplicationScoped;` | Ámbito CDI de la clase. |
| 5 | `import jakarta.persistence.EntityManager;` | API JPA para persistir y consultar. |
| 6 | `import jakarta.persistence.PersistenceContext;` | Inyecta el `EntityManager` configurado. |
| 7 | `import jakarta.transaction.Transactional;` | Delimita transacciones JTA. |
| 8 | `import java.util.List;` | Tipo de la lista devuelta. |
| 9 | *(vacía)* | Separación. |
| 10 | `@ApplicationScoped` | Un único repositorio compartido por la aplicación. |
| 11 | `public class ProductoRepository {` | Declara el repositorio. |
| 12 | *(vacía)* | Separación. |
| 13 | `@PersistenceContext(unitName = "CatalogoPU")` | Enlaza con la unidad de persistencia de `persistence.xml`. |
| 14 | `private EntityManager em;` | `EntityManager` inyectado por el contenedor. |
| 15 | *(vacía)* | Separación. |
| 16 | `public List<Producto> listarTodos() {` | Consulta todos los productos. |
| 17 | `return em.createQuery("SELECT p FROM Producto p", Producto.class).getResultList();` | JPQL → SQL `SELECT * FROM productos`; devuelve la lista. |
| 18 | `}` | Cierra el método. |
| 19 | *(vacía)* | Separación. |
| 20 | `@Transactional` | Inicia/confirma una transacción JTA automáticamente. |
| 21 | `public Producto guardar(Producto producto) {` | Inserta una entidad nueva. |
| 22 | `em.persist(producto);` | Registra la entidad en el contexto de persistencia; genera el `INSERT`. |
| 23 | `return producto;` | Devuelve la entidad con su ID ya asignado. |
| 24 | `}` | Cierra el método. |
| 25 | *(vacía)* | Separación. |
| 26 | `@Transactional` | Garantiza que el borrado sea atómico. |
| 27 | `public void eliminar(Long id) {` | Elimina por clave primaria. |
| 28 | `Producto producto = em.find(Producto.class, id);` | Busca la entidad con `SELECT ... WHERE id = ?`. |
| 29 | `if (producto != null) {` | Solo elimina si existe (evita error si el ID ya se borró). |
| 30 | `em.remove(producto);` | Marca la entidad para borrado; genera el `DELETE`. |
| 31 | `}` | Cierra el `if`. |
| 32 | `}` | Cierra el método. |
| 33 | `}` | Cierra la clase. |

---

## 2.9 `ProductoResource.java`

| Línea | Código | Explicación |
|---|---|---|
| 1 | `package ec.edu.instituto.catalogo.resource;` | Paquete de la capa REST. |
| 2 | *(vacía)* | Separación. |
| 3 | `import ec.edu.instituto.catalogo.model.Producto;` | Entidad usada en el cuerpo JSON. |
| 4 | `import ec.edu.instituto.catalogo.repository.ProductoRepository;` | Repositorio inyectado. |
| 5 | `import jakarta.inject.Inject;` | Inyección de dependencias CDI. |
| 6 | `import jakarta.ws.rs.Consumes;` | Tipo MIME aceptado en peticiones. |
| 7 | `import jakarta.ws.rs.DELETE;` | Anotación del verbo DELETE. |
| 8 | `import jakarta.ws.rs.GET;` | Anotación del verbo GET. |
| 9 | `import jakarta.ws.rs.POST;` | Anotación del verbo POST. |
| 10 | `import jakarta.ws.rs.Path;` | Ruta del recurso. |
| 11 | `import jakarta.ws.rs.PathParam;` | Parámetro de la URL. |
| 12 | `import jakarta.ws.rs.Produces;` | Tipo MIME de la respuesta. |
| 13 | `import jakarta.ws.rs.core.MediaType;` | Constantes `APPLICATION_JSON`. |
| 14 | `import jakarta.ws.rs.core.Response;` | Construcción de respuestas HTTP. |
| 15 | `import java.util.List;` | Tipo devuelto por el GET. |
| 16 | *(vacía)* | Separación. |
| 17 | `@Path("/productos")` | Ruta relativa: `/api/v1/productos`. |
| 18 | `@Produces(MediaType.APPLICATION_JSON)` | Toda respuesta se serializa a JSON. |
| 19 | `@Consumes(MediaType.APPLICATION_JSON)` | El cuerpo entrante debe ser JSON. |
| 20 | `public class ProductoResource {` | Declara el controlador REST. |
| 21 | *(vacía)* | Separación. |
| 22 | `@Inject` | CDI inyecta el repositorio. |
| 23 | `private ProductoRepository repository;` | Referencia a la capa de datos. |
| 24 | *(vacía)* | Separación. |
| 25 | `@GET` | Atiende `GET /api/v1/productos`. |
| 26 | `public List<Producto> obtenerProductos() {` | Método listador; JAX-RS serializa la lista. |
| 27 | `return repository.listarTodos();` | Delega la consulta al repositorio. |
| 28 | `}` | Cierra el método. |
| 29 | *(vacía)* | Separación. |
| 30 | `@POST` | Atiende `POST /api/v1/productos`. |
| 31 | `public Response crearProducto(Producto producto) {` | El cuerpo JSON se convierte automáticamente en `Producto`. |
| 32 | `if (producto == null \|\| producto.getNombre() == null \|\| producto.getNombre().isBlank()` | Valida cuerpo, nombre y nombre no vacío (primera parte). |
| 33 | `\|\| producto.getPrecio() == null \|\| producto.getStock() == null) {` | Valida que precio y stock estén presentes (segunda parte). |
| 34 | `return Response.status(Response.Status.BAD_REQUEST).build();` | Devuelve `400 Bad Request` si falta algún dato. |
| 35 | `}` | Cierra el `if`. |
| 36 | `Producto nuevo = repository.guardar(producto);` | Persiste la entidad dentro de una transacción. |
| 37 | `return Response.status(Response.Status.CREATED).entity(nuevo).build();` | Responde `201` con el producto creado (incluye su ID). |
| 38 | `}` | Cierra el método. |
| 39 | *(vacía)* | Separación. |
| 40 | `@DELETE` | Atiende `DELETE /api/v1/productos/{id}`. |
| 41 | `@Path("/{id}")` | El ID viaja en la URL. |
| 42 | `public Response eliminarProducto(@PathParam("id") Long id) {` | Convierte el segmento de URL a `Long`. |
| 43 | `repository.eliminar(id);` | Borra la entidad (si existe). |
| 44 | `return Response.noContent().build();` | Devuelve `204 No Content`, estándar para borrados. |
| 45 | `}` | Cierra el método. |
| 46 | `}` | Cierra la clase. |
