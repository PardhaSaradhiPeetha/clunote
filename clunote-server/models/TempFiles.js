const db = require("../database/mysql");

exports.createWithId = async (id, title, content) => {
    const expiresAt = new Date(Date.now() + 3 * 60 * 60 * 1000);

    await db.query(
        `INSERT INTO temp_files (temp_public_id, title, content, expires_at)
         VALUES (?, ?, ?, ?)`,
        [id, title, content, expiresAt]
    );
};

exports.findValid = async (code) => {
    const [rows] = await db.query(
        `SELECT temp_public_id, title, content, expires_at
         FROM temp_files
         WHERE temp_public_id = ?
         AND expires_at > NOW()`,
        [code]
    );
    return rows;
};

exports.updateContent = async (tempId, title, content) => {
    const [result] = await db.query(
        `UPDATE temp_files
         SET title = ?, content = ?
         WHERE temp_public_id = ?
         AND expires_at > NOW()`,
        [title, content, tempId]
    );

    return result.affectedRows;
};

exports.deleteExpired = async () => {
    await db.query(`DELETE FROM temp_files WHERE expires_at <= NOW()`);
};
