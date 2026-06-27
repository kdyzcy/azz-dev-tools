# azz 开发工具箱

在线开发工具集合，纯前端实现，开箱即用。

## 功能

| 工具 | 说明 |
|------|------|
| JSON 格式化 | 输入原始 JSON，右侧实时展示格式化结果，支持不完整 JSON 的尽力修复 |
| JSON 检查 | 实时检查 JSON 语法错误，标红提示错误位置并给出修复建议 |
| 文本对照 | 左右对比两段文本，差异行用下划线和背景色标记，支持同步滚动 |
| 时间戳转换 | 日期与 Unix 时间戳互转，实时显示当前时间戳（每秒更新） |

## 技术栈

- Vue 3 + TypeScript
- Vue Router 4（Hash 模式）
- Vite 6
- Nginx（生产部署）

## 开发

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 类型检查
npm run type-check

# 构建生产版本
npm run build

# 预览构建产物
npm run preview
```

## Docker 部署

```bash
# 1. 构建前端
npm run build

# 2. 构建镜像
docker build -t azz-dev-tools .

# 3. 启动容器
docker run -d --name azz-dev-tools -p 8080:11218 azz-dev-tools
```

访问 `http://localhost:8080`。

容器管理：

```bash
docker stop azz-dev-tools     # 停止
docker start azz-dev-tools    # 启动
docker logs azz-dev-tools     # 查看日志
docker rm azz-dev-tools       # 删除容器
```

## 项目结构

```
src/
├── main.ts                    # 入口文件
├── App.vue                    # 根组件
├── router/index.ts            # 路由配置
├── components/
│   ├── AppLayout.vue          # 整体布局（侧边栏 + 内容区）
│   ├── NavMenu.vue            # 左侧导航菜单
│   ├── LineNumbers.vue        # 行号组件
│   └── CodePanel.vue          # 带行号的代码输入面板
├── views/
│   ├── JsonFormatter.vue      # JSON 格式化
│   ├── JsonValidator.vue      # JSON 检查
│   ├── TextDiff.vue           # 文本对照
│   └── TimestampConverter.vue # 时间戳转换
├── composables/
│   ├── useJsonFormat.ts       # JSON 格式化逻辑
│   ├── useJsonValidate.ts     # JSON 校验逻辑
│   ├── useTextDiff.ts         # LCS 文本 Diff 算法
│   └── useTimestamp.ts        # 时间戳转换 + 实时时钟
├── types/index.ts             # TypeScript 类型定义
└── assets/styles/main.css     # 全局样式与 CSS 变量
```

## 路由

| 路径 | 工具 |
|------|------|
| `/json-formatter` | JSON 格式化（默认首页） |
| `/json-validator` | JSON 检查 |
| `/text-diff` | 文本对照 |
| `/timestamp` | 时间戳转换 |
