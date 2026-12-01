package ec.edu.instituto.catalogo.repository;

import ec.edu.instituto.catalogo.model.Producto;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.transaction.Transactional;
import java.util.List;

@ApplicationScoped
public class ProductoRepository {

    @PersistenceContext(unitName = "CatalogoPU")
    private EntityManager em;

    public List<Producto> listarTodos() {
        return em.createQuery("SELECT p FROM Producto p", Producto.class).getResultList();
    }

    @Transactional
    public Producto guardar(Producto producto) {
        em.persist(producto);
        return producto;
    }

    @Transactional
    public void eliminar(Long id) {
        Producto producto = em.find(Producto.class, id);
        if (producto != null) {
            em.remove(producto);
        }
    }
}
