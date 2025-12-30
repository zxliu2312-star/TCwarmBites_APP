# 暖食记 - 菜谱小程序

一款精美的菜谱小程序，支持浏览菜谱、收藏、评论、交作业等功能。

## 项目结构

```
暖食记/
├── backend/                    # Spring Boot 后端服务
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   │   └── com/nuanshiji/
│   │   │   │       ├── NuanshijiApplication.java
│   │   │   │       ├── config/          # 配置类
│   │   │   │       ├── controller/      # 控制器
│   │   │   │       ├── service/         # 业务逻辑
│   │   │   │       ├── repository/      # 数据访问
│   │   │   │       ├── entity/          # 实体类
│   │   │   │       ├── dto/             # 数据传输对象
│   │   │   │       └── common/          # 通用类
│   │   │   └── resources/
│   │   │       └── application.yml      # 配置文件
│   │   └── test/                         # 测试代码
│   └── pom.xml                           # Maven配置
│
├── pages/                      # 小程序页面
│   ├── index/                 # 主页（菜谱列表）
│   ├── favorites/             # 收藏页
│   ├── profile/               # 个人中心
│   ├── steps/                 # 烹饪步骤页
│   ├── comment/               # 评论区
│   └── homework/              # 交作业页
│
├── utils/                      # 工具类
│   ├── api.js                 # API请求封装
│   └── util.js                # 通用工具
│
├── data/                       # 静态数据
│   └── recipes.js             # 菜谱数据
│
├── docs/                       # 文档
│   └── 微信小程序云数据库配置指南.md
│
├── app.js                      # 小程序入口
├── app.json                    # 小程序配置
├── app.wxss                    # 全局样式
└── README.md                   # 项目说明
```

## 功能特性

### 已实现功能

1. **菜谱浏览**
   - 瀑布流展示菜谱列表
   - 分类筛选
   - 搜索功能
   - 菜谱详情查看

2. **收藏功能**
   - 收藏/取消收藏菜谱
   - 收藏列表查看

3. **烹饪步骤**
   - 分步展示烹饪步骤
   - AI助手（占位功能）

4. **评论功能** ⭐ 新增
   - 查看菜谱评论
   - 发表评论
   - 删除自己的评论

5. **交作业功能** ⭐ 新增
   - 上传制作成品照片
   - 分享制作心得
   - 查看他人作业

### 技术栈

**前端：**
- 微信小程序原生框架
- Glass-Easel 组件框架

**后端：**
- Spring Boot 2.7.18
- Spring Data JPA
- MySQL 8.0
- Lombok

## 快速开始

### 环境要求

- JDK 1.8+
- Maven 3.6+
- MySQL 8.0+
- 微信开发者工具

### 后端部署

1. **配置数据库**

   修改 `backend/src/main/resources/application.yml`：

   ```yaml
   spring:
     datasource:
       url: jdbc:mysql://localhost:3306/nuanshiji?useUnicode=true&characterEncoding=utf8&useSSL=false&serverTimezone=Asia/Shanghai
       username: your_username
       password: your_password
   ```

2. **创建数据库**

   ```sql
   CREATE DATABASE nuanshiji CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

3. **启动后端服务**

   ```bash
   cd backend
   mvn clean install
   mvn spring-boot:run
   ```

   服务将在 `http://localhost:8080` 启动

### 小程序配置

1. **修改API地址**

   在 `utils/api.js` 中修改：

   ```javascript
   const BASE_URL = 'http://your-backend-url:8080';
   ```

   **注意**：如果后端部署在服务器上，需要：
   - 配置HTTPS（小程序要求）
   - 在微信公众平台配置服务器域名

2. **导入项目**

   - 使用微信开发者工具打开项目
   - 配置AppID（测试可使用测试号）

3. **运行项目**

   - 点击「编译」按钮
   - 在模拟器或真机上预览

## API接口文档

### 评论相关

#### 添加评论
```
POST /api/comment/add
参数：
  - recipeId: 菜谱ID
  - userId: 用户ID
  - content: 评论内容
```

#### 获取评论列表
```
GET /api/comment/list
参数：
  - recipeId: 菜谱ID
  - page: 页码（默认0）
  - size: 每页数量（默认10）
```

#### 删除评论
```
DELETE /api/comment/delete
参数：
  - commentId: 评论ID
  - userId: 用户ID
```

### 交作业相关

#### 提交作业
```
POST /api/homework/submit
参数：
  - recipeId: 菜谱ID
  - userId: 用户ID
  - imageUrl: 图片URL（可选）
  - experience: 心得内容
```

#### 获取作业列表
```
GET /api/homework/list
参数：
  - recipeId: 菜谱ID
  - page: 页码（默认0）
  - size: 每页数量（默认10）
```

### 收藏相关

#### 切换收藏
```
POST /api/favorite/toggle
参数：
  - userId: 用户ID
  - recipeId: 菜谱ID
```

#### 获取收藏列表
```
GET /api/favorite
参数：
  - userId: 用户ID
```

## 微信小程序云数据库配置

本项目支持使用微信小程序云数据库替代MySQL。详细配置步骤请参考：

📖 [微信小程序云数据库配置指南](./docs/微信小程序云数据库配置指南.md)

### 快速切换

如果使用云数据库，需要：

1. 开通云开发（在微信公众平台）
2. 创建数据库集合（comments、homeworks、favorites）
3. 修改小程序代码，使用云数据库API替代HTTP请求
4. 配置云存储用于图片上传

## 数据库设计

### comments 表（评论）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | BIGINT | 主键 |
| recipe_id | VARCHAR | 菜谱ID |
| user_id | VARCHAR | 用户ID |
| content | VARCHAR(500) | 评论内容 |
| create_time | DATETIME | 创建时间 |
| update_time | DATETIME | 更新时间 |

### homeworks 表（作业）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | BIGINT | 主键 |
| recipe_id | VARCHAR | 菜谱ID |
| user_id | VARCHAR | 用户ID |
| image_url | VARCHAR(200) | 图片URL |
| experience | VARCHAR(1000) | 心得内容 |
| create_time | DATETIME | 创建时间 |
| update_time | DATETIME | 更新时间 |

### favorites 表（收藏）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | BIGINT | 主键 |
| user_id | VARCHAR | 用户ID |
| recipe_id | VARCHAR | 菜谱ID |
| create_time | DATETIME | 创建时间 |

## 开发规范

### 代码规范

1. **命名规范**
   - 类名：大驼峰（PascalCase）
   - 方法/变量：小驼峰（camelCase）
   - 常量：大写下划线（UPPER_SNAKE_CASE）

2. **文件组织**
   - 按功能模块划分目录
   - 每个页面包含：`.js`、`.wxml`、`.wxss`、`.json`

3. **注释规范**
   - 类和方法必须有注释
   - 复杂逻辑需要行内注释

### Git提交规范

```
feat: 新功能
fix: 修复bug
docs: 文档更新
style: 代码格式调整
refactor: 重构
test: 测试相关
chore: 构建/工具相关
```

## 性能优化

1. **图片优化**
   - 使用压缩后的图片
   - 合理使用 `lazy-load`

2. **数据加载**
   - 分页加载
   - 防抖处理搜索

3. **内存管理**
   - 及时清理定时器
   - 避免内存泄漏

## 常见问题

### 1. 后端启动失败

- 检查MySQL是否启动
- 检查数据库连接配置
- 检查端口8080是否被占用

### 2. 小程序无法连接后端

- 检查后端服务是否启动
- 检查BASE_URL配置是否正确
- 检查网络连接
- 如果使用HTTPS，检查证书配置

### 3. 图片上传失败

- 检查文件大小限制
- 检查云存储配置
- 检查网络权限

## 后续计划

- [ ] 用户登录/注册
- [ ] 个人主页
- [ ] 菜谱发布
- [ ] 点赞功能
- [ ] 分享功能
- [ ] 消息通知

## 许可证

MIT License

## 联系方式

如有问题，请提交Issue或联系开发者。

---

**注意**：本项目为学习项目，生产环境使用请做好安全配置和性能优化。

