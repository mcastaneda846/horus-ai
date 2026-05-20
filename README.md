# Horus Braslet – Setup del proyecto

## 1. Requisitos del sistema

Antes de ejecutar el proyecto, asegúrate de tener instalado:

```
Node.js >= 18
pnpm (recomendado) o npm
Docker Desktop
Git
```

Opcional pero recomendado:

Postman (para probar endpoints)
VS Code


## 2. Clonar el repositorio
```
git clone https://github.com/mcastaneda846/horus-ai.git
```

```
cd horus-braslet
```

## 3. Instalar dependencias

```
pnpm install
```

o

```
npm install
```

## 4. Configuración de variables de entorno

Crear un archivo .env.local en la raíz del proyecto:

```
DEEPSEEK_API_KEY=tu_api_key
QDRANT_URL=http://localhost:6333
```

## 5. Levantar Qdrant (base de datos vectorial)

El proyecto utiliza Qdrant para almacenamiento de embeddings.

```
docker run -p 6333:6333 qdrant/qdrant
```

Verificar que esté activo:

```
http://localhost:6333/dashboard
```

## 6. Crear colección en Qdrant

Antes de insertar datos médicos, se debe crear la colección:

```
npx tsx src/scripts/createCollection.ts
```

## 7. Ingesta de datos médicos (RAG)

El sistema utiliza archivos .txt ubicados en:

```
src/medical-docs/
```

Ejecutar:

```
npx tsx src/scripts/ingest.ts
```

Esto:

* lee los archivos médicos
* genera embeddings
* los guarda en Qdrant

## 8. Ejecutar el proyecto

```
pnpm run dev
```

El servidor estará disponible en:

http://localhost:3000

## 9. Probar endpoint principal

Endpoint:

```
POST /api/analyze-patient
```

Ejemplo de body:

```json
{
  "patient": {
    "age": 65,
    "conditions": ["diabetes tipo 2", "hipertension"],
    "medications": ["metformina", "losartan"]
  }
}
```

## 10. Arquitectura del sistema

El sistema está basado en:

```
Frontend (Next.js)
        ↓
API Routes (App Router)
        ↓
Motor RAG (Qdrant)
        ↓
DeepSeek LLM
        ↓
Respuesta personalizada
```

## 11. Estructura de datos médicos (RAG)

Los documentos médicos deben ubicarse en:

```
src/medical-docs/
```

Formato recomendado:

METFORMINA
- usos
- efectos secundarios
- contraindicaciones
- monitoreo

## 12. Notas importantes

* Qdrant debe estar corriendo antes de ejecutar seed.ts
* Si la colección no existe, debe crearse manualmente
* Los embeddings se regeneran al volver a ejecutar seed.ts
* El sistema depende de DeepSeek API Key activa

## 13. Problemas comunes

```
Error: Collection not found

Solución:

npx tsx src/scripts/createCollection.ts
```

```
Error: Docker no corre Qdrant

Verificar Docker Desktop activo.
```

```
Error 402 DeepSeek

No hay saldo o API key inválida.
```

## 14. Próximos pasos del proyecto

* Motor de reglas clínicas (alergias e interacciones)
* Integración directa con base de datos de pacientes
* Mejoras en chunking del RAG
* Seguridad médica avanzada