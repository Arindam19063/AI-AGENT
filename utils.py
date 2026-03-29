def chunk_text(text: str, chunk_size: int = 2000, overlap: int = 200) -> list:
       """
       Splits the input text into chunks of approximately `chunk_size` characters, 
       with an optional overlap to help mintain cintext continuity.

       :param text: the full text to be chunked
       :param chunk_size: the maximum size of each chunk (default: 2000 characters)
       :param overlap: the number of characters to overlap between chunks (default: 200 characters)
       :return: a list of text chunks
       """
       chunks = []
       start = 0
       text_length = len(text)

       while start < text_length:
              end = min(start + chunk_size, text_length)
              chunk = text[start:end]
              chunks.append(chunk)
  
              # Move the start back by the overlap amount for the next chunk
              start  += chunk_size - overlap

              if start < 0:
                     start = 0
       return chunks



def chunked_summarization(text: str, summarize_func, chunk_size: int = 2000, overlap: int = 200) -> str:
       """
       Summarizes the input text by first chunking it and then summarizing each chunk,
       and then combining those summarise into a final summary.

       :param text: the full text to be summarized
       :param summarize_func: a function that text string and returns a summary
       :param chunk_size: approximate maximum characters per chunk (default: 2000 characters)
       :param overlap: the number of characters to overlap between chunks (default: 200 characters)
       :return: a single string containing the combined summaries of all chunks
       """
       text_chunks = chunk_text(text, chunk_size=chunk_size, overlap=overlap)
       partial_summaries = [summarize_func(chunk) for chunk in text_chunks]
       combined_summary = " ".join(partial_summaries)
       final_summary = summarize_func(combined_summary)
       return final_summary