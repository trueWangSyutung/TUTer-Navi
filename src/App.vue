<template>
  <div id="app">
    <!-- 主题切换：跟随系统 → 浅色 → 深色 循环 -->
    <button class="theme-toggle" :title="themeTitle" @click="cycleTheme">
      <span class="theme-icon">{{ themeIcon }}</span>
    </button>

    <header class="hero">
      <img class="logo" :src="asset('biglogo.png')" alt="天理导航" />
      <h1 class="title">天理导航 · TUTer-Navi</h1>
      <p class="subtitle">天津理工大学学生的搜索与校园入口</p>
    </header>

    <section class="card search-card">
      <input
        v-model="keyword"
        class="input"
        type="text"
        placeholder="输入内容，选择下方引擎搜索（回车即搜）"
        @keyup.enter="searchWith(lastEngine)"
      />
      <div class="engines">
        <button
          v-for="engine in engines"
          :key="engine.key"
          class="engine"
          :class="{ active: engine.key === lastEngine }"
          :title="engine.name"
          @click="searchWith(engine.key)"
        >
          <img class="engine-logo" :src="engine.logo" :alt="engine.name" />
          <span class="engine-name">{{ engine.name }}</span>
        </button>
      </div>
      <p class="hint">提示：回车使用上次的引擎（当前：{{ lastEngineName }}）搜索</p>
    </section>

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

    <section class="card">
      <h2 class="card-title">⚠️ 注意</h2>
      <p class="notice-text">
        Google 搜索、谷歌学术、中文维基百科需要科学上网；其余站点均可直连。
      </p>
    </section>

    <footer class="footer">
      <p>Copyright © 2023-2026 WangSyutung</p>
      <p class="ver">天理导航 v1.2.0 · Vue 3</p>
    </footer>

    <!-- 轻量 Toast -->
    <Transition name="toast">
      <div v-if="toast" class="toast">{{ toast }}</div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

const THEME_KEY = 'tut-navi-theme'
const ENGINE_KEY = 'tut-navi-engine'

const keyword = ref('')
const theme = ref('auto') // auto | light | dark
const lastEngine = ref('bing')
const toast = ref('')
let toastTimer = null

const engines = [
  { key: 'bing', name: '必应', logo: assetUrl('logos/bing.jpg') },
  { key: 'baidu', name: '百度', logo: assetUrl('logos/baidu.png') },
  { key: 'google', name: 'Google', logo: assetUrl('logos/google.png') },
  { key: 'scholar', name: '谷歌学术', logo: assetUrl('logos/xueshu.png') },
  { key: 'wiki', name: '维基百科', logo: assetUrl('logos/wikipedia.png') }
]

// public 目录资源按 base 拼接（base: './' 时为相对路径，兼容 GitHub Pages 子路径部署）
function assetUrl(path) {
  return import.meta.env.BASE_URL + 'static/' + path
}
const asset = assetUrl

const campusLinks = [
  { name: '学校官网', url: 'https://www.tjut.edu.cn/' },
  { name: '教务处', url: 'https://jw.tjut.edu.cn/' },
  { name: '图书馆', url: 'https://lib.tjut.edu.cn/' },
  { name: '校园邮箱', url: 'https://mail.tjut.edu.cn/' }
]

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

function buildSearchUrl(key, q) {
  const text = encodeURIComponent(q)
  switch (key) {
    case 'baidu': return 'https://www.baidu.com/s?wd=' + text
    case 'google': return 'https://www.google.com/search?q=' + text
    case 'scholar': return 'https://scholar.google.com/scholar?q=' + text
    case 'wiki': return 'https://zh.wikipedia.org/w/index.php?search=' + text
    case 'bing':
    default: return 'https://cn.bing.com/search?q=' + text
  }
}

function openUrl(url) {
  window.open(url, '_blank', 'noopener')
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
  openUrl(buildSearchUrl(engineKey, q))
}

onMounted(() => {
  try {
    const t = localStorage.getItem(THEME_KEY)
    if (t === 'light' || t === 'dark' || t === 'auto') theme.value = t
    const e = localStorage.getItem(ENGINE_KEY)
    if (engines.some(x => x.key === e)) lastEngine.value = e
  } catch { /* ignore */ }
  applyTheme()
})
</script>

<style scoped>
#app {
  margin: 0 auto;
  padding: 72px 16px 40px;
  max-width: 720px;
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
}
.logo {
  width: 180px;
  height: 180px;
  border-radius: 32px;
  margin-bottom: 12px;
}
.title {
  font-size: 26px;
  font-weight: 700;
  color: var(--text);
}
.subtitle {
  margin-top: 6px;
  font-size: 13px;
  color: var(--muted);
}

/* ---------- 卡片 ---------- */
.card {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 18px;
  box-shadow: var(--shadow);
  padding: 22px;
  margin-bottom: 18px;
  transition: background-color 0.25s ease, border-color 0.25s ease;
}
.card-title {
  font-size: 15px;
  font-weight: 700;
  color: var(--text);
  margin-bottom: 12px;
}

/* ---------- 搜索 ---------- */
.input {
  width: 100%;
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
.engines {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
  margin-top: 18px;
}
.engine {
  width: 104px;
  height: 64px;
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
  width: 26px;
  height: 26px;
  border-radius: 6px;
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

/* ---------- 注意 ---------- */
.notice-text {
  font-size: 13px;
  color: var(--muted);
  line-height: 1.7;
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
    width: 132px;
    height: 132px;
  }
  .title {
    font-size: 22px;
  }
  .engine {
    width: 92px;
  }
}
</style>
