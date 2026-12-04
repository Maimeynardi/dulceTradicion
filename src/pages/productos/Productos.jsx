
import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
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

function normalizar(texto = "") {
    return texto
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
}

function crearSlug(texto) {
    return normalizar(texto)
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}

function Productos() {

    // FILTROS GUARDADOS EN LA URL

    const [searchParams, setSearchParams] = useSearchParams();

    const categoriaURL = searchParams.get("categoria");

    const categoriaActiva = [
        "panaderia",
        "almacen",
        "comida"
    ].includes(categoriaURL)
        ? categoriaURL
        : "panaderia";

    const subcategoriaURL =
        searchParams.get("subcategoria") || "todos";

    const busqueda = searchParams.get("busqueda") || "";

    const paginaURL = Number(
        searchParams.get("pagina") || 1
    );

    const paginaSolicitada =
        Number.isSafeInteger(paginaURL) && paginaURL > 0
            ? paginaURL
            : 1;

    // ESTADOS

    const [productos, setProductos] = useState([]);
    const [subcategorias, setSubcategorias] = useState([]);

    const [PRODUCTOS_POR_PAGINA, setProductosPorPagina] =
        useState(cantidadPorPantalla);

    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);

    // ACTUALIZAR PARÁMETROS DE LA URL

    function actualizarParametros(cambios, reemplazar = false) {

        setSearchParams(anteriores => {
            const nuevos = new URLSearchParams(anteriores);

            Object.entries(cambios).forEach(([clave, valor]) => {

                if (
                    valor === null ||
                    valor === undefined ||
                    valor === "" ||
                    valor === "todos" ||
                    (clave === "pagina" && valor === 1)
                ) {
                    nuevos.delete(clave);
                } else {
                    nuevos.set(clave, String(valor));
                }

            });

            return nuevos;

        }, {
            replace: reemplazar,
            preventScrollReset: true
        });
    }

    // PAGINACIÓN RESPONSIVE

    useEffect(() => {

        function ajustarPaginacion() {
            setProductosPorPagina(cantidadPorPantalla());
        }

        window.addEventListener("resize", ajustarPaginacion);

        return () => {
            window.removeEventListener(
                "resize",
                ajustarPaginacion
            );
        };

    }, []);

    // CARGAR DATOS DESDE SUPABASE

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
                    setError(
                        "No se pudieron cargar los productos."
                    );
                }

            } finally {

                if (vigente) {
                    setCargando(false);
                }

            }
        }

        cargarDatos();

        return () => {
            vigente = false;
        };

    }, []);

    // PRODUCTOS DE LA CATEGORÍA PRINCIPAL

    const productosCategoria = productos.filter(
        producto =>
            producto.categoria === categoriaActiva
    );

    // MOSTRAR ÚNICAMENTE SUBCATEGORÍAS CON PRODUCTOS

    const subcategoriasDisponibles = subcategorias.filter(
        subcategoria =>
            productosCategoria.some(
                producto =>
                    String(producto.subcategoria_id) ===
                    String(subcategoria.id)
            )
    );

    // RECUPERAR SUBCATEGORÍA DESDE LA URL

    const subcategoriaSeleccionada =
        subcategoriasDisponibles.find(
            subcategoria =>
                crearSlug(subcategoria.nombre) === subcategoriaURL
        );

    const subcategoriaActiva =
        subcategoriaSeleccionada?.id ?? "todos";

    // FILTRAR POR SUBCATEGORÍA Y BÚSQUEDA

    const productosFiltrados = productosCategoria.filter(
        producto => {

            const coincideSubcategoria =
                subcategoriaActiva === "todos" ||
                String(producto.subcategoria_id) ===
                String(subcategoriaActiva);

            const coincideBusqueda = normalizar(
                producto.nombre
            ).includes(normalizar(busqueda));

            return (
                coincideSubcategoria &&
                coincideBusqueda
            );
        }
    );

    // PAGINACIÓN

    const totalPaginas = Math.ceil(
        productosFiltrados.length /
        PRODUCTOS_POR_PAGINA
    );

    const pagina = Math.min(
        paginaSolicitada,
        Math.max(1, totalPaginas)
    );

    const inicio =
        (pagina - 1) * PRODUCTOS_POR_PAGINA;

    const productosVisibles = productosFiltrados.slice(
        inicio,
        inicio + PRODUCTOS_POR_PAGINA
    );

    // CORREGIR FILTROS O PÁGINAS INVÁLIDAS

    useEffect(() => {

        if (cargando || error) return;

        const cambios = {};

        if (
            subcategoriaURL !== "todos" &&
            !subcategoriaSeleccionada
        ) {
            cambios.subcategoria = null;
            cambios.pagina = null;
        } else if (paginaSolicitada !== pagina) {
            cambios.pagina = pagina;
        }

        if (Object.keys(cambios).length > 0) {

            setSearchParams(anteriores => {

                const nuevos =
                    new URLSearchParams(anteriores);

                Object.entries(cambios).forEach(
                    ([clave, valor]) => {

                        if (
                            valor === null ||
                            (clave === "pagina" && valor === 1)
                        ) {
                            nuevos.delete(clave);
                        } else {
                            nuevos.set(clave, String(valor));
                        }

                    }
                );

                return nuevos;

            }, {
                replace: true,
                preventScrollReset: true
            });
        }

    }, [
        cargando,
        error,
        subcategoriaURL,
        subcategoriaSeleccionada,
        paginaSolicitada,
        pagina,
        setSearchParams
    ]);

    // CAMBIAR CATEGORÍA

    function cambiarCategoria(categoria) {

        actualizarParametros({
            categoria: categoria,
            subcategoria: null,
            busqueda: null,
            pagina: null
        });

    }

    // CAMBIAR SUBCATEGORÍA

    function cambiarSubcategoria(subcategoria) {

        actualizarParametros({
            subcategoria:
                subcategoria === "todos"
                    ? null
                    : crearSlug(subcategoria.nombre),
            pagina: null
        });

    }

    // CAMBIAR BÚSQUEDA

    function cambiarBusqueda(texto) {

        actualizarParametros({
            busqueda: texto,
            pagina: null
        }, true);

    }

    // CAMBIAR PÁGINA

    function cambiarPagina(nuevaPagina) {

        if (
            nuevaPagina < 1 ||
            nuevaPagina > totalPaginas
        ) return;

        actualizarParametros({
            pagina: nuevaPagina
        });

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

                <p>
                    Descubrí todo lo que tenemos para vos.
                </p>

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
                        aria-pressed={
                            categoriaActiva === valor
                        }
                        onClick={() =>
                            cambiarCategoria(valor)
                        }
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
                        aria-pressed={
                            subcategoriaActiva === "todos"
                        }
                        onClick={() =>
                            cambiarSubcategoria("todos")
                        }
                    >
                        Todos
                    </button>

                    {subcategoriasDisponibles.map(
                        subcategoria => (

                            <button
                                key={subcategoria.id}
                                type="button"
                                className={
                                    subcategoriaActiva ===
                                    subcategoria.id
                                        ? "active"
                                        : ""
                                }
                                aria-pressed={
                                    subcategoriaActiva ===
                                    subcategoria.id
                                }
                                onClick={() =>
                                    cambiarSubcategoria(
                                        subcategoria
                                    )
                                }
                            >
                                {subcategoria.nombre}
                            </button>

                        )
                    )}

                </div>

            )}

            {/* BUSCADOR */}

            <div className="productos-buscador">

                <input
                    type="search"
                    placeholder="Buscar un producto..."
                    aria-label="Buscar un producto"
                    value={busqueda}
                    onChange={e =>
                        cambiarBusqueda(e.target.value)
                    }
                />

            </div>

            {/* CATÁLOGO */}

            <section
                className="productos-content"
                id="catalogo"
                aria-busy={cargando}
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

                        {productosVisibles.map(producto => (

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
                            type="button"
                            disabled={pagina === 1}
                            onClick={() =>
                                cambiarPagina(pagina - 1)
                            }
                            aria-label="Página anterior"
                        >
                            ←
                        </button>

                        {Array.from(
                            { length: totalPaginas },
                            (_, index) => index + 1
                        ).map(numero => (

                            <button
                                key={numero}
                                type="button"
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
                                onClick={() =>
                                    cambiarPagina(numero)
                                }
                            >
                                {numero}
                            </button>

                        ))}

                        <button
                            type="button"
                            disabled={pagina === totalPaginas}
                            onClick={() =>
                                cambiarPagina(pagina + 1)
                            }
                            aria-label="Página siguiente"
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
