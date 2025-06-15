# Todo 前端应用

这是一个基于React的Todo应用前端，用于与后端微服务进行交互。

## 功能

- 用户注册和登录
- 基于Token的身份验证
- 显示待办事项列表
- 添加新的待办事项
- 更新待办事项的完成状态

## 技术栈

- React
- React Router
- React Bootstrap
- Axios

## 运行说明

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm start
```

应用将在 [http://localhost:3000](http://localhost:3000) 上运行。

### 构建生产版本

```bash
npm run build
```

## 微服务后端

该前端应用设计为与微服务后端架构交互。确保后端服务正在运行，包括：

- 网关服务（Gateway Service）- 默认端口9090
- Todo服务（Todo Service）
- 用户服务（User Service）- 提供身份验证和用户管理
- 公共服务（Common Service）

## 代理配置

前端应用已配置为将API请求代理到后端网关。在开发模式下，默认代理到 `http://localhost:9090`。
如需修改代理地址，请更新 `package.json` 文件中的 `proxy` 字段。

## 应用结构

- `/src/components` - 包含所有React组件
- `/src/services` - 包含与后端API交互的服务
- `/public` - 静态资源文件 