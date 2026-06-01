# Horus Braslet – Setup del proyecto

## 1. Requisitos del sistema

Antes de ejecutar el proyecto, asegúrate de tener instalado:

```
Node.js >= 18
pnpm (recomendado) o npm
Docker Desktop
Git
Ollama
```

Opcional pero recomendado:

```
Postman (para probar endpoints)
VS Code
```

---

## 2. Clonar el repositorio

```bash
git clone https://github.com/mcastaneda846/horus-ai.git
```

```bash
cd horus-braslet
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
DEEPSEEK_API_KEY=tu_api_key
QDRANT_URL=http://localhost:6333
```

---

## 5. Levantar Qdrant (base de datos vectorial)

El proyecto utiliza Qdrant para almacenamiento de embeddings.

```bash
docker run -p 6333:6333 qdrant/qdrant
```

Verificar que esté activo:

```text
http://localhost:6333/dashboard
```

---

## 5.1 Configurar Ollama (Embeddings)

El sistema utiliza Ollama para generar embeddings locales que posteriormente son almacenados en Qdrant.

### Instalar Ollama

Descargar e instalar Ollama desde:

https://ollama.com

Verificar instalación:

```bash
ollama --version
```

### Descargar modelo de embeddings

```bash
ollama pull nomic-embed-text
```

Verificar que el modelo fue descargado:

```bash
ollama list
```

Debería aparecer:

```text
nomic-embed-text:latest
```

### Iniciar servidor de Ollama

Antes de ejecutar la ingesta de documentos, Ollama debe estar disponible localmente:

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

Si todo está correcto, la respuesta incluirá el modelo:

```json
{
  "models": [
    {
      "name": "nomic-embed-text:latest"
    }
  ]
}
```

Importante:

* Ollama debe estar ejecutándose antes de correr `ingest.ts`
* El modelo `nomic-embed-text` debe estar instalado
* Si Ollama no está disponible, la generación de embeddings fallará
* En algunos sistemas Ollama se ejecuta automáticamente en segundo plano después de la instalación

---

## 6. Crear colección en Qdrant

Antes de insertar datos médicos, se debe crear la colección:

```bash
npx tsx src/scripts/createCollection.ts
```

---

## 7. Ingesta de datos médicos (RAG)

El sistema utiliza archivos `.txt` ubicados en:

```text
src/medical-docs/
```

Ejecutar:

```bash
npx tsx src/scripts/ingest.ts
```

Esto:

* lee los archivos médicos
* genera embeddings mediante Ollama
* los guarda en Qdrant

---

## 8. Ejecutar el proyecto

```bash
pnpm run dev
```

El servidor estará disponible en:

```text
http://localhost:3000
```

---

## 9. Probar endpoint principal

Endpoint:

```text
POST /api/analyze-patient
```

Ejemplo de body:

```json
{
  "patientId": "user-4",
  "question": "¿Qué riesgos presenta este paciente?"
}
```

---

## 10. Arquitectura del sistema

El sistema está basado en:

```text
Frontend (Next.js)
        ↓
API Routes (App Router)
        ↓
Motor RAG (Qdrant)
        ↓
Embeddings (Ollama + nomic-embed-text)
        ↓
DeepSeek LLM
        ↓
Respuesta personalizada
```

---

## 11. Estructura de datos médicos (RAG)

Los documentos médicos deben ubicarse en:

```text
src/medical-docs/
```

Formato recomendado:

```text
METFORMINA
- usos
- efectos secundarios
- contraindicaciones
- monitoreo
```

---

## 12. Notas importantes

* Qdrant debe estar corriendo antes de ejecutar `ingest.ts`
* Ollama debe estar disponible en `http://localhost:11434`
* El modelo `nomic-embed-text` debe estar instalado antes de ejecutar `ingest.ts`
* Si la colección no existe, debe crearse manualmente
* Los embeddings se regeneran al volver a ejecutar `ingest.ts`
* El sistema depende de una API Key activa de DeepSeek

---

## 13. Problemas comunes

### Error: Collection not found

Solución:

```bash
npx tsx src/scripts/createCollection.ts
```

---

### Error: Docker no corre Qdrant

Verificar Docker Desktop activo.

---

### Error: connect ECONNREFUSED 127.0.0.1:11434

Solución:

```bash
ollama serve
```

Verificar:

```bash
curl http://localhost:11434/api/tags
```

---

### Error: model 'nomic-embed-text' not found

Solución:

```bash
ollama pull nomic-embed-text
```

---

### Error 402 DeepSeek

No hay saldo o API key inválida.
