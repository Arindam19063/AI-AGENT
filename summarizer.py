from transformers import pipeline

def summarize_text(
       text: str,
       model_name: str = "facebook/bart-large-cnn",
       max_length: int = 150,
       min_length: int = 40,
) -> str:
       summarizer = pipeline("text-generation", model=model_name)
       summary = summarizer(
              f"Summarize the following text:\n{text}",
              max_new_tokens=max_length,
              do_sample=False,
              truncation=True,
       )
       return summary[0]["generated_text"]