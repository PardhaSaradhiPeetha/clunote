const Files = require("../models/Files");

const getUserMongoId = (req) => {
    if (!req.user) return null;
    return String(req.user._id || req.user.id);
};

exports.saveFile = async (req, res) => {
    try {
        const userMongoId = getUserMongoId(req);
        if (!userMongoId) {
            return res.status(401).json({ success: false });
        }

        const { id, title, content, folderId } = req.body;

        const text = (content || "")
            .replace(/<[^>]*>/g, "")
            .replace(/&nbsp;/g, "")
            .trim();

        if (!text) {
            return res.status(400).json({
                success: false,
                message: "Empty files are not allowed",
            });
        }

        if (id && Number.isInteger(Number(id))) {
            const updated = await Files.update(
                Number(id),
                userMongoId,
                title,
                content
            );

            if (!updated) {
                return res.status(404).json({ success: false });
            }

            return res.json({ success: true, type: "permanent" });
        }

        await Files.create(
            userMongoId,
            folderId || null,
            title,
            content
        );

        return res.json({ success: true, type: "permanent" });
    } catch (err) {
        // IMPORTANT: never let the request die silently
        return res.status(500).json({ success: false });
    }
};

exports.getFiles = async (req, res) => {
    try {
        const userMongoId = req.user.id;

        const files = await Files.getAllByUser(userMongoId);

        // ALWAYS return array
        return res.json(Array.isArray(files) ? files : []);
    } catch {
        return res.json([]);
    }
};

exports.openFile = async (req, res) => {
    try {
        const file = await Files.getById(
            Number(req.params.id),
            String(req.user.id)
        );

        if (!file) return res.status(404).json(null);

        res.json({
            id: file.file_id,
            title: file.title,
            content: file.content,
        });
    } catch {
        res.status(500).json(null);
    }
};

exports.deleteFile = async (req, res) => {
    try {
        const userMongoId = req.user.id;
        const fileId = Number(req.params.id);

        if (!fileId) {
            return res.status(400).json({ success: false });
        }

        const deleted = await Files.deleteById(fileId, userMongoId);

        if (!deleted) {
            return res.status(404).json({ success: false });
        }

        return res.json({ success: true });
    } catch {
        return res.status(500).json({ success: false });
    }
};
