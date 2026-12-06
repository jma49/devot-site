import type { ComparePage, compareCopy as en } from '../en/compare.ts'
import type { DocBlock, DocPage, DocRun } from '../en/docs.ts'
import { IPHONE_OS, IPHONE_PRICE, LICENCE_PRICE, PLATFORM, TRIAL_DAYS } from '../../site.ts'

const CHECKED_NOV = '2026-11-17'
const CHECKED_NOV_LABEL = '事实核对于 2026 年 11 月 17 日'
const CHECKED_DEC = '2026-12-05'
const CHECKED_DEC_LABEL = '事实核对于 2026 年 12 月 5 日'

const text = (...runs: DocRun[]): DocBlock => ({ kind: 'text', runs })
const list = (...items: DocRun[][]): DocBlock => ({ kind: 'list', items })
const table = (other: string, rows: [string, string, string][]): DocBlock => ({
  kind: 'table',
  caption: `Devot 与 ${other} 对比`,
  head: ['', 'Devot', other],
  rows: rows.map((row) => row.map((cell) => [cell])),
})

const devot = {
  price: `${TRIAL_DAYS} 天免费试用，之后 Mac 版一次买断 ${LICENCE_PRICE}，或 iPhone 版一次买断 ${IPHONE_PRICE}；任一购买均可解锁双端`,
  sync: '已包含，端到端加密，经由你自己的 iCloud 或自部署中继同步',
  storage: '保存在设备本地数据库中，可选双向同步的 Markdown 文件夹镜像',
  platforms: `Mac（${PLATFORM.os}，Apple Silicon 或 Intel）与 iPhone（${IPHONE_OS}）`,
  account: '无需账户',
  source: '源码公开，遵循 FSL-1.1-MIT',
}

const sourcesSection = (
  page: {
    sources: ComparePage['sources']
  },
  readOn = '2026 年 11 月 17 日',
): DocPage['sections'][number] => ({
  id: 'sources',
  title: '信息来源',
  blocks: [
    text(
      `其他应用的事实均取自其官方页面或应用商店页面，核对于 ${readOn}；价格以美元计，不同地区可能有所差异。Devot 的相关事实均依据源码核对。`,
    ),
    list(...page.sources.map((source) => [source])),
  ],
})

const asked = (items: [string, string][]): DocPage['sections'][number] => ({
  id: 'questions',
  title: '常见问题',
  blocks: [
    {
      kind: 'faq',
      items: items.map(([question, answer]) => ({ question, answer: [answer] })),
    },
  ],
})

const moving: DocPage['sections'][number] = {
  id: 'move',
  title: '迁移你的笔记',
  blocks: [
    text(
      'Devot 支持导入单个 Markdown 文件、包含图片的 Markdown 文件夹、HTML、Notion 的 Markdown 导出包以及 Bear 的 TextBundle。各项导入细节见',
      { text: '导入与导出', href: '/docs/import-export' },
      '。导出功能始终可用，你想离开时也同样轻松。',
    ),
  ],
}

const obsidianSources = [
  { text: 'Obsidian 定价页面', href: 'https://obsidian.md/pricing' },
  { text: 'Obsidian 许可协议', href: 'https://obsidian.md/license' },
  { text: 'Obsidian 官网', href: 'https://obsidian.md/' },
  { text: 'Obsidian 下载与安装指南', href: 'https://obsidian.md/help/install' },
]

const obsidian: ComparePage = {
  slug: 'obsidian',
  other: 'Obsidian',
  title: 'Devot vs Obsidian：本地优先 Markdown 笔记应用对比 · Devot',
  description:
    'Mac 和 iPhone 上的 Obsidian 替代方案：对比一次买断价格、端到端加密同步、本地存储、平台支持与源码公开情况，每项事实均附官方来源。',
  heading: 'Devot 与 Obsidian 对比',
  intro:
    '如果你需要在 Windows、Linux 或 Android 上免费使用，或依赖庞大的社区插件生态，选 Obsidian。如果你想在 Mac 和 iPhone 上一次买断、内置端到端加密同步、原生 MCP 服务并公开源码，选 Devot。',
  summary: '全平台免费加付费同步，还是一次买断含加密同步。',
  checked: CHECKED_NOV,
  checkedLabel: CHECKED_NOV_LABEL,
  sources: obsidianSources,
  sections: [
    {
      id: 'glance',
      title: '核心对比',
      blocks: [
        table('Obsidian', [
          ['价格', devot.price, '个人与商业用途均免费'],
          [
            '同步',
            devot.sync,
            'Obsidian Sync 端到端加密同步：按年付每人每月 US$4，按月付每人每月 US$5',
          ],
          ['笔记存储位置', devot.storage, '设备本地文件夹中的纯文本 Markdown 文件'],
          ['支持平台', devot.platforms, 'Windows、macOS、Linux、Android、iPhone 与 iPad'],
          ['源代码', devot.source, '未公开'],
        ]),
      ],
    },
    {
      id: 'devot',
      title: '什么情况下适合选 Devot',
      blocks: [
        list(
          [
            '你不想为同步按月付费：Devot 通过你自己的 iCloud 或自部署中继实现端到端加密同步，不额外收费。',
          ],
          [
            '你使用 Claude Code、Codex 或其他 MCP 客户端：Devot 内置 MCP 服务，可按笔记本逐一决定是否允许 AI 工具读取。',
          ],
          ['你希望能够查阅源码或自行编译：从源码构建的版本包含全部功能。'],
          [
            '你日常使用 Mac 和 iPhone，希望拥有一款专为这两个平台打磨、带笔记状态、版本历史和快速搜索的应用。',
          ],
        ),
      ],
    },
    {
      id: 'other',
      title: '什么情况下适合选 Obsidian',
      blocks: [
        list(
          ['你使用 Windows、Linux 或 Android：Devot 仅支持 Mac 和 iPhone。'],
          ['你希望零成本使用且不需要官方同步，或已有其他文件夹同步方案。'],
          ['你重度依赖庞大的社区插件与主题生态；Devot 仅提供体量较小的沙箱化插件集。'],
        ),
      ],
    },
    moving,
    asked([
      [
        'Obsidian 是免费的吗？',
        'Obsidian 个人与商业用途均免费。Obsidian Sync 需单独订阅：按年付每人每月 US$4，按月付每人每月 US$5。Devot 已内置端到端加密同步，经由你自己的 iCloud 或自部署中继运行。',
      ],
      [
        'Obsidian 支持哪些 Devot 不支持的平台？',
        `Obsidian 支持 Windows、macOS、Linux、Android、iPhone 和 iPad。Devot 支持 Mac（${PLATFORM.os}，Apple Silicon 或 Intel）与 iPhone（${IPHONE_OS}）。`,
      ],
      [
        '可以把 Obsidian 笔记库迁移到 Devot 吗？',
        '可以。Devot 支持导入单个 Markdown 文件以及带图片的完整 Markdown 文件夹；同时导出始终可用，随时可以迁出。',
      ],
    ]),
    sourcesSection({ sources: obsidianSources }),
  ],
}

const bearSources = [
  {
    text: 'App Store 中的 Bear',
    href: 'https://apps.apple.com/us/app/bear-markdown-notes-journal/id1016366447',
  },
]

const bear: ComparePage = {
  slug: 'bear',
  other: 'Bear',
  title: 'Devot vs Bear：一次买断的 Mac 与 iPhone Markdown 笔记 · Devot',
  description:
    '无需订阅的 Bear 替代方案：对比一次买断与订阅价格、iCloud 与端到端加密同步、平台支持及导出格式，每项事实均附官方来源。',
  heading: 'Devot 与 Bear 对比',
  intro:
    '如果你需要 Apple Watch、Apple Vision Pro 支持，或导出为 DocX 和 ePub，选 Bear。如果你更希望一次买断、享受端到端加密同步、内置 MCP 服务和公开源码，选 Devot。',
  summary: '订阅制同步，还是一次买断含端到端加密同步。',
  checked: CHECKED_NOV,
  checkedLabel: CHECKED_NOV_LABEL,
  sources: bearSources,
  sections: [
    {
      id: 'glance',
      title: '核心对比',
      blocks: [
        table('Bear', [
          ['价格', devot.price, '应用免费；Bear Pro 每月 US$2.99 或每年 US$29.99'],
          ['同步', devot.sync, '需订阅 Bear Pro，通过 iCloud 在 iPhone、iPad 与 Mac 间同步'],
          ['加密', '同步全程端到端加密', '订阅 Bear Pro 后可为单篇笔记设置密码锁定'],
          ['支持平台', devot.platforms, 'Mac、iPhone 与 iPad'],
          ['账户', devot.account, '无需账户'],
        ]),
      ],
    },
    {
      id: 'devot',
      title: '什么情况下适合选 Devot',
      blocks: [
        list(
          ['你更喜欢一次买断，而不是每年续费订阅。'],
          ['你希望所有同步笔记都经过端到端加密，或使用自部署中继而不是仅依赖 iCloud。'],
          ['你通过 MCP 使用 AI 工具：Devot 内置 MCP 服务，可按笔记本粒度控制访问权限。'],
          ['你希望查阅应用源码，或自行从源码构建。'],
        ),
      ],
    },
    {
      id: 'other',
      title: '什么情况下适合选 Bear',
      blocks: [
        list(
          ['你希望在 Apple Watch 或 Apple Vision Pro 上也能使用笔记。'],
          ['你需要导出为 DocX 或 ePub 等格式。'],
          ['你只需在单台设备上免费使用，不需要跨设备同步。'],
        ),
      ],
    },
    moving,
    asked([
      [
        '两者的价格有什么区别？',
        `Devot 为 ${devot.price}。Bear 应用本身免费，Bear Pro 订阅为每月 US$2.99 或每年 US$29.99，跨设备同步需要 Bear Pro。`,
      ],
      [
        '同步和加密方式有什么不同？',
        'Devot 的同步全程端到端加密，经由你自己的 iCloud 或自部署中继传输。Bear 订阅 Bear Pro 后通过 iCloud 在 iPhone、iPad 和 Mac 间同步，并支持为单篇笔记设密码锁定。',
      ],
      [
        '什么时候 Bear 更适合我？',
        '当你需要 Apple Watch 或 Apple Vision Pro 支持、需要导出 DocX 或 ePub，或者只打算在单台设备上免费使用且不需同步时。',
      ],
    ]),
    sourcesSection({ sources: bearSources }),
  ],
}

const appleNotesSources = [
  { text: 'Mac 版“备忘录”使用手册', href: 'https://support.apple.com/guide/notes/welcome/mac' },
  {
    text: '在 Mac 上导入、导出和打印备忘录',
    href: 'https://support.apple.com/guide/notes/import-export-and-print-notes-not201900c07/mac',
  },
]

const appleNotes: ComparePage = {
  slug: 'apple-notes',
  other: 'Apple Notes',
  title: 'Devot vs Apple Notes：纯 Markdown 笔记还是系统备忘录 · Devot',
  description:
    '适合重度 Markdown 用户的苹果备忘录替代方案：对比原生 Markdown 存储、端到端加密同步、价格与适用场景，每项事实均附苹果官方来源。',
  heading: 'Devot 与 Apple Notes 对比',
  intro:
    '如果你想要每台 Mac 和 iPhone 自带的免费备忘录，且常用手绘涂鸦，选 Apple Notes。如果你希望笔记以 Markdown 原生保存，并拥有状态管理、版本历史和端到端加密同步，选 Devot。',
  summary: '系统自带免费好用，还是 Markdown 优先、掌控力更强。',
  checked: CHECKED_NOV,
  checkedLabel: CHECKED_NOV_LABEL,
  sources: appleNotesSources,
  sections: [
    {
      id: 'glance',
      title: '核心对比',
      blocks: [
        table('Apple Notes', [
          ['价格', devot.price, '免费，内置于 Mac、iPhone 与 iPad'],
          [
            'Markdown',
            '直接以 Markdown 书写与保存，附带实时预览',
            '支持导入 Markdown 文件，并可将备忘录导出或拷贝为 Markdown',
          ],
          ['同步', devot.sync, '通过 iCloud 或其他账户（如 Google）同步'],
          ['支持平台', devot.platforms, 'Mac、iPhone 与 iPad'],
          ['源代码', devot.source, '未公开'],
        ]),
      ],
    },
    {
      id: 'devot',
      title: '什么情况下适合选 Devot',
      blocks: [
        list(
          ['你习惯用 Markdown 写作，希望它原生就是 Markdown，而不是在导入导出时反复转换。'],
          ['你打算长期沉淀笔记：需要嵌套笔记本、标签、笔记状态、版本历史和带语法的精准搜索。'],
          ['你希望通过 MCP 让 AI 工具只读取指定的笔记本，而不是全部内容。'],
          ['你希望同步在设计上默认就是端到端加密的。'],
        ),
      ],
    },
    {
      id: 'other',
      title: '什么情况下适合选 Apple Notes',
      blocks: [
        list(
          ['你需要零成本、开箱即用且每台苹果设备都自带的随手记工具。'],
          ['你经常需要在笔记中直接手绘涂鸦。'],
        ),
      ],
    },
    moving,
    asked([
      [
        'Apple Notes 需要付费吗？',
        `不需要，它免费内置于 Mac、iPhone 和 iPad 中。Devot 为 ${devot.price}。`,
      ],
      [
        '两者都用 Markdown 保存笔记吗？',
        'Devot 直接以 Markdown 书写并保存笔记，提供实时预览。Apple Notes 支持导入 Markdown 文件，也可以将备忘录导出或拷贝为 Markdown。',
      ],
      [
        '两者的同步方式有何区别？',
        'Devot 通过你自己的 iCloud 或自部署中继进行端到端加密同步。Apple Notes 则通过 iCloud 或其他账户（如 Google）同步。',
      ],
    ]),
    sourcesSection({ sources: appleNotesSources }),
  ],
}

const notionSources = [{ text: 'Notion 定价页面', href: 'https://www.notion.com/pricing' }]

const notion: ComparePage = {
  slug: 'notion',
  other: 'Notion',
  title: 'Devot vs Notion：本地优先笔记还是云端协作空间 · Devot',
  description:
    '注重隐私与离线的 Notion 替代方案：对比本地存储与云端账户、离线体验、一次买断与按席位订阅价格，每项事实均附官方来源。',
  heading: 'Devot 与 Notion 对比',
  intro:
    '如果你需要团队共享页面，或在 Windows、Android 与网页端搭建数据库，选 Notion。如果你的笔记属于个人、希望留在自己设备上且更愿意一次买断，选 Devot。',
  summary: '团队共享的云端工作区，还是留在设备上的私密笔记。',
  checked: CHECKED_NOV,
  checkedLabel: CHECKED_NOV_LABEL,
  sources: notionSources,
  sections: [
    {
      id: 'glance',
      title: '核心对比',
      blocks: [
        table('Notion', [
          ['价格', devot.price, '提供免费版；Plus 版每人每月 US$10'],
          ['笔记存储位置', devot.storage, '注册账户后存放在你的 Notion 云端工作区'],
          ['离线使用', '所有功能均可离线使用', '桌面端与移动端应用支持离线使用'],
          ['格式', 'Markdown', '页面与数据库，支持导出为 Markdown'],
          ['账户', devot.account, '需要注册账户后开始使用'],
        ]),
      ],
    },
    {
      id: 'devot',
      title: '什么情况下适合选 Devot',
      blocks: [
        list(
          ['这些是你的个人笔记，你希望它们留在自己的设备上，而不是云端工作区里。'],
          [
            '你也希望直接操作本地 Markdown 文件：镜像文件夹会把每篇笔记保持为独立文件，方便配合 Git 或其他编辑器使用。',
          ],
          ['你希望一次买断，而不是按席位每月订阅。'],
          ['你希望在 Mac 上通过 MCP 只向 AI 工具开放选定的笔记本。'],
        ),
      ],
    },
    {
      id: 'other',
      title: '什么情况下适合选 Notion',
      blocks: [
        list(
          ['你需要与团队在同一页面里协作。'],
          [
            '你需要带多视图与关联关系的数据库；Devot 的 Note Query 插件可按标签、状态和日期列出笔记，但并非数据库。',
          ],
          ['你需要在 Windows、Android 或网页端使用。'],
        ),
      ],
    },
    moving,
    asked([
      [
        '两者的笔记分别存放在哪里？',
        'Devot 将笔记存放在设备本地数据库中，可选双向同步的 Markdown 文件夹镜像，且无需账户。Notion 则在注册登录后将页面存放在云端工作区中。',
      ],
      [
        'Notion 的价格是多少？',
        `Notion 提供免费版，Plus 版为每人每月 US$10。Devot 为 ${devot.price}。`,
      ],
      [
        '什么时候 Notion 更适合我？',
        '当你需要与团队协作共享页面、搭建带视图和关联的数据库，或者需要使用 Windows、Android 或网页端时。Devot 的 Note Query 插件可按标签、状态和日期筛选笔记，但不是数据库。',
      ],
    ]),
    sourcesSection({ sources: notionSources }),
  ],
}

const logseqSources = [
  { text: 'Logseq GitHub 仓库', href: 'https://github.com/logseq/logseq' },
  {
    text: 'App Store 中的 Logseq',
    href: 'https://apps.apple.com/us/app/logseq/id1601013908',
  },
]

const logseq: ComparePage = {
  slug: 'logseq',
  other: 'Logseq',
  title: 'Devot vs Logseq：文档型 Markdown 笔记与大纲工具对比 · Devot',
  description:
    'Mac 和 iPhone 上的 Logseq 替代方案：对比价格、同步方案、文件格式、支持平台与开源许可，每项事实均附官方来源。',
  heading: 'Devot 与 Logseq 对比',
  intro:
    '如果你想要一款免费开源、支持 Org-mode、白板和 PDF 批注且覆盖 Windows、Linux 与 Android 的大纲笔记工具，选 Logseq。如果你更偏好 Mac 和 iPhone 上的文档型 Markdown 笔记、开箱即用的端到端加密同步与内置 MCP 服务，选 Devot。',
  summary: '全平台开源大纲工具，还是开箱即用加密同步的文档型笔记。',
  checked: CHECKED_DEC,
  checkedLabel: CHECKED_DEC_LABEL,
  sources: logseqSources,
  sections: [
    {
      id: 'glance',
      title: '核心对比',
      blocks: [
        table('Logseq', [
          ['价格', devot.price, '免费'],
          ['同步', devot.sync, '基于本地文件；带实时同步（RTC）的数据库版处于 alpha 阶段'],
          ['笔记存储位置', devot.storage, '本地纯文本 Markdown 与 Org-mode 文件'],
          ['支持平台', devot.platforms, 'macOS、Windows、Linux、iOS 与 Android'],
          ['源代码', devot.source, '开源，遵循 AGPL-3.0'],
        ]),
      ],
    },
    {
      id: 'devot',
      title: '什么情况下适合选 Devot',
      blocks: [
        list(
          [
            '比起大纲块式编辑，你更喜欢以整篇文档为核心的 Markdown 写作、实时预览、状态与版本历史。',
          ],
          [
            '你希望开箱即用端到端加密同步，经由你自己的 iCloud 或自部署中继在 Mac 与 iPhone 间同步。',
          ],
          ['你使用 Claude Code、Codex 或其他 MCP 客户端，需要内置的按笔记本 AI 权限控制。'],
          ['你专注使用 Mac 和 iPhone，并希望按需开启双向 Markdown 文件夹镜像。'],
        ),
      ],
    },
    {
      id: 'other',
      title: '什么情况下适合选 Logseq',
      blocks: [
        list(
          [
            '你偏好基于本地 Markdown 或 Org-mode 文件的大纲工具，并需要反向链接、查询、白板、PDF 批注、任务、间隔重复（SRS）或 Zotero 集成。',
          ],
          ['你希望使用免费且采用 AGPL-3.0 开源许可的应用。'],
          ['你同时或主要使用 Windows、Linux 或 Android。'],
        ),
      ],
    },
    moving,
    asked([
      [
        'Logseq 是免费开源的吗？',
        `是的，Logseq 免费且以 AGPL-3.0 协议开源。Devot 为 ${devot.price}，源码以 FSL-1.1-MIT 公开。`,
      ],
      [
        'Devot 和 Logseq 在文件与格式上有什么区别？',
        'Logseq 是一款构建在本地纯文本 Markdown 与 Org-mode 文件之上的大纲笔记工具。Devot 则以 Markdown 文档形式将笔记保存在本地数据库中，并可选双向同步的 Markdown 文件夹镜像。',
      ],
      [
        '什么时候 Logseq 更适合我？',
        '当你需要大纲式写作、Org-mode、白板、查询、PDF 批注、任务、间隔重复（SRS）或 Zotero 集成，或者需要在 Windows、Linux、Android 上使用时。',
      ],
    ]),
    sourcesSection({ sources: logseqSources }, '2026 年 12 月 5 日'),
  ],
}

const craftSources = [
  { text: 'Craft 定价页面', href: 'https://www.craft.do/pricing' },
  { text: 'Craft 下载页面', href: 'https://www.craft.do/download' },
]

const craft: ComparePage = {
  slug: 'craft',
  other: 'Craft',
  title: 'Devot vs Craft：一次买断本地 Markdown 还是云端文档 · Devot',
  description:
    '无需订阅的 Craft 替代方案：对比一次买断与订阅价格、同步与离线编辑、导出格式与多平台支持，每项事实均附官方来源。',
  heading: 'Devot 与 Craft 对比',
  intro:
    '如果你需要在 Windows、Android、iPad、visionOS 或网页端使用文档，并看重团队/家庭套餐与内置 AI 模型，选 Craft。如果你希望一次买断本地 Markdown 笔记、无需账户并公开源码，选 Devot。',
  summary: '全平台云端文档订阅，还是一次买断的本地 Markdown。',
  checked: CHECKED_DEC,
  checkedLabel: CHECKED_DEC_LABEL,
  sources: craftSources,
  sections: [
    {
      id: 'glance',
      title: '核心对比',
      blocks: [
        table('Craft', [
          [
            '价格',
            devot.price,
            'Starter 免费（1,500 块、1 GB、7 天历史）；Plus 订阅无限制；Team 每人每月 US$5（至少 3 人）；Family 每月 US$9（最多 6 个账户）',
          ],
          ['同步', devot.sync, '实时同步，支持离线访问与编辑'],
          ['导出', 'Markdown、HTML 与 PDF，另支持双向 Markdown 镜像', 'PDF、Markdown、docx 与 PNG'],
          ['支持平台', devot.platforms, 'macOS、Windows、iOS、iPadOS、Android、visionOS 与网页端'],
          ['账户', devot.account, '需要 Craft 账户（提供 Team 与 Family 方案）'],
        ]),
      ],
    },
    {
      id: 'devot',
      title: '什么情况下适合选 Devot',
      blocks: [
        list(
          ['你希望一次买断而不是持续订阅，且没有块数或存储容量上限。'],
          [
            '你希望笔记以 Markdown 留在本地、无需注册账户，并通过自己的 iCloud 或中继端到端加密同步。',
          ],
          ['你在 Mac 上使用 Claude Code、Codex 或其他 MCP 客户端，希望按笔记本授权 AI 读取。'],
          ['你重视源码以 FSL-1.1-MIT 公开。'],
        ),
      ],
    },
    {
      id: 'other',
      title: '什么情况下适合选 Craft',
      blocks: [
        list(
          ['你需要在 Windows、iPadOS、Android、visionOS 或网页端使用。'],
          ['你需要 Team 或 Family 多人方案，或只需要 1,500 块与 1 GB 内的免费 Starter 版。'],
          ['你需要内置 AI 模型，或需要导出为 docx 与 PNG。'],
        ),
      ],
    },
    moving,
    asked([
      [
        'Devot 和 Craft 的价格如何对比？',
        `Craft 提供免费 Starter 版（1,500 块、1 GB、7 天版本历史）、无限制且含 30 天版本历史的 Plus 订阅、每人每月 US$5 的 Team 方案（至少 3 人）以及每月 US$9 的 Family 方案（最多 6 个账户）。Devot 为 ${devot.price}。`,
      ],
      [
        '两者都支持离线使用吗？',
        '是的。Devot 无需账户即可在本地完全离线使用。Craft 在提供实时同步的同时，也支持离线访问与编辑。',
      ],
      [
        '什么时候 Craft 更适合我？',
        '当你需要 Windows、iPadOS、Android、visionOS 或网页端支持、Team 或 Family 套餐、内置 AI 模型，或者需要导出 docx 与 PNG 时。',
      ],
    ]),
    sourcesSection({ sources: craftSources }, '2026 年 12 月 5 日'),
  ],
}

const typoraSources = [{ text: 'Typora 官网', href: 'https://typora.io/' }]

const typora: ComparePage = {
  slug: 'typora',
  other: 'Typora',
  title: 'Devot vs Typora：Markdown 笔记库还是文件编辑器 · Devot',
  description:
    '支持 Mac 与 iPhone 的 Typora 替代方案：对比一次买断价格、加密同步、笔记整理能力、导出格式与平台，每项事实均附官方来源。',
  heading: 'Devot 与 Typora 对比',
  intro:
    '如果你想要一款支持 Windows、Linux 和 Mac 的买断制 Markdown 文件编辑器，并需要导出 docx、LaTeX 或 Epub，选 Typora。如果你想在 Mac 和 iPhone 上管理整个笔记库，自带标签、状态、端到端加密同步和 MCP 服务，选 Devot。',
  summary: '专注桌面端的文件编辑器，还是带加密同步的双端笔记库。',
  checked: CHECKED_DEC,
  checkedLabel: CHECKED_DEC_LABEL,
  sources: typoraSources,
  sections: [
    {
      id: 'glance',
      title: '核心对比',
      blocks: [
        table('Typora', [
          ['价格', devot.price, '15 天免费试用，之后一次买断 US$14.99（不含税），最多 3 台设备'],
          ['同步', devot.sync, '将文件夹放入 Dropbox 或 iCloud 等同步服务中'],
          ['笔记存储位置', devot.storage, '设备本地文件夹树中的 Markdown 文件'],
          ['导出', 'Markdown、HTML 与 PDF', 'PDF、docx、OpenOffice、LaTeX、MediaWiki 与 Epub'],
          ['支持平台', devot.platforms, 'macOS、Windows（64 位、32 位、ARM）与 Linux'],
        ]),
      ],
    },
    {
      id: 'devot',
      title: '什么情况下适合选 Devot',
      blocks: [
        list(
          ['你希望在 Mac 和 iPhone 上都能随时读写笔记，并自带端到端加密同步。'],
          [
            '你需要完整的笔记库管理——嵌套笔记本、标签、状态、版本历史、已保存搜索和反向链接，而不只是文件夹树。',
          ],
          ['你使用 Claude Code、Codex 或其他 MCP 客户端，需要内置的按笔记本 AI 授权。'],
          ['你重视源码以 FSL-1.1-MIT 公开。'],
        ),
      ],
    },
    {
      id: 'other',
      title: '什么情况下适合选 Typora',
      blocks: [
        list(
          ['你只需要桌面端编辑器，且更看重更低的买断价（US$14.99 不含税，最多 3 台设备）。'],
          ['你使用 Windows 或 Linux，或习惯直接在文件夹树中编辑 Markdown 文件并自定义 CSS 主题。'],
          ['你需要导出为 docx、OpenOffice、LaTeX、MediaWiki 或 Epub。'],
        ),
      ],
    },
    moving,
    asked([
      [
        '两者的一次买断价格有什么区别？',
        `Typora 提供 15 天免费试用，之后一次买断 US$14.99（不含税），最多用于 3 台设备。Devot 为 ${devot.price}。`,
      ],
      [
        'Typora 有 iPhone 版或内置同步吗？',
        'Typora 支持 macOS、Windows 和 Linux，同步需要将文件夹放入 Dropbox 或 iCloud 等服务中。Devot 同时支持 Mac 和 iPhone，并内置经由你自己的 iCloud 或自部署中继的端到端加密同步。',
      ],
      [
        '什么时候 Typora 更适合我？',
        '当你只需要桌面端 Markdown 文件编辑器（支持 Windows、Linux 或 Mac）、看重 US$14.99 买断价、自定义 CSS 主题，或需要导出为 docx、OpenOffice、LaTeX、MediaWiki 或 Epub 时。',
      ],
    ]),
    sourcesSection({ sources: typoraSources }, '2026 年 12 月 5 日'),
  ],
}

const upnoteSources = [
  { text: 'UpNote 官网', href: 'https://getupnote.com/' },
  {
    text: 'App Store 中的 UpNote',
    href: 'https://apps.apple.com/us/app/upnote-notes-diary-journal/id1389634515',
  },
]

const upnote: ComparePage = {
  slug: 'upnote',
  other: 'UpNote',
  title: 'Devot vs UpNote：本地优先加密还是全平台同步 · Devot',
  description:
    '无需账户的 UpNote 替代方案：对比一次买断价格、端到端加密同步、本地 Markdown 镜像、平台支持与源码，每项事实均附官方来源。',
  heading: 'Devot 与 UpNote 对比',
  intro:
    '如果你需要在 Windows、Linux、Android、Mac 和 iPhone 间同步笔记，或需要浏览器网页剪藏、Evernote 与 Simplenote 导入，选 UpNote。如果你希望无需账户、端到端加密同步、双向 Markdown 镜像和公开源码，选 Devot。',
  summary: '账号制全平台同步，还是无需账户的本地优先加密笔记。',
  checked: CHECKED_DEC,
  checkedLabel: CHECKED_DEC_LABEL,
  sources: upnoteSources,
  sections: [
    {
      id: 'glance',
      title: '核心对比',
      blocks: [
        table('UpNote', [
          ['价格', devot.price, '50 篇笔记内免费；Premium 每月 US$1.99 或永久买断 US$39.99'],
          ['同步', devot.sync, '登录 UpNote 账户后跨设备自动同步，支持离线使用'],
          ['账户', devot.account, '需登录 UpNote 账户以同步 Premium'],
          ['支持平台', devot.platforms, 'Mac、Windows、Linux、iOS 与 Android'],
          ['源代码', devot.source, '未公开'],
        ]),
      ],
    },
    {
      id: 'devot',
      title: '什么情况下适合选 Devot',
      blocks: [
        list(
          ['你希望完全无需注册账户，通过自己的 iCloud 或自部署中继实现端到端加密同步。'],
          [
            '你希望磁盘上始终有一份双向同步的 Markdown 文件夹，便于配合 Git、grep 或其他编辑器使用。',
          ],
          ['你使用 Claude Code、Codex 或其他 MCP 客户端，需要按笔记本控制 AI 访问。'],
          ['你重视源码以 FSL-1.1-MIT 公开，且买断价格低于 UpNote 永久版。'],
        ),
      ],
    },
    {
      id: 'other',
      title: '什么情况下适合选 UpNote',
      blocks: [
        list(
          ['你除了 Mac 或 iPhone 外，还使用 Windows、Linux 或 Android。'],
          [
            '你需要 Chrome、Safari 或 Firefox 网页剪藏插件，或直接从 Evernote、Apple Notes、Bear、Simplenote 导入。',
          ],
          ['你需要用密码锁定笔记，或只需免费记录 50 篇以内的笔记。'],
        ),
      ],
    },
    moving,
    asked([
      [
        'Devot 和 UpNote 的价格如何对比？',
        `UpNote 可免费记录最多 50 篇笔记，Premium 为每月 US$1.99 或永久买断 US$39.99（在 iOS、Android 或 Mac 应用内购买）。Devot 为 ${devot.price}。`,
      ],
      [
        '两者同步都需要注册账户吗？',
        'UpNote 需要登录 UpNote 账户才能跨设备同步 Premium。Devot 无需任何账户，直接经由你自己的 iCloud 或自部署中继进行端到端加密同步。',
      ],
      [
        '什么时候 UpNote 更适合我？',
        '当你需要 Windows、Linux 或 Android 支持、Chrome/Safari/Firefox 网页剪藏、密码锁、直接导入 Evernote 或 Simplenote，或只需免费使用 50 篇笔记以内时。',
      ],
    ]),
    sourcesSection({ sources: upnoteSources }, '2026 年 12 月 5 日'),
  ],
}

export const compareCopy: typeof en = {
  compare: {
    index: {
      title: 'Devot 与主流笔记应用对比：Obsidian、Bear、Notion 等',
      description:
        'Devot 与 Obsidian、Bear、Apple Notes、Notion、Logseq、Craft、Typora、UpNote 全面对比：一次买断价格、端到端加密同步、本地优先与平台支持，每项事实均附来源。',
      heading: '应用对比',
      intro:
        '将 Devot 与其他主流笔记应用放在一起客观对比：各自擅长什么，每项事实均来自官方公开信息。',
      listLabel: '对比列表',
    },
    allComparisons: '全部对比',
    pages: [obsidian, bear, appleNotes, notion, logseq, craft, typora, upnote],
  },
}
