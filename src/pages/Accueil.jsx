import Header from "../components/Header/Header";
import Hero from "../components/Hero/Hero";
import LecteurAudio from "../components/LecteurAudio/LecteurAudio";
import Fonctionnement from "../components/Fonctionnement/Fonctionnement";

function Accueil() {
  return (
    <>
      <Header />
      <Hero />
      <LecteurAudio />
      <Fonctionnement />
    </>
  );
}

export default Accueil;