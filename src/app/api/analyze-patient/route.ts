/*import { deepseek } from "../../../lib/deepseek";
import { searchContext } from "../../../lib/rag";
import { buildPrompt } from "../../../lib/prompt";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const patient = body.patient;

    const query = `
${patient.conditions.join(" ")}
${patient.medications.join(" ")}
`;

    const context =
      await searchContext(query);

    const prompt =
      buildPrompt(patient, context);

    const response =
      await deepseek.chat.completions.create({
        model: "deepseek-chat",

        messages: [
          {
            role: "system",
            content: `
Eres un asistente médico especializado.
`,
          },

          {
            role: "user",
            content: prompt,
          },
        ],
      });

    return Response.json({
      success: true,

      result:
        response.choices[0].message.content,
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

import { searchContext } from "../../../lib/rag";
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
}