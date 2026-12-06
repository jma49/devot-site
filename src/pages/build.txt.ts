import type { APIRoute } from 'astro'
import { buildCommit } from '../lib/indexnow.ts'

export const GET: APIRoute = () =>
  new Response(`${buildCommit(process.env)}\n`, {
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  })
