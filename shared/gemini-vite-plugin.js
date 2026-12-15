import { GoogleGenAI } from '@google/genai';

const DEFAULT_PROJECT = process.env.GOOGLE_CLOUD_PROJECT || 'gen-lang-client-0414393502';
const DEFAULT_LOCATION = process.env.GOOGLE_CLOUD_LOCATION || 'global';
const DEFAULT_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash';

/**
 * Vite dev-server plugin that exposes POST /api/gemini
 * backed by Google Cloud Vertex AI / Gemini Platform (aiplatform.googleapis.com)
 * using your local `gcloud auth application-default login` credentials.
 */
export function geminiVertexPlugin(options = {}) {
  const project = options.project || DEFAULT_PROJECT;
  const location = options.location || DEFAULT_LOCATION;
  const defaultModel = options.model || DEFAULT_MODEL;

  let aiClient = null;
  function getClient() {
    if (!aiClient) {
      aiClient = new GoogleGenAI({ vertexai: true, project, location });
    }
    return aiClient;
  }

  return {
    name: 'gemini-vertex-api',
    configureServer(server) {
      server.middlewares.use('/api/gemini', async (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Method not allowed. Use POST.' }));
          return;
        }

        try {
          const chunks = [];
          for await (const chunk of req) chunks.push(chunk);
          const body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');

          const prompt = body.prompt;
          const audioBase64 = body.audioBase64;
          const audioMimeType = body.audioMimeType || 'audio/webm';
          if (!prompt && !audioBase64) {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Missing "prompt" or "audioBase64" in JSON body.' }));
            return;
          }

          const contents = audioBase64
            ? [
                { inlineData: { mimeType: audioMimeType, data: audioBase64 } },
                {
                  text:
                    prompt ||
                    'Listen to the spoken guitar music theory question and answer strictly following the system instruction.',
                },
              ]
            : prompt;

          const client = getClient();
          const response = await client.models.generateContent({
            model: body.model || defaultModel,
            contents,
            config: body.systemInstruction
              ? { systemInstruction: body.systemInstruction }
              : undefined,
          });

          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ text: response.text }));
        } catch (err) {
          console.error('[gemini-vertex-api]', err);
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: err.message || String(err) }));
        }
      });
    },
  };
}
