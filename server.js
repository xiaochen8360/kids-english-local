const express = require("express");
const fs = require("fs/promises");
const path = require("path");
const { exec } = require("child_process");

const app = express();
const PORT = process.env.PORT || 3788;
const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, "data");
const COURSES_FILE = path.join(DATA_DIR, "courses.json");
const SETTINGS_FILE = path.join(DATA_DIR, "settings.json");

app.use(express.json({ limit: "5mb" }));
app.use(express.static(path.join(ROOT, "public")));

function openBrowser(url) {
  if (process.env.OPEN_BROWSER === "0") return;
  const command = process.platform === "darwin" ? `open ${url}` : process.platform === "win32" ? `start ${url}` : `xdg-open ${url}`;
  exec(command, () => {});
}

async function readJson(file, fallback) {
  try {
    const raw = await fs.readFile(file, "utf8");
    return JSON.parse(raw);
  } catch (error) {
    return fallback;
  }
}

async function writeJson(file, data) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, `${JSON.stringify(data, null, 2)}\n`, "utf8");
}

function normalizeCard(card, index) {
  const word = String(card.word || "").trim();
  const meaning = String(card.meaning || card.cn || "").trim();
  return {
    id: String(card.id || word || `card-${index + 1}`).toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    word,
    phonetic: String(card.phonetic || "").trim(),
    meaning,
    emoji: String(card.emoji || "⭐").trim(),
    sceneEmoji: String(card.sceneEmoji || card.emoji || "🌟").trim(),
    image: String(card.image || "").trim(),
    example: String(card.example || "").trim()
  };
}

function validateCourse(course) {
  const cards = Array.isArray(course.cards) ? course.cards.map(normalizeCard).filter((card) => card.word && card.meaning) : [];
  if (!course.name || cards.length === 0) {
    const error = new Error("课程必须包含 name 和至少一张含 word/meaning 的卡片。");
    error.status = 400;
    throw error;
  }
  return {
    id: String(course.id || course.name).toLowerCase().replace(/[^a-z0-9\u4e00-\u9fa5]+/g, "-"),
    name: String(course.name).trim(),
    theme: String(course.theme || "英语复习").trim(),
    cards
  };
}

app.get("/api/health", (req, res) => {
  res.json({ ok: true, name: "kids-english-local" });
});

app.get("/api/settings", async (req, res) => {
  res.json(await readJson(SETTINGS_FILE, {}));
});

app.put("/api/settings", async (req, res) => {
  const current = await readJson(SETTINGS_FILE, {});
  const next = {
    ...current,
    ...req.body,
    imageModel: {
      ...(current.imageModel || {}),
      ...(req.body.imageModel || {})
    }
  };
  await writeJson(SETTINGS_FILE, next);
  res.json(next);
});

app.get("/api/courses", async (req, res) => {
  res.json(await readJson(COURSES_FILE, []));
});

app.post("/api/courses", async (req, res, next) => {
  try {
    const courses = await readJson(COURSES_FILE, []);
    const incoming = validateCourse(req.body);
    const index = courses.findIndex((course) => course.id === incoming.id);
    if (index >= 0) courses[index] = incoming;
    else courses.push(incoming);
    await writeJson(COURSES_FILE, courses);
    res.status(index >= 0 ? 200 : 201).json(incoming);
  } catch (error) {
    next(error);
  }
});

app.get("/api/cards", async (req, res) => {
  const settings = await readJson(SETTINGS_FILE, {});
  const courses = await readJson(COURSES_FILE, []);
  const courseId = req.query.courseId || settings.activeCourseId || "default";
  const course = courses.find((item) => item.id === courseId) || courses[0];
  res.json({
    courseId: course ? course.id : "",
    courseName: course ? course.name : "",
    cards: course ? course.cards : []
  });
});

app.post("/api/cards/import", async (req, res, next) => {
  try {
    const course = validateCourse(req.body);
    const courses = await readJson(COURSES_FILE, []);
    const index = courses.findIndex((item) => item.id === course.id);
    if (index >= 0) courses[index] = course;
    else courses.push(course);
    await writeJson(COURSES_FILE, courses);
    const settings = await readJson(SETTINGS_FILE, {});
    await writeJson(SETTINGS_FILE, { ...settings, activeCourseId: course.id });
    res.status(201).json({ ok: true, course });
  } catch (error) {
    next(error);
  }
});

app.post("/api/image-model/test", async (req, res) => {
  res.json({
    ok: true,
    message: "接口位已预留。售卖版默认不调用外部模型，宝妈填入自己的模型配置后可由 Trae 继续扩展生成图片逻辑。",
    received: {
      provider: req.body.provider || "",
      apiBaseUrl: req.body.apiBaseUrl || "",
      model: req.body.model || ""
    }
  });
});

app.use((error, req, res, next) => {
  res.status(error.status || 500).json({ error: error.message || "Server error" });
});

const server = app.listen(PORT, () => {
  const url = `http://localhost:${PORT}`;
  console.log(`星星英语乐园已启动：${url}`);
  openBrowser(url);
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    const url = `http://localhost:${PORT}`;
    console.log(`星星英语乐园已经在运行：${url}`);
    console.log("如果浏览器没有自动打开，请复制上面的地址到浏览器。");
    openBrowser(url);
  } else {
    console.error(error);
  }
  process.exit(error.code === "EADDRINUSE" ? 0 : 1);
});
