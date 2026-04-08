# my-dbgpt

这是一个对接 DB-GPT 服务的 Vue 3 前端原型。

## 本地启动

1. 安装依赖

```bash
npm install
```

2. 配置环境变量

参考 .env.example，新建 .env.local 并填写你自己的 DB-GPT 服务地址和密钥。默认会直接请求 `http://127.0.0.1:5670`，不依赖前端开发服务器代理。

3. 启动开发环境

```bash
npm run dev
```

## 当前已接入的后端能力

- 首页普通对话
- 历史会话列表刷新
- 应用场景列表
- 知识库列表、创建、文档列表、文档同步、文档删除、知识库删除
- 知识库问答
- 数据源列表加载
- 数据分析问答
- Excel 文件上传与分析

## 默认依赖的 DB-GPT 接口

- /api/v1/chat/dialogue/new
- /api/v1/chat/dialogue/list
- /api/v1/chat/dialogue/scenes
- /api/v1/chat/completions
- /api/v1/resource/file/upload
- /api/v1/model/types
- /api/v2/serve/datasources
- /knowledge/space/add
- /knowledge/space/list
- /knowledge/space/delete
- /knowledge/{space}/arguments
- /knowledge/{space}/document/list
- /knowledge/{space}/document/upload
- /knowledge/{space}/document/delete
- /knowledge/{space}/document/sync
