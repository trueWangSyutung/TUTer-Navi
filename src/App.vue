<template>
  <div id="app">
    <!-- 极光背景装饰 -->
    <div class="bg-decor" aria-hidden="true">
      <span class="blob b1"></span>
      <span class="blob b2"></span>
      <span class="blob b3"></span>
    </div>

    <!-- 主题切换：跟随系统 → 浅色 → 深色 循环 -->
    <button class="theme-toggle" :title="themeTitle" @click="cycleTheme">
      <span class="theme-icon">{{ themeIcon }}</span>
    </button>

    <header class="hero">
      <img class="logo" :src="asset('biglogo.png')" alt="天理导航" />
      <h1 class="title">天理导航 · TUTer-Navi</h1>
      <p class="subtitle">天津理工大学学生的搜索 · 校园 · AI 入口</p>
      <div class="status-row">
        <span class="status-chip">🗓 {{ clockText }}</span>
        <span v-if="weather" class="status-chip" title="天津 · 西青">
          {{ weather.icon }} 天津 {{ weather.temp }}°C · {{ weather.text }}
        </span>
      </div>
    </header>

    <!-- 搜索 -->
    <section class="card">
      <div class="search-row">
        <input
          ref="inputEl"
          v-model="keyword"
          class="input"
          type="text"
          placeholder="输入内容，回车用当前引擎搜索"
          @keyup.enter="searchWith(lastEngine)"
        />
        <button class="search-btn" @click="searchWith(lastEngine)">🔍 搜索</button>
      </div>

      <div class="engines">
        <button
          v-for="engine in engines"
          :key="engine.key"
          class="engine"
          :class="{ active: engine.key === lastEngine }"
          :title="engine.name + '（点击选择为当前引擎 · 双击直接搜索）'"
          @click="selectEngine(engine.key)"
          @dblclick="searchWith(engine.key)"
        >
          <img v-if="engine.logo" class="engine-logo" :src="engine.logo" :alt="engine.name" />
          <span v-else class="engine-emoji">{{ engine.emoji }}</span>
          <span class="engine-name">{{ engine.name }}</span>
        </button>
      </div>

      <p class="hint">
        当前引擎：<b>{{ lastEngineName }}</b>
        ｜单击切换 · 双击直搜 · 回车即搜 · 按 <kbd>/</kbd> 聚焦
      </p>

      <div v-if="history.length" class="history">
        <div class="history-head">
          <span class="card-title">🕘 搜索历史</span>
          <button class="link-clear" @click="clearHistory">清空</button>
        </div>
        <div class="history-list">
          <button
            v-for="(h, i) in history"
            :key="i"
            class="history-chip"
            :title="h.q + '（' + engineName(h.engine) + '）'"
            @click="searchHistory(h)"
          >
            {{ h.q }}
          </button>
        </div>
      </div>
    </section>

    <!-- 一键问 AI -->
    <section class="card">
      <h2 class="card-title">🤖 一键问 AI</h2>
      <p class="card-desc">在上方输入问题，点击 AI 直达提问界面（不支持携带问题的会打开其首页）</p>
      <div class="ai-ask-row">
        <button
          v-for="ai in aiAsks"
          :key="ai.key"
          class="ai-chip"
          :title="ai.name"
          @click="askAi(ai)"
        >
          <span class="ai-emoji">{{ ai.emoji }}</span>
          <span class="ai-name">{{ ai.name }}</span>
          <span class="tag" :class="ai.global ? 'warn' : 'ok'">{{ ai.global ? '梯子' : '直连' }}</span>
        </button>
      </div>
    </section>

    <!-- AI 工具导航 -->
    <section class="card">
      <h2 class="card-title">🧭 AI 工具导航</h2>
      <div class="ai-grid">
        <button
          v-for="tool in aiTools"
          :key="tool.name"
          class="ai-tool"
          :title="tool.desc"
          @click="openUrl(tool.url)"
        >
          <span class="ai-tool-emoji">{{ tool.emoji }}</span>
          <span class="ai-tool-body">
            <span class="ai-tool-name">
              {{ tool.name }}
              <span class="tag" :class="tool.global ? 'warn' : 'ok'">{{ tool.global ? '梯子' : '直连' }}</span>
            </span>
            <span class="ai-tool-desc">{{ tool.desc }}</span>
          </span>
        </button>
      </div>
    </section>

    <!-- 校园直达 -->
    <section class="card">
      <h2 class="card-title">🏫 校园直达</h2>
      <div class="links">
        <button
          v-for="link in campusLinks"
          :key="link.name"
          class="link-chip"
          @click="openUrl(link.url)"
        >
          {{ link.name }}
        </button>
      </div>
    </section>

    <footer class="footer">
      <p>Copyright © 2023-2026 WangSyutung</p>
      <p class="ver">天理导航 v1.4.0 · Vue 3</p>
    </footer>

    <!-- 轻量 Toast -->
    <Transition name="toast">
      <div v-if="toast" class="toast">{{ toast }}</div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'

const THEME_KEY = 'tut-navi-theme'
const ENGINE_KEY = 'tut-navi-engine'
const HISTORY_KEY = 'tut-navi-history'

// ---------- 静态资源（base 感知，兼容 Pages 子路径） ----------
function assetUrl(path) {
  return import.meta.env.BASE_URL + 'static/' + path
}
const asset = assetUrl

// ---------- 引擎 ----------
const engines = [
  { key: 'bing', name: '必应', logo: assetUrl('logos/bing.jpg') },
  { key: 'baidu', name: '百度', logo: assetUrl('logos/baidu.png') },
  { key: 'google', name: 'Google', logo: assetUrl('logos/google.png') },
  { key: 'scholar', name: '谷歌学术', logo: assetUrl('logos/xueshu.png') },
  { key: 'wiki', name: '维基百科', logo: assetUrl('logos/wikipedia.png') },
  { key: 'bxs', name: '百度学术', emoji: '🎓' },
  { key: 'zhihu', name: '知乎', emoji: '💬' },
  { key: 'bilibili', name: 'B站', emoji: '📺' },
  { key: 'fanyi', name: '翻译', emoji: '🌐' }
]

function buildSearchUrl(key, q) {
  const text = encodeURIComponent(q)
  switch (key) {
    case 'baidu': return 'https://www.baidu.com/s?wd=' + text
    case 'google': return 'https://www.google.com/search?q=' + text
    case 'scholar': return 'https://scholar.google.com/scholar?q=' + text
    case 'wiki': return 'https://zh.wikipedia.org/w/index.php?search=' + text
    case 'bxs': return 'https://xueshu.baidu.com/s?wd=' + text
    case 'zhihu': return 'https://www.zhihu.com/search?type=content&q=' + text
    case 'bilibili': return 'https://search.bilibili.com/all?keyword=' + text
    case 'fanyi': return 'https://translate.google.com/?sl=auto&tl=zh-CN&text=' + text + '&op=translate'
    case 'bing':
    default: return 'https://cn.bing.com/search?q=' + text
  }
}

// ---------- 一键问 AI ----------
const aiAsks = [
  { key: 'chatgpt', name: 'ChatGPT', emoji: '🤖', global: true, home: 'https://chatgpt.com/', qUrl: 'https://chatgpt.com/?q=' },
  { key: 'perplexity', name: 'Perplexity', emoji: '🔎', global: true, home: 'https://www.perplexity.ai/', qUrl: 'https://www.perplexity.ai/search?q=' },
  { key: 'copilot', name: 'Copilot', emoji: '💠', global: false, home: 'https://copilot.microsoft.com/', qUrl: 'https://copilot.microsoft.com/?q=' },
  { key: 'metaso', name: '秘塔AI', emoji: '🎯', global: false, home: 'https://metaso.cn/', qUrl: 'https://metaso.cn/?q=' },
  { key: 'deepseek', name: 'DeepSeek', emoji: '🐋', global: false, home: 'https://chat.deepseek.com/' },
  { key: 'kimi', name: 'Kimi', emoji: '🌙', global: false, home: 'https://kimi.moonshot.cn/' }
]

function askAi(ai) {
  const q = keyword.value.trim()
  if (q && ai.qUrl) {
    openUrl(ai.qUrl + encodeURIComponent(q))
  } else {
    if (q) showToast(ai.name + '不支持带问题直达，已打开首页')
    openUrl(ai.home)
  }
}

// ---------- AI 工具导航 ----------
const aiTools = [
  { name: 'ChatGPT', emoji: '🤖', desc: 'OpenAI 对话助手', global: true, url: 'https://chatgpt.com/' },
  { name: 'Claude', emoji: '🧡', desc: '长文写作与代码', global: true, url: 'https://claude.ai/' },
  { name: 'Gemini', emoji: '✨', desc: 'Google 多模态', global: true, url: 'https://gemini.google.com/' },
  { name: 'DeepSeek', emoji: '🐋', desc: '国产推理强者', global: false, url: 'https://chat.deepseek.com/' },
  { name: 'Kimi', emoji: '🌙', desc: '超长上下文阅读', global: false, url: 'https://kimi.moonshot.cn/' },
  { name: '豆包', emoji: '🥟', desc: '字节全能助手', global: false, url: 'https://www.doubao.com/' },
  { name: '通义千问', emoji: '🔮', desc: '阿里通义家族', global: false, url: 'https://tongyi.aliyun.com/' },
  { name: '文心一言', emoji: '📕', desc: '百度文心大模型', global: false, url: 'https://yiyan.baidu.com/' },
  { name: 'Perplexity', emoji: '🔎', desc: 'AI 搜索引擎', global: true, url: 'https://www.perplexity.ai/' },
  { name: '秘塔AI搜索', emoji: '🎯', desc: '无广告中文 AI 搜索', global: false, url: 'https://metaso.cn/' },
  { name: '即梦 AI', emoji: '🎨', desc: '字节 AI 绘图', global: false, url: 'https://jimeng.jianying.com/' },
  { name: 'Midjourney', emoji: '🖌', desc: '顶级 AI 绘画', global: true, url: 'https://www.midjourney.com/' },
  { name: 'Hugging Face', emoji: '🤗', desc: '开源模型社区', global: true, url: 'https://huggingface.co/' },
  { name: 'GitHub Copilot', emoji: '👨‍💻', desc: '代码补全助手', global: false, url: 'https://github.com/features/copilot' }
]

// ---------- 校园直达 ----------
const campusLinks = [
  { name: '学校官网', url: 'https://www.tjut.edu.cn/' },
  { name: '教务处', url: 'https://jw.tjut.edu.cn/' },
  { name: '图书馆', url: 'https://lib.tjut.edu.cn/' },
  { name: '校园邮箱', url: 'https://mail.tjut.edu.cn/' },
  { name: '招生网', url: 'https://zsb.tjut.edu.cn/' }
]

// ---------- 状态 ----------
const keyword = ref('')
const theme = ref('auto') // auto | light | dark
const lastEngine = ref('bing')
const history = ref([])
const inputEl = ref(null)
const toast = ref('')
let toastTimer = null

const lastEngineName = computed(
  () => engines.find(e => e.key === lastEngine.value)?.name ?? '-'
)
const themeIcon = computed(
  () => ({ auto: '🌗', light: '☀️', dark: '🌙' })[theme.value]
)
const themeTitle = computed(
  () =>
    ({
      auto: '当前：跟随系统（点击切换浅色）',
      light: '当前：浅色（点击切换深色）',
      dark: '当前：深色（点击恢复跟随系统）'
    })[theme.value]
)

function showToast(msg) {
  toast.value = msg
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (toast.value = ''), 1600)
}

// ---------- 主题 ----------
function applyTheme() {
  const html = document.documentElement
  if (theme.value === 'auto') html.removeAttribute('data-theme')
  else html.setAttribute('data-theme', theme.value)
}

function cycleTheme() {
  const order = ['auto', 'light', 'dark']
  theme.value = order[(order.indexOf(theme.value) + 1) % order.length]
  try {
    localStorage.setItem(THEME_KEY, theme.value)
  } catch { /* ignore */ }
  applyTheme()
  showToast({ auto: '跟随系统', light: '浅色模式', dark: '深色模式' }[theme.value])
}

// ---------- 时钟 ----------
const now = ref(new Date())
let clockTimer = null
const clockText = computed(() => {
  const d = now.value
  const week = ['日', '一', '二', '三', '四', '五', '六'][d.getDay()]
  const pad = n => String(n).padStart(2, '0')
  return `${d.getMonth() + 1}月${d.getDate()}日 周${week} ${pad(d.getHours())}:${pad(d.getMinutes())}`
})

// ---------- 天气（open-meteo 免密钥，天津·西青） ----------
const weather = ref(null)
const WMO = code => ({
  0: ['晴', '☀️'], 1: ['晴间多云', '🌤'], 2: ['多云', '⛅️'], 3: ['阴', '☁️'],
  45: ['雾', '🌫'], 48: ['雾凇', '🌫'],
  51: ['毛毛雨', '🌦'], 53: ['毛毛雨', '🌦'], 55: ['毛毛雨', '🌦'],
  61: ['小雨', '🌧'], 63: ['中雨', '🌧'], 65: ['大雨', '🌧'],
  66: ['冻雨', '🌧'], 67: ['冻雨', '🌧'],
  71: ['小雪', '🌨'], 73: ['中雪', '🌨'], 75: ['大雪', '🌨'], 77: ['雪粒', '🌨'],
  80: ['阵雨', '🌦'], 81: ['阵雨', '🌦'], 82: ['强阵雨', '⛈'],
  85: ['阵雪', '🌨'], 86: ['阵雪', '🌨'],
  95: ['雷雨', '⛈'], 96: ['雷雨伴冰雹', '⛈'], 99: ['雷雨伴冰雹', '⛈']
}[code])

async function loadWeather() {
  try {
    const r = await fetch(
      'https://api.open-meteo.com/v1/forecast?latitude=39.07&longitude=117.11' +
      '&current=temperature_2m,weather_code&timezone=Asia%2FShanghai'
    )
    const d = await r.json()
    const c = d?.current
    if (!c) return
    const w = WMO(c.weather_code) || ['—', '🌡']
    weather.value = { temp: Math.round(c.temperature_2m), text: w[0], icon: w[1] }
  } catch { /* 网络异常时静默隐藏 */ }
}

// ---------- 历史 ----------
function loadHistory() {
  try {
    const raw = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]')
    if (Array.isArray(raw)) history.value = raw.slice(0, 8)
  } catch { /* ignore */ }
}

function pushHistory(q, engine) {
  const next = [{ q, engine }, ...history.value.filter(h => h.q !== q)].slice(0, 8)
  history.value = next
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next))
  } catch { /* ignore */ }
}

function clearHistory() {
  history.value = []
  try {
    localStorage.removeItem(HISTORY_KEY)
  } catch { /* ignore */ }
  showToast('搜索历史已清空')
}

function engineName(key) {
  return engines.find(e => e.key === key)?.name ?? '-'
}

function searchHistory(h) {
  keyword.value = h.q
  searchWith(h.engine)
}

// ---------- 搜索 ----------
function openUrl(url) {
  window.open(url, '_blank', 'noopener')
}

function selectEngine(key) {
  lastEngine.value = key
  try {
    localStorage.setItem(ENGINE_KEY, key)
  } catch { /* ignore */ }
  showToast('当前引擎：' + engineName(key))
}

function searchWith(engineKey) {
  const q = keyword.value.trim()
  if (!q) {
    showToast('先输入要搜索的内容')
    return
  }
  lastEngine.value = engineKey
  try {
    localStorage.setItem(ENGINE_KEY, engineKey)
  } catch { /* ignore */ }
  pushHistory(q, engineKey)
  openUrl(buildSearchUrl(engineKey, q))
}

// ---------- 快捷键 "/" 聚焦 ----------
function onKeydown(e) {
  if (e.key === '/' && document.activeElement !== inputEl.value) {
    e.preventDefault()
    inputEl.value?.focus()
  }
}

// ---------- 初始化 ----------
onMounted(() => {
  try {
    const t = localStorage.getItem(THEME_KEY)
    if (t === 'light' || t === 'dark' || t === 'auto') theme.value = t
    const e = localStorage.getItem(ENGINE_KEY)
    if (engines.some(x => x.key === e)) lastEngine.value = e
  } catch { /* ignore */ }
  applyTheme()
  loadHistory()
  loadWeather()
  clockTimer = setInterval(() => (now.value = new Date()), 30000)
  window.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  clearInterval(clockTimer)
  window.removeEventListener('keydown', onKeydown)
})
</script>

<style scoped>
/* ---------- 极光背景 ---------- */
.bg-decor {
  position: fixed;
  inset: 0;
  z-index: -1;
  overflow: hidden;
  pointer-events: none;
}
.blob {
  position: absolute;
  border-radius: 50%;
  filter: blur(90px);
  opacity: var(--blob-opacity, 0.3);
  transition: opacity 0.3s ease;
}
.b1 {
  width: 480px;
  height: 480px;
  background: #7aa2ff;
  top: -160px;
  left: -120px;
}
.b2 {
  width: 420px;
  height: 420px;
  background: #ff9fb2;
  top: -80px;
  right: -140px;
}
.b3 {
  width: 460px;
  height: 460px;
  background: #7ce3c8;
  bottom: -180px;
  left: 28%;
}

#app {
  margin: 0 auto;
  padding: 72px 16px 40px;
  max-width: 760px;
  display: flex;
  flex-direction: column;
}

/* ---------- 主题切换按钮 ---------- */
.theme-toggle {
  position: fixed;
  top: 18px;
  right: 18px;
  z-index: 99;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: var(--card);
  border: 1px solid var(--border);
  box-shadow: var(--shadow);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.25s ease, border-color 0.25s ease;
}
.theme-icon {
  font-size: 20px;
  line-height: 1;
}

/* ---------- 头部 ---------- */
.hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 28px;
  text-align: center;
}
.logo {
  width: 150px;
  height: 150px;
  border-radius: 30px;
  margin-bottom: 14px;
  filter: drop-shadow(0 10px 24px rgba(31, 35, 41, 0.18));
}
.title {
  font-size: 28px;
  font-weight: 800;
  letter-spacing: 0.5px;
  background: linear-gradient(92deg, var(--accent) 0%, #9a5cff 45%, #ff5c8a 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.subtitle {
  margin-top: 8px;
  font-size: 13px;
  color: var(--muted);
}
.status-row {
  margin-top: 14px;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
}
.status-chip {
  padding: 6px 14px;
  font-size: 12px;
  color: var(--text);
  background: var(--glass);
  border: 1px solid var(--border);
  border-radius: 999px;
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}

/* ---------- 卡片 ---------- */
.card {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 20px;
  box-shadow: var(--shadow);
  padding: 22px;
  margin-bottom: 18px;
  transition: background-color 0.25s ease, border-color 0.25s ease, transform 0.2s ease;
}
.card:hover {
  transform: translateY(-1px);
}
.card-title {
  font-size: 15px;
  font-weight: 700;
  color: var(--text);
}
.card-desc {
  margin-top: 4px;
  font-size: 12px;
  color: var(--muted);
  margin-bottom: 12px;
}

/* ---------- 搜索 ---------- */
.search-row {
  display: flex;
  gap: 10px;
}
.input {
  flex: 1;
  min-width: 0;
  height: 52px;
  padding: 0 18px;
  font-size: 17px;
  color: var(--text);
  background: var(--bg);
  border: 1.5px solid var(--border);
  border-radius: 26px;
  outline: none;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}
.input:focus {
  border-color: var(--accent);
  box-shadow: 0 0 0 4px var(--accent-soft);
}
.search-btn {
  height: 52px;
  padding: 0 22px;
  font-size: 15px;
  font-weight: 600;
  color: #fff;
  background: linear-gradient(135deg, var(--accent), #7a5cff);
  border: none;
  border-radius: 26px;
  white-space: nowrap;
  transition: transform 0.15s ease, filter 0.15s ease;
}
.search-btn:hover {
  transform: translateY(-1px);
  filter: brightness(1.08);
}
.engines {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
  margin-top: 18px;
}
.engine {
  width: 96px;
  height: 62px;
  padding: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  background: var(--bg);
  border: 1.5px solid var(--border);
  border-radius: 14px;
  line-height: 1.2;
  transition: transform 0.15s ease, border-color 0.2s ease, box-shadow 0.2s ease;
}
.engine:hover {
  transform: translateY(-2px);
  border-color: var(--accent);
  box-shadow: 0 6px 16px var(--accent-soft);
}
.engine.active {
  border-color: var(--accent);
  background: var(--accent-soft);
}
.engine-logo {
  width: 24px;
  height: 24px;
  border-radius: 6px;
}
.engine-emoji {
  font-size: 20px;
  line-height: 1;
}
.engine-name {
  font-size: 12px;
  color: var(--text);
}
.hint {
  margin-top: 14px;
  font-size: 12px;
  color: var(--muted);
  text-align: center;
}
.hint b {
  color: var(--text);
}
kbd {
  padding: 1px 7px;
  font-size: 11px;
  font-family: inherit;
  color: var(--text);
  background: var(--bg);
  border: 1px solid var(--border);
  border-bottom-width: 2px;
  border-radius: 6px;
}

/* ---------- 搜索历史 ---------- */
.history {
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px dashed var(--border);
}
.history-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}
.link-clear {
  font-size: 12px;
  color: var(--muted);
  background: none;
  border: none;
  text-decoration: underline;
}
.link-clear:hover {
  color: var(--accent);
}
.history-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.history-chip {
  max-width: 220px;
  padding: 6px 14px;
  font-size: 12px;
  color: var(--text);
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 999px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  transition: border-color 0.15s ease, color 0.15s ease;
}
.history-chip:hover {
  border-color: var(--accent);
  color: var(--accent);
}

/* ---------- 一键问 AI ---------- */
.ai-ask-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.ai-chip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  font-size: 14px;
  color: var(--text);
  background: var(--bg);
  border: 1.5px solid var(--border);
  border-radius: 999px;
  transition: transform 0.15s ease, border-color 0.2s ease, box-shadow 0.2s ease;
}
.ai-chip:hover {
  transform: translateY(-2px);
  border-color: var(--accent);
  box-shadow: 0 6px 16px var(--accent-soft);
}
.ai-emoji {
  font-size: 16px;
  line-height: 1;
}
.ai-name {
  font-weight: 600;
}

/* ---------- 直连 / 梯子 标签 ---------- */
.tag {
  padding: 1px 8px;
  font-size: 10px;
  font-weight: 600;
  border-radius: 999px;
  line-height: 1.6;
}
.tag.ok {
  color: #0a8f5b;
  background: rgba(16, 185, 129, 0.12);
}
.tag.warn {
  color: #c26a00;
  background: rgba(245, 158, 11, 0.14);
}

/* ---------- AI 工具导航 ---------- */
.ai-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-top: 14px;
}
@media screen and (min-width: 640px) {
  .ai-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}
.ai-tool {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 14px;
  text-align: left;
  background: var(--bg);
  border: 1.5px solid var(--border);
  border-radius: 16px;
  transition: transform 0.15s ease, border-color 0.2s ease, box-shadow 0.2s ease;
}
.ai-tool:hover {
  transform: translateY(-3px);
  border-color: var(--accent);
  box-shadow: 0 10px 24px var(--accent-soft);
}
.ai-tool-emoji {
  font-size: 24px;
  line-height: 1.2;
}
.ai-tool-body {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}
.ai-tool-name {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  font-weight: 700;
  color: var(--text);
}
.ai-tool-desc {
  font-size: 11px;
  color: var(--muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* ---------- 校园直达 ---------- */
.links {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.link-chip {
  padding: 10px 18px;
  font-size: 14px;
  color: var(--accent);
  background: var(--accent-soft);
  border: 1px solid transparent;
  border-radius: 999px;
  line-height: 1.4;
  transition: transform 0.15s ease, opacity 0.15s ease;
}
.link-chip:hover {
  transform: translateY(-1px);
  opacity: 0.85;
}

/* ---------- 页脚 ---------- */
.footer {
  margin-top: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--muted);
}
.ver {
  opacity: 0.8;
}

/* ---------- Toast ---------- */
.toast {
  position: fixed;
  left: 50%;
  bottom: 48px;
  transform: translateX(-50%);
  padding: 10px 20px;
  font-size: 13px;
  color: var(--text);
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 999px;
  box-shadow: var(--shadow);
  z-index: 100;
}
.toast-enter-active,
.toast-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}
.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(8px);
}

/* ---------- 移动端 ---------- */
@media screen and (max-width: 480px) {
  #app {
    padding-top: 56px;
  }
  .logo {
    width: 110px;
    height: 110px;
  }
  .title {
    font-size: 22px;
  }
  .engine {
    width: 88px;
  }
  .search-btn {
    padding: 0 16px;
  }
  .ai-grid {
    grid-template-columns: 1fr;
  }
}
</style>
