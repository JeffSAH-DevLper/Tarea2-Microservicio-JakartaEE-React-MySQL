package ec.edu.instituto.catalogo.config;

import jakarta.annotation.sql.DataSourceDefinition;
import jakarta.enterprise.context.ApplicationScoped;

@ApplicationScoped
@DataSourceDefinition(
        name = "java:global/CatalogoDS",
        className = "com.mysql.cj.jdbc.Driver",
        url = "jdbc:mysql://mysql:3306/db_catalogo_ms?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC&useUnicode=true&characterEncoding=UTF-8",
        user = "catalogo",
        password = "catalogo",
        minPoolSize = 2,
        maxPoolSize = 10
)
public class CatalogoDataSourceConfig {
}
