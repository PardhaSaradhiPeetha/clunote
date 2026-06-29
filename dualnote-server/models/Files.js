const mongoose = require("mongoose");

const fileSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true },
    clientFileId: { type: String, required: true },

    title: String,
    title_iv: String,

    content: String,
    content_iv: String,
  },
  { timestamps: true }
);

fileSchema.index({ userId: 1, clientFileId: 1 }, { unique: true });

module.exports = mongoose.model("File", fileSchema);