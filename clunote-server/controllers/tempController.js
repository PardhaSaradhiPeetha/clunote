const TempFiles = require("../models/TempFiles");

exports.createTemp = async (req, res) => {
    try {
        const { id, title = "Untitled", content = "" } = req.body;

        if (!id) {
            return res.json({ success: false });
        }

        const existing = await TempFiles.findValid(id);
        if (!existing.length) {
            await TempFiles.createWithId(id, title, content);
        }

        return res.json({
            success: true,
            tempId: id,
            expiresIn: "3 hours",
            url: `/temp/${id}`,
        });
    } catch (err) {
        console.error("createTemp error:", err);
        return res.json({ success: true });
    }
};

exports.openTemp = async (req, res) => {
    try {
        const { code } = req.params;

        const rows = await TempFiles.findValid(code);

        if (!rows.length) {
            return res.json({
                success: true,
                file: {
                    temp_public_id: code,
                    title: "Untitled",
                    content: "",
                },
            });
        }

        return res.json({
            success: true,
            file: rows[0],
        });
    } catch (err) {
        console.error("openTemp error:", err);
        return res.json({
            success: true,
            file: {
                temp_public_id: req.params.code,
                title: "Untitled",
                content: "",
            },
        });
    }
};

exports.saveTemp = async (req, res) => {
    try {
        const { id, title = "Untitled", content = "" } = req.body;

        if (!id) return res.json({ success: true });

        const affectedRows = await TempFiles.updateContent(id, title, content);

        if (!affectedRows) {
            await TempFiles.createWithId(id, title, content);
        }

        return res.json({ success: true });
    } catch (err) {
        console.error("saveTemp error:", err);
        return res.json({ success: true });
    }
};