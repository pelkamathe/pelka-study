
import os
import uuid
import math

import edge_tts
from fastapi.middleware.cors import CORSMiddleware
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

origines_autorisees = [
    "https://pelka-study.onrender.com",
    "http://localhost:5173"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origines_autorisees,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Limites
LIMITE_TEXTE = 50000
TAILLE_SEGMENT = 4500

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
    texte: str = Field(
        min_length=1,
        max_length=LIMITE_TEXTE
    )
    voix: str = "fr-FR-DeniseNeural"
    vitesse: str = "+0%"


def decouper_texte(texte, limite=TAILLE_SEGMENT):
    """
    Découpe le texte en segments sans couper les mots.
    Privilégie les espaces comme points de séparation.
    """
    segments = []
    texte = texte.strip()

    while texte:
        if len(texte) <= limite:
            segments.append(texte)
            break

        position = texte.rfind(" ", 0, limite)

        if position <= 0:
            position = limite

        segment = texte[:position].strip()

        if segment:
            segments.append(segment)

        texte = texte[position:].strip()

    return segments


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

    chemin_final = os.path.join(
        DOSSIER_AUDIOS,
        f"{identifiant}.mp3"
    )

    fichiers_temporaires = []

    try:
        # 1. Vérifier le fichier de musique
        if not os.path.isfile(FICHIER_MUSIQUE):
            raise FileNotFoundError(
                "Le fichier musiques/fond.mp3 est introuvable."
            )

        # 2. Découper le texte
        segments = decouper_texte(requete.texte)

        if not segments:
            raise ValueError("Le texte à convertir est vide.")

        # 3. Générer chaque segment
        audio_complet = AudioSegment.empty()

        for index, segment in enumerate(segments):

            chemin_segment = os.path.join(
                DOSSIER_AUDIOS,
                f"{identifiant}_segment_{index}.mp3"
            )

            fichiers_temporaires.append(chemin_segment)

            communicate = edge_tts.Communicate(
                text=segment,
                voice=requete.voix,
                rate=requete.vitesse
            )

            await communicate.save(chemin_segment)

            audio_segment = AudioSegment.from_mp3(
                chemin_segment
            )

            audio_complet += audio_segment

        # 4. Charger la musique de fond
        musique = AudioSegment.from_mp3(FICHIER_MUSIQUE)

        if len(musique) == 0:
            raise ValueError("Le fichier de musique est vide.")

        # 5. Répéter la musique jusqu'à la fin de la narration
        musique = musique - 18

        repetitions = math.ceil(
            len(audio_complet) / len(musique)
        )

        musique = (musique * repetitions)[:len(audio_complet)]

        # 6. Mélanger narration et musique
        audio_final = audio_complet.overlay(musique)

        # 7. Exporter un seul MP3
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
        # Supprimer les fichiers des segments après assemblage
        for fichier in fichiers_temporaires:
            if os.path.exists(fichier):
                os.remove(fichier)
