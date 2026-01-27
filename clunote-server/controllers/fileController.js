const Files = require("../models/Files");

exports.saveFile = async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({ success: false });
        }

        const { id, title, content } = req.body;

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
                userId,
                title,
                content
            );

            if (!updated) {
                return res.status(404).json({
                    success: false,
                    message: "File not found",
                });
            }

            return res.json({
                success: true,
                mode: "update",
                id: Number(id),
            });
        }

        const newId = await Files.create(userId, title, content);

        return res.json({
            success: true,
            mode: "create",
            id: newId,   
        });

    } catch (err) {
        console.error("saveFile error:", err);
        return res.status(500).json({ success: false });
    }
};


exports.getFiles = async (req, res) => {
    try {
        const files = await Files.getAllByUser(req.user.id);
        return res.json(files);
    } catch {
        return res.json([]);
    }
};

exports.openFile = async (req, res) => {
    try {
        const fileId = Number(req.params.id);
        if (!fileId) return res.status(400).json(null);

        const file = await Files.getById(fileId, req.user.id);
        if (!file) return res.status(404).json(null);

        return res.json({
            id: file.file_id,
            title: file.title,
            content: file.content,
        });
    } catch {
        return res.status(500).json(null);
    }
};

exports.deleteFile = async (req, res) => {
    try {
        const fileId = Number(req.params.id);

        // 🔒 ABSOLUTE SAFETY
        if (!Number.isInteger(fileId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid file id",
            });
        }

        const deleted = await Files.deleteById(fileId, req.user.id);

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: "File not found",
            });
        }

        return res.json({ success: true });
    } catch (err) {
        console.error("deleteFile error:", err);
        return res.status(500).json({ success: false });
    }
};
