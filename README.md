# 晚晴 (Wǎnqíng) · 由老人掌控的 AI 家庭连接助手

> 面向银发群体的温情 AI 伴侣与家庭连接桥梁 —— 记忆唤醒、温情对话、家庭互动与生命故事。

---

## 🌟 项目亮点

- **主动关怀与情绪识别**：结合自适应 Prompt 和情感分析，提供温暖适老化的日常陪伴与晨间唤醒。
- **隐私与自主权掌控**：核心记忆与家情卡草稿经老人确认后才可同步，保护隐私。
- **向量记忆持久化**：基于 ChromaDB 向量数据库与 SQLite，实现长效情感记忆与个性化对话。
- **全栈架构**：FastAPI 后端 + React 18 / TailwindCSS / Lucide 前端。

---

## 📂 项目结构

```
wanqing-demo/
├── .gitignore              # Git 忽略配置（已严格保护 .env 与敏感数据）
├── README.md               # 项目使用说明
├── 晚晴PRD.pdf             # 产品需求文档 (PRD)
├── backend/                # Python FastAPI 后端
│   ├── .env.example        # 环境变量模板（无敏感信息）
│   ├── .env                # 真实环境变量（已本地忽略，绝不上云）
│   ├── config.py           # 配置管理 (Pydantic Settings)
│   ├── main.py             # FastAPI 入口
│   ├── requirements.txt    # 后端依赖
│   ├── data/               # 本地 SQLite 与 Chroma 向量数据库
│   ├── models/             # 数据模型
│   ├── routers/            # 接口路由 (chat, memory, family_card, story, wakeup)
│   └── services/           # 核心业务 (llm_gateway, emotion, memory, prompt)
└── frontend/               # React + Vite 前端
    ├── src/
    ├── package.json
    └── vite.config.js
```

---

## 🚀 快速开始

### 1. 环境准备

- Python 3.10+
- Node.js 18+

### 2. 后端配置与启动

```bash
# 1. 进入后端目录
cd backend

# 2. 从模板复制环境变量配置文件
# Windows:
copy .env.example .env
# Mac / Linux:
cp .env.example .env

# 3. 编辑 .env 文件，填入你的 SiliconFlow API Key
# SILICONFLOW_API_KEY=sk-xxxxxx

# 4. 安装依赖
pip install -r requirements.txt

# 5. 启动后端服务
python main.py
# 服务将运行在: http://127.0.0.1:8000 (API 文档: http://127.0.0.1:8000/docs)
```

### 3. 前端启动

```bash
# 1. 打开新终端，进入前端目录
cd frontend

# 2. 安装依赖
npm install

# 3. 启动开发服务器
npm run dev
# 访问: http://localhost:5173
```

---

## 🔒 密钥与数据安全声明

- 本项目使用 `.env` 管理 API Key 与环境配置。
- 根目录 `.gitignore` 已配置严格的密钥过滤规则，杜绝 `.env`、虚拟环境及本地数据库意外提交至远程仓库。
- 线上部署时，可通过平台环境变量或密钥管理系统注入 `SILICONFLOW_API_KEY`。
