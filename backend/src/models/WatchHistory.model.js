const mongoose = require("mongoose");
const { Schema } = mongoose;

const watchHistorySchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    video: { type: Schema.Types.ObjectId, ref: "Video", required: true },
    watchedAt: { type: Date, default: Date.now },
    progressSeconds: { type: Number, default: 0 },
  },
  { timestamps: true }
);

watchHistorySchema.index({ user: 1, video: 1 }, { unique: true });

module.exports = mongoose.model("WatchHistory", watchHistorySchema);
