
import { useState, useEffect } from "react";
import { Link, useParams, useLocation } from "react-router-dom";
import {
    obtenerProductoPorId,
    obtenerProductos
} from "../../data/productosService";
import ProductCard from "../../components/productCard/productCard";
import {
    ArrowLeft,
    ArrowRight,
    Info
} from "lucide-react";
import "./DetalleProducto.css";

// Identificar familias de productos
function obtenerFamilia(nombre = "") {
    const texto = nombre.toLowerCase();

    const familias = [
        "empanada",
        "tarta",
        "sándwich",
        "alfajor",
        "pepa",
        "galleta",
        "librito",
        "palmera",
        "bizcochito",
        "marinera",
        "grisin",
        "pan",
        "torta",
        "frola",
        "crackers"
    ];

    if (texto.includes("canastita")) {
        return "empanada";
    }

    return familias.find(
        familia => texto.includes(familia)
    ) || null;
}

// Seleccionar productos relacionados
function obtenerRelacionados(producto, productos) {
    const familia = obtenerFamilia(producto.nombre);

    function prioridad(p) {
        if (
            familia &&
            obtenerFamilia(p.nombre) === familia
        ) {
            return 3;
        }

        if (
            producto.subcategoria_id != null &&
            p.subcategoria_id === producto.subcategoria_id
        ) {
            return 2;
        }

        return 1;
    }

    return productos
        .filter(p =>
            String(p.id) !== String(producto.id) &&
            p.categoria === producto.categoria &&
            p.activo !== false &&
            p.imagenes?.length > 0
        )
        .sort((a, b) =>
            prioridad(b) - prioridad(a)
        )
        .slice(0, 3);
}

function DetalleProducto() {
    const { id } = useParams();
    const location = useLocation();

    const volverA =
        location.state?.volverA || "/productos";

    const [producto, setProducto] = useState(null);
    const [relacionados, setRelacionados] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);
    const [imagenActiva, setImagenActiva] = useState(0);

    useEffect(() => {
        let vigente = true;

        window.scrollTo({
            top: 0,
            behavior: "instant"
        });

        async function cargarProducto() {
            setCargando(true);
            setError(null);
            setProducto(null);
            setRelacionados([]);
            setImagenActiva(0);

            try {
                const data = await obtenerProductoPorId(id);

                if (vigente) {
                    setProducto(data);
                }

                if (data && vigente) {
                    try {
                        const productos = await obtenerProductos();

                        if (vigente) {
                            setRelacionados(
                                obtenerRelacionados(data, productos)
                            );
                        }
                    } catch (error) {
                        console.error(
                            "Error al cargar productos relacionados:",
                            error
                        );
                    }
                }

            } catch (error) {
                console.error(error);

                if (vigente) {
                    setError("No se pudo cargar el producto.");
                }
            } finally {
                if (vigente) {
                    setCargando(false);
                }
            }
        }

        cargarProducto();

        return () => {
            vigente = false;
        };
    }, [id]);

    if (cargando) {
        return (
            <main
                className="detalle-producto"
                aria-busy="true"
                aria-label="Cargando producto"
            >
                <Link
                    to={volverA}
                    className="detalle-volver"
                >
                    <ArrowLeft size={16} />
                    Volver a productos
                </Link>

                <div className="detalle-container">
                    <div className="skeleton skeleton-imagen" />

                    <div className="detalle-info">
                        <div className="skeleton skeleton-categoria" />

                        <div className="skeleton skeleton-titulo" />
                        <div className="skeleton skeleton-titulo-corto" />

                        <div className="skeleton skeleton-texto" />
                        <div className="skeleton skeleton-texto-corto" />
                    </div>
                </div>
            </main>
        );
    }

    if (error || !producto) {
        return (
            <main className="detalle-producto">
                <Link
                    to={volverA}
                    className="detalle-volver"
                >
                    <ArrowLeft size={16} />
                    Volver a productos
                </Link>

                <h1>{error || "Producto no encontrado"}</h1>
            </main>
        );
    }

    return (
        <main className="detalle-producto">

            {/* VOLVER */}
            <Link
                to={volverA}
                className="detalle-volver"
            >
                <ArrowLeft size={16} strokeWidth={1.5} />
                Volver a productos
            </Link>

            <div className="detalle-container">

                {/* GALERÍA */}
                <div className="detalle-galeria">
                    <div className="detalle-imagen">
                        {producto.imagenes?.length > 0 ? (
                            <img
                                src={producto.imagenes[imagenActiva]}
                                alt={producto.nombre}
                            />
                        ) : (
                            <span>Foto próximamente</span>
                        )}
                    </div>

                    {producto.imagenes?.length > 1 && (
                        <div className="detalle-miniaturas">
                            {producto.imagenes.map((imagen, index) => (
                                <button
                                    type="button"
                                    key={index}
                                    className={
                                        imagenActiva === index
                                            ? "miniatura activa"
                                            : "miniatura"
                                    }
                                    onClick={() => setImagenActiva(index)}
                                    aria-label={`Ver foto ${index + 1}`}
                                    aria-pressed={imagenActiva === index}
                                >
                                    <img
                                        src={imagen}
                                        alt={`${producto.nombre} ${index + 1}`}
                                    />
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* INFORMACIÓN DEL PRODUCTO */}
                <div className="detalle-info">

                    <p className="detalle-categoria">
                        {producto.categoria === "panaderia"
                            ? "Panadería"
                            : producto.categoria === "comida"
                            ? "Comidas"
                            : producto.categoria}
                    </p>

                    <h1>{producto.nombre}</h1>

                    {producto.descripcion && (
                        <p className="detalle-descripcion">
                            {producto.descripcion}
                        </p>
                    )}

                    {/* INGREDIENTES */}
                    {producto.ingredientes?.trim() && (
                        <div className="detalle-ingredientes">
                            <h2>
                                Ingredientes principales
                            </h2>

                            <p className="detalle-ingredientes-texto">
                                {producto.ingredientes}
                            </p>

                            <span className="detalle-ingredientes-nota">
                                Listado orientativo
                            </span>
                        </div>
                    )}

                    {/* INFORMACIÓN ALIMENTARIA
                    <div className="detalle-aviso">

                        <Info
                            size={21}
                            strokeWidth={1.5}
                            className="detalle-aviso-icono"
                            aria-hidden="true"
                        />

                        <div>
                            <h3>Información alimentaria</h3>

                            <p>
                                La información sobre ingredientes es
                                orientativa y no exhaustiva. Consultá
                                en nuestras sucursales por la composición
                                exacta y los alérgenos.
                            </p>
                        </div>

                    </div> */}

                    {/* CONSULTAR DISPONIBILIDAD */}
                    <Link
                        to="/#contacto"
                        className="detalle-consultar"
                    >
                        Consultar disponibilidad

                        <ArrowRight
                            size={18}
                            strokeWidth={1.5}
                            aria-hidden="true"
                        />
                    </Link>

                </div>

            </div>

            {/* PRODUCTOS RELACIONADOS */}
            {relacionados.length > 0 && (
                <section className="detalle-relacionados">

                    <div className="relacionados-header">

                        <p className="relacionados-eyebrow">
                            DESCUBRÍ MÁS
                        </p>

                        <h2>También te puede gustar</h2>

                        <p>
                            Encontrá otros sabores para disfrutar.
                        </p>

                    </div>

                    <div className="relacionados-grid">
                        {relacionados.map(p => (
                            <ProductCard
                                key={p.id}
                                producto={p}
                            />
                        ))}
                    </div>

                    <Link
                        to="/productos"
                        className="relacionados-ver-todos"
                    >
                        Ver todos los productos

                        <ArrowRight
                            size={16}
                            strokeWidth={1.5}
                        />
                    </Link>

                </section>
            )}

        </main>
    );
}

export default DetalleProducto;
