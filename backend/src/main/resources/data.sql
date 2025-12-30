-- 创建官方用户
INSERT IGNORE INTO users (id, username, password, avatar, signature, create_time, update_time) 
VALUES 
(1, '官方账号', 'official123', '/uploads/default_avatar.png', '官方账号，分享优质菜谱', NOW(), NOW()),
(2, '夏至未至', 'test123456', '/uploads/default_avatar.png', '测试用户：夏至未至', NOW(), NOW());

-- 创建菜谱数据
-- 菜谱1: 红烧肉
INSERT IGNORE INTO recipes (id, name, image, ingredients, steps, creator_id, like_count, favorite_count, homework_count, comment_count, create_time, update_time)
VALUES (
    1,
    '红烧肉',
    '/uploads/hongshaorou.jpg',
    '{"ingredients": [{"name": "五花肉", "amount": "500g"}, {"name": "老抽", "amount": "2勺"}, {"name": "生抽", "amount": "1勺"}, {"name": "料酒", "amount": "1勺"}, {"name": "冰糖", "amount": "20g"}, {"name": "姜片", "amount": "3片"}, {"name": "葱段", "amount": "2段"}, {"name": "八角", "amount": "2个"}, {"name": "香叶", "amount": "2片"}, {"name": "水", "amount": "适量"}]}',
    '{"steps": [{"description": "五花肉切块，冷水下锅焯水", "image": "/uploads/step1.jpg"}, {"description": "热锅凉油，放入冰糖炒糖色", "image": "/uploads/step2.jpg"}, {"description": "放入肉块翻炒上色", "image": "/uploads/step3.jpg"}, {"description": "加入调料和热水，小火炖煮1小时", "image": "/uploads/step4.jpg"}, {"description": "收汁后即可出锅", "image": "/uploads/step5.jpg"}]}',
    '1',
    0,
    0,
    0,
    0,
    NOW(),
    NOW()
);

-- 菜谱2: 番茄炒蛋
INSERT IGNORE INTO recipes (id, name, image, ingredients, steps, creator_id, like_count, favorite_count, homework_count, comment_count, create_time, update_time)
VALUES (
    2,
    '番茄炒蛋',
    '/uploads/fanqiechaodan.jpg',
    '{"ingredients": [{"name": "番茄", "amount": "2个"}, {"name": "鸡蛋", "amount": "3个"}, {"name": "盐", "amount": "适量"}, {"name": "糖", "amount": "5g"}, {"name": "葱花", "amount": "适量"}, {"name": "油", "amount": "适量"}]}',
    '{"steps": [{"description": "番茄切块，鸡蛋打散", "image": "/uploads/step1.jpg"}, {"description": "热锅倒油，炒散鸡蛋后盛出", "image": "/uploads/step2.jpg"}, {"description": "锅中再倒油，炒番茄至出汁", "image": "/uploads/step3.jpg"}, {"description": "加入炒好的鸡蛋，调味", "image": "/uploads/step4.jpg"}, {"description": "撒上葱花即可出锅", "image": "/uploads/step5.jpg"}]}',
    '1',
    0,
    0,
    0,
    0,
    NOW(),
    NOW()
);

-- recipe_tags（用于筛选/过滤）
-- 红烧肉 tags
INSERT IGNORE INTO recipe_tags (recipe_id, tag) VALUES
(1, '家常菜'), (1, '下饭'), (1, '经典');

-- 番茄炒蛋 tags
INSERT IGNORE INTO recipe_tags (recipe_id, tag) VALUES
(2, '家常菜'), (2, '快手'), (2, '国民菜');

-- 更新用户创建的菜谱ID（现有菜谱都算官方创建）
INSERT IGNORE INTO user_created_recipe_ids (user_id, recipe_id) VALUES (1, 1), (1, 2);
