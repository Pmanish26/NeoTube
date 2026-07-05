const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Generation model - used for summaries, descriptions, recommendation reasoning
const geminiModel = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

// Embedding model - used for semantic search / vector similarity
const geminiEmbeddingModel = genAI.getGenerativeModel({ model: "text-embedding-004" });

module.exports = { genAI, geminiModel, geminiEmbeddingModel };
