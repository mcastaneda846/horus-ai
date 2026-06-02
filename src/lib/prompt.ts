interface BuildPromptParams {
  question: string;

  extractedText: string;

  context: string[];

  medicalData: {
    conditions: string[];
    allergies: string[];
    medications: string[];
  };

  intent: string;
}

export function buildPrompt({
  question,
  extractedText,
  context,
  medicalData,
  intent,
}: BuildPromptParams) {
  return `
PREGUNTA DEL USUARIO:
${question}

TIPO DE CONSULTA:
${intent}

HISTORIAL CLÍNICO DEL PACIENTE:
${extractedText}

ENFERMEDADES DETECTADAS:
${medicalData.conditions.join(", ") || "No detectadas"}

MEDICAMENTOS DETECTADOS:
${medicalData.medications.join(", ") || "No detectados"}

ALERGIAS DETECTADAS:
${medicalData.allergies.join(", ") || "No detectadas"}

GUÍA MÉDICA GENERAL (RAG):
${context.join("\n")}

IMPORTANTE:

La guía médica general NO representa enfermedades del paciente.

La guía médica solo debe utilizarse para:
- explicar enfermedades ya detectadas
- explicar medicamentos ya detectados
- explicar alergias ya detectadas
- responder preguntas relacionadas con el historial clínico

Nunca asumas que el paciente tiene una enfermedad solo porque aparece en la guía médica.

Antes de responder:

1. Revisa las enfermedades detectadas.
2. Revisa los medicamentos detectados.
3. Revisa las alergias detectadas.
4. Analiza la pregunta del usuario.
5. Utiliza únicamente la información relevante para esa pregunta.

Si el usuario pregunta sobre una enfermedad:

- responde únicamente si la enfermedad existe en las enfermedades detectadas
- si no existe, indica que dicha condición no aparece en el historial clínico

Si el usuario pregunta sobre un medicamento:

- verifica alergias
- verifica enfermedades relacionadas
- identifica posibles riesgos
- identifica posibles contraindicaciones

Si el usuario pregunta sobre una condición específica:

- ignora todas las demás condiciones que no estén relacionadas con la pregunta

INSTRUCCIONES OBLIGATORIAS:

- No inventes información médica
- No generes diagnósticos definitivos
- No supongas enfermedades
- No supongas alergias
- No supongas medicamentos
- No mezcles enfermedades no relacionadas
- No utilices información del RAG como diagnóstico
- Responde únicamente lo que fue preguntado
- Si falta información, indícalo claramente
- Prioriza siempre la seguridad del paciente
- Mantén respuestas claras, breves y organizadas
`;
}