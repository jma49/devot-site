import type { BlogPost, blogCopy as en } from '../en/blog.ts'
import { LICENCE_PRICE, REFUND_DAYS, REPO_URL, TRIAL_DAYS } from '../../site.ts'
import type { DocBlock, DocRun } from '../en/docs.ts'

const text = (...runs: DocRun[]): DocBlock => ({ kind: 'text', runs })
const list = (...items: DocRun[][]): DocBlock => ({ kind: 'list', items })
const blob = (path: string) => `${REPO_URL}/blob/main/${path}`
const APP = '/Applications/Devot.app/Contents/MacOS/devot'

const payOnce: BlogPost = {
  slug: 'notes-app-without-a-subscription',
  title: '一款一次买断、无需订阅的本地 Markdown 笔记应用 · Devot',
  description: `Devot 提供 ${TRIAL_DAYS} 天全功能试用，之后 ${LICENCE_PRICE} 一次买断：没有订阅、包含今后所有版本，源码公开可自行构建。`,
  heading: '一款一次买断的笔记应用',
  intro:
    '记笔记是一辈子的习惯，而订阅制会把它变成一张永无止境的账单。Devot 采用一次买断制，并且在一开始就把“如果不买会怎样”讲得清清楚楚。',
  published: '2026-11-11',
  publishedLabel: '发布于 2026 年 11 月 11 日',
  sections: [
    {
      id: 'deal',
      title: '购买方式',
      blocks: [
        list(
          [`${TRIAL_DAYS} 天免费试用，包含全部功能，从你第一次打开 Devot 时开始计算。`],
          [`试用结束后一次购买许可证，价格 ${LICENCE_PRICE}（含税），无需续费。`],
          ['包含 Devot 今后的每一个版本，最多可同时激活三台设备。'],
          [`${REFUND_DAYS} 天内无理由退款。`],
        ),
        text(
          '想知道一次买断与其他笔记应用的收费方式有何不同，可以查看',
          { text: '应用对比页面', href: '/compare' },
          '。',
        ),
      ],
    },
    {
      id: 'stop',
      title: '如果你一直不购买',
      blocks: [
        text(
          '什么都不会被删除，也没有任何内容会被锁住。没有许可证时，Devot 会进入只读模式：你仍然可以阅读、搜索、拷贝和导出每一篇笔记。导出始终可用，离开永远没有门槛。',
        ),
      ],
    },
    {
      id: 'source',
      title: '源码公开',
      blocks: [
        text(
          'Devot 采用 FSL-1.1-MIT 协议公开源码，每个版本在发布两年后会自动转为宽松的 MIT 许可。只要不将其出售或作为竞争产品提供，你完全可以自行从源码构建，所有功能无需许可证即可使用。',
        ),
        text(
          '许可证的收入用于支付签名应用、自动更新以及 Devot 的持续开发。仓库中提供了',
          { text: 'Devot 构建指南', href: blob('docs/development.md') },
          '。',
        ),
      ],
    },
  ],
}

const mcp: BlogPost = {
  slug: 'claude-code-markdown-notes-mcp',
  title: '通过 MCP 让 Claude Code 按笔记本读取你的 Markdown 笔记 · Devot',
  description:
    '如何通过本地 MCP 让 Claude Code、Codex 或 Claude Desktop 搜索、阅读并编辑指定笔记本中的 Markdown 笔记，同时把其他私密笔记完全隔离。',
  heading: '把 Markdown 笔记交给 Claude Code，每次只开放一个笔记本',
  intro:
    '当 AI 编程代理能读到你的笔记——设计文档、会议记录、踩坑清单——它会好用得多。Devot 让你通过 MCP 把笔记接给它，同时不必把写下的所有内容全盘托出。',
  published: '2026-11-10',
  publishedLabel: '发布于 2026 年 11 月 10 日',
  sections: [
    {
      id: 'why',
      title: '为什么权限范围很重要',
      blocks: [
        text(
          '大多数笔记并不该交给 AI 代理。日记、健康记录或私人草稿与写代码毫无关系，而能搜遍全局的代理迟早会翻到它们。',
        ),
        text(
          '因此 Devot 默认全部关闭。在为你某个笔记本打开“允许 AI 访问”之前，MCP 客户端什么也看不到；子笔记本也需要单独开启。废纸篓里的笔记以及未归入笔记本的笔记永远不可见。',
        ),
      ],
    },
    {
      id: 'connect',
      title: '一分钟完成连接',
      blocks: [
        text(
          '在 Devot 中打开“设置 > 集成”，为 Claude Code、Codex 或 Claude Desktop 点击“连接”。Devot 会先展示要修改的文件和确切内容，并在旁边留一份备份，访问令牌则保存在系统钥匙串中而不是配置文件里。重启客户端即可生效。',
        ),
        text('如果你更喜欢手动配置，默认安装路径下 Claude Code 的命令如下：'),
        {
          kind: 'code',
          label: 'Claude Code 终端配置命令',
          lines: [`claude mcp add --scope user devot -- ${APP} --cli mcp`],
        },
        text(
          '不需要额外安装任何软件。客户端运行的是内置在 Devot 里的轻量桥接程序，只与本台 Mac 上的 Devot 通信。',
        ),
      ],
    },
    {
      id: 'use',
      title: '你可以这样向它提问',
      blocks: [
        list(
          ['找一下我关于同步协议的笔记，总结一下我们当时定了什么方案。'],
          ['把刚才做的改动补充到发布说明的“决策”一节里。'],
          ['在 Research 笔记本里新建一篇笔记，整理我们对比过的三个方案，并打上 review 标签。'],
          ['列出 Projects 笔记本里状态仍为进行中的笔记。'],
        ),
        text(
          '在你允许的笔记本内，代理可以搜索、阅读、新建、编辑、向章节追加内容，以及将笔记移入废纸篓。你也可以在“设置 > 集成 > AI 工具”中将其限制为“只读”。',
        ),
      ],
    },
    {
      id: 'undo',
      title: '每一次修改都可以撤回',
      blocks: [
        text(
          'AI 的编辑会直接生效，但 Devot 在每次修改前都会把原笔记存入“版本历史”。如果代理改坏了你喜欢的段落，打开笔记菜单即可恢复之前的版本。',
        ),
        text(
          '如果你正开着这篇笔记，修改会在你打字时平滑合并进来，不会移动光标，也不会打断你的撤销栈。',
        ),
      ],
    },
    {
      id: 'next',
      title: '开始试用',
      blocks: [
        text(
          '配置文档列出了客户端能调用的每一个工具，以及 Devot 关闭时的行为：',
          { text: 'AI 工具与 MCP', href: '/docs/ai-tools' },
          '。',
        ),
      ],
    },
  ],
}

export const blogCopy: typeof en = {
  blog: {
    index: {
      title: 'Devot 博客：一次买断、MCP 与本地优先笔记开发手记',
      description:
        '来自 Devot 的产品与技术文章：通过 MCP 连接 AI 工具、一次买断的商业模式，以及打造本地优先 Markdown 笔记应用背后的取舍。',
      heading: '博客',
      intro: '打造 Devot 过程中的思考与实践。',
      listLabel: '文章列表',
    },
    allPosts: '全部文章',
    feedTitle: 'Devot 博客',
    posts: [payOnce, mcp],
  },
}
