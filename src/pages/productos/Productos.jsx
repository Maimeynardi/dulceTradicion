
import { useState, useEffect } from "react";
import "./Productos.css";
import ProductCard from "../../components/productCard/productCard";
import {
    obtenerProductos,
    obtenerSubcategorias
} from "../../data/productosService";

function cantidadPorPantalla() {
    if (window.innerWidth <= 600) return 4;
    if (window.innerWidth <= 1024) return 8;
    return 12;
}

function normalizar(texto) {
    return texto
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
}

function Productos() {
    const [categoriaActiva, setCategoriaActiva] = useState("panaderia");
    const [subcategoriaActiva, setSubcategoriaActiva] = useState("todos");
    const [productos, setProductos] = useState([]);
    const [subcategorias, setSubcategorias] = useState([]);
    const [busqueda, setBusqueda] = useState("");
    const [pagina, setPagina] = useState(1);
    const [PRODUCTOS_POR_PAGINA, setProductosPorPagina] =
    useState(cantidadPorPantalla);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);

    // Cargar datos desde Supabase
    // Ajustar paginación según el tamaño de pantalla
    useEffect(() => {
            function ajustarPaginacion() {
                const cantidad = cantidadPorPantalla();

                if (cantidad !== PRODUCTOS_POR_PAGINA) {
                    setProductosPorPagina(cantidad);
                    setPagina(1);
                }
            }

            window.addEventListener("resize", ajustarPaginacion);

            return () => {
                window.removeEventListener("resize", ajustarPaginacion);
            };
        }, [PRODUCTOS_POR_PAGINA]);

    // Cargar datos desde Supabase
    useEffect(() => {
        let vigente = true;

        async function cargarDatos() {
            try {
                const [listaProductos, listaSubcategorias] =
                    await Promise.all([
                        obtenerProductos(),
                        obtenerSubcategorias()
                    ]);

                if (vigente) {
                    setProductos(listaProductos);
                    setSubcategorias(listaSubcategorias);
                }
            } catch (error) {
                console.error(error);
                if (vigente) {
                    setError("No se pudieron cargar los productos.");
                }
            } finally {
                if (vigente) setCargando(false);
            }
        }

        cargarDatos();

        return () => {
            vigente = false;
        };
    }, []);

    // Productos de la categoría principal
    const productosCategoria = productos.filter(
        (producto) => producto.categoria === categoriaActiva
    );

    // Mostrar únicamente subcategorías con productos
    const subcategoriasDisponibles = subcategorias.filter(
        (subcategoria) =>
            productosCategoria.some(
                (producto) =>
                    producto.subcategoria_id === subcategoria.id
            )
    );

    // Filtrar por subcategoría y búsqueda
    const productosFiltrados = productosCategoria.filter(
        (producto) => {
            const coincideSubcategoria =
                subcategoriaActiva === "todos" ||
                producto.subcategoria_id === subcategoriaActiva;

            const coincideBusqueda = normalizar(
                producto.nombre
            ).includes(normalizar(busqueda));

            return coincideSubcategoria && coincideBusqueda;
        }
    );

    // Paginación
    const totalPaginas = Math.ceil(
        productosFiltrados.length / PRODUCTOS_POR_PAGINA
    );

    const inicio = (pagina - 1) * PRODUCTOS_POR_PAGINA;

    const productosVisibles = productosFiltrados.slice(
        inicio,
        inicio + PRODUCTOS_POR_PAGINA
    );

    function cambiarCategoria(categoria) {
        setCategoriaActiva(categoria);
        setSubcategoriaActiva("todos");
        setBusqueda("");
        setPagina(1);
    }

    function cambiarSubcategoria(subcategoria) {
        setSubcategoriaActiva(subcategoria);
        setPagina(1);
    }

    function cambiarPagina(nuevaPagina) {
        setPagina(nuevaPagina);

        document
            .getElementById("catalogo")
            ?.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
    }

    return (
        <main className="productos">

            {/* ENCABEZADO */}
            <div className="productos-header">
                <p className="productos-eyebrow">
                    DULCE TRADICIÓN
                </p>

                <h1>Nuestros productos</h1>

                <p>Descubrí todo lo que tenemos para vos.</p>
            </div>

            {/* CATEGORÍAS PRINCIPALES */}
            <div className="productos-tabs">
                {[
                    ["panaderia", "Panadería"],
                    ["almacen", "Almacén"],
                    ["comida", "Comidas"]
                ].map(([valor, nombre]) => (
                    <button
                        key={valor}
                        type="button"
                        className={
                            categoriaActiva === valor
                                ? "active"
                                : ""
                        }
                        onClick={() => cambiarCategoria(valor)}
                    >
                        {nombre}
                    </button>
                ))}
            </div>

            {/* SUBCATEGORÍAS */}
            {subcategoriasDisponibles.length > 0 && (
                <div className="productos-subcategorias">
                    <button
                        type="button"
                        className={
                            subcategoriaActiva === "todos"
                                ? "active"
                                : ""
                        }
                        onClick={() =>
                            cambiarSubcategoria("todos")
                        }
                    >
                        Todos
                    </button>

                    {subcategoriasDisponibles.map((subcategoria) => (
                        <button
                            key={subcategoria.id}
                            type="button"
                            className={
                                subcategoriaActiva === subcategoria.id
                                    ? "active"
                                    : ""
                            }
                            onClick={() =>
                                cambiarSubcategoria(subcategoria.id)
                            }
                        >
                            {subcategoria.nombre}
                        </button>
                    ))}
                </div>
            )}

            {/* BUSCADOR */}
            <div className="productos-buscador">
                <input
                    type="search"
                    placeholder="Buscar un producto..."
                    aria-label="Buscar un producto"
                    value={busqueda}
                    onChange={(e) => {
                        setBusqueda(e.target.value);
                        setPagina(1);
                    }}
                />
            </div>

            {/* CATÁLOGO */}
            <section
                className="productos-content"
                id="catalogo"
            >
                <div className="productos-resultados">
                    <h2>
                        {categoriaActiva === "panaderia"
                            ? "Productos de panadería"
                            : categoriaActiva === "almacen"
                            ? "Productos de almacén"
                            : "Comidas elaboradas"}
                    </h2>

                    {!cargando && !error && (
                        <span>
                            {productosFiltrados.length} productos
                        </span>
                    )}
                </div>

                {cargando ? (
                    <p className="productos-vacio">
                        Cargando productos...
                    </p>
                ) : error ? (
                    <p className="productos-vacio">
                        {error}
                    </p>
                ) : productosVisibles.length > 0 ? (
                    <div className="productos-grid">
                        {productosVisibles.map((producto) => (
                            <ProductCard
                                key={producto.id}
                                producto={producto}
                            />
                        ))}
                    </div>
                ) : (
                    <p className="productos-vacio">
                        {busqueda
                            ? "No encontramos productos con esa búsqueda."
                            : "Próximamente agregaremos más productos."}
                    </p>
                )}

                {/* PAGINACIÓN */}
                {!cargando && !error && totalPaginas > 1 && (
                    <nav
                        className="productos-paginacion"
                        aria-label="Paginación del catálogo"
                    >
                        <button
                            disabled={pagina === 1}
                            onClick={() => cambiarPagina(pagina - 1)}
                        >
                            ←
                        </button>

                        {Array.from(
                            { length: totalPaginas },
                            (_, index) => index + 1
                        ).map((numero) => (
                            <button
                                key={numero}
                                className={
                                    pagina === numero
                                        ? "active"
                                        : ""
                                }
                                aria-current={
                                    pagina === numero
                                        ? "page"
                                        : undefined
                                }
                                onClick={() => cambiarPagina(numero)}
                            >
                                {numero}
                            </button>
                        ))}

                        <button
                            disabled={pagina === totalPaginas}
                            onClick={() => cambiarPagina(pagina + 1)}
                        >
                            →
                        </button>
                    </nav>
                )}
            </section>
        </main>
    );
}

export default Productos;
