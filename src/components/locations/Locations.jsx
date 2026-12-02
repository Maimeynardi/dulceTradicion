
import "./Locations.css";
import { sucursales } from "../../data/sucursales";


function Locations() {
  return (
    <section className="locations" id="sucursales">
      <div className="locations-header">
        <p className="locations-eyebrow">ENCONTRANOS</p>
        <h2>Siempre cerca de vos</h2>
        <p>Visitá nuestras sucursales y encontrá tus favoritos.</p>
      </div>

      <div className="locations-container">
        {sucursales.map((sucursal) => (
          <article className="location-card" key={sucursal.id}>
            <span className="location-number">
              SUCURSAL {String(sucursal.id).padStart(2, "0")}
            </span>

            <h3>{sucursal.direccion}</h3>

            <p className="location-city">
              {sucursal.ciudad},{" "}
              <span>{sucursal.provincia}</span>
            </p>

            <a
              href={sucursal.mapa}
              target="_blank"
              rel="noopener noreferrer"
            >
              Ver ubicación →
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}

export default Locations;
