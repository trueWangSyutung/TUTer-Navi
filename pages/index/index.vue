<template>
	<view id="app">
		<!-- 主题切换：跟随系统 → 浅色 → 深色 循环 -->
		<view class="theme-toggle" :title="themeTitle" @click="cycleTheme">
			<text class="theme-icon">{{ themeIcon }}</text>
		</view>

		<view class="hero">
			<image mode="aspectFit" class="logo" src="/static/biglogo.png" />
			<text class="title">天理导航 · TUTer-Navi</text>
			<text class="subtitle">天津理工大学学生的搜索与校园入口</text>
		</view>

		<view class="card search-card">
			<input
				v-model="keyword"
				class="input"
				type="text"
				confirm-type="search"
				placeholder="输入内容，选择下方引擎搜索"
				@confirm="searchWith(lastEngine)"
			/>
			<view class="engines">
				<button
					v-for="engine in engines"
					:key="engine.key"
					class="engine"
					:class="{ active: engine.key === lastEngine }"
					:title="engine.name"
					@click="searchWith(engine.key)"
				>
					<image class="engine-logo" :src="engine.logo" mode="aspectFit" />
					<text class="engine-name">{{ engine.name }}</text>
				</button>
			</view>
			<text class="hint">提示：回车使用上次的引擎（当前：{{ lastEngineName }}）跳转搜索</text>
		</view>

		<view class="card links-card">
			<text class="card-title">🏫 校园直达</text>
			<view class="links">
				<button
					v-for="link in campusLinks"
					:key="link.name"
					class="link-chip"
					@click="openUrl(link.url)"
				>
					{{ link.name }}
				</button>
			</view>
		</view>

		<view class="card notice-card">
			<text class="card-title">⚠️ 注意</text>
			<text class="notice-text">Google 搜索、谷歌学术、中文维基百科需要科学上网；其余站点均可直连。</text>
		</view>

		<view class="footer">
			<text>Copyright © 2023-2026 WangSyutung</text>
			<text class="ver">天理导航 v1.1.0</text>
		</view>
	</view>
</template>

<script>
	const THEME_KEY = 'tut-navi-theme'
	const ENGINE_KEY = 'tut-navi-engine'

	export default {
		data() {
			return {
				keyword: '',
				theme: 'auto', // auto | light | dark
				lastEngine: 'bing',
				engines: [
					{ key: 'bing',   name: '必应',       logo: '/static/logos/bing.jpg' },
					{ key: 'baidu',  name: '百度',       logo: '/static/logos/baidu.png' },
					{ key: 'google', name: 'Google',    logo: '/static/logos/google.png' },
					{ key: 'scholar',name: '谷歌学术',   logo: '/static/logos/xueshu.png' },
					{ key: 'wiki',   name: '维基百科',   logo: '/static/logos/wikipedia.png' }
				],
				campusLinks: [
					{ name: '学校官网', url: 'https://www.tjut.edu.cn/' },
					{ name: '教务处',   url: 'https://jw.tjut.edu.cn/' },
					{ name: '图书馆',   url: 'https://lib.tjut.edu.cn/' },
					{ name: '校园邮箱', url: 'https://mail.tjut.edu.cn/' }
				]
			}
		},
		computed: {
			lastEngineName() {
				const e = this.engines.find(e => e.key === this.lastEngine)
				return e ? e.name : '-'
			},
			themeIcon() {
				return { auto: '🌗', light: '☀️', dark: '🌙' }[this.theme]
			},
			themeTitle() {
				return { auto: '当前：跟随系统（点击切换浅色）', light: '当前：浅色（点击切换深色）', dark: '当前：深色（点击恢复跟随系统）' }[this.theme]
			}
		},
		onLoad() {
			this.restoreSettings()
		},
		methods: {
			restoreSettings() {
				try {
					// #ifdef H5
					const t = localStorage.getItem(THEME_KEY)
					if (t === 'light' || t === 'dark' || t === 'auto') this.theme = t
					const e = localStorage.getItem(ENGINE_KEY)
					if (this.engines.some(x => x.key === e)) this.lastEngine = e
					this.applyTheme()
					// #endif
				} catch (err) { /* 忽略隐私模式等存储异常 */ }
			},
			applyTheme() {
				// #ifdef H5
				const html = document.documentElement
				if (this.theme === 'auto') {
					html.removeAttribute('data-theme')
				} else {
					html.setAttribute('data-theme', this.theme)
				}
				// #endif
			},
			cycleTheme() {
				const order = ['auto', 'light', 'dark']
				this.theme = order[(order.indexOf(this.theme) + 1) % order.length]
				try {
					// #ifdef H5
					localStorage.setItem(THEME_KEY, this.theme)
					// #endif
				} catch (err) { /* ignore */ }
				this.applyTheme()
				uni.showToast({ title: { auto: '跟随系统', light: '浅色模式', dark: '深色模式' }[this.theme], icon: 'none' })
			},
			searchWith(engineKey) {
				const q = (this.keyword || '').trim()
				if (!q) {
					uni.showToast({ title: '先输入要搜索的内容', icon: 'none' })
					return
				}
				this.lastEngine = engineKey
				try {
					// #ifdef H5
					localStorage.setItem(ENGINE_KEY, engineKey)
					// #endif
				} catch (err) { /* ignore */ }
				this.openUrl(this.buildSearchUrl(engineKey, q))
			},
			buildSearchUrl(key, q) {
				const text = encodeURIComponent(q)
				switch (key) {
					case 'baidu':   return 'https://www.baidu.com/s?wd=' + text
					case 'google':  return 'https://www.google.com/search?q=' + text
					case 'scholar': return 'https://scholar.google.com/scholar?q=' + text
					case 'wiki':    return 'https://zh.wikipedia.org/w/index.php?search=' + text
					case 'bing':
					default:        return 'https://cn.bing.com/search?q=' + text
				}
			},
			openUrl(url) {
				// #ifdef H5
				window.open(url, '_blank', 'noopener')
				// #endif
				// #ifndef H5
				uni.setClipboardData({ data: url, success: () => uni.showToast({ title: '链接已复制', icon: 'none' }) })
				// #endif
			}
		}
	}
</script>

<style>
	page {
		background: var(--bg);
		color: var(--text);
		transition: background-color 0.25s ease, color 0.25s ease;
	}

	/* ---------- 主题变量 ---------- */
	page {
		--bg: #f4f6fb;
		--card: #ffffff;
		--text: #1f2329;
		--muted: #8a919f;
		--border: #e6e9f0;
		--accent: #2f6bff;
		--accent-soft: rgba(47, 107, 255, 0.10);
		--shadow: 0 8px 28px rgba(31, 35, 41, 0.08);
	}
	/* 手动浅色（系统为深色时强制浅色） */
	html[data-theme="light"] page {
		--bg: #f4f6fb;
		--card: #ffffff;
		--text: #1f2329;
		--muted: #8a919f;
		--border: #e6e9f0;
		--accent: #2f6bff;
		--accent-soft: rgba(47, 107, 255, 0.10);
		--shadow: 0 8px 28px rgba(31, 35, 41, 0.08);
	}
	/* 跟随系统深色 */
	@media (prefers-color-scheme: dark) {
		page {
			--bg: #121417;
			--card: #1c1f24;
			--text: #e8eaed;
			--muted: #9aa0a6;
			--border: #2e3238;
			--accent: #6ea8ff;
			--accent-soft: rgba(110, 168, 255, 0.14);
			--shadow: 0 8px 28px rgba(0, 0, 0, 0.45);
		}
	}
	/* 手动深色（系统为浅色时强制深色） */
	html[data-theme="dark"] page {
		--bg: #121417;
		--card: #1c1f24;
		--text: #e8eaed;
		--muted: #9aa0a6;
		--border: #2e3238;
		--accent: #6ea8ff;
		--accent-soft: rgba(110, 168, 255, 0.14);
		--shadow: 0 8px 28px rgba(0, 0, 0, 0.45);
	}

	#app {
		margin: 0 auto;
		padding: 72px 16px 40px;
		max-width: 720px;
		display: flex;
		flex-direction: column;
		box-sizing: border-box;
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
		cursor: pointer;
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
		box-sizing: border-box;
		transition: background-color 0.25s ease, border-color 0.25s ease;
	}
	.card-title {
		display: block;
		font-size: 15px;
		font-weight: 700;
		color: var(--text);
		margin-bottom: 12px;
	}

	/* ---------- 搜索 ---------- */
	.search-card {
		width: 100%;
	}
	.input {
		width: 100%;
		height: 52px;
		padding: 0 18px;
		font-size: 17px;
		color: var(--text);
		background: var(--bg);
		border: 1.5px solid var(--border);
		border-radius: 26px;
		box-sizing: border-box;
		outline: none;
		transition: border-color 0.2s ease, box-shadow 0.2s ease;
	}
	.input:focus {
		border-color: var(--accent);
		box-shadow: 0 0 0 4px var(--accent-soft);
	}
	.engines {
		display: flex;
		flex-direction: row;
		flex-wrap: wrap;
		justify-content: center;
		gap: 12px;
		margin-top: 18px;
	}
	.engine {
		width: 104px;
		height: 64px;
		margin: 0;
		padding: 8px;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		background: var(--bg);
		border: 1.5px solid var(--border);
		border-radius: 14px;
		cursor: pointer;
		line-height: 1.2;
		transition: transform 0.15s ease, border-color 0.2s ease, box-shadow 0.2s ease;
	}
	.engine::after {
		border: none;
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
		margin-bottom: 4px;
	}
	.engine-name {
		font-size: 12px;
		color: var(--text);
	}
	.hint {
		display: block;
		margin-top: 14px;
		font-size: 12px;
		color: var(--muted);
		text-align: center;
	}

	/* ---------- 校园直达 ---------- */
	.links {
		display: flex;
		flex-direction: row;
		flex-wrap: wrap;
		gap: 10px;
	}
	.link-chip {
		margin: 0;
		padding: 10px 18px;
		height: auto;
		font-size: 14px;
		color: var(--accent);
		background: var(--accent-soft);
		border: 1px solid transparent;
		border-radius: 999px;
		line-height: 1.4;
		cursor: pointer;
		transition: transform 0.15s ease, opacity 0.15s ease;
	}
	.link-chip::after {
		border: none;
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
