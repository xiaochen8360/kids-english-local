# 星星英语乐园 / Kids English Local

一个本地运行的儿童英语复习工具：单词卡片、听音闯关、拼写游戏，适合家长把自己的课程资料整理成孩子可以玩的复习页面。

A local-first English review app for kids: flashcards, listening challenges, and spelling games. Parents can turn their own learning materials into playful review cards.

---

## 中文说明

### 这是什么

星星英语乐园不是小程序，也不是传统移动 App。它是一个本地 Node.js 服务 + 浏览器页面：

- 默认本地运行，不需要注册账号
- 不依赖云服务器
- 不上传孩子资料
- 支持单词卡片、听音选择、拼写游戏
- 课程数据保存在本地 `data/courses.json`
- 可让 Trae 辅助整理课本、表格、PDF 或截图资料

### 快速启动

安装 Node.js 18+ 后，在项目目录运行：

```bash
npm install
npm start
```

浏览器打开：

```text
http://localhost:3788
```

也可以双击启动脚本：

```text
Mac: 启动.command
Windows: 启动-Windows.bat
```

### 推荐的资料添加方式

用 Trae 打开这个项目文件夹，把课本单词表、Excel、PDF 文字或截图文字发给 Trae，然后说：

```text
请把我给你的英语资料整理进这个英语学习工具里，直接更新项目里的课程数据文件。处理完告诉我可以双击启动。
```

Trae 应该直接更新：

```text
data/courses.json
data/settings.json
```

网页右上角的“添加课程”保留为备用入口。

### 课程数据格式

```json
{
  "id": "grade-3-unit-1",
  "name": "三年级 Unit 1",
  "theme": "问候与介绍",
  "cards": [
    {
      "id": "hello",
      "word": "hello",
      "phonetic": "/həˈləʊ/",
      "meaning": "你好",
      "emoji": "👋",
      "sceneEmoji": "👋😊",
      "example": "Hello, I am Lily."
    }
  ]
}
```

必须字段：

- `name`
- `cards`
- 每张卡片里的 `word` 和 `meaning`

### API

```text
GET  /api/health
GET  /api/settings
PUT  /api/settings
GET  /api/courses
POST /api/courses
GET  /api/cards
POST /api/cards/import
POST /api/image-model/test
```

`/api/image-model/test` 只是预留接口。当前版本默认不调用外部图片模型。

### 项目结构

```text
kids-english-local/
  server.js
  package.json
  data/
    courses.json
    settings.json
  public/
    index.html
    style.css
    app.js
  启动.command
  启动-Windows.bat
  教程-宝妈使用.md
  TRAE-资料转换提示词.md
```

### 合规提醒

如果你要基于本项目做商业产品，请注意：

- 不要内置未经授权的教材、扫描页、出版社音频或图片
- 默认不要收集、上传孩子的姓名、照片、声音或学习记录
- 不要把自己的 API Key 写进公开仓库或售卖包
- 正式售卖前请阅读 [法律与合规风险清单.md](./法律与合规风险清单.md)

---

## English

### What Is This

Kids English Local is a local-first English review app for children. It is not a mini program or a native mobile app. It runs as a small Node.js server and opens a browser-based learning page.

It includes:

- Local flashcards
- Text-to-speech pronunciation through the browser
- Listening multiple-choice games
- Spelling games
- Local course data in `data/courses.json`
- A simple path for Trae to convert learning materials into course cards

### Quick Start

Install Node.js 18+, then run:

```bash
npm install
npm start
```

Open:

```text
http://localhost:3788
```

You can also use the bundled startup scripts:

```text
Mac: 启动.command
Windows: 启动-Windows.bat
```

### Add Learning Materials With Trae

Open this project folder in Trae, provide textbook vocabulary, Excel content, PDF text, or OCR text, then ask Trae:

```text
Please organize my English learning materials into this learning tool. Directly update the local course data files, and tell me when I can start the app again.
```

Trae should update:

```text
data/courses.json
data/settings.json
```

The in-app "Add Course" button is kept as a fallback.

### Course Data Format

```json
{
  "id": "grade-3-unit-1",
  "name": "Grade 3 Unit 1",
  "theme": "Greetings",
  "cards": [
    {
      "id": "hello",
      "word": "hello",
      "phonetic": "/həˈləʊ/",
      "meaning": "你好",
      "emoji": "👋",
      "sceneEmoji": "👋😊",
      "example": "Hello, I am Lily."
    }
  ]
}
```

Required fields:

- `name`
- `cards`
- `word` and `meaning` for each card

### API

```text
GET  /api/health
GET  /api/settings
PUT  /api/settings
GET  /api/courses
POST /api/courses
GET  /api/cards
POST /api/cards/import
POST /api/image-model/test
```

`/api/image-model/test` is a placeholder for future image generation integrations. The current version does not call external image APIs by default.

### Notes For Commercial Use

If you build a commercial product based on this project:

- Do not bundle copyrighted textbook scans, publisher audio, or unauthorized images
- Avoid collecting or uploading children's names, photos, voices, or learning records by default
- Do not commit your own API keys
- Read [法律与合规风险清单.md](./法律与合规风险清单.md) before selling a derived product

## License

MIT License. See [LICENSE](./LICENSE).
