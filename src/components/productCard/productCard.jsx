
import { Link, useLocation } from "react-router-dom";
import "./productCard.css";

const ProductCard = ({ producto }) => {
    const location = useLocation();

    const volverA =
        location.pathname === "/productos"
            ? location.pathname + location.search
            : location.state?.volverA || "/productos";

    const contenido = (
        <>
            <div className="product-card-image">
                {producto.imagenes?.[0] ? (
                    <img
                        src={producto.imagenes[0]}
                        alt={producto.nombre}
                        loading="lazy"
                    />
                ) : (
                    <span>Foto próximamente</span>
                )}
            </div>

            <div className="product-card-info">
                <p className="product-card-category">
                    {producto.categoria}
                </p>

                <h3>{producto.nombre}</h3>

                {producto.descripcion && (
                    <p className="product-card-description">
                        {producto.descripcion}
                    </p>
                )}

                {producto.categoria !== "almacen" && (
                    <span className="product-card-link">
                        Ver producto →
                    </span>
                )}
            </div>
        </>
    );

    if (producto.categoria !== "almacen") {
        return (
            <Link
                to={`/productos/${producto.id}`}
                state={{ volverA }}
                className="product-card product-card-clickable"
            >
                {contenido}
            </Link>
        );
    }

    return (
        <article className="product-card">
            {contenido}
        </article>
    );
};

export default ProductCard;
