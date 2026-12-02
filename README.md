# 天理导航 · TUTer-Navi

> 天津理工大学学生的搜索与校园入口 —— 多引擎搜索 + 校园常用站点直达，浅色 / 深色双主题。

基于 **Vue 3 + Vite** 开发的单页应用。

**🌐 在线使用：[https://truewangsyutung.github.io/TUTer-Navi/](https://truewangsyutung.github.io/TUTer-Navi/)**

推送到 `main` 分支后，GitHub Actions 会自动构建并发布到 GitHub Pages（`.github/workflows/deploy.yml`）。

## ✨ 功能

- 🔍 **多引擎搜索**：必应 / 百度 / Google / 谷歌学术 / 中文维基百科，一键新标签页打开（搜索词已做 URL 编码；谷歌学术使用 `scholar.google.com`）
- ⌨️ **回车即搜**：自动使用上一次选择的引擎（本地记忆）
- 🏫 **校园直达**：学校官网、教务处、图书馆、校园邮箱
- 🌗 **深色模式**：跟随系统 + 手动三态切换（跟随系统 → 浅色 → 深色），偏好本地保存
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
│   ├── App.vue         # 主页面（全部功能在此）
│   ├── main.js         # 应用入口
│   └── style.css       # 主题变量与全局样式
├── public/static/      # Logo、引擎图标、字体（原样拷贝）
├── vite.config.js      # Vite 配置
└── package.json
```

## 📌 版本

- **v1.2.0** — 从 uni-app 迁移至 Vue 3 + Vite；深色模式、校园直达、回车搜索
- **v1.1.0** — 深色模式、校园直达、回车搜索、代码重构（uni-app 版）
- **v1.0.1 ALPHA** — 初版多引擎搜索（uni-app）

## 📄 License

Copyright © 2023-2026 [WangSyutung](https://github.com/trueWangSyutung)
