import Header from "../components/Header/Header";
import Hero from "../components/Hero/Hero";
import LecteurAudio from "../components/LecteurAudio/LecteurAudio";
import Fonctionnement from "../components/Fonctionnement/Fonctionnement";
import Avantages from "../components/Avantages/Avantages";
import Footer from "../components/Footer/Footer";

function Accueil() {
  return (
    <>
      <Header />
      <Hero />
      <LecteurAudio />
      <Fonctionnement />
      <Avantages />
      <Footer />
    </>
  );
}

export default Accueil;