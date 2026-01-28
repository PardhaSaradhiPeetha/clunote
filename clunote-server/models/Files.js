const db = require("../database/mysql");
const { encrypt, decrypt } = require("../utils/crypto");

exports.save = async (userId, clientFileId, title, content) => {
  const titleEnc = encrypt(title);
  const contentEnc = encrypt(content || "");

  const sql = `
    INSERT INTO files
      (user_mongo_id, client_file_id, title, title_iv, content, content_iv)
    VALUES (?, ?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
      title = VALUES(title),
      title_iv = VALUES(title_iv),
      content = VALUES(content),
      content_iv = VALUES(content_iv),
      updated_at = CURRENT_TIMESTAMP
  `;

  await db.query(sql, [
    userId,
    clientFileId,
    titleEnc.encrypted,
    titleEnc.iv,
    contentEnc.encrypted,
    contentEnc.iv,
  ]);
};

exports.getAllByUser = async (userId) => {
  const [rows] = await db.query(
    `SELECT client_file_id, title, title_iv, created_at
     FROM files
     WHERE user_mongo_id = ?
     ORDER BY updated_at DESC`,
    [userId]
  );

  return rows.map(r => ({
    client_file_id: r.client_file_id,
    title: decrypt({
      encrypted: r.title,
      iv: r.title_iv,
    }),
    created_at: r.created_at,
  }));
};

exports.getById = async (clientFileId, userId) => {
  const [rows] = await db.query(
    `SELECT title, title_iv, content, content_iv
     FROM files
     WHERE user_mongo_id = ? AND client_file_id = ?
     LIMIT 1`,
    [userId, clientFileId]
  );

  if (!rows[0]) return null;

  return {
    title: decrypt({ encrypted: rows[0].title, iv: rows[0].title_iv }),
    content: decrypt({ encrypted: rows[0].content, iv: rows[0].content_iv }),
  };
};

exports.deleteById = (fileId, userMongoId) => {
  return new Promise((resolve, reject) => {
    db.query(
      `DELETE FROM files
       WHERE file_id = ? AND user_mongo_id = ?`,
      [fileId, userMongoId],
      (err, result) => {
        if (err) return reject(err);
        resolve(result.affectedRows);
      }
    );
  });
};
