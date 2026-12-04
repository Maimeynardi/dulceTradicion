
import { useEffect } from "react";
import { useLocation } from "react-router-dom";

function ScrollToHash() {
    const { pathname, hash } = useLocation();

    useEffect(() => {

        // Si no hay ancla, volver al inicio
        if (!hash) {
            window.scrollTo({
                top: 0,
                behavior: "instant"
            });

            return;
        }

        // Home administra sus propias anclas
        if (pathname === "/") return;

        const id = decodeURIComponent(hash.slice(1));

        const elemento = document.getElementById(id);

        if (elemento) {
            elemento.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }

    }, [pathname, hash]);

    return null;
}

export default ScrollToHash;
