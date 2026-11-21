
import {
  Headphones,
  Mic2,
  Clock3,
  Music2
} from "lucide-react";

import "./Avantages.css";

function Avantages() {
  const avantages = [
    {
      icone: <Headphones size={23} />,
      titre: "Apprenez en écoutant",
      description:
        "Transformez vos supports de cours en contenus audio faciles à écouter."
    },
    {
      icone: <Mic2 size={23} />,
      titre: "Choisissez votre voix",
      description:
        "Personnalisez votre expérience avec une voix adaptée à vos préférences."
    },
    {
      icone: <Clock3 size={23} />,
      titre: "Gagnez du temps",
      description:
        "Révisez vos cours pendant vos déplacements ou vos moments libres."
    },
    {
      icone: <Music2 size={23} />,
      titre: "Profitez d'une écoute agréable",
      description:
        "Accompagnez vos cours d'une ambiance sonore douce et discrète."
    }
  ];

  return (
    <section className="section-avantages">
      <div className="conteneur-avantages">

        <div className="entete-avantages">
          <span className="surtitre-avantages">
            POURQUOI PEL-STUDY ?
          </span>

          <h2>
            Une nouvelle façon de
            <span> vivre vos études.</span>
          </h2>

          <p>
            Découvrez une expérience audio pensée pour faciliter
            votre apprentissage au quotidien.
          </p>
        </div>

        <div className="grille-avantages">
          {avantages.map((avantage, index) => (
            <article className="carte-avantage" key={index}>
              <div className="icone-avantage">
                {avantage.icone}
              </div>

              <h3>{avantage.titre}</h3>

              <p>{avantage.description}</p>
            </article>
          ))}
        </div>

      </div>
    </section>
  );
}

export default Avantages;
