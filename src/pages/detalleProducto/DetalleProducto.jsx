
import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { obtenerProductoPorId } from "../../data/productosService";
import "./DetalleProducto.css";

function DetalleProducto() {
    const { id } = useParams();

    const [producto, setProducto] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);
    const [imagenActiva, setImagenActiva] = useState(0);

    useEffect(() => {
        let vigente = true;

        async function cargarProducto() {
            setCargando(true);
            setError(null);
            setImagenActiva(0);

            try {
                const data = await obtenerProductoPorId(id);

                if (vigente) setProducto(data);
            } catch (error) {
                console.error(error);

                if (vigente) {
                    setError("No se pudo cargar el producto.");
                }
            } finally {
                if (vigente) setCargando(false);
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
                    to="/productos"
                    className="detalle-volver"
                >
                    ← Volver a productos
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
            <main>
                <h1>{error || "Producto no encontrado"}</h1>
                <Link to="/productos">
                    Volver a productos
                </Link>
            </main>
        );
    }

    return (
        <main className="detalle-producto">
            <Link
                to="/productos"
                className="detalle-volver"
            >
                ← Volver a productos
            </Link>

            <div className="detalle-container">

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

                <div className="detalle-info">
                    <p className="detalle-categoria">
                        {producto.categoria}
                    </p>

                    <h1>{producto.nombre}</h1>

                    {producto.descripcion && (
                        <p className="detalle-descripcion">
                            {producto.descripcion}
                        </p>
                    )}

                    {producto.ingredientes?.trim() && (
                        <div className="detalle-ingredientes">
                            <h2>Ingredientes</h2>
                            <p>{producto.ingredientes}</p>
                        </div>
                    )}
                </div>

            </div>
        </main>
    );
}

export default DetalleProducto;
