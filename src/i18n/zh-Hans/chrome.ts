import type { chromeCopy as en } from '../en/chrome.ts'
import { TRIAL_DAYS } from '../../site.ts'

const trial = `${TRIAL_DAYS} 天免费试用`

export const chromeCopy: typeof en = {
  meta: {
    title: 'Devot：本地优先的 Markdown 笔记 App，适用于 Mac 和 iPhone',
    description: `Devot 是本地优先的 Mac 与 iPhone Markdown 笔记 App：端到端加密同步、在设备上按意思搜索、实时预览和插件。${trial}，之后一次买断。`,
    ogLocale: 'zh_CN',
    imageAlt:
      '柔和蓝色渐变上的 Devot 窗口：侧边栏里是笔记本、状态和标签，旁边是笔记列表和一篇打开的笔记。',
  },
  notFound: {
    title: 'Devot：找不到页面',
    description: 'devot.online 上没有这个地址的页面。',
    heading: '找不到页面',
    body: '链接可能已经过期，或者地址有拼写错误。',
    home: '前往首页',
  },
  chrome: {
    skipLink: '跳到正文',
    home: 'Devot 首页',
    navLabel: '主导航',
    menu: '菜单',
    pause: '暂停动画',
    language: { name: '简体中文' },
    nav: {
      write: '功能',
      cards: '更多功能',
      iphone: 'iPhone',
      localFirst: '本地优先',
      pricing: '价格',
      download: '下载',
      docs: '文档',
      blog: '博客',
      source: 'GitHub',
    },
    downloadNote: trial,
  },
}
