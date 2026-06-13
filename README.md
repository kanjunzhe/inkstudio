# 墨斋 / InkStudio

![icon.png](src-tauri/icons/Square310x310Logo.png)

![Static Badge](https://img.shields.io/badge/framework-tauri-green?style=for-the-badge&logo=tauri&logoColor=orange) ![Static Badge](https://img.shields.io/badge/ui%20flavor-material3-blue?style=for-the-badge&logo=material%20design)

> 一款 Material 3 风格的论文与作文管理工具，支持多级分类、富文本编辑、格式转换、数据导出/导入以及跨平台桌面和移动端。
>
> A Material 3 style paper & essay management tool with multi-level categories, rich-text editing, format conversion, data import/export, and cross-platform support.

---

## 功能特点 / Features

- 📁 **多级分类**：无限层级，自定义图标
- ✍️ **富文本编辑**：基于 Quill，支持图片、视频嵌入
- 🔄 **格式转换**：导出 Markdown / DOCX / PDF，批量导出 JSON / ZIP
- 🌓 **暗色模式**：跟随系统或手动切换
- 🌐 **多语言**：中文 / English
- 📱 **响应式布局**：桌面三栏，移动端底部导航 + 侧滑菜单
- 💾 **本地数据库**：SQLite（Tauri 插件），数据安全可靠
- 🚀 **跨平台**：Windows / macOS / Linux（桌面），Android / iOS（移动端实验性）

---

## 技术栈 / Tech Stack

- **前端**：React 18 + Vite + Quill
- **桌面端**：Tauri 2.0 (Rust)
- **移动端**：Tauri Mobile (实验性) 或 Capacitor
- **数据库**：SQLite (via `tauri-plugin-sql`)
- **样式**：Material 3 (自定义 CSS + Material Symbols)

---

## 快速开始 / Quick Start

### 环境要求 / Prerequisites

- Node.js 18+
- Rust & Cargo ([安装指南](https://www.rust-lang.org/tools/install))
- 平台特定构建工具（见 Tauri 文档）

### 安装依赖 / Install Dependencies

```bash
npm install
```

### 开发模式 / Development

```bash
npm run tauri dev
```

### 构建桌面应用 / Build Desktop App

```bash
npm run tauri build
```

生成的可执行文件位于 `src-tauri/target/release/`。

### 构建移动端（实验性） / Build Mobile (Experimental)

```bash
# Android
cargo tauri android init
cargo tauri android dev   # 运行
cargo tauri android build # 生成 APK

# iOS (仅 macOS)
cargo tauri ios init
cargo tauri ios dev
cargo tauri ios build
```

> 注意：移动端需配置相应 SDK 和签名。

### 交叉编译 / Cross-Compilation

#### 在 Linux 上编译 Windows 应用

```bash
rustup target add x86_64-pc-windows-msvc
sudo apt install gcc-mingw-w64-x86-64
mkdir -p ~/.cargo
cat >> ~/.cargo/config.toml << EOF
[target.x86_64-pc-windows-msvc]
linker = "x86_64-w64-mingw32-gcc"
ar = "x86_64-w64-mingw32-ar"
EOF
cargo tauri build --target x86_64-pc-windows-msvc
```

#### 在 macOS 上编译 Windows 应用

```bash
rustup target add x86_64-pc-windows-msvc
brew install mingw-w64
# 配置同上（linker 为 x86_64-w64-mingw32-gcc）
cargo tauri build --target x86_64-pc-windows-msvc
```

#### 使用 cross 工具一键交叉编译

```bash
cargo install cross
cross build --target x86_64-pc-windows-msvc --release
```

---

## 项目结构 / Project Structure

```plain
inkstudio/
├── src/                # 前端源代码
│   ├── components/     # React 组件
│   ├── App.jsx
│   ├── db.js           # SQLite 操作
│   ├── i18n.js         # 多语言
│   └── main.jsx
├── src-tauri/          # Tauri 后端
│   ├── src/            # Rust 代码
│   ├── Cargo.toml
│   └── tauri.conf.json
├── public/             # 静态资源
├── index.html
├── package.json
└── vite.config.js
```

---

## 数据库位置 / Database Location

SQLite 数据库文件存储在应用数据目录：

| 平台    | 路径                                                             |
| ------- | ---------------------------------------------------------------- |
| Windows | `%APPDATA%\com.inkstudio.app\manuscripts.db`                     |
| macOS   | `~/Library/Application Support/com.inkstudio.app/manuscripts.db` |
| Linux   | `~/.local/share/com.inkstudio.app/manuscripts.db`                |

---

## 许可证 / License

MIT

---

## 贡献 / Contributing

欢迎提交 Issue 和 Pull Request。

---

## 截图 / Screenshots

### 电脑端界面展示（亮色）

[![assets/image1.png](assets/image1.png)](assets/image1.png)

### 电脑端界面展示（暗色）

[![assets/image2.png](assets/image2.png)](assets/image2.png)

### 手机端界面展示（亮色）

[![assets/image3.png](assets/image3.png)](assets/image3.png)

### 手机端界面展示（暗色）

[![assets/image4.png](assets/image4.png)](assets/image4.png)

---

## 待办 / Todo

- [x] 多级分类
- [x] 富文本编辑
- [x] 格式转换
- [x] 数据导出/导入
- [x] 暗色模式
- [x] 多语言
- [x] 响应式布局
- [x] 本地数据库
- [ ] 移动端界面优化
- [ ] 跨平台（Linux,MacOS,Android,iOS没编译）
- [ ] 优化性能
- [ ] 优化 UI/UX
- [ ] 安全性能与日志
- [ ] 自动更新

---

## 致谢 / Acknowledgements
