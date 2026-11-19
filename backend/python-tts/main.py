
import os
import uuid

import edge_tts

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field
from starlette.background import BackgroundTask

app = FastAPI(
    title="PelkaStudy API",
    description="Service de génération audio pour les cours universitaires",
    version="1.0.0"
)

DOSSIER_AUDIOS = "audios"
os.makedirs(DOSSIER_AUDIOS, exist_ok=True)


class RequeteAudio(BaseModel):
    texte: str = Field(min_length=1, max_length=5000)
    voix: str = "fr-FR-DeniseNeural"
    vitesse: str = "+0%"


@app.get("/health")
async def verification():
    return {
        "success": True,
        "message": "Service PelkaStudy opérationnel"
    }


@app.get("/voices")
async def obtenir_voix():
    try:
        voix_disponibles = await edge_tts.list_voices()

        voix_francaises = [
            {
                "nom": voix["Name"],
                "genre": voix["Gender"],
                "langue": voix["Locale"]
            }
            for voix in voix_disponibles
            if voix["Locale"].startswith("fr-")
        ]

        return {
            "success": True,
            "voix": voix_francaises
        }

    except Exception as erreur:
        raise HTTPException(
            status_code=500,
            detail=f"Impossible de récupérer les voix : {str(erreur)}"
        )


@app.post("/generate")
async def generer_audio(requete: RequeteAudio):
    nom_fichier = f"{uuid.uuid4()}.mp3"
    chemin_fichier = os.path.join(DOSSIER_AUDIOS, nom_fichier)

    try:
        communicate = edge_tts.Communicate(
            text=requete.texte,
            voice=requete.voix,
            rate=requete.vitesse
        )

        await communicate.save(chemin_fichier)

        return FileResponse(
            path=chemin_fichier,
            media_type="audio/mpeg",
            filename=nom_fichier,
            background=BackgroundTask(os.remove, chemin_fichier)
        )

    except Exception as erreur:
        if os.path.exists(chemin_fichier):
            os.remove(chemin_fichier)

        raise HTTPException(
            status_code=500,
            detail=f"Erreur de génération audio : {str(erreur)}"
        )
