const db = require("../database/mysql");

exports.create = (userId, folderId, title, content) => {
    return new Promise((resolve, reject) => {
        db.query(
            `INSERT INTO files (user_mongo_id, folder_id, title, content)
             VALUES (?, ?, ?, ?)`,
            [userId, folderId, title, content],
            (err, result) => {
                if (err) return reject(err);
                resolve(result.insertId);
            }
        );
    });
};

exports.update = (fileId, userId, title, content) => {
    return new Promise((resolve, reject) => {
        db.query(
            `UPDATE files
             SET title = ?, content = ?
             WHERE file_id = ? AND user_mongo_id = ?`,
            [title, content, fileId, userId],
            (err, result) => {
                if (err) return reject(err);
                resolve(result.affectedRows);
            }
        );
    });
};

exports.getAllByUser = async (userMongoId, folderId = null) => {
    let sql = `
    SELECT file_id, title, created_at
    FROM files
    WHERE user_mongo_id = ?
  `;
    const params = [userMongoId];

    if (folderId) {
        sql += " AND folder_id = ?";
        params.push(folderId);
    }

    sql += " ORDER BY created_at DESC";

    const [rows] = await db.query(sql, params);
    return rows;
};

exports.deleteById = async (fileId, userMongoId) => {
    const [result] = await db.query(
        `DELETE FROM files
     WHERE file_id = ? AND user_mongo_id = ?`,
        [fileId, userMongoId]
    );

    return result.affectedRows;
};

//To open the file in texteditor
exports.getById = async (fileId, userMongoId) => {
    const [rows] = await db.query(
        `
    SELECT file_id, title, content
    FROM files
    WHERE file_id = ? AND user_mongo_id = ?
    LIMIT 1
    `,
        [fileId, userMongoId]
    );

    return rows[0] || null;
};
