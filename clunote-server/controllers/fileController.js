const Files = require("../models/Files");
const TempFiles = require("../models/TempFiles");

exports.saveFile = async (req, res) => {
    const { id, title, content, isTemp, folderId } = req.body;

    try {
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

        // 🟠 TEMP FILE
        if (isTemp) {
            const updated = await TempFiles.updateContent(id, title, content);

            if (!updated) {
                return res.status(410).json({
                    success: false,
                    message: "Temp file expired",
                });
            }

            return res.json({ success: true, type: "temp" });
        }

        // 🔵 PERMANENT FILE
        await Files.create(req.user.id, folderId || null, title, content);

        res.json({ success: true, type: "permanent" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false });
    }
};
