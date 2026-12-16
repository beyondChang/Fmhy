/**
 *  Copyright (c) 2025 taskylizard. Apache License 2.0.
 *
 *  Licensed under the Apache License, Version 2.0 (the "License");
 *  you may not use this file except in compliance with the License.
 *  You may obtain a copy of the License at
 *
 *  http://www.apache.org/licenses/LICENSE-2.0
 *
 *  Unless required by applicable law or agreed to in writing, software
 *  distributed under the License is distributed on an "AS IS" BASIS,
 *  WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 *  See the License for the specific language governing permissions and
 *  limitations under the License.
 */

import type { DefaultTheme } from 'vitepress'

// @unocss-include

export const meta = {
  name: 'freemediaheckyeah',
  description: 'The largest collection of free stuff on the internet!',
  hostname: 'https://fmhy.net',
  keywords: ['stream', 'movies', 'gaming', 'reading', 'anime'],
  build: {
    api: true,
    nsfw: true
  }
}

interface IconLinkSpec {
  label: string
  iconClass: string
  name?: string
  tooltip?: string
  requireSlash?: boolean
}

export const ICON_LINKS: IconLinkSpec[] = [
  { label: 'Discord', iconClass: 'i-carbon:logo-discord' },
  { label: 'GitHub', iconClass: 'i-carbon:logo-github' },
  { label: 'GitLab', iconClass: 'i-carbon:logo-gitlab', requireSlash: true },
  {
    label: 'Source Code',
    tooltip: '源代码',
    iconClass: 'i-gravity-ui:code'
  },
  { label: 'Telegram', iconClass: 'i-mdi:telegram' },
  { label: 'Subreddit', tooltip: 'Reddit', iconClass: 'i-mdi:reddit' },
  { label: 'X', iconClass: 'i-carbon:logo-x' },
  { label: 'Mastodon', iconClass: 'i-mdi:mastodon' },
  { label: 'BlueSky', iconClass: 'i-carbon:logo-bluesky' },
  {
    name: 'Tor',
    label: '.onion',
    iconClass: 'i-simple-icons:torbrowser w-1em h-1em'
  }
]

export const REDDIT_WIKI_PATHS: Record<string, string> = {
  ai: '/ai',
  'adblock-vpn-privacy': '/privacy',
  android: '/mobile',
  games: '/gaming',
  reading: '/reading',
  download: '/downloading',
  torrent: '/torrenting',
  edu: '/educational',
  'system-tools': '/system-tools',
  'file-tools': '/file-tools',
  'internet-tools': '/internet-tools',
  'social-media': '/social-media-tools',
  'text-tools': '/text-tools',
  'video-tools': '/video-tools',
  'audio-tools': '/audio-tools',
  'game-tools': '/gaming-tools',
  video: '/video',
  audio: '/audio',
  linux: '/linux-macos',
  'non-eng': '/non-english',
  misc: '/misc',
  storage: '/storage',
  'dev-tools': '/developer-tools',
  'image-tools': '/image-tools'
}

export const excluded = [
  'readme.md',
  'single-page',
  'single-page.md',
  'feedback.md',
  'index.md',
  'sandbox.md',
  'startpage.md'
]

// Strip the URL scheme and a leading "www." so "https://www.pi-hole.net/x" and
// "pi-hole.net/x" compare the same way. Shared by the build-time index
// (constants.ts) and the client search box so they normalize identically.
export const stripSchemeAndWww = (value: string) =>
  value.replace(/^[a-z][a-z0-9+.-]*:\/\//, '').replace(/^www\./, '')

const TRACKING_QUERY_PARAMS = new Set([
  'fbclid',
  'gclid',
  'gbraid',
  'mc_cid',
  'mc_eid',
  'wbraid'
])

export function normalizeSearchUrl(value: string) {
  const stripped = stripSchemeAndWww(value)
  const hashIndex = stripped.indexOf('#')
  const withoutHash = hashIndex === -1 ? stripped : stripped.slice(0, hashIndex)
  const hash = hashIndex === -1 ? '' : stripped.slice(hashIndex + 1)
  const queryIndex = withoutHash.indexOf('?')

  if (queryIndex === -1) return hash ? `${withoutHash}#${hash}` : withoutHash

  const hostPath = withoutHash.slice(0, queryIndex)
  const params = new URLSearchParams(withoutHash.slice(queryIndex + 1))
  for (const key of [...params.keys()]) {
    if (key.startsWith('utm_') || TRACKING_QUERY_PARAMS.has(key)) {
      params.delete(key)
    }
  }

  const query = params.toString()
  return `${hostPath}${query ? `?${query}` : ''}${hash ? `#${hash}` : ''}`
}

const safeEnv = (key: string) =>
  typeof process !== 'undefined' ? process.env?.[key] : undefined

// Treat the common falsy spellings as "off", not just the exact string 'false'.
const isFalsy = (val?: string) =>
  ['false', '0', 'no', 'off'].includes((val ?? '').trim().toLowerCase())

if (isFalsy(safeEnv('FMHY_BUILD_NSFW'))) {
  meta.build.nsfw = false
}
if (isFalsy(safeEnv('FMHY_BUILD_API'))) {
  meta.build.api = false
}

const formatCommitRef = (commitRef: string) =>
  `<a href="https://github.com/fmhy/edit/commit/${commitRef}">${commitRef.slice(0, 8)}</a>`

const cfStart = safeEnv('CF_PAGES_COMMIT_SHA')
const commitStart = safeEnv('COMMIT_REF')

export const commitRef =
  safeEnv('CF_PAGES') && cfStart
    ? formatCommitRef(cfStart)
    : commitStart
      ? formatCommitRef(commitStart)
      : 'dev'

export const feedback = `<a href="/feedback" class="feedback-footer">用 ❤ 制作</a>`

export const socialLinks: DefaultTheme.SocialLink[] = [
  { icon: 'github', link: 'https://github.com/fmhy/edit' },
  { icon: 'discord', link: '/other/discord' },
  {
    icon: 'reddit',
    link: 'https://reddit.com/r/FREEMEDIAHECKYEAH'
  }
]

export const nav: DefaultTheme.NavItem[] = [
  { text: '📚 新手指南', link: '/beginners-guide' },
  { text: '📑 更新日志', link: '/posts/changelog-sites' },
  {
    text: '🛠️ 工具',
    items: [
      { text: '🔎 FMHY 搜索', link: '/posts/search' },
      { text: '🚀 起始页', link: '/startpage' },
      { text: '🇸 SearXNG', link: 'https://searx.fmhy.net/' },
      { text: '🛡️ SafeGuard', link: 'https://github.com/fmhy/FMHY-SafeGuard' },
      {
        text: '🔖 书签',
        link: 'https://github.com/mian196/fmhy-bookmarks-extension'
      },
      { text: '🖥️ 自托管', link: '/other/selfhosting' }
    ]
  },
  {
    text: '➕ 更多',
    items: [
      { text: '❓ 常见问题', link: '/other/FAQ' },
      { text: '🤝 参与贡献', link: '/other/contributing' },
      { text: '💬 反馈', link: '/feedback' },
      { text: '💾 备份', link: '/other/backups' },
      { text: '📖 盗版术语表', link: 'https://fluffle.cc/piracyglossary' },
      {
        text: '🕊️ SFW FMHY',
        link: 'https://fmhy.vencat.dev/other/backups#sfw-instances'
      },
      {
        text: '🏷️ FMHY 徽章',
        link: 'https://jmcrafter26.github.io/badges/cozy/?search=fmhy'
      },
      { text: '🎨 壁纸', link: '/other/wallpapers' },
      {
        text: '💡 寻找新站点',
        link: 'https://www.reddit.com/r/FREEMEDIAHECKYEAH/wiki/find-new-sites/'
      }
    ]
  }
]

export const sidebar: DefaultTheme.Sidebar | DefaultTheme.NavItemWithLink[] = [
  {
    text: '<span class="i-twemoji:books"></span> 新手指南',
    link: '/beginners-guide'
  },
  {
    text: '<span class="i-twemoji:newspaper"></span> 文章',
    link: '/posts'
  },
  {
    text: '<span class="i-twemoji:light-bulb"></span> 参与贡献',
    link: '/other/contributing'
  },
  {
    text: '维基',
    collapsed: false,
    items: [
      {
        text: '<span class="i-twemoji:name-badge"></span> 广告拦截 / 隐私',
        link: '/privacy'
      },
      {
        text: '<span class="i-twemoji:robot"></span> 人工智能',
        link: '/ai'
      },
      {
        text: '<span class="i-twemoji:television"></span> 电影 / 电视 / 动漫',
        link: '/video'
      },
      {
        text: '<span class="i-twemoji:musical-note"></span> 音乐 / 播客 / 电台',
        link: '/audio'
      },
      {
        text: '<span class="i-twemoji:video-game"></span> 游戏 / 模拟器',
        link: '/gaming'
      },
      {
        text: '<span class="i-twemoji:green-book"></span> 书籍 / 漫画 / 日漫',
        link: '/reading'
      },
      {
        text: '<span class="i-twemoji:floppy-disk"></span> 下载',
        link: '/downloading'
      },
      {
        text: '<span class="i-twemoji:cyclone"></span> 种子下载',
        link: '/torrenting'
      },
      {
        text: '<span class="i-twemoji:brain"></span> 教育',
        link: '/educational'
      },
      {
        text: '<span class="i-twemoji:mobile-phone"></span> Android / iOS',
        link: '/mobile'
      },
      {
        text: '<span class="i-twemoji:penguin"></span> Linux / macOS',
        link: '/linux-macos'
      },
      {
        text: '<span class="i-twemoji:globe-showing-asia-australia"></span> 非英语',
        link: '/non-english'
      },
      {
        text: '<span class="i-twemoji:file-folder"></span> 杂项',
        link: '/misc'
      }
    ]
  },
  {
    text: '工具',
    collapsed: false,
    items: [
      {
        text: '<span class="i-twemoji:laptop"></span> 系统工具',
        link: '/system-tools'
      },
      {
        text: '<span class="i-twemoji:card-file-box"></span> 文件工具',
        link: '/file-tools'
      },
      {
        text: '<span class="i-twemoji:paperclip"></span> 网络工具',
        link: '/internet-tools'
      },
      {
        text: '<span class="i-twemoji:left-speech-bubble"></span> 社交媒体工具',
        link: '/social-media-tools'
      },
      {
        text: '<span class="i-twemoji:memo"></span> 文本工具',
        link: '/text-tools'
      },
      {
        text: '<span class="i-twemoji:alien-monster"></span> 游戏工具',
        link: '/gaming-tools'
      },
      {
        text: '<span class="i-twemoji:camera"></span> 图片工具',
        link: '/image-tools'
      },
      {
        text: '<span class="i-twemoji:videocassette"></span> 视频工具',
        link: '/video-tools'
      },
      {
        text: '<span class="i-twemoji:speaker-high-volume"></span> 音频工具',
        link: '/audio#audio-tools'
      },
      {
        text: '<span class="i-twemoji:red-apple"></span> 教育工具',
        link: '/educational#educational-tools'
      },
      {
        text: '<span class="i-twemoji:man-technologist"></span> 开发者工具',
        link: '/developer-tools'
      }
    ]
  },
  {
    text: '更多',
    collapsed: true,
    items: [
      meta.build.nsfw
        ? {
            text: '<span class="i-twemoji:no-one-under-eighteen"></span> NSFW',
            link: 'https://rentry.org/NSFW-Checkpoint'
          }
        : {},
      {
        text: '<span class="i-twemoji:warning"></span> 不安全网站',
        link: '/unsafe'
      },
      {
        text: '<span class="i-twemoji:wastebasket"></span> 最近移除',
        link: '/recently-removed'
      },
      {
        text: '<span class="i-twemoji:package"></span> 存储',
        link: '/storage'
      }
    ]
  }
]
