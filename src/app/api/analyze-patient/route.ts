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
    console.log(JSON.stringify(patient, null, 2));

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
    const extractedText = `
Perfil:

${JSON.stringify(patient.profile)}

Enfermedades:

${patient.conditions
  .map((condition: any) => JSON.stringify(condition))
  .join("\n")}

Alergias:

${patient.allergies.map((allergy: any) => JSON.stringify(allergy)).join("\n")}

Antecedentes:

${patient.history.map((item: any) => JSON.stringify(item)).join("\n")}
`;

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

    // Pregunta realizada por el usuario
    const question = body.question || "";

    // Extraer enfermedades, medicamentos y alergias
    const medicalData = extractMedicalData(extractedText);

    // Detectar intención de la consulta
    const intent = detectIntent(question);

    // Query optimizada para el RAG
    const ragQuery = `
Pregunta:
${question}

Condiciones detectadas:
${medicalData.conditions.join(", ")}

Medicamentos detectados:
${medicalData.medications.join(", ")}

Alergias detectadas:
${medicalData.allergies.join(", ")}
`;

    // Buscar contexto médico relevante
    const context = await searchContext(ragQuery);

    // Construcción dinámica del prompt
    const prompt = buildPrompt({
      question,
      extractedText,
      context,
      medicalData,
      intent,
    });

    // Instrucciones del sistema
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
- No asumas enfermedades que no aparezcan en el historial clínico
- No respondas sobre condiciones médicas no detectadas
- Si la información es insuficiente, indícalo claramente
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
