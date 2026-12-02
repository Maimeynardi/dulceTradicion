
import "./infoBar.css";

function InfoBar() {
    return (
        <section className="infoBar">
            <div className="infoBar-heading">
                <span>SIEMPRE FRESCO</span>
                <h3>Te esperamos todos los días</h3>
            </div>

            <div className="infoBar-schedule">
                <div className="infoBar-day">
                    <span>Lunes a sábados</span>
                    <strong>07:00 — 20:00 hs</strong>
                </div>

                <div className="infoBar-divider"></div>

                <div className="infoBar-day">
                    <span>Domingos</span>
                    <strong>07:00 — 19:00 hs</strong>
                </div>
            </div>
        </section>
    );
    }

export default InfoBar;
