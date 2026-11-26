import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

interface AnalyzeIncidentBody {
  descripcion?: unknown;
  parcela?: unknown;
  cultivo?: unknown;
  categoria?: unknown;
}

const VALID_PRIORITIES = new Set(['Alta', 'Media', 'Baja']);

function normalizePriority(value: unknown): 'Alta' | 'Media' | 'Baja' {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (VALID_PRIORITIES.has(trimmed)) {
      return trimmed as 'Alta' | 'Media' | 'Baja';
    }
    const lower = trimmed.toLowerCase();
    if (lower.includes('alta') || lower.includes('crit') || lower.includes('high')) {
      return 'Alta';
    }
    if (lower.includes('baja') || lower.includes('low')) {
      return 'Baja';
    }
  }
  return 'Media';
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/analyze-incident', async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as AnalyzeIncidentBody;
    const descripcion = typeof body.descripcion === 'string' ? body.descripcion.trim() : '';
    const parcela = typeof body.parcela === 'string' ? body.parcela.trim() : '';
    const cultivo = typeof body.cultivo === 'string' ? body.cultivo.trim() : '';
    const categoria = typeof body.categoria === 'string' ? body.categoria.trim() : '';

    if (descripcion.length < 10) {
      res.status(400).json({
        error: 'La descripción debe tener al menos 10 caracteres para realizar el análisis agronómico.',
      });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(500).json({
        error:
          'No se encontró la clave GEMINI_API_KEY en el servidor. Configúrala en el panel Settings > Secrets.',
      });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const contextLines = [
        parcela ? `Parcela: ${parcela}` : null,
        cultivo ? `Cultivo: ${cultivo}` : null,
        categoria ? `Categoría reportada: ${categoria}` : null,
        `Descripción del incidente en campo: ${descripcion}`,
      ]
        .filter(Boolean)
        .join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: contextLines,
        config: {
          systemInstruction:
            'Eres un ingeniero agrónomo senior especialista en agricultura de precisión y manejo integrado de cultivos. ' +
            'Evalúa la descripción del reporte de campo y responde exclusivamente en español con un objeto JSON estructurado. ' +
            'Clasifica la prioridad en exactamente uno de estos tres niveles: ' +
            '"Alta" (riesgo inmediato de pérdida de cosecha, fallo crítico de riego, plaga expansiva o daño severo de infraestructura), ' +
            '"Media" (anomalía localizada o moderada que requiere atención en 24-72 horas para evitar escalamiento), ' +
            '"Baja" (observación preventiva, mantenimiento menor o incidencia sin impacto productivo inmediato). ' +
            'Proporciona una acción correctiva práctica, técnica y accionable en 1 a 2 oraciones claras, y una breve justificación de 1 oración.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              prioridad: {
                type: Type.STRING,
                enum: ['Alta', 'Media', 'Baja'],
                description: 'Nivel de prioridad clasificado: Alta, Media o Baja.',
              },
              accionCorrectiva: {
                type: Type.STRING,
                description: 'Acción correctiva agronómica concreta y ejecutable en campo.',
              },
              justificacion: {
                type: Type.STRING,
                description: 'Breve explicación técnica de por qué se asignó esta prioridad.',
              },
            },
            required: ['prioridad', 'accionCorrectiva', 'justificacion'],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({
          error: 'El modelo de Gemini devolvió una respuesta vacía. Inténtalo nuevamente.',
        });
        return;
      }

      const parsed = JSON.parse(rawText) as {
        prioridad?: unknown;
        accionCorrectiva?: unknown;
        justificacion?: unknown;
      };

      const prioridad = normalizePriority(parsed.prioridad);
      const accionCorrectiva =
        typeof parsed.accionCorrectiva === 'string' && parsed.accionCorrectiva.trim().length > 0
          ? parsed.accionCorrectiva.trim()
          : 'Inspeccionar la zona afectada en campo y validar parámetros de humedad y sanidad vegetal.';
      const justificacion =
        typeof parsed.justificacion === 'string' && parsed.justificacion.trim().length > 0
          ? parsed.justificacion.trim()
          : 'Clasificación determinada según la severidad operativa y el riesgo potencial sobre el cultivo.';

      res.json({
        prioridad,
        accionCorrectiva,
        justificacion,
      });
    } catch (error: unknown) {
      const errObj = error as { status?: number; message?: string };
      const status = typeof errObj?.status === 'number' ? errObj.status : 500;
      const message = errObj?.message ?? 'Error desconocido al conectar con la API de Gemini.';

      if (status === 403 || message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID')) {
        res.status(status === 403 ? 403 : 400).json({
          error:
            'La clave de API de Gemini es inválida o no tiene permisos. Verifica tu clave en el panel Settings > Secrets.',
        });
        return;
      }

      if (status === 429 || message.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          error:
            'Se alcanzó el límite de solicitudes de la API de Gemini. Espera unos segundos e inténtalo de nuevo.',
        });
        return;
      }

      res.status(500).json({
        error: `No se pudo completar el análisis con IA: ${message}`,
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AgroMonitor Precision server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
