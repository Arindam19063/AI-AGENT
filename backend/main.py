import os
import tempfile
import json
import uuid
from fastapi import FastAPI, HTTPException, Form, UploadFile, File, Header
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
import httpx
from openai import OpenAI
from dotenv import load_dotenv

try:
    from google import genai  # type: ignore
    from google.genai import types  # type: ignore
    GENAI_AVAILABLE = True
except ImportError:
    print("Warning: Google GenAI not installed. Gemini features will not work.")
    genai = None
    types = None
    GENAI_AVAILABLE = False

try:
    import yt_dlp  # type: ignore
    import imageio_ffmpeg  # type: ignore
    import PyPDF2  # type: ignore
    import chromadb  # type: ignore
    from chromadb.utils import embedding_functions  # type: ignore
    CHROMADB_AVAILABLE = True
except ImportError:
    print("Warning: Some optional packages not installed (yt_dlp, imageio_ffmpeg, PyPDF2, chromadb). Some features may not work.")
    yt_dlp = None
    imageio_ffmpeg = None
    PyPDF2 = None
    chromadb = None
    embedding_functions = None
    CHROMADB_AVAILABLE = False

load_dotenv()

app = FastAPI()

# ---- MOCK DB FOR AUTH ----
DB_FILE = "users.json"

def load_users():
    if os.path.exists(DB_FILE):
        try:
            with open(DB_FILE, "r") as f:
                return json.load(f)
        except:
            pass
    return {
        "admin@test.com": {
            "password": "password123",
            "name": "Admin"
        }
    }

def save_users(db):
    with open(DB_FILE, "w") as f:
        json.dump(db, f, indent=4)

users_db = load_users()
sessions_db = {} # uuid token -> email

class RegisterRequest(BaseModel):
    name: str
    email: str
    password: str

class LoginRequest(BaseModel):
    email: str
    password: str

@app.post("/register")
async def register(req: RegisterRequest):
    safe_email = req.email.strip().lower()
    if safe_email in users_db:
        raise HTTPException(status_code=400, detail="Email already registered")
    users_db[safe_email] = {"password": req.password, "name": req.name}
    save_users(users_db)
    return {"message": "User created successfully"}

@app.post("/login")
async def login(req: LoginRequest):
    safe_email = req.email.strip().lower()
    user = users_db.get(safe_email)
    if not user or user["password"] != req.password:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = str(uuid.uuid4())
    sessions_db[token] = safe_email
    return {"access_token": token, "name": user["name"]}

@app.get("/me")
async def get_me(authorization: str = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Unauthorized")
    token = authorization.split(" ")[1]
    email = sessions_db.get(token)
    if not email:
        raise HTTPException(status_code=401, detail="Session expired")
    user = users_db.get(email)
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return {"email": email, "name": user["name"]}
# --------------------------


# Allow frontend to access the backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust this in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---- RAG DATABASE FOR PDFs ----
if CHROMADB_AVAILABLE:
    try:
        chroma_client = chromadb.PersistentClient(path="./chroma_db")  # type: ignore
        sentence_transformer_ef = embedding_functions.SentenceTransformerEmbeddingFunction(model_name="all-MiniLM-L6-v2")  # type: ignore
        collection = chroma_client.get_or_create_collection(name="documents", embedding_function=sentence_transformer_ef)
    except Exception as e:
        print("Warning: Could not initialize ChromaDB. Run pip install chromadb sentence-transformers")
        collection = None
else:
    collection = None

class SearchRequest(BaseModel):
    query: str
    doc_id: str
    ai_model: str = "gemini"
    language: str = "English"

client = OpenAI(
    api_key=os.getenv("GROQ_API_KEY"),
    base_url="https://api.groq.com/openai/v1"
)

gemini_key = os.getenv("GEMINI_API_KEY")
gemini_client = genai.Client(api_key=gemini_key) if gemini_key and GENAI_AVAILABLE else None  # type: ignore

def parse_json_robustly(text: str):
    """
    Strips markdown backticks and extracts the first valid JSON object from text.
    """
    text = text.strip()
    # 1. Remove common markdown wrappers
    if text.startswith("```"):
        lines = text.split("\n")
        if lines[0].startswith("```"):
            lines = lines[1:]
        if lines and lines[-1].startswith("```"):
            lines = lines[:-1]
        text = "\n".join(lines).strip()
    
    # 2. Extract first '{' to last '}' to ignore chatter
    try:
        start = text.find('{')
        end = text.rfind('}') + 1
        if start != -1 and end != 0:
            text = text[start:end]
        return json.loads(text)
    except Exception as e:
        print(f"JSON Parse Failure. Raw Text: {text[:200]}...")
        raise ValueError(f"Could not parse AI response: {str(e)}")

def generate_ai_response(system_prompt: str, user_prompt: str, model_choice: str) -> str:
    if model_choice == "gemini" and gemini_client:
        response = gemini_client.models.generate_content(
            model='gemini-2.5-flash',
            contents=user_prompt,
            config=types.GenerateContentConfig(  # type: ignore
                response_mime_type="application/json",
                system_instruction=system_prompt
            ),
        )
        return response.text
    else:
        completion = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            response_format={ "type": "json_object" },
            max_tokens=4096,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ]
        )
        content = completion.choices[0].message.content
        if content is None:
            raise ValueError("AI response content is None")
        return content

@app.post("/analyze-document")
async def analyze_document(file: UploadFile = File(...), ai_model: str = Form("gemini"), language: str = Form("English")):
    if not PyPDF2:
        raise HTTPException(status_code=500, detail="PDF processing not available. Install PyPDF2.")
    # Verify PDF
    if not file.filename or not file.filename.lower().endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")
        
    doc_id = str(uuid.uuid4())
    tmp_path = None
    
    try:
        video_data = await file.read()
        if len(video_data) > 50 * 1024 * 1024:
            raise HTTPException(status_code=400, detail="File is too large (max 50MB).")
            
        with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as tmp_file:
            tmp_file.write(video_data)
            tmp_path = tmp_file.name
            
        reader = PyPDF2.PdfReader(tmp_path)
        total_pages = len(reader.pages)
        
        if total_pages == 0:
            raise HTTPException(status_code=400, detail="PDF has no extractable text.")
            
        full_text = ""
        documents = []
        metadatas = []
        ids = []
        
        for i in range(total_pages):
            page_text = reader.pages[i].extract_text()
            if page_text and page_text.strip():
                if len(full_text) < 15000:
                    full_text += page_text + "\n"
                documents.append(page_text)
                metadatas.append({"doc_id": doc_id, "page_number": i + 1, "filename": file.filename})
                ids.append(f"{doc_id}_page_{i+1}")
                
        if not documents:
            raise HTTPException(status_code=400, detail="Could not read text from this PDF (might be scanned images).")
            
        # Insert Chunks to Chroma
        collection.add(  # type: ignore
            documents=documents,
            metadatas=metadatas,
            ids=ids
        )
        
        system_prompt = (
            f"You are a highly capable AI Research Assistant. Evaluate this PDF document excerpt. "
            f"CRITICAL INSTRUCTION: Your entire response MUST be fluently translated and written entirely in {language}. "
            f"Write a comprehensive executive summary paragraph explaining the document's contents. "
            f"Then extract 3 to 5 key points. Return ONLY a JSON object exactly like this: "
            f'{{ "detailed_summary": "A cohesive, easy to read paragraph...", "highlights": [ {{ "timestamp": "Page 1", "point": "Example point" }} ] }}'
        )
        
        user_prompt = f"Document Selection:\n{full_text[:15000]}"
        ai_response_text = generate_ai_response(system_prompt, user_prompt, ai_model)
        summary_json = parse_json_robustly(ai_response_text)
        summary_json["doc_id"] = doc_id
        summary_json["filename"] = file.filename
        summary_json["total_pages"] = total_pages
        return summary_json

    except (json.JSONDecodeError, ValueError) as pe:
        raise HTTPException(status_code=500, detail=f"Failed to parse LLM response: {str(pe)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"PDF Processing Exception: {str(e)}")
    finally:
        if tmp_path and os.path.exists(tmp_path):
            os.remove(tmp_path)


@app.post("/search-document")
async def search_document(req: SearchRequest):
    if not collection:
        raise HTTPException(status_code=500, detail="Document search not available. ChromaDB not initialized.")
    try:
        results = collection.query(
            query_texts=[req.query],
            n_results=5,
            where={"doc_id": req.doc_id}
        )
        
        if not results['documents'] or not results['documents'][0]:
            return {"answer": "No context found in this document for your query.", "citations": []}
            
        context_chunks = []
        citations = []
        
        for i, doc in enumerate(results['documents'][0]):
            page_num = results['metadatas'][0][i]['page_number']
            context_chunks.append(f"--- PAGE {page_num} ---\n{doc}\n")
            if page_num not in citations:
                citations.append(page_num)
                
        compiled_context = "\n".join(context_chunks)
        
        system_prompt = (
            f"You are a strict, highly analytical Document Analysis AI resembling NotebookLM. Your PRIMARY directive is to answer the user's query PERFECTLY AND SOLELY based on the provided excerpts. "
            f"CRITICAL INSTRUCTION: Your entire response MUST be fluently translated and written entirely in {req.language}. "
            f"You MUST absolutely cite the correct page numbers natively in your answer (e.g., 'As explicitly detailed on Page 4...'). "
            f"IMPORTANT: If the exact answer is not in the excerpts, you MUST clearly state that you do not know. DO NOT hallucinate external information. "
            f"You MUST return your response as a JSON object matching this exact schema: "
            f'{{ "answer": "The detailed conversational answer with inline citations...", "citations": [1, 4, 5] }} '
            f"Only include page numbers in the citations array if you actively used them to formulate the answer."
        )
        
        user_prompt = f"Context Pages:\n{compiled_context}\n\nQuery: {req.query}"
        ai_response_text = generate_ai_response(system_prompt, user_prompt, req.ai_model)
        
        try:
            parsed = parse_json_robustly(ai_response_text)
            return {
                "answer": parsed.get("answer", parsed),
                "citations": parsed.get("citations", citations)
            }
        except Exception:
            return {
                "answer": ai_response_text,
                "citations": citations
            }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Search failed: {str(e)}")

# -------------------------------


# Use a public IPFS gateway
IPFS_GATEWAY = "https://ipfs.io/ipfs/"

@app.post("/summarize")
async def summarize_video(cid: str = Form(None), file: UploadFile = File(None), ai_model: str = Form("gemini"), language: str = Form("English")):
    """
    Takes a CID, YouTube link, or raw Video File as input.
    Downloads the audio stream or writes the file locally.
    Uses the OpenAI Whisper API to transcribe the audio into text.
    Uses GPT-4o-mini to summarize that text into 5 easy-to-read bullet points with timestamps.
    Returns the summary as a JSON object.
    """
    if not cid and not file:
        raise HTTPException(status_code=400, detail="Either a CID/URL or a File must be provided.")

    tmp_path = None
    
    try:
        if file:
            # 1a. Handle direct file upload
            video_data = await file.read()
            if len(video_data) > 25 * 1024 * 1024:
                raise HTTPException(status_code=400, detail="File size exceeds 25MB limit for Whisper API. Please provide a shorter/lower-resolution video.")
            
            with tempfile.NamedTemporaryFile(delete=False, suffix=".mp4") as tmp_file:
                tmp_file.write(video_data)
                tmp_path = tmp_file.name
        else:
            # 1b. Download from link
            if cid.startswith("http"):
                url = cid
            else:
                url = f"{IPFS_GATEWAY}{cid}"
            
            is_youtube = "youtube.com" in url or "youtu.be" in url
            
            if is_youtube:
                if not yt_dlp or not imageio_ffmpeg:
                    raise HTTPException(status_code=500, detail="YouTube processing not available. Install yt-dlp and imageio-ffmpeg.")
                # We save directly to a temporary file via yt-dlp
                fd, tmp_path = tempfile.mkstemp(suffix=".m4a")
                os.close(fd)
                os.unlink(tmp_path) # Remove the 0-byte file so yt-dlp doesn't skip downloading
                
                # Use imageio_ffmpeg to get the ffmpeg executable path
                ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()
                ffmpeg_bin_dir = os.path.dirname(ffmpeg_exe)
                
                # yt-dlp specifically searches for 'ffmpeg' or 'ffmpeg.exe'. 
                # imageio-ffmpeg usually uses unique names. Let's create a copy named ffmpeg.exe if not present.
                localized_ffmpeg = os.path.join(ffmpeg_bin_dir, "ffmpeg.exe")
                if not os.path.exists(localized_ffmpeg):
                    import shutil
                    try:
                        shutil.copy2(ffmpeg_exe, localized_ffmpeg)
                    except:
                        pass

                # Prepend the directory to PATH so yt-dlp finds it instantly
                os.environ["PATH"] = ffmpeg_bin_dir + os.pathsep + os.environ.get("PATH", "")
                
                ydl_opts = {
                    'format': 'm4a/bestaudio/best',
                    'outtmpl': tmp_path,
                    'quiet': True,
                    'ffmpeg_location': localized_ffmpeg,
                    'extractor_args': {'youtube': ['client=ios,android']},
                    # Download only the first 10 minutes to fit inside API limits
                    'download_ranges': yt_dlp.utils.download_range_func(None, [[0, 600]]),
                }
                with yt_dlp.YoutubeDL(ydl_opts) as ydl:
                    ydl.download([url])
                    
                if not os.path.exists(tmp_path) or os.path.getsize(tmp_path) == 0:
                    raise HTTPException(status_code=400, detail="Failed to download YouTube video. Please try another link.")
                
                # Check size after 10 min cut
                if os.path.getsize(tmp_path) > 25 * 1024 * 1024:
                    raise HTTPException(status_code=400, detail="Downloaded YouTube audio is still > 25MB after truncating. Please provide a shorter video.")
            else:
                # Standard IPFS or direct link fetch
                async with httpx.AsyncClient(timeout=120.0, follow_redirects=True) as http_client:
                    response = await http_client.get(url)
                    response.raise_for_status()
                    video_data = response.content
                    
                # Check size. OpenAI limit is 25MB.
                if len(video_data) > 25 * 1024 * 1024:
                    raise HTTPException(status_code=400, detail="File size exceeds 25MB limit for Whisper API. Please provide a shorter/lower-resolution video.")

                # We save to a temporary file since OpenAI client requires a file object.
                with tempfile.NamedTemporaryFile(delete=False, suffix=".mp4") as tmp_file:
                    tmp_file.write(video_data)
                    tmp_path = tmp_file.name

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to process media: {str(e)}")

    try:
        # 2. Transcribe with Whisper
        with open(tmp_path, "rb") as audio_file:
            transcript_response = client.audio.transcriptions.create(
                model="whisper-large-v3", 
                file=audio_file,
                response_format="text"
            )
            # When response_format="text", transcript_response is a string
            transcript = transcript_response
            
            if not transcript or str(transcript).strip() == "":
                raise HTTPException(status_code=500, detail="Transcription result is empty.")

        # 3. Summarize with GPT-4o-mini
        system_prompt = (
            f"You are an elite analytical AI that creates highly structured video summaries. "
            f"CRITICAL INSTRUCTION: Your entire response MUST be fluently translated and written entirely in {language}. "
            f"Your entire analysis must be provided as a beautifully formatted Markdown string inside the 'detailed_summary' JSON field. "
            f"You MUST strictly format your Markdown response using exactly these sections:\n\n"
            f"### Summary\n(Write a comprehensive paragraph explaining the core theme of the video)\n\n"
            f"### Key Benefits Highlighted\n(Use bolded bullet points to outline the main advantages, deliverables, or takeaways)\n\n"
            f"### Key Insights\n(Use bullet points for deep functional, psychological, or operational insights)\n\n"
            f"### Conclusion\n(A cohesive finalizing verdict paragraph)\n\n"
            f"### *Not specified/Uncertain*\n(Use bullet points to explicitly list missing information, ambiguities, or unanswered questions)\n\n"
            f"Return a JSON object strictly matching this schema: "
            f'{{ "detailed_summary": "<YOUR_FULL_MARKDOWN_STRING>", "highlights": [] }}'
        )
        
        user_prompt = f"Transcript:\n{transcript}"
        ai_response_text = generate_ai_response(system_prompt, user_prompt, ai_model)
        summary_json = parse_json_robustly(ai_response_text)
        
        return summary_json
        
    except (json.JSONDecodeError, ValueError) as pe:
        raise HTTPException(status_code=500, detail=f"Failed to parse LLM response into JSON: {str(pe)}")
    except httpx.HTTPError as he:
        raise HTTPException(status_code=500, detail=f"HTTP Error: {str(he)}")
    except Exception as e:
        error_msg = str(e)
        if 'insufficient_quota' in error_msg:
            raise HTTPException(status_code=429, detail="Your OpenAI account has insufficient quota. Please check your billing details.")
        raise HTTPException(status_code=500, detail=f"AI processing failed: {error_msg}")
    finally:
        # Clean up temp file
        if tmp_path and os.path.exists(tmp_path):
            os.remove(tmp_path)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
