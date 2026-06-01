import { model } from "../../../lib/ai";
import { searchContext } from "../../../lib/rag";
import { buildPrompt } from "../../../lib/prompt";

import { extractMedicalData } from "../../../lib/extract-medical-data";

import { detectIntent } from "../../../lib/detect-intent";

import { getPatientById } from "../../../services/patient.service";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const patient = await getPatientById(body.patientId);

    if (!patient) {
      return Response.json(
        {
          success: false,
          error: "Paciente no encontrado",
        },
        {
          status: 404,
        },
      );
    }

    // Texto clínico principal
    const extractedText = patient.documents?.[0]?.extractedText || "";

    if (!extractedText) {
      return Response.json(
        {
          success: false,
          error: "El paciente no tiene historial clínico disponible",
        },
        {
          status: 400,
        },
      );
    }

    // Pregunta del usuario
    const question = body.question || "";

    // Extraer entidades médicas
    const medicalData = extractMedicalData(extractedText);

    // Detectar intención
    const intent = detectIntent(question);

    // Query contextual para el RAG
    const ragQuery = `
${question}

Condiciones:
${medicalData.conditions.join(", ")}

Medicamentos:
${medicalData.medications.join(", ")}

Alergias:
${medicalData.allergies.join(", ")}
`;

    // Buscar contexto médico
    const context = await searchContext(ragQuery);

    // Construcción dinámica del prompt
    const prompt = buildPrompt({
      question,
      extractedText,
      context,
      medicalData,
      intent,
    });

    // System Prompt
    const systemPrompt = `
Eres una inteligencia artificial médica personalizada especializada en análisis clínico contextual.

Tu objetivo es brindar recomendaciones preventivas, educativas y de seguridad basadas únicamente en la información proporcionada.

Reglas:
- No inventes información médica
- No reemplaces profesionales de salud
- No generes diagnósticos definitivos
- Prioriza seguridad del paciente
- Responde de forma precisa y contextual
- Limita la respuesta únicamente a la consulta realizada
`;

    // Consulta a Gemini
    const result = await model.generateContent(`
${systemPrompt}

${prompt}
`);

    const response = result.response.text();

    console.log(response);

    return Response.json({
      success: true,
      result: response,
    });
  } catch (error: any) {
    console.error("ERROR COMPLETO:");

    console.error(error);

    return Response.json(
      {
        success: false,
        error: String(error),
      },
      {
        status: 500,
      },
    );
  }
}


//------------------------------------
/*import { searchContext } from "../../../lib/rag";
import { buildPrompt } from "../../../lib/prompt";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const patient = body.patient;

    const query = `
${patient.conditions.join(" ")}
${patient.medications.join(" ")}
`;

    // 1. Buscar contexto en Qdrant
    const context = await searchContext(query);

    // 2. Construir prompt
    const prompt = buildPrompt(
      patient,
      context
    );

    // 3. RESPUESTA SIMULADA
    // (Temporal mientras agregas saldo a DeepSeek)

    const fakeResponse = `
Paciente de ${patient.age} años.

Condiciones detectadas:
${patient.conditions.join(", ")}

Medicamentos actuales:
${patient.medications.join(", ")}

POSIBLES RIESGOS:
- Monitorear glucosa regularmente
- Vigilar presión arterial
- Evaluar posibles efectos secundarios gastrointestinales
- Control médico periódico recomendado

CONTEXTO RAG UTILIZADO:
${context.join("\n")}
`;

    return Response.json({
      success: true,

      result: fakeResponse,

      debug: {
        ragContext: context,
        generatedPrompt: prompt,
      },
    });
  } catch (error) {
    console.error("ERROR COMPLETO:");
    console.error(error);

    return Response.json(
      {
        success: false,
        error: String(error),
      },
      {
        status: 500,
      }
    );
  }
}*/
