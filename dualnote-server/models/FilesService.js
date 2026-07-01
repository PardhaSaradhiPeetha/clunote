const File = require("./Files");
const { encrypt, decrypt } = require("../utils/crypto");

exports.save = async (userId, clientFileId, title, content) => {
    const titleEnc = encrypt(title);
    const contentEnc = encrypt(content || "");

    await File.findOneAndUpdate(
        { userId, clientFileId },
        {
            title: titleEnc.encrypted,
            title_iv: titleEnc.iv,
            content: contentEnc.encrypted,
            content_iv: contentEnc.iv,
        },
        {
            upsert: true,
            returnDocument: "after",
        }
    );
};

exports.getAllByUser = async (userId) => {
    const files = await File.find({ userId }).sort({ updatedAt: -1 });

    return files.map((f) => ({
        client_file_id: f.clientFileId,
        title: decrypt({
            encrypted: f.title,
            iv: f.title_iv,
        }),
        created_at: f.createdAt,
    }));
};

exports.getById = async (clientFileId, userId) => {
    const f = await File.findOne({ userId, clientFileId });

    if (!f) return null;

    return {
        title: decrypt({ encrypted: f.title, iv: f.title_iv }),
        content: decrypt({ encrypted: f.content, iv: f.content_iv }),
    };
};

exports.deleteById = async (clientFileId, userId) => {
    const result = await File.deleteOne({ userId, clientFileId });
    return result.deletedCount;
};