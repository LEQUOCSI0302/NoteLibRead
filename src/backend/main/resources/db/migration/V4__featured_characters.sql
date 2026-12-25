-- Nhân vật tiêu biểu trang chủ: random theo ngày, admin ghim thì thắng random.
CREATE TABLE featured_characters (
                                     id           BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                                     name         VARCHAR(255) NOT NULL,
                                     work_title   VARCHAR(255) NOT NULL,
                                     young_label  VARCHAR(100),
                                     adult_label  VARCHAR(100),
                                     young_image  VARCHAR(500) NOT NULL,
                                     adult_image  VARCHAR(500) NOT NULL,
                                     is_active    TINYINT(1) DEFAULT 1,
                                     created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Ghim của admin: chỉ 1 dòng, character_id NULL nghĩa là để random theo ngày.
CREATE TABLE featured_character_override (
                                             id           TINYINT UNSIGNED PRIMARY KEY,
                                             character_id BIGINT UNSIGNED NULL,
                                             updated_by   BIGINT UNSIGNED NULL,
                                             updated_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                                             FOREIGN KEY (character_id) REFERENCES featured_characters(id) ON DELETE SET NULL,
                                             FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

INSERT INTO featured_character_override (id, character_id) VALUES (1, NULL);

INSERT INTO featured_characters (name, work_title, young_label, adult_label, young_image, adult_image)
VALUES ('Tiêu Viêm', 'Đấu Phá Thương Khung', 'Niên thiếu', 'Đại Chúa Tể',
        '/images/tieu-viem-nien-thieu.webp', '/images/tieu-viem-dai-chua-te.webp');
