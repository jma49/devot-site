import type { APIRoute, GetStaticPaths } from 'astro'
import dove from '../../../assets/dove.svg?raw'
import { messages } from '../../../i18n/index.ts'
import { pageOgImage, OG_FONT } from '../../../lib/og-image.ts'
import tokensCss from '../../../theme/tokens.css?raw'

const t = messages()

export const getStaticPaths = (() =>
  t.compare.pages.map((page) => ({
    params: { slug: page.slug },
    props: { title: page.heading },
  }))) satisfies GetStaticPaths

export const GET: APIRoute = async ({ props }) =>
  new Response(
    await pageOgImage({
      title: (props as { title: string }).title,
      label: `${t.siteName} · ${t.compare.index.heading}`,
      dove,
      tokensCss,
      fontfile: OG_FONT,
    }),
    { headers: { 'content-type': 'image/png' } },
  )
