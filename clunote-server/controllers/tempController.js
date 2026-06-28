const TempFiles = require("../models/TempFilesService");

const isEmptyContent = (content) => {
    const text = String(content || "")
        .replace(/<br\s*\/?>/gi, "")
        .replace(/<\/?(p|div|span)[^>]*>/gi, "")
        .replace(/&nbsp;/gi, " ")
        .replace(/<[^>]*>/g, "")
        .trim();

    return text.length === 0;
};

exports.createTemp = async (req, res) => {
    try {
        const { id, title, content } = req.body;

        if (!id) {
            return res.status(400).json({ error: "Missing temp id" });
        }

        if (isEmptyContent(content)) {
            await TempFiles.deleteById(id);
            return res.json({ success: true, stored: false });
        }

        await TempFiles.createWithId(id, title || "Untitled", content || "");

        res.json({ success: true, stored: true });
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

        if (isEmptyContent(content)) {
            await TempFiles.deleteById(req.params.id);
            return res.json({ success: true, stored: false });
        }

        await TempFiles.createWithId(
            req.params.id,
            title || "Untitled",
            content
        );

        res.json({ success: true, stored: true });
    } catch (err) {
        console.error("updateTemp:", err);
        res.status(500).json({ success: false });
    }
};
