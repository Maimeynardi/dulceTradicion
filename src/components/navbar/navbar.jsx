
import { useState, useEffect, useRef } from "react";
import "./navbar.css";
import { Link, useLocation } from "react-router-dom";
import { sucursales } from "../../data/sucursales";
import {
    ArrowUpRight,
    ArrowRight,
    ChevronUp,
    Menu,
    X
} from "lucide-react";
import logo from "../../assets/favicon.png";

function Navbar() {
    const [menuAbierto, setMenuAbierto] = useState(false);
    const [pedidosAbierto, setPedidosAbierto] = useState(false);

    const location = useLocation();
    const pedidosRef = useRef(null);
    const navbarRef = useRef(null);

    const cerrarMenu = () => {
        setMenuAbierto(false);
        setPedidosAbierto(false);
    };

    // Cerrar menú al cambiar de página
    useEffect(() => {
        cerrarMenu();
    }, [location.pathname, location.hash]);

    // Detectar clics fuera del menú y tecla Escape
    useEffect(() => {
        const cerrarAlHacerClickAfuera = (event) => {

            if (
                navbarRef.current &&
                !navbarRef.current.contains(event.target)
            ) {
                cerrarMenu();
                return;
            }

            if (
                pedidosRef.current &&
                !pedidosRef.current.contains(event.target)
            ) {
                setPedidosAbierto(false);
            }
        };

        const cerrarConEscape = (event) => {
            if (event.key === "Escape") {
                cerrarMenu();
            }
        };

        document.addEventListener(
            "pointerdown",
            cerrarAlHacerClickAfuera
        );

        document.addEventListener(
            "keydown",
            cerrarConEscape
        );

        return () => {
            document.removeEventListener(
                "pointerdown",
                cerrarAlHacerClickAfuera
            );

            document.removeEventListener(
                "keydown",
                cerrarConEscape
            );
        };
    }, []);

    return (
        <header className="navbar" ref={navbarRef}>

            <Link
                to="/"
                className="navbar-logo"
                onClick={cerrarMenu}
            >
                <img
                    src={logo}
                    alt="Logo de Dulce Tradición"
                    className="navbar-logo-img"
                />

                <span className="navbar-brand">
                    <strong>DULCE TRADICIÓN</strong>
                    <small>PANADERÍA ARTESANAL</small>
                </span>
            </Link>

            <button
                type="button"
                className="navbar-toggle"
                onClick={() => {
                    if (menuAbierto) {
                        cerrarMenu();
                    } else {
                        setMenuAbierto(true);
                    }
                }}
                aria-label={menuAbierto ? "Cerrar menú" : "Abrir menú"}
                aria-expanded={menuAbierto}
                aria-controls="navbar-navigation"
            >
                {menuAbierto ? (
                    <X
                        size={26}
                        strokeWidth={1.5}
                        aria-hidden="true"
                    />
                ) : (
                    <Menu
                        size={26}
                        strokeWidth={1.5}
                        aria-hidden="true"
                    />
                )}
            </button>

            <nav
                id="navbar-navigation"
                className={`navbar-navigation ${menuAbierto ? "active" : ""}`}
            >
                <Link to="/" onClick={cerrarMenu}>
                    Inicio
                </Link>

                <Link to="/productos" onClick={cerrarMenu}>
                    Productos
                </Link>

                <Link to="/#sucursales" onClick={cerrarMenu}>
                    Sucursales
                </Link>

                <Link to="/#contacto" onClick={cerrarMenu}>
                    Contacto
                </Link>

                <div
                    className="navbar-order-wrapper"
                    ref={pedidosRef}
                >
                    <button
                        type="button"
                        className="navbar-order"
                        onClick={() => setPedidosAbierto(!pedidosAbierto)}
                        aria-expanded={pedidosAbierto}
                        aria-controls="navbar-order-menu"
                    >
                        Hacer un pedido

                        {pedidosAbierto ? (
                            <ChevronUp
                                size={17}
                                strokeWidth={1.5}
                                aria-hidden="true"
                            />
                        ) : (
                            <ArrowRight
                                size={17}
                                strokeWidth={1.5}
                                aria-hidden="true"
                            />
                        )}
                    </button>

                    {pedidosAbierto && (
                        <div
                            className="navbar-order-menu"
                            id="navbar-order-menu"
                        >
                            <p>
                                ¿En qué sucursal querés hacer tu pedido?
                            </p>

                            {sucursales.map((sucursal) => (
                                <a
                                    key={sucursal.id}
                                    href={sucursal.whatsapp}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={cerrarMenu}
                                >
                                    <span>{sucursal.direccion}</span>

                                    <ArrowUpRight
                                        size={18}
                                        strokeWidth={1.5}
                                        aria-hidden="true"
                                    />
                                </a>
                            ))}
                        </div>
                    )}
                </div>
            </nav>
        </header>
    );
}

export default Navbar;
