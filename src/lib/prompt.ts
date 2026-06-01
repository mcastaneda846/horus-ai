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

GUÍA MÉDICA GENERAL (NO implica diagnósticos del paciente):
${context.join("\n")}
IMPORTANTE:
La guía médica general es únicamente información educativa y preventiva.

NO significa que el paciente padezca todas las enfermedades mencionadas allí.

Solo debes relacionar información médica con enfermedades explícitamente presentes en el historial clínico del paciente.

INSTRUCCIONES IMPORTANTES:

- Responde únicamente sobre el tema preguntado
- Ignora enfermedades no relacionadas con la consulta
- Nunca inventes información médica
- Nunca generes diagnósticos definitivos
- Usa únicamente la información entregada
- Si la información es insuficiente, dilo claramente
- Prioriza seguridad del paciente
- Analiza posibles riesgos y contraindicaciones
- Si la consulta es sobre medicamentos:
  - revisa alergias
  - revisa interacciones
  - revisa riesgos clínicos
- Mantén respuestas claras y organizadas
`;
}