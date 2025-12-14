# 说明文档

互联网软件设计个人作业说明文档。

## 项目介绍

这是一个基于Spring Boot和Vue 3的心理健康咨询平台，后端采用RESTful API设计，前端采用Vue 3框架。
平台提供用户注册登录功能（验收可用自带的默认账户密码），后端集成了DeepSeek API用于智能对话，AI人设通过硬编码实现。
通过本次实践，体验了全栈开发。

## 项目验收核心说明

- 支持docker命令一键部署，生产和测试环境都使用docker-compose进行部署，区别是.yml文件名不同。
- 文件为了方便测试，环境变量就是仓库中的.not_env和.not_env.prod文件，改为.env和.env.prod即可
- docker使用的是付费的轩辕镜像，所以如果缺少镜像，需要修改地址或者手动拉取。（校园网+docker镜像=拉取不下来）

## 主要功能

### 核心功能：课堂上的知识点
- 前端、后端、数据库的开发和联调
- 用户/管理员的RBAC设计（实现了，但是本项目不太好体现）
- 路由守卫实现前端的权限控制
- 动态加载（管理员多了一个用户列表页面，用户无权访问）
- 集成DeepSeek API实现智能对话

### 其他小功能
- 登录注册功能
- 响应式界面设计
- 消息历史记录
- 心理医生人设（硬编码实现）
- 实时对话反馈和会话管理（创建、删除、切换）

## 技术栈

### 前端
- **Vue 3** - 渐进式JavaScript框架
- **Vue Router** - 路由管理
- **Element Plus** - UI组件库
- **Axios** - 网络请求库

### 后端
- **Spring Boot** - Java后端框架
- **Spring Security** - 安全认证框架
- **JWT** - JSON Web Token认证
- **MyBatis** - ORM框架
- **MySQL** - 关系型数据库
- **Redis** - 缓存服务
- **DeepSeek API** - AI对话接口

## 项目结构

```
├── Back-end/              # 后端代码
│   ├── src/main/java/com/agentworkflow/  # 后端主代码
│   │   ├── controller/    # 控制器
│   │   ├── service/       # 服务层
│   │   ├── mapper/        # 数据访问层
│   │   ├── entity/        # 实体类
│   │   └── config/        # 配置类
│   └── src/main/resources/ # 资源文件
├── Front-end/             # 前端代码
│   ├── src/               # 前端主代码
│   │   ├── components/    # 组件
│   │   ├── views/         # 视图
│   │   ├── router/        # 路由
│   │   ├── stores/        # 状态管理
│   │   └── utils/         # 工具类
│   └── public/            # 静态资源
├── .env                   # 环境配置文件
├── .env.prod              # 生产环境配置文件
├── docker-compose.yml     # Docker Compose配置
├── docker-compose.prod.yml # 生产环境Docker Compose配置
└── README.md              # 项目说明文档
```

## 快速开始

### 环境要求
- Linux 22.04 LTS 
- Docker 和 Docker Compose
- Git

### 安装步骤

1. **克隆项目**
```bash
git clone https://github.com/your-username/mental-health-ai.git
cd mental-health-ai
```

2. **配置环境变量**
```bash
# 将.not_env文件复制一份为.env文件
cp .not_env .env
# 将.not_env.prod文件复制一份为.env.prod文件
cp .not_env.prod .env.prod

```

3. **启动服务**

#### 测试环境
```bash
docker-compose up -d
```

#### 生产环境
```bash
docker-compose -f docker-compose.prod.yml --env-file .env.prod up -d --build
```

4. **访问应用**

服务启动后，在浏览器中访问：
- 测试环境前端：http://localhost:81
- 测试环境后端API：http://localhost:8082
- 生产环境前端：http://localhost
- 生产环境后端API：通过前端反向代理访问（不直接暴露端口）
