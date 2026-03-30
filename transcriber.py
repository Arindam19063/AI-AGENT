import subprocess
import whisper
import os
import shutil


def _find_ffmpeg_executable() -> str:
    # Try system path first
    ffmpeg = shutil.which("ffmpeg")
    if ffmpeg:
        return ffmpeg

    # Fallback for common Windows location
    default_path = r"C:\Program Files\ffmpeg\bin\ffmpeg.exe"
    if os.path.exists(default_path):
        return default_path

    raise FileNotFoundError(
        "FFmpeg executable not found. Install FFmpeg and ensure it is in PATH, "
        "or set the path manually in transcriber.py."
    )


def extract_audio(video_path: str, audio_path: str) -> None:
    if not os.path.exists(video_path):
        raise FileNotFoundError(f"Video file not found: {video_path}")

    ffmpeg_exe = _find_ffmpeg_executable()

    try:
        subprocess.run(
            [ffmpeg_exe, "-y", "-i", video_path, "-vn", "-acodec", "pcm_s16le", "-ar", "16000", "-ac", "1", audio_path],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.PIPE,
            check=True,
            text=True,
        )
    except subprocess.CalledProcessError as exc:
        raise RuntimeError(
            f"FFmpeg failed to extract audio from {video_path}. "
            f"FFmpeg stdout/stderr: {exc.stderr.strip()}"
        )


def transcribe_audio(audio_path: str, model_size: str = "base") -> str:
    if not os.path.exists(audio_path):
        raise FileNotFoundError(f"Audio file not found: {audio_path}")

    try:
        model = whisper.load_model(model_size)
        result = model.transcribe(audio_path)
        return str(result.get("text", ""))
    except Exception as exc:
        raise RuntimeError(f"Whisper transcription failed: {exc}")

