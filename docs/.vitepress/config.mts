import { fileURLToPath } from 'node:url'
import consola from 'consola'
import UnoCSS from 'unocss/vite'
import AutoImport from 'unplugin-auto-import/vite'
import OptimizeExclude from 'vite-plugin-optimize-exclude'
import { VitePWA } from 'vite-plugin-pwa'
import Terminal from 'vite-plugin-terminal'
import { defineConfig } from 'vitepress'
import { baseUrl } from './base'
import {
  commitRef,
  feedback,
  meta,
  nav,
  search,
  sidebar,
  socialLinks
} from './constants'
import {
  generateFeed,
  generateImages,
  generateMeta,
  generateSemanticIndex
} from './hooks'
import { defs, emojiRender, movePlugin } from './markdown/emoji'
import { headersPlugin } from './markdown/headers'
import { localLinksPlugin } from './markdown/localLinks'
import { toggleStarredPlugin } from './markdown/toggleStarred'
import { transformsPlugin } from './transformer'
import { replaceNoteLink } from './utils/markdown'

// @unocss-include

// Sitemap host. Returns a bare origin from a bare host or http(s) URL, or
// undefined when the value is unusable, so a bad value can never reach the
// sitemap as a broken prefix.
const normaliseHost = (value?: string) => {
  const raw = value?.trim().replace(/\/+$/, '') ?? ''
  if (!raw) return undefined
  const hasScheme = /^[a-z][a-z\d+.-]*:\/\//i.test(raw)
  const isBareHost = /^[\w.-]+(:\d+)?$/.test(raw)
  if (!hasScheme && !isBareHost) return undefined
  if (hasScheme && !/^https?:\/\//i.test(raw)) return undefined
  try {
    const url = new URL(hasScheme ? raw : `https://${raw}`)
    const isHostOnly = url.pathname === '/' && !url.search && !url.hash
    if (!url.hostname || !isHostOnly) return undefined
    return url.origin
  } catch {
    return undefined
  }
}

// Cloudflare Pages build branches that count as production; previews on any
// other branch advertise their own deployment host.
const productionBranch = 'main'

// Resolution order: an explicit SITE_HOST, then CF_PAGES_URL for a Pages
// preview build, then the production host. Local and CI builds never set the
// Pages variables, so they keep using meta.hostname.
const resolveSiteHost = () => {
  const explicit = normaliseHost(process.env.SITE_HOST)
  if (explicit) return explicit
  const branch = process.env.CF_PAGES_BRANCH
  if (branch && branch !== productionBranch) {
    const preview = normaliseHost(process.env.CF_PAGES_URL)
    if (preview) return preview
  }
  return meta.hostname
}
const siteHost = resolveSiteHost()
export default defineConfig({
  title: 'FMHY',
  description: meta.description,
  titleTemplate: ':title • freemediaheckyeah',
  lang: 'zh-CN',
  lastUpdated: false,
  cleanUrls: true,
  appearance: true,
  base: baseUrl,
  scrollOffset: { selector: '.fmhy-scroll-inset', padding: 0 },
  srcExclude: ['README.md', 'public/single-page.md', 'single-page'],
  ignoreDeadLinks: true,
  sitemap: {
    hostname: siteHost
  },
  head: [
    ['meta', { name: 'theme-color', content: '#7bc5e4' }],
    ['meta', { name: 'og:type', content: 'website' }],
    ['meta', { name: 'og:locale', content: 'zh_CN' }],
    // ['meta', { 'http-equiv': 'onion-location', content: 'http://fnp47tywqhwygfkkik3dkgreocdbevjslzs6fw4zbotomcbqeuyahjqd.onion' }],
    ['link', { rel: 'icon', href: `${baseUrl}fmhy.ico` }],
    [
      'link',
      {
        rel: 'alternate',
        type: 'application/rss+xml',
        title: 'FMHY RSS 订阅',
        href: `${baseUrl}feed.rss`
      }
    ],
    // PWA
    ['link', { rel: 'manifest', href: `${baseUrl}manifest.json` }],
    [
      'link',
      {
        rel: 'alternate icon',
        href: `${baseUrl}pwa_icon.png`,
        type: 'image/png'
      }
    ],
    ['meta', { name: 'keywords', content: meta.keywords.join(' ') }],
    [
      'link',
      {
        rel: 'apple-touch-icon',
        href: `${baseUrl}pwa_icon.png`,
        sizes: '192x192'
      }
    ],
    ['meta', { name: 'apple-mobile-web-app-capable', content: 'yes' }],
    [
      'meta',
      { name: 'apple-mobile-web-app-status-bar-style', content: 'default' }
    ],
    // Bing site verification
    [
      'meta',
      {
        name: 'msvalidate.01',
        content: 'F3028112EF6F929B562F4B18E58E3691'
      }
    ],
    // Google site verification
    [
      'meta',
      {
        name: 'google-site-verification',
        content: 'XCq-ZTw6VJPQ7gVNEOl8u0JRqfadK7WcsJ0H598Wv9E'
      }
    ],
    // Redirect to main site if embedded in iframe
    [
      'script',
      {},
      `
        (function() {
          if (window.self !== window.top) {
              window.top.location = window.location.href;
          }
        })();
        `
    ],
    // Apply the saved theme synchronously before the page paints, so users
    // who picked a non-default theme don't briefly see the default one.
    [
      'script',
      {},
      `
        (function() {
          try {
            var d = document.documentElement;
            var mode = localStorage.getItem('vitepress-display-mode');
            var amoled = localStorage.getItem('vitepress-amoled-enabled') === 'true';
            var themeName = localStorage.getItem('vitepress-theme-name') || (new Date().getMonth() === 9 ? 'halloween' : 'color-swarm');
            var varsJson = localStorage.getItem('vitepress-theme-vars');

            if (!mode) {
              mode = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
            }

            if (mode === 'dark') {
              d.classList.add('dark');
              d.classList.remove('light');
            } else {
              d.classList.add('light');
              d.classList.remove('dark');
            }

            if (mode === 'dark' && amoled) d.classList.add('amoled');
            else d.classList.remove('amoled');

            d.dataset.theme = themeName;

            if (varsJson) {
              var vars = JSON.parse(varsJson);
              for (var k in vars) {
                if (Object.prototype.hasOwnProperty.call(vars, k) && k.indexOf('--vp-') === 0) {
                  d.style.setProperty(k, vars[k]);
                }
              }
            }
          } catch (e) {}
        })();
        `
    ]
  ],
  transformHead: async (context) => generateMeta(context, meta.hostname),
  buildEnd: async (context) => {
    try {
      await generateImages(context)
      await generateFeed(context)
      await generateSemanticIndex(context)
      consola.success('Build hooks completed successfully.')
    } catch (error) {
      consola.error('Build hook failed:', error)
      throw error
    }
  },
  vite: {
    css: {
      preprocessorOptions: {
        scss: {
          api: 'modern-compiler'
        }
      }
    },

    resolve: {
      alias: [
        {
          find: /^.*VPSwitchAppearance\.vue$/,
          replacement: fileURLToPath(
            new URL('./theme/components/ThemeDropdown.vue', import.meta.url)
          )
        },
        {
          find: /^.*VPLocalSearchBox\.vue$/,
          replacement: fileURLToPath(
            new URL('./theme/components/VPLocalSearchBox.vue', import.meta.url)
          )
        },
        {
          find: /^.*VPNav\.vue$/,
          replacement: fileURLToPath(
            new URL('./theme/components/VPNav.vue', import.meta.url)
          )
        },
        {
          find: /^.*VPSocialLink\.vue$/,
          replacement: fileURLToPath(
            new URL('./theme/components/VPSocialLink.vue', import.meta.url)
          )
        },
        {
          find: /^.*VPNavBarMenu\.vue$/,
          replacement: fileURLToPath(
            new URL('./theme/components/i18n/VPNavBarMenu.vue', import.meta.url)
          )
        },
        {
          find: /^.*VPSidebar\.vue$/,
          replacement: fileURLToPath(
            new URL('./theme/components/i18n/VPSidebar.vue', import.meta.url)
          )
        },
        {
          find: /^.*VPSidebarItem\.vue$/,
          replacement: fileURLToPath(
            new URL(
              './theme/components/i18n/VPSidebarItem.vue',
              import.meta.url
            )
          )
        },
        {
          find: /^.*VPNavBarHamburger\.vue$/,
          replacement: fileURLToPath(
            new URL(
              './theme/components/i18n/VPNavBarHamburger.vue',
              import.meta.url
            )
          )
        },
        {
          find: /^.*VPDocFooter\.vue$/,
          replacement: fileURLToPath(
            new URL('./theme/components/i18n/VPDocFooter.vue', import.meta.url)
          )
        },
        {
          find: /^.*VPNavBarExtra\.vue$/,
          replacement: fileURLToPath(
            new URL(
              './theme/components/i18n/VPNavBarExtra.vue',
              import.meta.url
            )
          )
        }
      ]
    },
    optimizeDeps: { exclude: ['workbox-window'] },
    plugins: [
      OptimizeExclude(),
      Terminal({
        console: 'terminal',
        output: ['console', 'terminal']
      }),
      UnoCSS({
        configFile: fileURLToPath(
          new URL('../../unocss.config.ts', import.meta.url)
        )
      }),
      AutoImport({
        dts: '../.cache/imports.d.ts',
        imports: ['vue', 'vitepress'],
        vueTemplate: true,
        biomelintrc: {
          enabled: true,
          filepath: './.cache/imports.json'
        }
      }),
      VitePWA({
        registerType: 'autoUpdate',
        workbox: {
          // Precache only the app shell; images and pages go through runtimeCaching below.
          maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
          globPatterns: ['**/*.{js,css,woff2}'],
          globIgnores: ['**/*localSearchIndex*.js'],
          runtimeCaching: [
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365 // 365 days
                },
                cacheableResponse: {
                  statuses: [0, 200]
                }
              }
            },
            {
              urlPattern: /\.(?:png|jpe?g|svg|webp|ico)$/,
              handler: 'CacheFirst',
              options: {
                cacheName: 'images-cache',
                expiration: {
                  maxEntries: 60,
                  maxAgeSeconds: 60 * 60 * 24 * 30 // 30 days
                },
                cacheableResponse: {
                  statuses: [0, 200]
                }
              }
            },
            {
              urlPattern: ({ request }) => request.mode === 'navigate',
              handler: 'NetworkFirst',
              options: {
                cacheName: 'pages-cache',
                expiration: {
                  maxEntries: 50,
                  maxAgeSeconds: 60 * 60 * 24 // 1 day
                }
              }
            }
          ]
        },
        // Use docs/public/manifest.json (linked in head) instead of a generated one.
        manifest: false
      }),
      transformsPlugin(),
      {
        name: 'custom:adjust-order',
        configResolved(c) {
          movePlugin(
            c.plugins as any,
            'custom:transform-content',
            'before',
            'vitepress'
          )
        }
      }
    ],
    build: {
      reportCompressedSize: false,
      // Shut the fuck up
      chunkSizeWarningLimit: Number.POSITIVE_INFINITY
    }
  },
  markdown: {
    emoji: { defs },
    codeCopyButtonTitle: '复制代码',
    anchor: {
      permalink: (slug, _opts, state) => {
        const tokens: any[] = (state as any).tokens
        const Token = (state as any).Token
        const headingIdx = tokens.findIndex(
          (t, i) =>
            t.type === 'heading_open' &&
            t.attrGet?.('id') === slug &&
            tokens[i + 1]?.children
        )
        if (headingIdx < 0) return
        const title = tokens[headingIdx + 1].content || ''
        const open = new Token('link_open', 'a', 1)
        open.attrSet('class', 'header-anchor')
        open.attrSet('href', `#${slug}`)
        open.attrSet('aria-label', `永久链接到“${title}”`)
        const symbol = new Token('html_inline', '', 0)
        symbol.content = '&ZeroWidthSpace;'
        symbol.meta = { isPermalinkSymbol: true }
        const close = new Token('link_close', 'a', -1)
        tokens[headingIdx + 1].children.unshift(open, symbol, close)
      }
    },
    container: {
      tipLabel: '提示',
      infoLabel: '信息',
      warningLabel: '警告',
      dangerLabel: '危险',
      detailsLabel: '详细信息',
      noteLabel: '注意',
      importantLabel: '重要',
      cautionLabel: '小心'
    },
    config(md) {
      md.use(emojiRender)
      md.use(toggleStarredPlugin)
      md.use(localLinksPlugin, baseUrl)
      meta.build.api && md.use(headersPlugin)
      replaceNoteLink(md)
    }
  },
  themeConfig: {
    search,
    footer: {
      // The shared `feedback` snippet is raw HTML, so prefix its link with the
      // deployment base explicitly.
      message: `${feedback.replace('href="/', `href="${baseUrl}`)} (版本：${commitRef})`,
      copyright:
        `© ${new Date().getFullYear()}, <a href="https://i.ibb.co/VJQmQ9t/image.png">始于 2018 年。</a>` +
        `<br/> 本站不托管任何文件。`
    },
    editLink: {
      pattern: 'https://github.com/fmhy/edit/edit/main/docs/:path',
      text: '在 GitHub 上编辑此页',
      ariaLabel: '在 GitHub 上编辑此页'
    },
    outline: { level: 'deep', label: '本页目录' },
    docFooter: {
      prev: '上一页',
      next: '下一页'
    },
    darkModeSwitchLabel: '外观',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式',
    sidebarMenuLabel: '菜单',
    returnToTopLabel: '回到顶部',
    langMenuLabel: '切换语言',
    skipToContentLabel: '跳到主要内容',
    notFound: {
      code: '404',
      title: '页面未找到',
      quote: '但如果你不改变方向、不停寻找，也许会到达你正前往的地方。',
      linkText: '返回首页',
      linkLabel: '返回首页'
    },
    logo: {
      src: '/fmhy.ico',
      alt: 'FMHY 标志'
    },
    nav,
    sidebar,
    socialLinks
  }
})
