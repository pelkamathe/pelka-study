
import { useRef, useState } from "react";
import { Play, Pause } from "lucide-react";
import "./LecteurAudio.css";
import sonTest from '../../../public/audio/kevin_kade.mp3'

function LecteurAudio({
  audioUrl = sonTest,
  titreDocument = "Droit constitutionnel.pdf"
}) {
  const audioRef = useRef(null);

  const [lecture, setLecture] = useState(false);
  const [progression, setProgression] = useState(0);
  const [temps, setTemps] = useState(0);
  const [duree, setDuree] = useState(0);
  const [vitesse, setVitesse] = useState(1);

  const formaterTemps = (secondes) => {
    if (!Number.isFinite(secondes)) return "00:00";
    const min = Math.floor(secondes / 60);
    const sec = Math.floor(secondes % 60);
    return `${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  };

  const basculerLecture = async () => {
    if (!audioRef.current || !audioUrl) return;

    if (lecture) {
      audioRef.current.pause();
    } else {
      try {
        await audioRef.current.play();
      } catch (erreur) {
        console.error("Erreur de lecture :", erreur);
      }
    }
  };

  const mettreAJourTemps = () => {
    const audio = audioRef.current;
    if (!audio) return;

    setTemps(audio.currentTime);
    setDuree(audio.duration || 0);
    setProgression(
      audio.duration ? (audio.currentTime / audio.duration) * 100 : 0
    );
  };

  const changerPosition = (e) => {
    if (!audioRef.current || !duree) return;

    const nouvellePosition = (Number(e.target.value) / 100) * duree;
    audioRef.current.currentTime = nouvellePosition;
    setTemps(nouvellePosition);
  };

  const changerVitesse = (e) => {
    const valeur = Number(e.target.value);
    setVitesse(valeur);

    if (audioRef.current) {
      audioRef.current.playbackRate = valeur;
    }
  };

  return (
    <section className="section-lecteur">
      <div className="lecteur-simple">
        <h3 className="lecteur-titre">{titreDocument}</h3>

        <audio
          ref={audioRef}
          src={audioUrl || undefined}
          onTimeUpdate={mettreAJourTemps}
          onLoadedMetadata={mettreAJourTemps}
          onPlay={() => setLecture(true)}
          onPause={() => setLecture(false)}
          onEnded={() => setLecture(false)}
        />

        <div className="lecteur-barre">
          <span>{formaterTemps(temps)}</span>

          <input
            type="range"
            min="0"
            max="100"
            value={progression}
            onChange={changerPosition}
            style={{ "--progression": `${progression}%` }}
            aria-label="Progression audio"
          />

          <span>{formaterTemps(duree)}</span>
        </div>

        <div className="lecteur-controles">
          <button
            className="lecteur-play"
            onClick={basculerLecture}
            disabled={!audioUrl}
            aria-label={lecture ? "Pause" : "Lecture"}
          >
            {lecture ? <Pause size={22} /> : <Play size={22} />}
          </button>

          <select
            value={vitesse}
            onChange={changerVitesse}
            aria-label="Vitesse de lecture"
          >
            <option value="0.75">0.75x</option>
            <option value="1">1x</option>
            <option value="1.25">1.25x</option>
            <option value="1.5">1.5x</option>
            <option value="2">2x</option>
          </select>
        </div>
      </div>
    </section>
  );
}

export default LecteurAudio;
