const { geminiModel, geminiEmbeddingModel } = require("../config/gemini");

/**
 * Generates a concise AI summary + auto-tags for a video based on its title/description.
 * Used right after upload so viewers get a quick synopsis without watching the whole video.
 */
const generateVideoSummary = async (title, description) => {
  const prompt = `You are an assistant that writes short, engaging summaries for a video streaming platform.
Given the video title and description below, return ONLY valid JSON (no markdown fences) with this shape:
{"summary": "2-3 sentence summary of what the viewer will learn/see", "tags": ["tag1","tag2","tag3","tag4","tag5"]}

Title: ${title}
Description: ${description}`;

  const result = await geminiModel.generateContent(prompt);
  const text = result.response.text().replace(/```json|```/g, "").trim();

  try {
    const parsed = JSON.parse(text);
    return { summary: parsed.summary, tags: parsed.tags || [] };
  } catch {
    return { summary: text.slice(0, 300), tags: [] };
  }
};

/**
 * Generates a numeric embedding vector for a piece of text (title+description+tags),
 * used for semantic (meaning-based) video search instead of plain keyword matching.
 */
const generateEmbedding = async (text) => {
  const result = await geminiEmbeddingModel.embedContent(text);
  return result.embedding.values;
};

const cosineSimilarity = (a, b) => {
  let dot = 0, normA = 0, normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
};

/**
 * Produces a short, friendly "why we're recommending this" explanation, and
 * is also used to re-rank a shortlist of candidate videos for a user's home feed
 * based on their recent watch history titles/tags.
 */
const generatePersonalizedRecommendations = async (watchHistoryTitles, candidateVideos) => {
  const prompt = `A viewer recently watched these videos: ${watchHistoryTitles.join(", ") || "nothing yet"}.
From the candidate list below, pick and rank the 10 most relevant videos for this viewer's taste.
Return ONLY valid JSON: {"rankedIds": ["id1","id2", ...]}

Candidates:
${candidateVideos.map((v) => `- id:${v.id} title:"${v.title}" tags:[${v.tags.join(",")}]`).join("\n")}`;

  const result = await geminiModel.generateContent(prompt);
  const text = result.response.text().replace(/```json|```/g, "").trim();

  try {
    const parsed = JSON.parse(text);
    return parsed.rankedIds || candidateVideos.map((v) => v.id);
  } catch {
    return candidateVideos.map((v) => v.id);
  }
};

module.exports = {
  generateVideoSummary,
  generateEmbedding,
  cosineSimilarity,
  generatePersonalizedRecommendations,
};
