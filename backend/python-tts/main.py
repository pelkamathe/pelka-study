
import os
import uuid

import edge_tts

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field
from starlette.background import BackgroundTask
from pydub import AudioSegment


app = FastAPI(
    title="PelkaStudy API",
    description="Service de génération audio pour les cours universitaires",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Chemins des fichiers
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

DOSSIER_AUDIOS = os.path.join(BASE_DIR, "audios")
DOSSIER_MUSIQUES = os.path.join(BASE_DIR, "musiques")

FICHIER_MUSIQUE = os.path.join(
    DOSSIER_MUSIQUES,
    "fond.mp3"
)

os.makedirs(DOSSIER_AUDIOS, exist_ok=True)
os.makedirs(DOSSIER_MUSIQUES, exist_ok=True)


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

    identifiant = str(uuid.uuid4())

    chemin_voix = os.path.join(
        DOSSIER_AUDIOS,
        f"voix_{identifiant}.mp3"
    )

    chemin_final = os.path.join(
        DOSSIER_AUDIOS,
        f"{identifiant}.mp3"
    )

    try:
        # 1. Générer la narration
        communicate = edge_tts.Communicate(
            text=requete.texte,
            voice=requete.voix,
            rate=requete.vitesse
        )

        await communicate.save(chemin_voix)

        # 2. Vérifier la présence de la musique
        if not os.path.isfile(FICHIER_MUSIQUE):
            raise FileNotFoundError(
                "Le fichier musiques/fond.mp3 est introuvable."
            )
        
        audio_voix = AudioSegment.from_mp3(chemin_voix)
        musique = AudioSegment.from_mp3(FICHIER_MUSIQUE)

        musique = musique - 18

        repetitions = (len(audio_voix) // len(musique)) + 1
        musique = (musique * repetitions)[:len(audio_voix)]
        audio_final = audio_voix.overlay(musique)

        audio_final.export(
            chemin_final,
            format="mp3",
            bitrate="192k"
        )

        return FileResponse(
            path=chemin_final,
            media_type="audio/mpeg",
            filename="PelkaStudy.mp3",
            background=BackgroundTask(os.remove, chemin_final)
        )

    except Exception as erreur:

        if os.path.exists(chemin_final):
            os.remove(chemin_final)

        raise HTTPException(
            status_code=500,
            detail=f"Erreur de génération audio : {str(erreur)}"
        )

    finally:
        if os.path.exists(chemin_voix):
            os.remove(chemin_voix)
