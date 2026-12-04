
import { useState, useEffect } from "react";
import "./home.css";
import InfoBar from "../../components/info/infoBar";
import ProductCard from "../../components/productCard/productCard";
import Locations from "../../components/locations/Locations";
import Contact from "../../components/contact/Contact";
import { obtenerProductos } from "../../data/productosService";
import { Link, useLocation } from "react-router-dom";
import {
    ArrowRight,
    ChevronLeft,
    ChevronRight,
    Pause,
    Play
} from "lucide-react";

const imagenesLocales = [
    {
        tipo: "imagen",
        src: "/images/vidriera.webp",
        alt: "Vidriera de Dulce Tradición"
    },
    {
        tipo: "imagen",
        src: "/images/local_2.webp",
        alt: "Interior de Dulce Tradición"
    },
    {
        tipo: "video",
        src: "/videos/pastafrola_mixta.MP4",
        alt: "Video de pastafrola mixta"
    },
    {
        tipo: "video",
        src: "/videos/tarta_copitos.mov",
        alt: "Video de tarta de copitos"
    },
    {
        tipo: "imagen",
        src: "/images/pan_dulce.webp",
        alt: "Pan dulce de Dulce Tradición"
    }
];

function Home() {
    const { hash, key } = useLocation();

    const [productosDestacados, setProductosDestacados] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);
    const [imagenActiva, setImagenActiva] = useState(0);
    const [pausado, setPausado] = useState(false);

    function siguienteImagen() {
        setImagenActiva(
            anterior => (anterior + 1) % imagenesLocales.length
        );
    }

    function anteriorImagen() {
        setImagenActiva(
            anterior =>
                (anterior - 1 + imagenesLocales.length)
                % imagenesLocales.length
        );
    }

    // Carrusel automático de fotografías
    useEffect(() => {
        if (
            pausado ||
            imagenesLocales[imagenActiva].tipo === "video"
        ) return;

        const temporizador = setTimeout(() => {
            setImagenActiva(
                anterior => (anterior + 1) % imagenesLocales.length
            );
        }, 5000);

        return () => clearTimeout(temporizador);
    }, [imagenActiva, pausado]);

    // Obtener productos destacados desde Supabase
    useEffect(() => {
        let vigente = true;

        async function cargarDestacados() {
            try {
                const data = await obtenerProductos();

                if (vigente) {
                    setProductosDestacados(
                        data.filter(producto => producto.destacado)
                    );
                }

            } catch (error) {
                console.error(error);

                if (vigente) {
                    setError("No se pudieron cargar los productos.");
                }

            } finally {
                if (vigente) {
                    setCargando(false);
                }
            }
        }

        cargarDestacados();

        return () => {
            vigente = false;
        };
    }, []);

    // Desplazamiento hacia contacto o sucursales
    // después de cargar los productos destacados

    useEffect(() => {
        if (cargando || !hash) return;

        const id = decodeURIComponent(hash.slice(1));

        let segundoFrame;

        const primerFrame = requestAnimationFrame(() => {
            segundoFrame = requestAnimationFrame(() => {

                const elemento = document.getElementById(id);

                if (elemento) {
                    elemento.scrollIntoView({
                        behavior: "instant",
                        block: "start"
                    });
                }

            });
        });

        return () => {
            cancelAnimationFrame(primerFrame);

            if (segundoFrame !== undefined) {
                cancelAnimationFrame(segundoFrame);
            }
        };

    }, [hash, key, cargando]);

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
                            Ver productos
                            <ArrowRight
                                size={18}
                                strokeWidth={1.5}
                                aria-hidden="true"
                            />
                        </Link>

                        <Link to="/#sucursales" className="button-link">
                            Nuestras Sucursales
                        </Link>
                    </div>
                </div>

                {/* CARRUSEL MULTIMEDIA */}
                <div className="hero-visual">
                    <div className="hero-image">

                        {imagenesLocales[imagenActiva].tipo === "video" ? (
                            <video
                                key={imagenesLocales[imagenActiva].src}
                                src={imagenesLocales[imagenActiva].src}
                                className="hero-media"
                                aria-label={imagenesLocales[imagenActiva].alt}
                                autoPlay
                                muted
                                playsInline
                                preload="auto"
                                controls
                                onEnded={siguienteImagen}
                                onError={(e) => {
                                    console.error(
                                        "Error al cargar el video:",
                                        e.currentTarget.error
                                    );
                                }}
                            />
                        ) : (
                            <img
                                key={imagenesLocales[imagenActiva].src}
                                src={imagenesLocales[imagenActiva].src}
                                alt={imagenesLocales[imagenActiva].alt}
                                className="hero-media"
                            />
                        )}

                        {/* FLECHA ANTERIOR */}
                        <button
                            type="button"
                            className="hero-arrow hero-prev"
                            onClick={anteriorImagen}
                            aria-label="Anterior"
                        >
                            <ChevronLeft size={22} />
                        </button>

                        {/* FLECHA SIGUIENTE */}
                        <button
                            type="button"
                            className="hero-arrow hero-next"
                            onClick={siguienteImagen}
                            aria-label="Siguiente"
                        >
                            <ChevronRight size={22} />
                        </button>

                    </div>

                    {/* CONTROLES DEL CARRUSEL */}
                    <div className="hero-controls">
                        {imagenesLocales.map((imagen, index) => (
                            <button
                                key={imagen.src}
                                type="button"
                                className={`hero-dot ${
                                    imagenActiva === index ? "active" : ""
                                }`}
                                onClick={() => setImagenActiva(index)}
                                aria-label={`Ver contenido ${index + 1}`}
                                aria-pressed={imagenActiva === index}
                            />
                        ))}

                        {imagenesLocales[imagenActiva].tipo !== "video" && (
                            <button
                                type="button"
                                className="hero-pause"
                                onClick={() => setPausado(!pausado)}
                                aria-label={pausado ? "Reanudar" : "Pausar"}
                            >
                                {pausado ? (
                                    <Play size={14} />
                                ) : (
                                    <Pause size={14} />
                                )}
                            </button>
                        )}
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
                    Ver todos los productos
                    <ArrowRight
                        size={16}
                        strokeWidth={1.5}
                        aria-hidden="true"
                    />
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
