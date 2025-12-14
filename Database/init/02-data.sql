-- 从agent_workflow.sql备份的数据库数据
SET NAMES utf8mb4;
USE mental_health_db;

-- 插入管理员数据
INSERT INTO `admin` (`id`, `username`, `password`, `nickname`, `email`, `phone`, `avatar`, `role_id`, `status`, `last_login_time`, `created_at`, `updated_at`, `is_deleted`) VALUES
(3, 'admin', '$2a$10$MeiwruTQYcKArS7FiNBlHOvSZpjGwk.USJSYbG8dVvc7..zljjPFm', '管理员', 'admin@example.com', '13800138000', NULL, 1, 1, '2025-11-18 12:36:20', '2025-11-21 08:12:13', '2025-11-21 08:12:13', 0);


-- 插入聊天消息数据
INSERT INTO `chat_message` (`id`, `session_id`, `sender_type`, `content`, `content_type`, `created_at`, `is_deleted`) VALUES
(1, 1, 1, '你好', 'text', '2025-12-08 15:21:00', 0),
(2, 1, 0, '你好呀！看到你愿意再次和我交流，我很开心。今天有什么心事想和我分享吗？', 'text', '2025-12-08 15:21:10', 0),
(3, 1, 1, '你好', 'text', '2025-12-08 15:22:00', 0),
(4, 1, 0, '你好！我注意到你连续打了三次招呼，是不是心里有些话想说，但又不知道从何说起呢？没关系，我们可以慢慢来。', 'text', '2025-12-08 15:22:10', 0),
(5, 1, 1, '1231223321321', 'text', '2025-12-08 15:26:00', 0),
(6, 1, 0, '我注意到你发了一串数字，看起来似乎有些心不在焉，或者想表达什么却暂时找不到合适的语言。没关系，我们可以一起慢慢理清思绪。你愿意和我聊聊此刻的心情吗？', 'text', '2025-12-08 15:26:10', 0);

-- 插入聊天会话数据
INSERT INTO `chat_session` (`id`, `user_id`, `title`, `status`, `created_at`, `updated_at`, `is_deleted`) VALUES
(1, 14, '新会话', 1, '2025-12-08 15:21:00', '2025-12-08 15:26:10', 0);

-- 插入权限数据
INSERT INTO `permission` (`id`, `name`, `code`, `description`, `created_at`, `updated_at`) VALUES
(1, '用户管理', 'user:manage', '管理用户信息', '2025-11-21 08:12:13', '2025-11-21 08:12:13'),
(2, '智能体管理', 'agent:manage', '管理智能体', '2025-11-21 08:12:13', '2025-11-21 08:12:13'),
(3, '知识库管理', 'knowledge:manage', '管理知识库', '2025-11-21 08:12:13', '2025-11-21 08:12:13'),
(4, '插件管理', 'plugin:manage', '管理插件', '2025-11-21 08:12:13', '2025-11-21 08:12:13'),
(5, '聊天管理', 'chat:manage', '管理聊天记录', '2025-11-21 08:12:13', '2025-11-21 08:12:13'),
(6, '系统配置', 'system:config', '配置系统参数', '2025-11-21 08:12:13', '2025-11-21 08:12:13'),
(7, '数据迁移', 'data:migrate', '执行数据迁移操作', '2025-11-21 08:12:13', '2025-11-21 08:12:13');

-- 插入角色数据
INSERT INTO `role` (`id`, `name`, `description`, `status`, `created_at`, `updated_at`) VALUES
(1, '管理员', '系统管理员角色，拥有最高权限', 1, '2025-11-21 08:12:13', '2025-11-21 08:12:13'),
(2, '普通用户', '普通用户角色', 1, '2025-11-21 08:12:13', '2025-11-21 08:12:13');

-- 插入角色权限关联数据
INSERT INTO `role_permission` (`role_id`, `permission_id`) VALUES
(1, 1),
(1, 2),
(1, 3),
(1, 4),
(1, 5),
(1, 6),
(1, 7);

-- 插入用户数据
-- 测试用 普通用户 user 密码 123
-- 测试用 管理员 admin 密码 admin123
-- 测试用 普通用户 testuser123 密码 123
INSERT INTO `user` (`id`, `username`, `password`, `email`, `phone`, `nickname`, `avatar`, `gender`, `birthdate`, `status`, `created_at`, `updated_at`, `last_login_at`, `is_deleted`, `role_id`) VALUES
(14, 'user', '$2a$10$IJ1qcZw75SeXofL/yfHd1uTtx/2y7G.Y9L.gnUQlq7sBRg2fhKVfm', 'tttt@example.com', '13979999979', '李四', NULL, 1, '1997-03-01', 1, '2025-11-21 08:12:13', '2025-11-21 15:59:34', '2025-11-18 12:35:59', 0, 2),
(15, 'testuser123', '$2a$10$JQUrIpWGOlXEJ9HmBw4VxeESolCGvpi5zy4vPF5WW/fwOLMpEg2aW', 'test@example.com', '13800138000', '测试用户', NULL, NULL, '1414-01-01', 1, '2025-11-21 18:11:32', '2025-11-22 03:01:56', NULL, 0, 2),
(21, 'user1', '$2a$10$jsroc7l1F563vDUQxDFBtuNeF/l73haVkSUdW42Pd7yGqd/4iH42y', 'lehthe@gmail.com', '12312312312', '王五', NULL, NULL, '1990-01-01', 1, '2025-11-22 10:56:00', '2025-11-22 03:02:31', NULL, 0, 2);