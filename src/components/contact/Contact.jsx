
import "./Contact.css";
import { sucursales } from "../../data/sucursales";
import { ArrowUpRight } from "lucide-react";

function Contact() {
    const instagramUrl = "https://www.instagram.com/dulce.tradicion.28/";

    return (
        <section className="contact" id="contacto">
            <div className="contact-content">
                <p className="contact-eyebrow">CONTACTO</p>

                <h2>Estamos para ayudarte</h2>

                <p className="contact-description">
                    ¿Tenés alguna consulta? Estamos para ayudarte.
                    Elegí cómo querés comunicarte con nosotros.
                </p>

                <div className="contact-group">
                    <h3 className="contact-group-title">
                        Pedidos por WhatsApp
                    </h3>

                    <div className="contact-actions">
                        {sucursales.map((sucursal) => (
                            <a
                                key={sucursal.id}
                                href={sucursal.whatsapp}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="contact-button"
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
                </div>

                <div className="contact-social">
                    <h3>Redes sociales</h3>

                    <p>
                        Seguinos en Instagram y enterate de nuestras novedades.
                    </p>

                    <a
                        href={instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="contact-instagram"
                    >
                        <svg
                            viewBox="0 0 24 24"
                            width="23"
                            height="23"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <rect x="3" y="3" width="18" height="18" rx="5" />
                            <circle cx="12" cy="12" r="4" />
                            <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
                        </svg>

                        <span>Seguinos en Instagram</span>

                        <ArrowUpRight
                            size={18}
                            strokeWidth={1.5}
                            aria-hidden="true"
                        />
                    </a>
                </div>
            </div>
        </section>
    );
}

export default Contact;
