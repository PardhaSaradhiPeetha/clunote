const db = require("../database/mysql");
const Files = require("../models/Files");

exports.getFiles = async (req, res) => {
  try {
    const files = await Files.getAllByUser(req.user.id);
    res.json(files);
  } catch (err) {
    console.error("getFiles:", err);
    res.status(500).json([]);
  }
};

exports.openFile = async (req, res) => {
  try {
    const file = await Files.getById(req.params.id, req.user.id);
    if (!file) return res.status(404).json(null);
    res.json(file);
  } catch (err) {
    console.error("openFile:", err);
    res.status(500).json(null);
  }
};

exports.saveFile = async (req, res) => {
  try {
    const { clientFileId, title, content } = req.body;
    if (!clientFileId || !title) {
      return res.status(400).json({ success: false });
    }

    await Files.save(req.user.id, clientFileId, title, content);
    res.json({ success: true });
  } catch (err) {
    console.error("saveFile:", err);
    res.status(500).json({ success: false });
  }
};

exports.deleteFile = async (req, res) => {
  try {
    const [result] = await db.query(
      `DELETE FROM files
       WHERE user_mongo_id = ?
       AND client_file_id = ?`,
      [req.user.id, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false });
    }

    res.json({ success: true });
  } catch (err) {
    console.error("deleteFile:", err);
    res.status(500).json({ success: false });
  }
};
