import { docsCopy as english } from '../en/docs.ts'

const SLUGS = ['ai-tools', 'sync', 'markdown-mirror']
export const docsCopy = {
  docs: { ...english.docs, pages: english.docs.pages.filter(({ slug }) => SLUGS.includes(slug)) },
}
