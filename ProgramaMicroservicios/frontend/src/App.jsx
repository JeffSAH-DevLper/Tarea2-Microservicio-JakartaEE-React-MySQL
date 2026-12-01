import { useCallback, useEffect, useState } from 'react';
import './styles.css';

const API_URL = import.meta.env.VITE_API_URL
    || 'http://localhost:8080/catalogo-microservicio/api/v1/productos';

const FORMULARIO_VACIO = { nombre: '', precio: '', stock: '' };

export default function App() {
    const [productos, setProductos] = useState([]);
    const [formulario, setFormulario] = useState(FORMULARIO_VACIO);
    const [estado, setEstado] = useState('cargando');
    const [error, setError] = useState('');

    const cargarProductos = useCallback(async () => {
        setEstado('cargando');
        setError('');
        try {
            const respuesta = await fetch(API_URL);
            if (!respuesta.ok) {
                throw new Error(`Respuesta HTTP ${respuesta.status}`);
            }
            const datos = await respuesta.json();
            setProductos(datos);
            setEstado('listo');
        } catch (fallo) {
            setError(`Microservicio no disponible: ${fallo.message}`);
            setEstado('error');
        }
    }, []);

    useEffect(() => {
        cargarProductos();
    }, [cargarProductos]);

    const cambiarCampo = (evento) => {
        const { name, value } = evento.target;
        setFormulario((anterior) => ({ ...anterior, [name]: value }));
    };

    const agregarProducto = async (evento) => {
        evento.preventDefault();
        const nuevoProducto = {
            nombre: formulario.nombre.trim(),
            precio: Number(formulario.precio),
            stock: Number(formulario.stock)
        };
        try {
            const respuesta = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(nuevoProducto)
            });
            if (!respuesta.ok) {
                throw new Error(`Respuesta HTTP ${respuesta.status}`);
            }
            setFormulario(FORMULARIO_VACIO);
            await cargarProductos();
        } catch (fallo) {
            setError(`No se pudo guardar: ${fallo.message}`);
            setEstado('error');
        }
    };

    const eliminarProducto = async (id) => {
        try {
            const respuesta = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
            if (!respuesta.ok) {
                throw new Error(`Respuesta HTTP ${respuesta.status}`);
            }
            await cargarProductos();
        } catch (fallo) {
            setError(`No se pudo eliminar: ${fallo.message}`);
            setEstado('error');
        }
    };

    return (
        <main className="contenedor">
            <header>
                <h1>Microservicio de Catálogo</h1>
                <p>Jakarta EE 10 + MySQL + React · Puerto del frontend: 5173</p>
                <p className="endpoint">Contrato HTTP: GET / POST / DELETE {API_URL}</p>
            </header>

            {error && <div className="aviso" role="alert">{error}</div>}
            <div className={`estado estado-${estado}`}>
                Estado del microservicio: <strong>{estado}</strong>
            </div>

            <form onSubmit={agregarProducto} className="formulario">
                <input name="nombre" value={formulario.nombre} onChange={cambiarCampo}
                       placeholder="Nombre del producto" required />
                <input name="precio" type="number" step="0.01" min="0"
                       value={formulario.precio} onChange={cambiarCampo}
                       placeholder="Precio ($)" required />
                <input name="stock" type="number" min="0"
                       value={formulario.stock} onChange={cambiarCampo}
                       placeholder="Stock" required />
                <button type="submit">Guardar producto</button>
                <button type="button" className="secundario" onClick={cargarProductos}>Recargar</button>
            </form>

            <table>
                <thead>
                    <tr>
                        <th>ID</th><th>Producto</th><th>Precio</th><th>Stock</th><th>Acción</th>
                    </tr>
                </thead>
                <tbody>
                    {productos.map((producto) => (
                        <tr key={producto.id}>
                            <td>{producto.id}</td>
                            <td>{producto.nombre}</td>
                            <td>${Number(producto.precio).toFixed(2)}</td>
                            <td>{producto.stock}</td>
                            <td>
                                <button className="peligro" onClick={() => eliminarProducto(producto.id)}>
                                    Eliminar
                                </button>
                            </td>
                        </tr>
                    ))}
                    {productos.length === 0 && estado === 'listo' && (
                        <tr><td colSpan="5">No hay productos registrados.</td></tr>
                    )}
                </tbody>
            </table>

            <footer>Arquitectura desacoplada: React desconoce Java y MySQL; solo consume JSON.</footer>
        </main>
    );
}
