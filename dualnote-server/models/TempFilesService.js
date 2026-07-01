const TempFile = require("./TempFiles");
const { isEmptyContent } = require("../utils/tempContent");

exports.createWithId = async (id, title, content) => {
    const expiresAt = new Date(Date.now() + 3 * 60 * 60 * 1000);

    return await TempFile.findOneAndUpdate(
        { temp_public_id: id },
        {
            title,
            content,
            expires_at: expiresAt,
        },
        {
            upsert: true,
            returnDocument: "after",
        }
    );
};

exports.deleteById = async (tempId) => {
    const res = await TempFile.deleteOne({ temp_public_id: tempId });
    return res.deletedCount;
};

exports.saveOrDelete = async (id, title, content) => {
    if (isEmptyContent(content)) {
        await exports.deleteById(id);
        return { stored: false };
    }

    await exports.createWithId(id, title || "Untitled", content || "");
    return { stored: true };
};

exports.findValid = async (code) => {
    return await TempFile.findOne({
        temp_public_id: code,
        expires_at: { $gt: new Date() },
    });
};

exports.deleteExpired = async () => {
    const res = await TempFile.deleteMany({
        expires_at: { $lte: new Date() },
    });

    return res.deletedCount;
};
