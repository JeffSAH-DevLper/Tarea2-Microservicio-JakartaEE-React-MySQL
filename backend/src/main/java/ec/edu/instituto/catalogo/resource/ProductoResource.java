package ec.edu.instituto.catalogo.resource;

import ec.edu.instituto.catalogo.model.Producto;
import ec.edu.instituto.catalogo.repository.ProductoRepository;
import jakarta.inject.Inject;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.DELETE;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import java.util.List;

@Path("/productos")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class ProductoResource {

    @Inject
    private ProductoRepository repository;

    @GET
    public List<Producto> obtenerProductos() {
        return repository.listarTodos();
    }

    @POST
    public Response crearProducto(Producto producto) {
        if (producto == null || producto.getNombre() == null || producto.getNombre().isBlank()
                || producto.getPrecio() == null || producto.getStock() == null) {
            return Response.status(Response.Status.BAD_REQUEST).build();
        }
        Producto nuevo = repository.guardar(producto);
        return Response.status(Response.Status.CREATED).entity(nuevo).build();
    }

    @DELETE
    @Path("/{id}")
    public Response eliminarProducto(@PathParam("id") Long id) {
        repository.eliminar(id);
        return Response.noContent().build();
    }
}
