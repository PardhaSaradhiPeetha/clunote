const TempFiles = require("../models/TempFiles");

// CREATE temp file
exports.createTemp = async (req, res) => {
    try {
        const { title = "Untitled", content = "" } = req.body;
        const tempId = await TempFiles.create(title, content);

        res.json({
            success: true,
            tempId,
            expiresIn: "3 hours",
            url: `/temp/${tempId}`
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false });
    }
};

// OPEN temp file
exports.openTemp = async (req, res) => {
    try {
        const { code } = req.params;
        const rows = await TempFiles.findValid(code);

        if (!rows.length) {
            return res.status(404).json({
                success: false,
                message: "Expired or invalid code"
            });
        }

        res.json({ success: true, file: rows[0] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false });
    }
};

// SAVE temp file
exports.saveTemp = async (req, res) => {
    try {
        const { id, title, content } = req.body;

        if (!id) {
            return res.status(400).json({
                success: false,
                message: "Temp ID missing",
            });
        }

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

        const updated = await TempFiles.updateContent(id, title, content);

        if (!updated) {
            return res.status(410).json({
                success: false,
                message: "Temp file expired or not found",
            });
        }

        res.json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false });
    }
};


