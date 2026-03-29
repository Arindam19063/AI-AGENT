# Decentralized AI Video Summarizer

This is a full-stack solution bridging decentralized storage (Antigravity/IPFS) with advanced AI processing (OpenAI Whisper & GPT-4o-mini).

## Educational Workflow Explanation
*(Suitable for technical examination)*

### Technical Workflow of a Decentralized AI Summarizer

**1. Retrieval (Decentralized Storage)**
*   **The Problem:** Traditional applications store videos on centralized servers (like AWS S3). If the server goes down, the video is inaccessible.
*   **The Solution:** The system uses **Antigravity (IPFS - InterPlanetary File System)**. A user inputs a Content Identifier (CID). Unlike location-based URLs, a CID is a cryptographic hash of the file's contents, ensuring immutability.
*   **Action:** The backend server fetches the video via an IPFS gateway using the provided CID.

**2. Processing (Speech-to-Text)**
*   **The Problem:** Video format is inaccessible for direct text summarization.
*   **The Solution:** The backend receives the media stream into a temporary disk file. (In advanced scenarios, audio data must be extracted and transcoded if it exceeds standard API constraints like OpenAI's 25MB limit).
*   **Action:** The server pipelines the media directly to **OpenAI's Whisper**, an automatic speech recognition (ASR) system. Whisper processes the raw audio and transcribes the spoken content into text.

**3. Analysis (Contextual Summarization)**
*   **The Problem:** Raw transcripts are often too lengthy and unstructured for users to skim easily.
*   **The Solution:** A Large Language Model processes the text.
*   **Action:** The backend sends the text transcript to **GPT-4o-mini** along with a specific prompt instructing the model to generate the five most critical points. The prompt utilizes a strict JSON schema and requests estimated timestamps, outputting a predictable, structured data payload.

**4. Delivery (Frontend Rendering)**
*   **The Problem:** Users need an accessible way to consume this machine-readable data.
*   **The Solution:** The AI system returns the JSON payload back through the FastAPI REST layer to the frontend client.
*   **Action:** A Node.js-based Next.js (React) dashboard built with a component-driven architecture and Tailwind CSS (for modern, dynamic, dark-mode styling) takes state control. Upon receiving the payload, it injects the bullet points and timestamps into distinct "Cards," turning raw decentralized data into an easy-to-read, aesthetically pleasing user interface.

## Running the App

### Backend (Python)
1. Navigate to `/backend`
2. Run `pip install -r requirements.txt`
3. Run `python main.py` or `uvicorn main:app --reload`
The backend runs at `http://localhost:8000/summarize`

### Frontend (Next.js)
1. Navigate to `/frontend`
2. Run `npm install`
3. Run `npm run dev`
Access the UI at `http://localhost:3000`
