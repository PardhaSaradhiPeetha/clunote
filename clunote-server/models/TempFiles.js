const db = require("../database/mysql");

function generateTempId() {
    const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
    let id = "";
    for (let i = 0; i < 6; i++) {
        id += chars[Math.floor(Math.random() * chars.length)];
    }
    return id;
}

exports.create = async (title, content) => {
    const tempId = generateTempId();
    const expiresAt = new Date(Date.now() + 3 * 60 * 60 * 1000);

    await db.query(
        `INSERT INTO temp_files (temp_public_id, title, content, expires_at)
         VALUES (?, ?, ?, ?)`,
        [tempId, title, content, expiresAt]
    );

    return tempId;
};

exports.findValid = async (code) => {
    const [rows] = await db.query(
        `SELECT *
         FROM temp_files
         WHERE temp_public_id = ?
         AND expires_at > NOW()`,
        [code]
    );
    return rows;
};

exports.updateContent = async (tempId, title, content) => {
    await db.query(
        `UPDATE temp_files
         SET title = ?, content = ?
         WHERE temp_public_id = ?
         AND expires_at > NOW()`,
        [title, content, tempId]
    );
};

exports.deleteExpired = async () => {
    await db.query(
        `DELETE FROM temp_files WHERE expires_at <= NOW()`
    );
};
