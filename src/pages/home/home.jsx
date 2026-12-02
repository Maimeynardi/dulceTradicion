
import { useState, useEffect } from "react";
import "./home.css";
import InfoBar from "../../components/info/infoBar";
import ProductCard from "../../components/productCard/productCard";
import Locations from "../../components/locations/Locations";
import Contact from "../../components/contact/Contact";
import { obtenerProductos } from "../../data/productosService";
import { Link } from "react-router-dom";

function Home() {
    const [productosDestacados, setProductosDestacados] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);

    // Obtener productos destacados desde Supabase
    useEffect(() => {
        async function cargarDestacados() {
            try {
                const data = await obtenerProductos();

                setProductosDestacados(
                    data.filter((producto) => producto.destacado)
                );
            } catch (error) {
                console.error(error);
                setError("No se pudieron cargar los productos.");
            } finally {
                setCargando(false);
            }
        }

        cargarDestacados();
    }, []);

    return (
        <main className="home">

            {/* HERO */}
            <section className="hero">
                <div className="hero-content">
                    <p className="hero-eyebrow">
                        Horneado aquí, cada mañana.
                    </p>

                    <h1>
                        El sabor
                        <br />
                        de <em>siempre.</em>
                    </h1>

                    <p className="hero-description">
                        Compartimos el sabor de lo cotidiano, desde el
                        desayuno hasta la merienda. Encontrá tus
                        favoritos en nuestras sucursales.
                    </p>

                    <div className="hero-actions">
                        <Link to="/productos" className="button-primary">
                            Ver productos <span aria-hidden="true">→</span>
                        </Link>

                        <Link to="/#sucursales" className="button-link">
                            Nuestras Sucursales
                        </Link>
                    </div>
                </div>

                <div className="hero-visual">
                    <div className="hero-image">
                        <span className="image-label">
                            Imagen principal
                        </span>

                        <span className="image-placeholder">
                            Foto de panadería
                        </span>

                        <span className="image-tag">
                            Hecho a mano
                        </span>
                    </div>

                    <InfoBar />
                </div>
            </section>

            {/* PRODUCTOS DESTACADOS */}
            <section className="featured-products" id="favoritos">
                <div className="featured-header">
                    <p className="featured-eyebrow">
                        DULCE TRADICIÓN
                    </p>

                    <h2>Nuestros favoritos</h2>

                    <p>
                        Descubrí algunos de nuestros productos.
                    </p>
                </div>

                {cargando ? (
                    <p>Cargando productos...</p>
                ) : error ? (
                    <p>{error}</p>
                ) : productosDestacados.length > 0 ? (
                    <div className="featured-grid">
                        {productosDestacados.map((producto) => (
                            <ProductCard
                                key={producto.id}
                                producto={producto}
                            />
                        ))}
                    </div>
                ) : (
                    <p>Próximamente, nuestros favoritos.</p>
                )}

                <Link to="/productos" className="featured-button">
                    Ver todos los productos →
                </Link>
            </section>

            {/* SUCURSALES */}
            <Locations />

            {/* CONTACTO */}
            <Contact />

        </main>
    );
}

export default Home;
