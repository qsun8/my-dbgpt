# 页面图片与 DB-GPT API 映射

当前前端已经按你现在启动的 DB-GPT 环境完成联调，默认联调目标是本机 `http://127.0.0.1:5670`，开发态通过 Vite 代理转发 `/api` 和 `/knowledge`。

## 首页.png

- 页面能力：普通对话、历史记录刷新、入口卡片跳转
- 主要 API：
  - `POST /api/v1/chat/dialogue/new`
  - `POST /api/v1/chat/completions`
  - `GET /api/v1/chat/dialogue/list`

## 应用管理-1.png

- 页面能力：加载 DB-GPT 场景作为应用管理卡片展示
- 主要 API：
  - `POST /api/v1/chat/dialogue/scenes`

## 知识库管理.png

- 页面能力：知识库列表加载
- 主要 API：
  - `POST /knowledge/space/list`

## 知识库管理-新建1.png

- 页面能力：新建知识库基础配置
- 主要 API：
  - `POST /knowledge/space/add`

## 知识库管理-新建2.png

- 页面能力：上传知识文档到新建知识库
- 主要 API：
  - `POST /knowledge/{space_name}/document/upload`

## 知识库管理-知识库详情.png

- 页面能力：查看知识库文档、Arguments、删除知识库、删除文档、同步文档
- 主要 API：
  - `POST /knowledge/{space_id}/arguments`
  - `POST /knowledge/{space_name}/document/list`
  - `POST /knowledge/{space_name}/document/delete`
  - `POST /knowledge/{space_name}/document/sync`
  - `POST /knowledge/space/delete`

## 知识库问答.png

- 页面能力：知识库问答主界面
- 主要 API：
  - `POST /api/v1/chat/dialogue/new`
  - `POST /api/v1/chat/completions`
  - `POST /knowledge/space/list`

## 知识库问答(1).png

- 页面能力：左侧知识库选择、发送知识库问答
- 主要 API：
  - `POST /knowledge/space/list`
  - `POST /api/v1/chat/completions`

## 知识库问答(2).png

- 页面能力：知识库编辑/运行入口，当前联调到知识库文档列表与 Arguments 展示
- 主要 API：
  - `POST /knowledge/{space_name}/document/list`
  - `POST /knowledge/{space_id}/arguments`

## 聊天对话-Data.png

- 页面能力：数据分析输入页
- 主要 API：
  - `GET /api/v2/serve/datasources`
  - `POST /api/v1/chat/dialogue/new`
  - `POST /api/v1/chat/completions`

## 聊天对话-Data(1).png

- 页面能力：数据库选择侧栏
- 主要 API：
  - `GET /api/v2/serve/datasources`

## 聊天对话-Data(2).png

- 页面能力：数据分析结果卡片、图表/表格结果解析
- 主要 API：
  - `POST /api/v1/chat/completions`

## 聊天对话-Data(3).png

- 页面能力：Dashboard 模式分析结果
- 主要 API：
  - `POST /api/v1/chat/completions`

## 聊天对话-Excle(1).png

- 页面能力：上传 Excel 并发起分析
- 主要 API：
  - `POST /api/v1/chat/dialogue/new`
  - `POST /api/v1/resource/file/upload`
  - `POST /api/v1/chat/completions`

## 当前联调入口文件

- 接口封装：`src/services/dbgpt.ts`
- 请求基础层：`src/services/http.ts`
- 页面联调主逻辑：`src/components/ChatWorkspace.vue`
- 历史记录联动：`src/App.vue`

## 当前环境约定

- 后端地址：`http://127.0.0.1:5670`
- 前端开发地址：`http://127.0.0.1:5173`
- 当前模型：`qwen-plus`
- 当前开发态通过 Vite 代理访问，不直接跨域请求 DB-GPT