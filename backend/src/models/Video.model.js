const mongoose = require("mongoose");
const { Schema } = mongoose;

const videoSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, index: true },
    description: { type: String, default: "" },
    videoFile: { type: String, required: true },
    videoPublicId: { type: String, required: true },
    thumbnail: { type: String, required: true },
    duration: { type: Number, default: 0 },
    views: { type: Number, default: 0 },
    likes: [{ type: Schema.Types.ObjectId, ref: "User" }],
    dislikes: [{ type: Schema.Types.ObjectId, ref: "User" }],
    isPublished: { type: Boolean, default: true },
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    tags: [{ type: String }],
    category: { type: String, default: "General" },
    // AI-generated fields (Gemini)
    aiSummary: { type: String, default: "" },
    embedding: { type: [Number], default: undefined, select: false },
  },
  { timestamps: true }
);

videoSchema.index({ title: "text", description: "text", tags: "text" });

module.exports = mongoose.model("Video", videoSchema);
