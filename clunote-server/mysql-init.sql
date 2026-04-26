CREATE DATABASE IF NOT EXISTS clunote;
USE clunote;

CREATE TABLE IF NOT EXISTS files (
    file_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_mongo_id CHAR(24) NOT NULL,
    client_file_id CHAR(36) NOT NULL,
    title TEXT NOT NULL,
    title_iv CHAR(32) NOT NULL,
    content LONGTEXT,
    content_iv CHAR(32),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_user_file (user_mongo_id, client_file_id),
    INDEX idx_user (user_mongo_id)
);

CREATE TABLE IF NOT EXISTS temp_files (
    temp_file_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    temp_public_id CHAR(6) NOT NULL,
    title TEXT NOT NULL,
    content LONGTEXT,
    expires_at DATETIME NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_temp_public_id (temp_public_id),
    INDEX idx_temp_expires (expires_at)
);
