
import { CloudUpload, AudioLines, CircleCheck } from "lucide-react";
import CarteEtape from "../CarteEtape/CarteEtape";
import "./Fonctionnement.css";

const etapes = [
  {
    numero: "01",
    titre: "Déposez votre PDF",
    description:
      "Glissez-déposez votre polycopié, diapositive PowerPoint convertie ou cours magistral dactylographié en quelques secondes.",
    icone: CloudUpload,
    information: "Glisser-déposer jusqu'à 200 pages par document"
  },
  {
    numero: "02",
    titre: "Choisissez votre voix",
    description:
      "Sélectionnez une voix naturelle masculine ou féminine et adaptez la cadence à votre rythme.",
    icone: AudioLines,
    information: "Plusieurs voix d'experts · Studio HD"
  },
  {
    numero: "03",
    titre: "Écoutez & Réussissez",
    description:
      "Profitez du lecteur synchronisé ou téléchargez le fichier MP3 pour réviser partout.",
    icone: CircleCheck,
    information: "Export MP3 et mode hors-connexion"
  }
];

function Fonctionnement() {
  return (
    <section className="section-fonctionnement">
      <div className="fonctionnement-entete">
        <span>COMMENT ÇA MARCHE</span>
        <h2>Vos cours, en audio en trois étapes.</h2>
        <p>Une manière simple et efficace de transformer vos documents en podcasts.</p>
      </div>

      <div className="fonctionnement-cartes">
        {etapes.map((etape) => (
          <CarteEtape key={etape.numero} {...etape} />
        ))}
      </div>
    </section>
  );
}

export default Fonctionnement;
