import { blogCopy as english } from '../en/blog.ts'

const SLUGS = ['notes-app-without-a-subscription', 'claude-code-markdown-notes-mcp']
export const blogCopy = {
  blog: { ...english.blog, posts: english.blog.posts.filter(({ slug }) => SLUGS.includes(slug)) },
}
