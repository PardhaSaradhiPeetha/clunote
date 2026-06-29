const mongoose = require("mongoose");

const tempFileSchema = new mongoose.Schema({
    temp_public_id: String,
    title: String,
    content: String,
    expires_at: Date,
});

module.exports = mongoose.model("TempFile", tempFileSchema);