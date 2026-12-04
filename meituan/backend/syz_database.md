# syz_database.md — 数据库结构与测试数据

<!--
姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
-->

## 一、重建说明

1. 确认 MySQL 已启动，且 `backend/.env` 中已配置 `DB_HOST`、`DB_USER`、`DB_PASSWORD`、`DB_NAME`。
2. 执行下方完整 SQL，即可从零创建 `syz_meituan` 数据库、4 张表和全部测试数据。
3. 测试数据量：用户 8 条、商家 8 条、菜品 16 条、订单 10 条。

## 二、完整 SQL

```sql
-- 本项目完整建库、建表与测试数据 SQL
-- 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash

CREATE DATABASE IF NOT EXISTS syz_meituan
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE syz_meituan;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS syz_order;
DROP TABLE IF EXISTS syz_dish;
DROP TABLE IF EXISTS syz_merchant;
DROP TABLE IF EXISTS syz_user;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE syz_user (
  syz_id INT PRIMARY KEY AUTO_INCREMENT,
  syz_email VARCHAR(100) NOT NULL UNIQUE,
  syz_password_hash VARCHAR(255) NOT NULL,
  syz_nickname VARCHAR(50) NOT NULL,
  syz_phone VARCHAR(20),
  syz_avatar VARCHAR(255) NOT NULL DEFAULT 'images/avatar/default.png',
  syz_role ENUM('user', 'admin') NOT NULL DEFAULT 'user',
  syz_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE syz_merchant (
  syz_id INT PRIMARY KEY AUTO_INCREMENT,
  syz_name VARCHAR(100) NOT NULL,
  syz_category VARCHAR(50) NOT NULL,
  syz_city VARCHAR(50) NOT NULL DEFAULT '大连',
  syz_rating DECIMAL(2, 1) NOT NULL DEFAULT 4.8,
  syz_monthly_sales INT NOT NULL DEFAULT 0,
  syz_delivery_fee DECIMAL(5, 2) NOT NULL DEFAULT 0,
  syz_min_order DECIMAL(6, 2) NOT NULL DEFAULT 0,
  syz_delivery_time INT NOT NULL DEFAULT 30,
  syz_banner VARCHAR(255) NOT NULL DEFAULT 'images/shops/shop-01.jpg',
  syz_intro TEXT,
  syz_status ENUM('open', 'closed') NOT NULL DEFAULT 'open',
  syz_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_syz_merchant_category (syz_category),
  KEY idx_syz_merchant_status (syz_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE syz_dish (
  syz_id INT PRIMARY KEY AUTO_INCREMENT,
  syz_merchant_id INT NOT NULL,
  syz_name VARCHAR(100) NOT NULL,
  syz_category VARCHAR(50) NOT NULL,
  syz_price DECIMAL(6, 2) NOT NULL DEFAULT 0,
  syz_origin_price DECIMAL(6, 2) DEFAULT NULL,
  syz_image VARCHAR(255) NOT NULL DEFAULT 'images/dishes/dish-01.jpg',
  syz_intro VARCHAR(255),
  syz_sales INT NOT NULL DEFAULT 0,
  syz_status ENUM('on', 'off') NOT NULL DEFAULT 'on',
  syz_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_syz_dish_merchant (syz_merchant_id),
  KEY idx_syz_dish_status (syz_status),
  CONSTRAINT fk_syz_dish_merchant FOREIGN KEY (syz_merchant_id)
    REFERENCES syz_merchant (syz_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE syz_order (
  syz_id INT PRIMARY KEY AUTO_INCREMENT,
  syz_user_id INT,
  syz_merchant_id INT NOT NULL,
  syz_dish_id INT NOT NULL,
  syz_qty INT NOT NULL DEFAULT 1,
  syz_amount DECIMAL(8, 2) NOT NULL DEFAULT 0,
  syz_address VARCHAR(255) NOT NULL DEFAULT '大连东软信息学院',
  syz_status VARCHAR(20) NOT NULL DEFAULT 'pending',
  syz_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_syz_order_user (syz_user_id),
  KEY idx_syz_order_merchant (syz_merchant_id),
  KEY idx_syz_order_dish (syz_dish_id),
  KEY idx_syz_order_created (syz_created_at),
  CONSTRAINT fk_syz_order_user FOREIGN KEY (syz_user_id)
    REFERENCES syz_user (syz_id) ON DELETE SET NULL,
  CONSTRAINT fk_syz_order_merchant FOREIGN KEY (syz_merchant_id)
    REFERENCES syz_merchant (syz_id) ON DELETE CASCADE,
  CONSTRAINT fk_syz_order_dish FOREIGN KEY (syz_dish_id)
    REFERENCES syz_dish (syz_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO syz_user
  (syz_id, syz_email, syz_password_hash, syz_nickname, syz_phone, syz_avatar, syz_role, syz_created_at)
VALUES
  (1, 'admin@demo.com', '6291a2eb2007844fc19f1bdf39694f57:f84cb832853242ba4dc015de66849fd5efdb03e96a19a9a7e1b0ac6c5b649380228ce5463c85d993ca2a2e352d0dad88ce6f48a5f7d113a467d6506f9f121be0', '管理员', '13800000000', 'images/avatar/default.png', 'admin', '2026-11-28 09:00:00'),
  (2, 'user@demo.com', '0ba73f93a7a0e12cdff8a9c11c1d528e:88c8b55cc5e034a3a99319779048167053c36355d584c356a1cf08c7244904efaabcc4758c47a3313658c884ee15647efc691061f504723511f392d5dda4ce17', '孙溢周', '13900000000', 'images/avatar/default.png', 'user', '2026-11-29 09:00:00'),
  (3, 'chenwei@demo.com', 'c5b6414daadddcbd0a96003a7154c6c6:81db307531ab6130f9a4b97ed20913ebf0dcef1a0ca5d223970eb5f507137ba8185f813bf27cfedf4efc675fec1f732526156c36f0e757b0d2a121a51aac68c5', '陈伟', '13700000001', 'images/avatar/default.png', 'user', '2026-11-30 09:00:00'),
  (4, 'lina@demo.com', '413e204c775b365ad2d4f13772899cc3:919475cf76cd20e6df4c645ba6d0a17d4d849221435bff93c3f214e16778cd6e7f4d359f2cf061c3cb8584df5cb01ac97742f23adbeb5151079d9b8ac266c74e', '李娜', '13700000002', 'images/avatar/default.png', 'user', '2026-12-01 09:00:00'),
  (5, 'wangqiang@demo.com', '99336ceb28c36f8cf9e4e3c227bda510:7d9c4e4e11e397bf8a6bd74cb3dfc2a33a6b38673e662af80077e3e72763e42351b151e62753c92d829e19e55ff8c0acf017a1e8ab7c52489f52883c1efc7e29', '王强', '13700000003', 'images/avatar/default.png', 'user', '2026-12-02 09:00:00'),
  (6, 'zhaomin@demo.com', '6ea36011c7ce068485090904b5f10693:5dfbf89df433daa5770a73b060a5334103fdc841109111d96e7a5b7ed3c0b7f2fbb6db09858f7f6cd7819592f9e89376f2df021a807e7abd0cf741f1697aa470', '赵敏', '13700000004', 'images/avatar/default.png', 'user', '2026-12-03 09:00:00'),
  (7, 'liuyang@demo.com', 'a4c48b8664e93084661838eb8da17296:b77d9d5f9c38e7e64a1f14d823998dd92573c9d6f219610a3232c7fe0d3756c1c1ade49f2542ea700360100ae7043b960cbcd85d007dd6260dc98f9530ddf742', '刘洋', '13700000005', 'images/avatar/default.png', 'user', '2026-12-04 09:00:00'),
  (8, 'zhoujie@demo.com', '8f62b061c361014c496d593e92e045c7:03433e0b77a4a93e68194dee98363bc23404a22fb4082dde3837b4cea599ffe125f936f9fdca566bd434163c285a1cfcf767c341347da15abd7b5cfbd0d0c49e', '周杰', '13700000006', 'images/avatar/default.png', 'user', '2026-12-05 09:00:00');

INSERT INTO syz_merchant
  (syz_id, syz_name, syz_category, syz_city, syz_rating, syz_monthly_sales, syz_delivery_fee,
   syz_min_order, syz_delivery_time, syz_banner, syz_intro, syz_status, syz_created_at)
VALUES
  (1, '老碗面·手擀面', '面食', '大连', 4.9, 2380, 2, 15, 28, 'images/shops/shop-01.svg', '手工擀面，现煮现做，招牌牛肉面汤底熬足六小时。', 'open', '2026-11-20 10:00:00'),
  (2, '川味小厨', '川菜', '大连', 4.7, 1960, 3, 20, 32, 'images/shops/shop-02.svg', '地道川味，麻辣鲜香，水煮鱼与回锅肉是回头客必点。', 'open', '2026-11-20 10:00:00'),
  (3, '轻食日记', '轻食', '大连', 4.8, 880, 0, 18, 25, 'images/shops/shop-03.svg', '低卡轻食，糙米鸡胸配时蔬，热量与营养都标在菜单上。', 'open', '2026-11-20 10:00:00'),
  (4, '炭火烤肉饭', '快餐', '大连', 4.6, 3120, 2.5, 12, 22, 'images/shops/shop-04.svg', '炭火现烤，酱汁微甜，一份烤肉饭配溏心蛋。', 'open', '2026-11-20 10:00:00'),
  (5, '鲜果茶铺', '饮品', '大连', 4.9, 4260, 0, 10, 18, 'images/shops/shop-05.svg', '当季鲜果现切现打，少糖去冰可选，出杯快。', 'open', '2026-11-20 10:00:00'),
  (6, '深夜食堂·粥铺', '夜宵', '大连', 4.5, 760, 1.5, 15, 35, 'images/shops/shop-06.svg', '营业到凌晨两点，皮蛋瘦肉粥配小菜，暖胃。', 'open', '2026-11-20 10:00:00'),
  (7, '东北饺子馆', '面食', '大连', 4.8, 1540, 2, 15, 26, 'images/shops/shop-07.svg', '现包现煮，酸菜猪肉馅料足，蘸料免费。', 'open', '2026-11-20 10:00:00'),
  (8, '沙拉研究所', '轻食', '大连', 4.7, 640, 2, 20, 28, 'images/shops/shop-08.svg', '八种基底自由搭配，酱汁单独包装。', 'open', '2026-11-20 10:00:00');

INSERT INTO syz_dish
  (syz_id, syz_merchant_id, syz_name, syz_category, syz_price, syz_origin_price, syz_image,
   syz_intro, syz_sales, syz_status, syz_created_at)
VALUES
  (1, 1, '招牌红烧牛肉面', '面食', 26, 32, 'images/dishes/dish-01.svg', '牛腱肉慢炖三小时，汤浓面弹，配青菜与卤蛋。', 1280, 'on', '2026-11-21 11:00:00'),
  (2, 1, '番茄鸡蛋面', '面食', 18, 22, 'images/dishes/dish-02.svg', '番茄熬成沙，酸甜开胃，少油不腻。', 860, 'on', '2026-11-21 11:00:00'),
  (3, 2, '水煮鱼片', '川菜', 48, 58, 'images/dishes/dish-03.svg', '黑鱼现片，麻辣汤底，附豆芽与宽粉。', 720, 'on', '2026-11-21 11:00:00'),
  (4, 2, '回锅肉盖饭', '川菜', 32, 38, 'images/dishes/dish-04.svg', '二刀肉配蒜苗，豆瓣酱香浓，下饭。', 940, 'on', '2026-11-21 11:00:00'),
  (5, 3, '糙米鸡胸沙拉', '轻食', 28, 32, 'images/dishes/dish-05.svg', '糙米、鸡胸、玉米、紫甘蓝，附油醋汁。', 460, 'on', '2026-11-21 11:00:00'),
  (6, 3, '牛油果三明治', '轻食', 22, 26, 'images/dishes/dish-06.svg', '全麦吐司夹牛油果与鸡蛋，饱腹感强。', 380, 'on', '2026-11-21 11:00:00'),
  (7, 4, '炭火烤肉饭', '快餐', 24, 28, 'images/dishes/dish-07.svg', '烤肉刷酱现烤，配溏心蛋与海苔碎。', 2120, 'on', '2026-11-21 11:00:00'),
  (8, 4, '照烧鸡腿饭', '快餐', 22, 26, 'images/dishes/dish-08.svg', '整只去骨鸡腿，照烧汁收得浓。', 1780, 'on', '2026-11-21 11:00:00'),
  (9, 5, '满杯百香果', '饮品', 15, 18, 'images/dishes/dish-09.svg', '百香果加青柠，酸甜解腻，可去冰。', 3260, 'on', '2026-11-21 11:00:00'),
  (10, 5, '杨枝甘露', '饮品', 19, 23, 'images/dishes/dish-10.svg', '芒果、西柚、西米，椰浆打底。', 2680, 'on', '2026-11-21 11:00:00'),
  (11, 6, '皮蛋瘦肉粥', '夜宵', 16, 20, 'images/dishes/dish-11.svg', '米粒熬开花，皮蛋与瘦肉给的量足。', 620, 'on', '2026-11-21 11:00:00'),
  (12, 6, '锅贴小份', '夜宵', 14, 18, 'images/dishes/dish-12.svg', '底部焦脆，一份六只，配醋碟。', 540, 'on', '2026-11-21 11:00:00'),
  (13, 7, '酸菜猪肉水饺', '面食', 24, 28, 'images/dishes/dish-13.svg', '现包现煮，一份十五只，皮薄馅大。', 1080, 'on', '2026-11-21 11:00:00'),
  (14, 7, '三鲜蒸饺', '面食', 22, 26, 'images/dishes/dish-14.svg', '虾仁、韭黄、鸡蛋三鲜馅，蒸制不油。', 760, 'on', '2026-11-21 11:00:00'),
  (15, 8, '凯撒鸡肉沙拉', '轻食', 30, 36, 'images/dishes/dish-15.svg', '罗马生菜配帕玛森与烤鸡胸，酱汁单独装。', 420, 'on', '2026-11-21 11:00:00'),
  (16, 8, '南瓜浓汤', '轻食', 16, 20, 'images/dishes/dish-16.svg', '南瓜与淡奶油慢煮，口感绵密。', 300, 'on', '2026-11-21 11:00:00');

INSERT INTO syz_order
  (syz_id, syz_user_id, syz_merchant_id, syz_dish_id, syz_qty, syz_amount, syz_address, syz_status, syz_created_at)
VALUES
  (1, 2, 1, 1, 1, 26, '大连东软信息学院 A3 宿舍', 'done', '2026-11-29 11:20:00'),
  (2, 4, 1, 2, 2, 36, '大连东软信息学院 A3 宿舍', 'done', '2026-11-30 12:20:00'),
  (3, 5, 2, 3, 1, 48, '大连东软信息学院 A3 宿舍', 'delivering', '2026-12-01 13:20:00'),
  (4, 6, 2, 4, 2, 64, '大连东软信息学院 A3 宿舍', 'pending', '2026-12-02 14:20:00'),
  (5, 7, 3, 5, 1, 28, '大连东软信息学院 A3 宿舍', 'paid', '2026-12-03 15:20:00'),
  (6, 8, 3, 6, 2, 44, '大连东软信息学院 A3 宿舍', 'cancel', '2026-12-04 16:20:00'),
  (7, 2, 4, 7, 1, 24, '大连东软信息学院 A3 宿舍', 'done', '2026-11-28 12:30:00'),
  (8, 3, 4, 8, 1, 22, '大连东软信息学院 A3 宿舍', 'paid', '2026-11-29 13:30:00'),
  (9, 4, 5, 9, 1, 15, '大连东软信息学院 A3 宿舍', 'pending', '2026-11-30 14:30:00'),
  (10, 5, 5, 10, 1, 19, '大连东软信息学院 A3 宿舍', 'delivering', '2026-12-01 15:30:00');

```

## 三、表结构说明

| 表名 | 说明 | 测试数据 |
|---|---|---|
| `syz_user` | 用户与管理员账号，密码为 scrypt 加盐哈希 | 8 条 |
| `syz_merchant` | 商家信息 | 8 条 |
| `syz_dish` | 菜品信息，外键关联商家 | 16 条 |
| `syz_order` | 订单信息，外键关联用户、商家、菜品 | 10 条 |
