const db = require("../database/mysql");

exports.createFolder = (req, res) => {
    if (!req.user) {
        return res.status(401).json({ message: "Login required" });
    }

    db.query(
        "INSERT INTO folders (user_mongo_id, title) VALUES (?, ?)",
        [req.user.id, req.body.title],
        (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: "Folder created" });
        }
    );
};

exports.getFolders = (req, res) => {
    if (!req.user) {
        return res.status(401).json({ message: "Login required" });
    }

    const sql = `
        SELECT 
            f.folder_id,
            f.title,
            f.created_at,
            COUNT(fi.file_id) AS file_count
        FROM folders f
        LEFT JOIN files fi ON fi.folder_id = f.folder_id
        WHERE f.user_mongo_id = ?
        GROUP BY f.folder_id
    `;

    db.query(sql, [req.user.id], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
};

exports.getFolders = (req, res) => {
    if (!req.user) {
        return res.status(401).json({ message: "Login required" });
    }

    const sql = `
        SELECT 
            f.folder_id,
            f.title,
            f.created_at,
            COUNT(fi.file_id) AS file_count
        FROM folders f
        LEFT JOIN files fi ON fi.folder_id = f.folder_id
        WHERE f.user_mongo_id = ?
        GROUP BY f.folder_id
    `;

    db.query(sql, [req.user.id], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
};

exports.deleteFolder = (req, res) => {
    db.query(
        "DELETE FROM folders WHERE folder_id = ? AND user_mongo_id = ?",
        [req.params.id, req.user.id],
        (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            if (result.affectedRows === 0) {
                return res.status(404).json({ message: "Folder not found" });
            }
            // Files are deleted automatically by CASCADE
            res.json({ message: "Folder deleted" });
        }
    );
};
