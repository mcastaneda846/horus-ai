# Horus AI – Setup del Proyecto

## 1. Requisitos del sistema

Antes de ejecutar el proyecto, asegúrate de tener instalado:

```bash
Node.js >= 18
pnpm (recomendado) o npm
Docker Desktop
Git
Ollama
```

Opcional pero recomendado:

```bash
Postman
VS Code
```

---

## 2. Clonar el repositorio

```bash
git clone https://github.com/mcastaneda846/horus-ai.git
```

```bash
cd horus-ai
```

---

## 3. Instalar dependencias

```bash
pnpm install
```

o

```bash
npm install
```

---

## 4. Configuración de variables de entorno

Crear un archivo `.env.local` en la raíz del proyecto:

```env
DATABASE_URL=postgresql://usuario:password@host/neondb?sslmode=require

GOOGLE_AI_API_KEY=tu_api_key_de_google_ai_studio

QDRANT_URL=http://localhost:6333
```

### Descripción de variables

| Variable         | Descripción                          |
| ---------------- | ------------------------------------ |
| DATABASE_URL     | Conexión a Neon PostgreSQL           |
| GOOGLE_AI_API_KEY| API Key de Google AI Studio (Gemini) |
| QDRANT_URL       | URL local o remota de Qdrant         |

---

## 5. Configuración de Neon PostgreSQL

El sistema obtiene toda la información clínica directamente desde Neon PostgreSQL.

La base de datos debe contener la información médica estructurada del paciente.

Ejemplo de entidades utilizadas:

```text
medical_profile
allergies
chronic_conditions
medical_history
```

Verificar que la variable:

```env
DATABASE_URL
```

apunte correctamente a la instancia de Neon.

---

## 6. Configuración de Prisma

### Generar Prisma Client

```bash
pnpm prisma generate
```

### Sincronizar el esquema desde Neon

Si la base de datos ya existe:

```bash
pnpm prisma db pull
```

Esto actualizará automáticamente:

```text
prisma/schema.prisma
```

con la estructura real de la base de datos.

---

## 7. Levantar Qdrant

El sistema utiliza Qdrant como base de datos vectorial para el motor RAG.

Iniciar Qdrant con Docker:

```bash
docker run -p 6333:6333 qdrant/qdrant
```

Verificar acceso:

```text
http://localhost:6333/dashboard
```

---

## 8. Configuración de Ollama

Horus utiliza Ollama para generar embeddings localmente.

### Instalar Ollama

Descargar desde:

```text
https://ollama.com
```

Verificar instalación:

```bash
ollama --version
```

---

### Descargar modelo de embeddings

```bash
ollama pull nomic-embed-text
```

Verificar:

```bash
ollama list
```

Debe aparecer:

```text
nomic-embed-text:latest
```

---

### Iniciar Ollama

```bash
ollama serve
```

Por defecto estará disponible en:

```text
http://localhost:11434
```

Verificar funcionamiento:

```bash
curl http://localhost:11434/api/tags
```

---

## 9. Crear colección en Qdrant

Antes de realizar búsquedas vectoriales:

```bash
npx tsx src/scripts/createCollection.ts
```

---

## 10. Ingesta de documentación médica (RAG)

La documentación médica utilizada como conocimiento general debe ubicarse en:

```text
src/medical-docs/
```

Ejemplo:

```text
DIABETES

Factores de riesgo
Complicaciones
Medicamentos frecuentes
Contraindicaciones
Alertas
```

Ejecutar:

```bash
npx tsx src/scripts/ingest.ts
```

Este proceso:

* Lee los documentos médicos.
* Genera embeddings mediante Ollama.
* Almacena los vectores en Qdrant.

---

## 11. Ejecutar el proyecto

```bash
pnpm run dev
```

La aplicación estará disponible en:

```text
http://localhost:3000
```

---

## 12. Endpoint principal

### Analizar paciente

```http
POST /api/analyze-patient
```

Body:

```json
{
  "patientId": "3a89a6c6-b7a7-446d-8e0c-745d2bbfd4fd",
  "question": "¿Puedo tomar ibuprofeno?"
}
```

---

## 13. Flujo de funcionamiento

### Paso 1

El usuario realiza una consulta médica.

```text
¿Puedo tomar ibuprofeno?
```

### Paso 2

El sistema obtiene el historial clínico desde Neon PostgreSQL mediante Prisma.

### Paso 3

Se recuperan:

* Perfil médico
* Enfermedades crónicas
* Alergias
* Antecedentes médicos

### Paso 4

Se construye automáticamente un contexto clínico estructurado.

Ejemplo:

```text
Enfermedades:
- Hipertensión
- Asma

Alergias:
- Penicilina

Antecedentes:
- Cirugía de rodilla
```

### Paso 5

Se genera una consulta contextual para el motor RAG.

### Paso 6

Ollama genera embeddings utilizando:

```text
nomic-embed-text
```

### Paso 7

Qdrant recupera información médica relevante.

### Paso 8

Se combinan:

* Historial clínico
* Enfermedades
* Alergias
* Antecedentes
* Información médica recuperada por RAG

### Paso 9

Gemini analiza el contexto completo.

### Paso 10

Se genera una respuesta personalizada y segura para el paciente.

---

## 14. Arquitectura del sistema

```text
Frontend (Next.js)
        ↓
API Routes
        ↓
Prisma ORM
        ↓
Neon PostgreSQL
        ↓
Contexto Clínico Estructurado
        ↓
Embeddings (Ollama)
        ↓
Qdrant (RAG)
        ↓
Gemini (Google AI Studio)
        ↓
Respuesta Personalizada
```

---

## 15. Estructura general del proyecto

```text
src/
│
├── app/
│   └── api/
│       └── analyze-patient/
│
├── lib/
│   ├── ai.ts
│   ├── embeddings.ts
│   ├── qdrant.ts
│   ├── rag.ts
│   ├── prompt.ts
│   ├── detect-intent.ts
│   └── extract-medical-data.ts
│
├── services/
│   └── patient.service.ts
│
├── medical-docs/
│
└── scripts/
    ├── createCollection.ts
    └── ingest.ts
```

---

## 16. Notas importantes

* Neon PostgreSQL debe estar accesible.
* Prisma Client debe estar generado.
* Qdrant debe estar ejecutándose.
* Ollama debe estar ejecutándose.
* El modelo `nomic-embed-text` debe estar descargado.
* La colección de Qdrant debe existir.
* Gemini requiere una API Key válida.

---

## 17. Problemas comunes

### Error: Prisma Client not generated

```bash
pnpm prisma generate
```

---

### Error: Prisma schema out of sync

```bash
pnpm prisma db pull
```

---

### Error: DATABASE_URL missing

Verificar:

```env
DATABASE_URL=
```

en `.env`

---

### Error: Collection not found

```bash
npx tsx src/scripts/createCollection.ts
```

---

### Error: Docker no inicia Qdrant

Verificar Docker Desktop activo.

---

### Error: connect ECONNREFUSED 127.0.0.1:11434

Iniciar Ollama:

```bash
ollama serve
```

---

### Error: model 'nomic-embed-text' not found

```bash
ollama pull nomic-embed-text
```

---

### Error: Google API Key inválida

Verificar:

```env
GOOGLE_AI_API_KEY=
```

y confirmar que la clave sea válida en Google AI Studio.
