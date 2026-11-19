
const URL_SERVICE_PYTHON = "http://127.0.0.1:8000";

export const genererAudioPython = async ({
  texte,
  voix = "fr-FR-DeniseNeural",
  vitesse = "+0%"
}) => {
  const reponse = await fetch(`${URL_SERVICE_PYTHON}/generate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      texte,
      voix,
      vitesse
    })
  });

  if (!reponse.ok) {
    const erreur = await reponse.json();

    throw new Error(
      erreur.detail || "Erreur lors de la génération audio."
    );
  }

  const donneesAudio = await reponse.arrayBuffer();

  return Buffer.from(donneesAudio);
};
