const db = require("../database/mysql");

exports.create = (userId, folderId, title, content) => {
    return new Promise((resolve, reject) => {
        db.query(
            "INSERT INTO files (user_mongo_id, folder_id, title, content) VALUES (?, ?, ?, ?)",
            [userId, folderId || null, title, content],
            (err, result) => {
                if (err) return reject(err);
                resolve(result);
            }
        );
    });
};

exports.getRootFiles = (userId) => {
    return new Promise((resolve, reject) => {
        db.query(
            "SELECT * FROM files WHERE user_mongo_id = ? AND folder_id IS NULL",
            [userId],
            (err, rows) => {
                if (err) return reject(err);
                resolve(rows);
            }
        );
    });
};
