const TempFile = require("./TempFiles");

exports.createWithId = async (id, title, content) => {
    const expiresAt = new Date(Date.now() + 3 * 60 * 60 * 1000);

    await TempFile.findOneAndUpdate(
        { temp_public_id: id },
        {
            title,
            content,
            expires_at: expiresAt,
        },
        { upsert: true, new: true }
    );
};

exports.findValid = async (code) => {
    return await TempFile.findOne({
        temp_public_id: code,
        expires_at: { $gt: new Date() },
    });
};

exports.updateContent = async (tempId, title, content) => {
    const res = await TempFile.updateOne(
        {
            temp_public_id: tempId,
            expires_at: { $gt: new Date() },
        },
        { title, content }
    );

    return res.modifiedCount;
};

exports.deleteExpired = async () => {
    await TempFile.deleteMany({
        expires_at: { $lte: new Date() },
    });
};