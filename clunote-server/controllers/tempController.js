const TempFiles = require("../models/TempFilesService");

exports.createTemp = async (req, res) => {
    try {
        const { id, title, content } = req.body;

        if (!id) {
            return res.status(400).json({ error: "Missing temp id" });
        }

        await TempFiles.createWithId(id, title || "Untitled", content || "");

        res.json({ success: true });
    } catch (err) {
        console.error("createTemp:", err);
        res.status(500).json({ success: false });
    }
};

exports.getTemp = async (req, res) => {
    try {
        const code = req.params.code;

        if (!code) {
            return res.status(400).json({ error: "Missing code" });
        }

        const file = await TempFiles.findValid(code);

        if (!file) {
            return res.status(404).json(null);
        }

        res.json({
            temp_public_id: file.temp_public_id,
            title: file.title,
            content: file.content,
        });

    } catch (err) {
        console.error("getTemp:", err);
        res.status(500).json(null);
    }
};

exports.updateTemp = async (req, res) => {
    try {
        const { title, content } = req.body;

        const updated = await TempFiles.updateContent(
            req.params.id,
            title,
            content
        );

        res.json({ success: updated > 0 });
    } catch (err) {
        console.error("updateTemp:", err);
        res.status(500).json({ success: false });
    }
};