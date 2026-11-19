
import "./CarteEtape.css";

function CarteEtape({ numero, titre, description, icone: Icone, information }) {
  return (
    <article className="carte-etape">
      <span className="carte-numero">{numero}</span>

      <h3>{titre}</h3>

      <p>{description}</p>

      <div className="carte-information">
        <Icone size={20} />
        <span>{information}</span>
      </div>
    </article>
  );
}

export default CarteEtape;
