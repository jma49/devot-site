import type { DocBlock, DocPage, DocRun, DocSection, docsCopy as en } from '../en/docs.ts'
import { REPO_URL, TRIAL_DAYS } from '../../site.ts'

const text = (...runs: DocRun[]): DocBlock => ({ kind: 'text', runs })
const list = (...items: DocRun[][]): DocBlock => ({ kind: 'list', items })
const steps = (...items: DocRun[][]): DocBlock => ({ kind: 'list', ordered: true, items })
const blob = (path: string) => `${REPO_URL}/blob/main/${path}`
const faq = (...items: [question: string, ...answer: DocRun[]][]): DocSection => ({
  id: 'questions',
  title: '常见问题',
  blocks: [
    {
      kind: 'faq',
      items: items.map(([question, ...answer]) => ({ question, answer })),
    },
  ],
})

const APP = '/Applications/Devot.app/Contents/MacOS/devot'

const aiTools: DocPage = {
  slug: 'ai-tools',
  title: 'Devot：连接 Claude Code、Codex 与其他 MCP 客户端',
  description:
    '通过本地 MCP 服务让 Claude Code、Codex 和 Claude Desktop 搜索、阅读和编辑你的 Devot Markdown 笔记，仅限你授权的笔记本。',
  heading: 'AI 工具与 MCP',
  intro:
    '可以。Devot 内置 MCP 服务，Claude Code、Codex、Claude Desktop 及其他 MCP 客户端可以搜索、阅读、新建和编辑你的笔记——仅限本台 Mac，且仅限你允许访问的笔记本。在“设置 > 集成”中选择“连接”，然后重启客户端即可。',
  summary: '通过 MCP 将 Claude Code、Codex 或 Claude Desktop 连接到你的笔记。',
  sections: [
    {
      id: 'access',
      title: '选择 AI 可以看到什么',
      blocks: [
        text(
          '只有开启了“允许 AI 访问”的笔记本才对客户端可见。在侧边栏右键点击笔记本并选择“允许 AI 访问”，开启后笔记本旁会出现星标。子笔记本需要单独开启开关。',
        ),
        text(
          '废纸篓中的笔记以及未归属任何笔记本的笔记永远不可见。在“设置 > 集成 > AI 工具”中，你可以完全关闭 AI 工具，或将其限制为“只读”。',
        ),
      ],
    },
    {
      id: 'connect',
      title: '连接客户端',
      blocks: [
        steps(
          ['先将 Devot 安装到“应用程序”文件夹中。从磁盘映像直接运行时无法使用一键连接。'],
          ['打开“设置 > 集成”，为 Claude Code、Codex 或 Claude Desktop 点击“连接”。'],
          [
            '核对 Devot 展示的目标文件与写入内容后确认。Devot 会保留文件里的其他配置并在同目录留一份备份；访问令牌保存在你的系统钥匙串中。',
          ],
          ['重启对应的客户端。'],
        ),
        text(
          '无需额外安装任何组件：客户端直接调用 Devot 应用内置的轻量桥接程序，仅与本台 Mac 上运行的 Devot 通信。',
        ),
      ],
    },
    {
      id: 'by-hand',
      title: '手动配置',
      blocks: [
        text(
          '在设置中“客户端”卡片底部的“手动配置”里，可以查看上述客户端及其他 MCP 客户端的配置方式。默认安装路径下，Claude Code 的命令为：',
        ),
        {
          kind: 'code',
          label: 'Claude Code 终端配置命令',
          lines: [`claude mcp add --scope user devot -- ${APP} --cli mcp`],
        },
        text('Codex 则在 ', { code: '~/.codex/config.toml' }, ' 中添加：'),
        {
          kind: 'code',
          label: 'Codex 配置片段',
          lines: ['[mcp_servers.devot]', `command = "${APP}"`, 'args = ["--cli", "mcp"]'],
        },
      ],
    },
    {
      id: 'tools',
      title: '客户端可以调用哪些工具',
      blocks: [
        list(
          [{ code: 'list_notebooks' }, '：列出其可见的笔记本'],
          [{ code: 'search_notes' }, '：全文搜索并返回匹配片段'],
          [{ code: 'read_note' }, '：读取笔记的 Markdown 正文与元数据'],
          [{ code: 'list_tags' }, '：列出所有标签'],
          [{ code: 'create_note' }, '：在已授权的笔记本中新建笔记'],
          [{ code: 'update_note' }, '：修改标题、全文或指定段落，以及所属笔记本、标签和状态'],
          [{ code: 'append_to_note' }, '：在笔记或指定章节的开头或末尾追加内容'],
          [{ code: 'trash_note' }, '：将笔记移入废纸篓'],
          [{ code: 'create_notebook' }, '：新建一个默认开启“允许 AI 访问”的笔记本'],
        ),
        text(
          '编辑会直接生效。每次修改前，Devot 都会在“版本历史”中保存修改前的状态，方便你随时恢复。如果你正打开这篇笔记，变更会即时合并进来，不会移动你的光标位置。',
        ),
      ],
    },
    {
      id: 'background',
      title: '当 Devot 未打开时',
      blocks: [
        text(
          '如果客户端发起请求时 Devot 处于关闭状态，Devot 会在后台静默启动（不弹窗口，仅在菜单栏显示图标），并在连续 10 分钟无请求后自动退出。如果在“设置 > 集成 > AI 工具”中关闭“后台启动”，客户端会收到明确提示，直到你手动打开 Devot。',
        ),
        text(
          '客户端能访问和不能访问的内容详见',
          { text: 'AI 工具隐私说明', href: '/mcp-privacy' },
          '。',
        ),
      ],
    },
    faq(
      [
        '哪些 AI 客户端可以连接 Devot？',
        'Claude Code、Codex 和 Claude Desktop 在“设置 > 集成”中一键连接。其他 MCP 客户端按“手动配置”里的配置接入即可。',
      ],
      [
        'AI 客户端能看到我所有的笔记吗？',
        '不能。客户端只能看到开启了“允许 AI 访问”的笔记本，永远看不到废纸篓和未归属任何笔记本的笔记；设为“只读”后它也无法编辑。',
      ],
      [
        'AI 客户端改过的笔记可以撤销吗？',
        '可以。每次编辑前，Devot 都会在“版本历史”中保存笔记原来的样子，方便你恢复。客户端移到废纸篓的笔记会一直留在那里，直到你清空废纸篓。',
      ],
      [
        'Devot 需要保持打开吗？',
        '不需要。客户端发起请求时如果 Devot 没有打开，它会在后台启动，并在连续 10 分钟无请求后自动退出。',
      ],
    ),
  ],
}

const sync: DocPage = {
  slug: 'sync',
  title: 'Devot：无需账户的端到端加密同步指南',
  description:
    '通过你自己的 iCloud 或自部署中继，在 Mac 与 iPhone 间端到端加密同步 Devot 笔记，无需 Devot 账户，中继支持免费 Cloudflare 账户或自建 Node 服务。',
  heading: '端到端加密同步',
  intro:
    'Devot 在 Mac 与 iPhone 之间端到端加密同步笔记，可以走你自己的 iCloud，也可以走你自行部署的中继——运行在无需付费套餐的 Cloudflare 账户或你自己的服务器上。同步已包含在许可证中，没有 Devot 账户，也没有 Devot 服务器。',
  summary: '经由自部署中继，在设备间进行端到端加密同步。',
  sections: [
    {
      id: 'how',
      title: '工作原理',
      blocks: [
        text(
          '中继只负责保存每篇笔记、笔记本、标签和图片的最新加密状态，并在内容变化时通知你的其他设备。它从不解密，也不负责合并：所有内容都在你的设备上用中继无法接触的保管库密钥加密封装。',
        ),
      ],
    },
    {
      id: 'relay',
      title: '部署中继',
      blocks: [
        text(
          '中继代码就在 Devot 的仓库里。你可以将其部署到自己的 Cloudflare 账户（无需付费套餐），或用 Node 在 TLS 代理后自行运行。具体步骤见',
          { text: '中继部署指南', href: blob('docs/sync-relay.md') },
          '。',
        ),
      ],
    },
    {
      id: 'devices',
      title: '添加设备',
      blocks: [
        text(
          '第一台设备创建保管库时会显示一份恢复密钥。添加新设备时，已同步设备会生成有效期 10 分钟的一次性配对码（提供文本和二维码）；若身边没有其他设备，也可以用恢复密钥加入。',
        ),
        text('同一 Apple ID 下的设备通过 iCloud 钥匙串获得保管库密钥；其他情况用配对码连接设备。'),
        text('请妥善保管恢复密钥：在没有其他已同步设备时，它是配合中继地址访问保管库的唯一凭证。'),
      ],
    },
    faq(
      [
        'Devot 同步是端到端加密的吗？',
        '是的。每篇笔记、笔记本、标签和图片在离开你的设备前都会加密封装，所用的保管库密钥中继永远接触不到。',
      ],
      [
        'Devot 会保存我笔记的副本吗？',
        '不会。没有 Devot 账户，也没有 Devot 托管的同步服务器。同步只经过你自己的 iCloud 或你运行的中继。',
      ],
      [
        '同步要额外付费吗？',
        `不用。${TRIAL_DAYS} 天试用和许可证都包含同步，中继运行在无需付费套餐的 Cloudflare 上。`,
      ],
      [
        '如果所有设备都丢了怎么办？',
        '在新设备上安装 Devot，用恢复密钥加入保管库；如果通过中继同步，还需要中继地址。',
      ],
    ),
  ],
}

const mirror: DocPage = {
  slug: 'markdown-mirror',
  title: 'Devot：Markdown 文件夹双向镜像指南',
  description:
    '让本地文件夹中的 Markdown 文件与每篇 Devot 笔记保持同步，方便 Git、grep 与其他编辑器读取，并可将外部修改自动读回笔记。',
  heading: 'Markdown 镜像',
  intro:
    'Devot 可以将你选定的本地文件夹与所有笔记保持同步，每篇笔记都按导出结构保存为独立 Markdown 文件。',
  summary: '让本地 Markdown 文件夹与每篇笔记实时保持同步。',
  sections: [
    {
      id: 'turn-on',
      title: '开启镜像',
      blocks: [
        text(
          '打开“设置 > 镜像”，或在命令面板中选择“选择 Markdown 镜像文件夹”并指定一个目录。Devot 会为每个笔记本建一个文件夹、为每篇笔记写一个文件，图片则存放在 ',
          { code: 'attachments' },
          ' 目录中。默认开启的“包含附件”选项决定是否一并复制图片。',
        ),
        text('模板与废纸篓不会写入镜像。重新导入这个文件夹即可还原同样的笔记结构。'),
      ],
    },
    {
      id: 'outside-edits',
      title: '在其他应用中编辑这些文件',
      blocks: [
        text(
          '无需手动导出，Git、grep、聚焦搜索（Spotlight）、其他编辑器和 AI 代理就能直接读取镜像文件夹中的笔记。在“设置 > 镜像”中开启“读回外部编辑”后，你在外部修改的文件也会同步回 Devot 对应笔记中，保留 front matter 里的标题、标签、状态以及图片链接。',
        ),
        text(
          'Devot 会把外部改动作为一次编辑合并进笔记，因此版本历史和跨设备同步都会继续正常工作，每次切回 Devot 时也会重新扫描文件夹。',
        ),
        list(
          [
            '镜像文件绝不会被静默覆盖。若关闭了“读回外部编辑”，或该笔记在 Devot 内也同时被修改，Devot 会把你的外部文件重命名为 ',
            { code: '<name> (edited outside Devot).md' },
            ' 并提示你，同时写入 Devot 自己的版本。',
          ],
          ['非 Devot 创建的文件绝不会被改动。'],
          [
            '如果目标文件夹暂时不可用（例如外接硬盘拔出），镜像会自动暂停，待目录恢复可写后继续同步。',
          ],
        ),
      ],
    },
  ],
}

export const docsCopy: typeof en = {
  docs: {
    index: {
      title: 'Devot 使用文档：MCP、端到端加密同步与 Markdown 镜像',
      description:
        '了解如何通过 MCP 连接 AI 工具、无需账户配置端到端加密同步，以及开启本地 Markdown 文件夹双向镜像。',
      heading: '使用文档',
      intro: '快速上手 Devot 的核心能力：AI 工具接入、加密同步与本地 Markdown 镜像。',
      listLabel: '指南列表',
    },
    onThisPage: '本页目录',
    allDocs: '全部文档',
    pages: [aiTools, sync, mirror],
  },
}
