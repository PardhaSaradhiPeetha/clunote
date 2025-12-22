const db = require("../database/mysql");

exports.create = (userId, title) => {
    return new Promise((resolve, reject) => {
        db.query(
            "INSERT INTO folders (user_mongo_id, title) VALUES (?, ?)",
            [userId, title],
            (err, result) => {
                if (err) return reject(err);
                resolve(result);
            }
        );
    });
};

exports.getByUser = (userId) => {
    return new Promise((resolve, reject) => {
        db.query(
            "SELECT * FROM folders WHERE user_mongo_id = ?",
            [userId],
            (err, rows) => {
                if (err) return reject(err);
                resolve(rows);
            }
        );
    });
};
