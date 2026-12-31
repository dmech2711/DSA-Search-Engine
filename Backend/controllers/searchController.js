import { pipeline } from '@xenova/transformers';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
let extractor = null;

//load the model for query embedding extraction
const getExtractor = async () => {
  if (!extractor) {
    console.log('Loading embedding model...');
    extractor = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
  }
  console.log('Embedding model loaded.');
  return extractor;
};

//helper function (ANNS)
export const searchProblemsByQuery = async (query, limit = 50) => {
  const model = await getExtractor();

  const output = await model(query.trim(), {
    pooling: 'mean',
    normalize: true,
  });
  const queryVec = Array.from(output.data);
  const queryVecStr = `[${queryVec.join(',')}]`;

  // Postgres (pgvector) ma j cosine similarity compute + sort
  const results = await prisma.$queryRaw`
    SELECT 
      "Pid", 
      "Title", 
      "Platform_name", 
      "Link",
      1 - ("VectorEmbeddings" <=> ${queryVecStr}::vector) AS score
    FROM "Problems"
    ORDER BY "VectorEmbeddings" <=> ${queryVecStr}::vector
    LIMIT ${Number(limit)}
  `;

  return results;
};

//api endpoint for semantic search
export const semanticSearch = async (req, res) => {
  try {
    const { query, limit = 50 } = req.body;

    if (!query || !query.trim()) {
      return res.status(400).json({ error: 'Search query is required.' });
    }

    const results = await searchProblemsByQuery(query, limit);

    res.json({
      query: query.trim(),
      count: results.length,
      ProblemList: results,
    });
  } catch (err) {
    console.error('Semantic Search Error:', err);
    res.status(500).json({ error: err.message });
  }
};