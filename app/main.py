import utils.session
import os
import shutil
import traceback
from fastapi import FastAPI, UploadFile, File, Form
from fastapi.responses import JSONResponse, FileResponse
from fastapi.middleware.cors import CORSMiddleware
from starlette.background import BackgroundTasks
from gtts import gTTS
from pydub import AudioSegment
import pyttsx3
from app.wav2lip_inference import run_wav2lip

app = FastAPI()

# Allow CORS from frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "temp"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@app.get("/")
async def root():
    return {"message": "Wav2Lip FastAPI backend running"}


# ---------- Utility Functions ----------
def cleanup_files(paths: list):
    """Delete temporary files after use"""
    for path in paths:
        if os.path.exists(path):
            try:
                os.remove(path)
            except Exception as e:
                print(f"⚠️ Failed to remove {path}: {e}")


def generate_tts_female(text: str, output_path: str):
    """Generate female voice using gTTS (Google TTS)"""
    print("🔊 Generating female voice using gTTS...")
    tts = gTTS(text=text, lang='en', slow=False)
    tts.save(output_path)


def generate_tts_male(text: str, output_path: str):
    """Generate male voice using pyttsx3 (offline)"""
    print("🗣️ Generating male voice using pyttsx3...")
    engine = pyttsx3.init()
    voices = engine.getProperty("voices")

    # Try to select a male voice if available
    male_voice = None
    for v in voices:
        if "male" in v.name.lower() or "male" in v.id.lower():
            male_voice = v.id
            break
    if male_voice:
        engine.setProperty("voice", male_voice)

    engine.setProperty("rate", 150)  # speaking speed
    engine.save_to_file(text, output_path)
    engine.runAndWait()


# ---------- API Endpoint ----------
@app.post("/generate")
async def generate(
    background_tasks: BackgroundTasks,
    video: UploadFile = File(...),
    prompt: str = Form(...),
    voice: str = Form("female"),
):
    try:
        print("==> Received prompt:", prompt)
        print("==> Received video:", video.filename)
        print("==> Selected voice:", voice)

        # Save uploaded video
        input_video_path = os.path.join(UPLOAD_DIR, video.filename)
        with open(input_video_path, "wb") as buffer:
            shutil.copyfileobj(video.file, buffer)

        # Generate speech audio
        audio_mp3_path = os.path.join(UPLOAD_DIR, "prompt_audio.mp3")
        audio_wav_path = os.path.join(UPLOAD_DIR, "prompt_audio.wav")

        if voice == "male":
            generate_tts_male(prompt, audio_wav_path)
        else:
            generate_tts_female(prompt, audio_mp3_path)
            # Convert mp3 → wav (required for Wav2Lip)
            audio = AudioSegment.from_mp3(audio_mp3_path)
            audio.export(audio_wav_path, format="wav")

        # Run Wav2Lip
        output_video_filename = f"generated_{video.filename}"
        output_video_path = os.path.join(UPLOAD_DIR, output_video_filename)
        run_wav2lip(input_video_path, audio_wav_path, output_video_path)

        # Cleanup after response
        background_tasks.add_task(cleanup_files, [input_video_path, audio_mp3_path, audio_wav_path])

        return {"output_video_url": f"/temp/{output_video_filename}"}

    except Exception as e:
        print("🚨 Error occurred:")
        traceback.print_exc()
        return JSONResponse(status_code=500, content={"error": str(e)})


@app.get("/temp/{filename}")
async def serve_generated_video(filename: str):
    file_path = os.path.join(UPLOAD_DIR, filename)
    if os.path.exists(file_path):
        return FileResponse(file_path, media_type="video/mp4")
    return JSONResponse(status_code=404, content={"error": "File not found"})
