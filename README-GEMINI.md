Using an LLM (Gemini) for syllabus extraction

This project includes optional LLM extraction when environment variables are set:

- GEMINI_API_KEY: your API key (store privately in .env)
- GEMINI_API_URL: the LLM HTTP endpoint that accepts a JSON body { prompt: string } and returns the response text

Example .env (do NOT commit):

GEMINI_API_KEY="your_key_here"
GEMINI_API_URL="https://api.example.com/v1/generate"

Notes:
- The server route at `app/api/syllabus/upload-file/route.ts` will call the LLM when both vars are present. It expects the provider to return JSON or JSON embedded in the response text.
- Do not paste secrets into source-controlled files. Use environment variables.
- If the LLM call fails or env vars are not set, the route falls back to the built-in parser (mammoth/pdf-parse + heuristics).

If you want, I can add a more robust provider adapter for Google/Vertex/Azure with official SDK usage.
