const state = {
  settings: {},
  courses: [],
  cards: [],
  activeCourseId: "",
  stars: Number(localStorage.getItem("stars") || 0),
  streak: 0,
  learned: new Set(JSON.parse(localStorage.getItem("learnedCards") || "[]")),
  choiceIndex: 0,
  spellIndex: 0,
  spellPicked: []
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

function speak(text) {
  if (!("speechSynthesis" in window)) {
    alert("当前浏览器不支持语音朗读，请换 Chrome、Edge 或 Safari。");
    return;
  }
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.rate = 0.82;
  speechSynthesis.speak(utterance);
}

function shuffle(items) {
  return [...items].sort(() => Math.random() - 0.5);
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    headers: { "Content-Type": "application/json" },
    ...options
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || "请求失败");
  }
  return response.json();
}

function saveProgress() {
  localStorage.setItem("stars", String(state.stars));
  localStorage.setItem("learnedCards", JSON.stringify([...state.learned]));
}

function renderStats() {
  $("#stars").textContent = state.stars;
  $("#streak").textContent = state.streak;
  const learnedToday = Math.min(state.learned.size, 5);
  $("#todayCount").textContent = `${learnedToday} / 5`;
  $("#progressFill").style.width = `${Math.min(learnedToday / 5, 1) * 100}%`;
  $("#missionHint").textContent = learnedToday >= 5 ? "今日任务完成，可以去闯关复习啦！" : `再点亮 ${5 - learnedToday} 颗星就完成今日任务。`;
}

function renderHeader() {
  $("#productName").textContent = state.settings.productName || "星星英语乐园";
  const course = state.courses.find((item) => item.id === state.activeCourseId) || state.courses[0];
  if (!course) return;
  $("#courseName").textContent = course.name;
  $("#courseTheme").textContent = course.theme || "英语复习";
}

function cardFace(card) {
  return `
    <span class="emoji">${card.image ? `<img src="${card.image}" alt="">` : card.emoji || "⭐"}</span>
    <strong class="word">${card.word}</strong>
    <span class="phonetic">${card.phonetic || ""}</span>
    <span class="meaning">${card.meaning}</span>
  `;
}

function cardScene(card) {
  if (card.sceneImage || card.image) {
    return `<span class="emoji scene-emoji"><img src="${card.sceneImage || card.image}" alt=""></span>`;
  }
  return `<span class="emoji scene-emoji">${card.sceneEmoji || card.emoji || "🌟"}</span>`;
}

function renderCards() {
  $("#cardCount").textContent = state.cards.length;
  $("#cardsGrid").innerHTML = state.cards.map((card, index) => `
    <article class="word-card card-theme-${(index % 4) + 1}" data-id="${card.id}">
      <div class="word-card-inner">
        <div class="card-face card-front">
          <span class="card-index">#${String(index + 1).padStart(2, "0")}</span>
          ${cardFace(card)}
          <div class="card-tools">
            <button class="tiny-button speak-card" data-word="${card.word}" type="button" aria-label="播放 ${card.word} 的发音">🔊</button>
            <button class="tiny-button learned-card" data-id="${card.id}" type="button" aria-label="标记 ${card.word} 已学会">⭐</button>
          </div>
        </div>
        <div class="card-face card-back">
          <div class="card-scene">${cardScene(card)}</div>
          <div class="card-copy">
            <strong class="word back-word">${card.word}</strong>
            <span class="meaning">${card.meaning}</span>
            <p class="card-example">${card.example || "Tap the sound and read it aloud."}</p>
          </div>
          <button class="tiny-button speak-card back-sound" data-word="${card.word}" type="button" aria-label="再次播放 ${card.word} 的发音">🔊</button>
        </div>
      </div>
    </article>
  `).join("");
}

function pickCurrent(index) {
  if (!state.cards.length) return null;
  return state.cards[index % state.cards.length];
}

function nextChoice() {
  const answer = pickCurrent(state.choiceIndex);
  if (!answer) return;
  $("#choiceRound").textContent = `第 ${state.choiceIndex + 1} 题`;
  $("#choiceFeedback").textContent = "";
  const options = shuffle([answer, ...shuffle(state.cards.filter((card) => card.id !== answer.id)).slice(0, 3)]);
  $("#choiceGrid").innerHTML = options.map((card) => `
    <button class="choice-card" data-id="${card.id}" type="button">
      <span class="emoji">${card.emoji || "⭐"}</span>
      <strong>${card.meaning}</strong>
      <span>${card.word}</span>
      <small>${card.word.length} 个字母</small>
    </button>
  `).join("");
}

function award(message) {
  state.stars += 1;
  state.streak += 1;
  saveProgress();
  renderStats();
  return message || "答对啦，星星 +1！";
}

function miss(message) {
  state.streak = 0;
  renderStats();
  return message || "再听一次，马上就会了。";
}

function nextSpell() {
  const card = pickCurrent(state.spellIndex);
  if (!card) return;
  state.spellPicked = [];
  $("#spellRound").textContent = `第 ${state.spellIndex + 1} 题`;
  $("#spellFeedback").textContent = "";
  $("#spellAnswer").innerHTML = "";
  const letters = shuffle(card.word.toLowerCase().replace(/\s+/g, "").split(""));
  $("#letters").innerHTML = letters.map((letter, index) => `
    <button class="letter-button" data-index="${index}" data-letter="${letter}" type="button">${letter}</button>
  `).join("");
}

function renderSpellAnswer() {
  $("#spellAnswer").innerHTML = state.spellPicked.map((item) => `<span class="answer-tile">${item.letter}</span>`).join("");
}

function renderCourseSelect() {
  $("#courseSelect").innerHTML = state.courses.map((course) => `
    <option value="${course.id}" ${course.id === state.activeCourseId ? "selected" : ""}>${course.name}</option>
  `).join("");
}

function fillSettings() {
  $("#settingProductName").value = state.settings.productName || "";
  const image = state.settings.imageModel || {};
  $("#imageProvider").value = image.provider || "";
  $("#imageApiBaseUrl").value = image.apiBaseUrl || "";
  $("#imageApiKey").value = image.apiKey || "";
  $("#imageModel").value = image.model || "";
  $("#imagePromptTemplate").value = image.promptTemplate || "";
}

async function loadApp() {
  state.settings = await api("/api/settings");
  state.courses = await api("/api/courses");
  state.activeCourseId = state.settings.activeCourseId || state.courses[0]?.id || "";
  const cardsData = await api(`/api/cards?courseId=${encodeURIComponent(state.activeCourseId)}`);
  state.cards = cardsData.cards || [];
  renderHeader();
  renderStats();
  renderCards();
  renderCourseSelect();
  fillSettings();
  nextChoice();
  nextSpell();
}

document.addEventListener("click", async (event) => {
  const speakButton = event.target.closest(".speak-card");
  if (speakButton) {
    event.stopPropagation();
    speak(speakButton.dataset.word);
    return;
  }

  const learnedButton = event.target.closest(".learned-card");
  if (learnedButton) {
    event.stopPropagation();
    state.learned.add(learnedButton.dataset.id);
    state.stars += 1;
    saveProgress();
    renderStats();
    learnedButton.textContent = "✅";
    return;
  }

  const wordCard = event.target.closest(".word-card");
  if (wordCard) {
    wordCard.classList.toggle("flipped");
    return;
  }

  const choiceCard = event.target.closest(".choice-card");
  if (choiceCard) {
    const answer = pickCurrent(state.choiceIndex);
    if (!answer) return;
    if (choiceCard.dataset.id === answer.id) {
      choiceCard.classList.add("correct");
      $("#choiceFeedback").textContent = award(`太棒了！${answer.word} 就是 ${answer.meaning}`);
      setTimeout(() => {
        state.choiceIndex += 1;
        nextChoice();
      }, 850);
    } else {
      choiceCard.classList.add("wrong");
      $("#choiceFeedback").textContent = miss(`正确答案是 ${answer.meaning}，再听一次。`);
      speak(answer.word);
    }
    return;
  }

  const letterButton = event.target.closest(".letter-button");
  if (letterButton && !letterButton.disabled) {
    letterButton.disabled = true;
    state.spellPicked.push({ letter: letterButton.dataset.letter, index: letterButton.dataset.index });
    renderSpellAnswer();
  }
});

$$(".mode-tab").forEach((button) => {
  button.addEventListener("click", () => {
    $$(".mode-tab").forEach((tab) => tab.classList.remove("active"));
    $$(".view").forEach((view) => view.classList.remove("active"));
    button.classList.add("active");
    $(`#${button.dataset.mode}View`).classList.add("active");
  });
});

$("#choiceListen").addEventListener("click", () => speak(pickCurrent(state.choiceIndex)?.word || ""));
$("#spellListen").addEventListener("click", () => speak(pickCurrent(state.spellIndex)?.word || ""));

$("#clearSpell").addEventListener("click", nextSpell);

$("#checkSpell").addEventListener("click", () => {
  const card = pickCurrent(state.spellIndex);
  const answer = state.spellPicked.map((item) => item.letter).join("");
  const target = card.word.toLowerCase().replace(/\s+/g, "");
  if (answer === target) {
    $("#spellFeedback").textContent = award(`拼对啦！${card.word}`);
    setTimeout(() => {
      state.spellIndex += 1;
      nextSpell();
    }, 850);
  } else {
    $("#spellFeedback").textContent = miss("差一点点，点“重来”再试试。");
  }
});

$("#settingsButton").addEventListener("click", () => {
  $("#settingsDrawer").classList.add("open");
  $("#settingsDrawer").setAttribute("aria-hidden", "false");
});

$("#closeSettings").addEventListener("click", () => {
  $("#settingsDrawer").classList.remove("open");
  $("#settingsDrawer").setAttribute("aria-hidden", "true");
});

$("#courseSelect").addEventListener("change", async (event) => {
  state.activeCourseId = event.target.value;
  state.settings = await api("/api/settings", {
    method: "PUT",
    body: JSON.stringify({ activeCourseId: state.activeCourseId })
  });
  const cardsData = await api(`/api/cards?courseId=${encodeURIComponent(state.activeCourseId)}`);
  state.cards = cardsData.cards || [];
  renderHeader();
  renderCards();
  nextChoice();
  nextSpell();
});

$("#saveSettings").addEventListener("click", async () => {
  state.settings = await api("/api/settings", {
    method: "PUT",
    body: JSON.stringify({
      productName: $("#settingProductName").value.trim() || "星星英语乐园",
      imageModel: {
        provider: $("#imageProvider").value.trim(),
        apiBaseUrl: $("#imageApiBaseUrl").value.trim(),
        apiKey: $("#imageApiKey").value.trim(),
        model: $("#imageModel").value.trim(),
        promptTemplate: $("#imagePromptTemplate").value.trim()
      }
    })
  });
  renderHeader();
  alert("设置已保存。");
});

$("#importCourse").addEventListener("click", async () => {
  try {
    const course = JSON.parse($("#courseJson").value);
    await api("/api/cards/import", {
      method: "POST",
      body: JSON.stringify(course)
    });
    await loadApp();
    alert("课程已导入并启用。");
  } catch (error) {
    alert(`导入失败：${error.message}`);
  }
});

loadApp().catch((error) => {
  document.body.innerHTML = `<pre style="padding:24px">${error.stack || error.message}</pre>`;
});
