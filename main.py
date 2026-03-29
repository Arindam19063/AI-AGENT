import os
from transcriber import extract_audio, transcribe_audio
from summarizer import summarize_text
from utils import chunked_summarization

def video_to_summary(
       video_path: str,
       model_size: str = "base",
       summarizer_model_name: str = "facebook/bart-large-cnn",
       use_chunking: bool = False
) -> str:

       audio_path = "temp_audio.wav"
       extract_audio(video_path, audio_path)

       transcript = transcribe_audio(audio_path, model_size=model_size)

       if use_chunking:
              final_summary = chunked_summarization(
                     text=transcript,
                     summarize_func=lambda text: summarize_text(
                            text, model_name=summarizer_model_name
                     ),
                     chunk_size=2000,
              )
       else:
              final_summary = summarize_text(
                     text=transcript,
                     model_name=summarizer_model_name
              )

       if os.path.exists(audio_path):
              os.remove(audio_path)

       return final_summary

if __name__ == "__main__":
       video_file = "Cybersecurity Awareness_ Protect Your Data_720p_caption.mp4"  # Replace with your video file path
       if not os.path.exists(video_file):
              print(f"Error: Video file '{video_file}' not found. Please provide a valid video file path.")
              exit(1)
       summary = video_to_summary(
              video_file,
              model_size="base",
              summarizer_model_name="facebook/bart-large-cnn",
              use_chunking=True
       )
       print("=== Video Summary ===")
       print(summary)