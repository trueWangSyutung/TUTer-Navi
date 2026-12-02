# 天理导航 · TUTer-Navi

> 天津理工大学学生的搜索与校园入口 —— 多引擎搜索 + 校园常用站点直达，浅色 / 深色双主题。

基于 **Vue 3 + Vite + Naive UI** 开发的单页应用。

**🌐 在线使用：[https://truewangsyutung.github.io/TUTer-Navi/](https://truewangsyutung.github.io/TUTer-Navi/)**

推送到 `main` 分支后，GitHub Actions 会自动构建并发布到 GitHub Pages（`.github/workflows/deploy.yml`）。

## ✨ 功能

- 🔍 **九大搜索引擎**：必应 / 百度 / Google / 谷歌学术 / 中文维基百科 / 百度学术 / 知乎 / B站 / 谷歌翻译，全部新标签页打开
- 🔁 **引擎切换**：单击引擎卡片选择当前引擎（高亮记忆），双击直接搜索；回车或「搜索」按钮用当前引擎即搜
- 🤖 **一键问 AI**：输入问题后直达 ChatGPT / Perplexity / Copilot / 秘塔提问界面（支持 `?q=` 的自动携带问题）
- 🧭 **AI 工具导航**：14 个主流 AI 工具卡片（对话 / 搜索 / 绘图 / 开发），标注「直连 / 需梯子」
- ⌨️ **快捷键**：按 `/` 快速聚焦输入框
- 🕘 **搜索历史**：本地保存最近 8 条，点击重搜，一键清空
- 🏫 **校园直达**：学校官网、教务处、图书馆、校园邮箱、招生网
- 🌗 **深色模式**：跟随系统 + 手动三态切换（跟随系统 → 浅色 → 深色），偏好本地保存
- 🗓 **时钟与天气**：顶栏实时日期时间 + 天津·西青实时天气（open-meteo 免密钥，加载失败自动隐藏）
- 🌌 **视觉**：极光渐变背景、渐变标题、玻璃拟态状态条、卡片悬浮微动效，明暗双主题适配
- 📱 **响应式**：桌面与移动端自适应布局

## 🚀 快速开始

```bash
npm install     # 安装依赖
npm run dev     # 开发预览（http://localhost:5173）
npm run build   # 构建产物输出至 dist/
npm run preview # 本地预览构建产物
```

## 📁 目录结构

```
├── index.html          # Vite 入口 HTML（标题 / favicon / meta）
├── src/
│   ├── App.vue         # 主页面（Naive UI 组件驱动）
│   ├── main.js         # 应用入口
│   └── style.css       # 主题变量与全局样式
├── public/static/      # Logo、引擎图标、字体（原样拷贝）
├── .github/workflows/  # Pages 自动发布
├── vite.config.js      # Vite 配置
└── package.json
```

## 📌 版本

- **v1.5.0** — 引入 Naive UI 组件库重构（明暗主题打通、新增回到顶部），界面与交互保持 v1.4.0 设计
- **v1.4.0** — 界面改版（极光背景/渐变标题/玻璃拟态）、一键问 AI、AI 工具导航
- **v1.3.0** — 引擎切换交互重构（选中/双击直搜/搜索按钮/`/` 快捷键）、新增 4 个引擎、搜索历史、时钟与天气、招生网入口
- **v1.2.0** — 从 uni-app 迁移至 Vue 3 + Vite；深色模式、校园直达、回车搜索
- **v1.1.0** — 深色模式、校园直达、回车搜索、代码重构（uni-app 版）
- **v1.0.1 ALPHA** — 初版多引擎搜索（uni-app）

## 📄 License

Copyright © 2023-2026 [WangSyutung](https://github.com/trueWangSyutung)
