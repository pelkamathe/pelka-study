const URL_SERVICE_PYTHON =
  process.env.PYTHON_API_URL || "http://127.0.0.1:8000";

export const genererAudioPython = async ({
  texte,
  voix = "fr-FR-DeniseNeural",
  vitesse = "+0%"
}) => {
  const reponse = await fetch(
    `${URL_SERVICE_PYTHON.replace(/\/$/, "")}/generate`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        texte,
        voix,
        vitesse
      })
    }
  );

  if (!reponse.ok) {
    let messageErreur = "Erreur lors de la génération audio.";

    try {
      const erreur = await reponse.json();
      messageErreur = erreur.detail || messageErreur;
    } catch {
      // La réponse du service n'est pas au format JSON.
    }

    throw new Error(messageErreur);
  }

  const donneesAudio = await reponse.arrayBuffer();

  return Buffer.from(donneesAudio);
};
