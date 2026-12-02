import "./Footer.css";

const Footer = () => {
    return (
        <footer className="footer">
            <div className="footer-container">

                <div className="footer-brand">
                    <h2>Dulce Tradición</h2>
                    <p>El sabor de siempre.</p>
                </div>

                <div className="footer-links">
                    <h3>Explorá</h3>

                    <a href="#">Inicio</a>
                    <a href="#productos">Productos</a>
                    <a href="#sucursales">Sucursales</a>
                    <a href="#contacto">Contacto</a>
                </div>

                <div className="footer-locations">
                    <h3>Encontranos</h3>
                    <p>Av. Bartolomé Mitre 2580</p>
                    <p>Av. Bartolomé Mitre 2878</p>
                    <p>Sarandí, Buenos Aires</p>
                </div>

            </div>

            <div className="footer-bottom">
                <p>© {new Date().getFullYear()} Dulce Tradición. Todos los derechos reservados.</p>
            </div>
        </footer>
    );
};

export default Footer;