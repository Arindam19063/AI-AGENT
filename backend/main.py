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
import yt_dlp
import imageio_ffmpeg
import PyPDF2
import chromadb
from chromadb.utils import embedding_functions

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
try:
    chroma_client = chromadb.PersistentClient(path="./chroma_db")
    sentence_transformer_ef = embedding_functions.SentenceTransformerEmbeddingFunction(model_name="all-MiniLM-L6-v2")
    collection = chroma_client.get_or_create_collection(name="documents", embedding_function=sentence_transformer_ef)
except Exception as e:
    print("Warning: Could not initialize ChromaDB. Run pip install chromadb sentence-transformers")

class SearchRequest(BaseModel):
    query: str
    doc_id: str

@app.post("/analyze-document")
async def analyze_document(file: UploadFile = File(...)):
    # Verify PDF
    if not file.filename.lower().endswith('.pdf'):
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
        collection.add(
            documents=documents,
            metadatas=metadatas,
            ids=ids
        )
        
        system_prompt = (
            "You are a highly capable AI Research Assistant. Evaluate this PDF document excerpt. "
            "Write a comprehensive executive summary paragraph explaining the document's contents. "
            "Then extract 3 to 5 key points. Return ONLY a JSON object exactly like this: "
            "{ \"detailed_summary\": \"A cohesive, easy to read paragraph...\", \"highlights\": [ { \"timestamp\": \"Page 1\", \"point\": \"Example point\" } ] }"
        )
        
        completion = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            response_format={ "type": "json_object" },
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": f"Document Selection:\n{full_text[:15000]}"}
            ]
        )
        
        summary_json = json.loads(completion.choices[0].message.content)
        summary_json["doc_id"] = doc_id
        summary_json["filename"] = file.filename
        summary_json["total_pages"] = total_pages
        return summary_json

    except json.JSONDecodeError:
        raise HTTPException(status_code=500, detail="Failed to parse LLM response.")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"PDF Processing Exception: {str(e)}")
    finally:
        if tmp_path and os.path.exists(tmp_path):
            os.remove(tmp_path)


@app.post("/search-document")
async def search_document(req: SearchRequest):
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
            "You are an expert Document Analysis AI. Answer the user's query perfectly based solely on the provided excerpts. "
            "IMPORTANT: If the exact answer is not in the excerpts, clearly state you don't know. Do not hallucinate. "
            "You MUST explicitly cite the correct page numbers in your sentences (e.g., 'As stated on Page 4...')."
        )
        
        completion = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": f"Context Pages:\n{compiled_context}\n\nQuery: {req.query}"}
            ]
        )
        
        return {
            "answer": completion.choices[0].message.content,
            "citations": citations
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Search failed: {str(e)}")

# -------------------------------


client = OpenAI(
    api_key=os.getenv("GROQ_API_KEY"),
    base_url="https://api.groq.com/openai/v1"
)

# Use a public IPFS gateway
IPFS_GATEWAY = "https://ipfs.io/ipfs/"

@app.post("/summarize")
async def summarize_video(cid: str = Form(None), file: UploadFile = File(None)):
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
            "You are an elite analytical AI that creates highly structured video summaries. "
            "Your entire analysis must be provided as a beautifully formatted Markdown string inside the 'detailed_summary' JSON field. "
            "You MUST strictly format your Markdown response using exactly these sections:\n\n"
            "### Summary\n(Write a comprehensive paragraph explaining the core theme of the video)\n\n"
            "### Key Benefits Highlighted\n(Use bolded bullet points to outline the main advantages, deliverables, or takeaways)\n\n"
            "### Key Insights\n(Use bullet points for deep functional, psychological, or operational insights)\n\n"
            "### Conclusion\n(A cohesive finalizing verdict paragraph)\n\n"
            "### *Not specified/Uncertain*\n(Use bullet points to explicitly list missing information, ambiguities, or unanswered questions)\n\n"
            "Return a JSON object strictly matching this schema: "
            "{ \"detailed_summary\": \"<YOUR_FULL_MARKDOWN_STRING>\", \"highlights\": [] }"
        )
        
        completion = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            response_format={ "type": "json_object" },
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": f"Transcript:\n{transcript}"}
            ]
        )
        
        summary_text = completion.choices[0].message.content
        summary_json = json.loads(summary_text)
        
        return summary_json
        
    except json.JSONDecodeError:
        raise HTTPException(status_code=500, detail="Failed to parse LLM response into JSON.")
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
