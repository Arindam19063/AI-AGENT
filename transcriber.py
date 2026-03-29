import subprocess
import whisper
import os

FFMPEG_BIN = r"C:\Users\arind\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-8.1-full_build\bin"
FFMPEG = os.path.join(FFMPEG_BIN, "ffmpeg.exe")
os.environ["PATH"] = FFMPEG_BIN + os.pathsep + os.environ.get("PATH", "")


def extract_audio(video_path: str, audio_path: str) -> None:
    if not os.path.exists(video_path):
        raise FileNotFoundError(f"Video file not found: {video_path}")
    subprocess.run(
        [FFMPEG, "-y", "-i", video_path, "-vn", "-acodec", "pcm_s16le", "-ar", "16000", "-ac", "1", audio_path],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
        check=True,
    )


def transcribe_audio(audio_path: str, model_size: str = "base") -> str:
    model = whisper.load_model(model_size)
    result = model.transcribe(audio_path)
    return result["text"]
