import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import sharp from 'sharp'
import { describe, expect, it } from 'vitest'
import { backdrop, cssColor, OG_FONT, ogImage, pageOgImage } from '../../src/lib/og-image.ts'
import { OG_IMAGE } from '../../src/site.ts'
import { pngSize } from '../support/png.ts'

const repo = join(import.meta.dirname, '../..')
const tokensCss = readFileSync(join(repo, 'src/theme/tokens.css'), 'utf8')

const SAMPLE = `:root {
  --color-surface-editor: #ffffff;
}
:root[data-theme='tide'][data-appearance='dark'] {
  --backdrop: linear-gradient(160deg, rgb(34 49 77 / 0.6) 0%, rgb(48 40 73 / 0.6) 100%);
}
:root[data-theme='tide'][data-appearance='light'], [data-theme-preview='tide'] {
  --backdrop: linear-gradient(160deg, rgb(205 223 249 / 0.7) 0%, rgb(230 233 248 / 0.7) 50%, rgb(224 214 245 / 0.7) 100%);
}
`

describe('cssColor', () => {
  it('reads hex and space-separated rgb() with or without alpha', () => {
    expect(cssColor('#13786d')).toEqual({ hex: '#13786d', alpha: 1 })
    expect(cssColor('rgb(0 0 0 / 0.12)')).toEqual({ hex: '#000000', alpha: 0.12 })
    expect(cssColor('rgb(205 223 249)')).toEqual({ hex: '#cddff9', alpha: 1 })
  })

  it('refuses what it cannot read instead of guessing', () => {
    expect(() => cssColor('var(--x)')).toThrow(/^E_OG_COLOR /)
  })
})

const MIXED = `:root[data-theme='tide'][data-appearance='light'] {
  --backdrop: linear-gradient(160deg, color-mix(in srgb, rgb(196 216 247 / 0.7) calc(var(--gradient-strength, 100) * 1%), rgb(216 227 248 / 0.7)) 0%, rgb(216 227 248 / 0.7) 50%, color-mix(in srgb, rgb(198 229 242 / 0.7) calc(var(--gradient-strength, 100) * 1%), rgb(216 227 248 / 0.7)) 100%);
}
`

describe('backdrop', () => {
  it('draws the full gradient where the outer stops follow the Gradient setting', () => {
    expect(backdrop(MIXED, 'tide').stops).toEqual([
      { offset: 0, hex: '#c4d8f7', alpha: 0.7 },
      { offset: 0.5, hex: '#d8e3f8', alpha: 0.7 },
      { offset: 1, hex: '#c6e5f2', alpha: 0.7 },
    ])
  })

  it("reads a theme's light gradient: its angle and its stops", () => {
    expect(backdrop(SAMPLE, 'tide')).toEqual({
      angle: 160,
      stops: [
        { offset: 0, hex: '#cddff9', alpha: 0.7 },
        { offset: 0.5, hex: '#e6e9f8', alpha: 0.7 },
        { offset: 1, hex: '#e0d6f5', alpha: 0.7 },
      ],
    })
  })

  it("finds Tide in Devot's tokens", () => {
    expect(backdrop(tokensCss, 'tide').stops.length).toBe(3)
  })

  it('fails the build with E_OG_BACKDROP for a theme the tokens lack', () => {
    expect(() => backdrop(SAMPLE, 'dusk')).toThrow(/^E_OG_BACKDROP /)
  })
})

describe('ogImage', () => {
  const poster = async () =>
    sharp({
      create: { width: 2048, height: 1280, channels: 3, background: { r: 40, g: 120, b: 200 } },
    })
      .webp()
      .toBuffer()
  const dove =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10" width="10" height="10"><path d="M0 0h10v10H0z" fill="currentColor"/></svg>'

  it('renders a PNG at the size the page announces', async () => {
    const png = await ogImage({ poster: await poster(), dove, tokensCss })
    expect(pngSize(png)).toEqual({ width: OG_IMAGE.width, height: OG_IMAGE.height })
  })

  it('shows the app window over the gradient, cut off at the bottom edge', async () => {
    const png = await ogImage({ poster: await poster(), dove, tokensCss })
    const { data, info } = await sharp(png)
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true })
    const pixel = (x: number, y: number) => [
      ...data.subarray((y * info.width + x) * 3, (y * info.width + x) * 3 + 3),
    ]
    const app = [40, 120, 200]
    const near = (rgb: number[]) => rgb.every((value, i) => Math.abs(value - (app[i] ?? 0)) <= 3)
    expect(near(pixel(600, OG_IMAGE.height - 1))).toBe(true)
    expect(near(pixel(4, 4))).toBe(false)
    expect(Math.min(...pixel(4, 4))).toBeGreaterThan(180)
  })

  it("draws Devot's dove above the window in its own ink", async () => {
    const realDove = readFileSync(join(repo, 'src/assets/dove.svg'), 'utf8')
    const inks = [...realDove.matchAll(/stop-color="#([0-9a-f]{6})"/g)].map(([, hex]) =>
      [0, 2, 4].map((i) => Number.parseInt(hex?.slice(i, i + 2) ?? '', 16)),
    )
    const png = await ogImage({ poster: await poster(), dove: realDove, tokensCss })
    const { data, info } = await sharp(png)
      .removeAlpha()
      .extract({ left: OG_IMAGE.width / 2 - 40, top: 24, width: 80, height: 80 })
      .raw()
      .toBuffer({ resolveWithObject: true })
    const inked = new Set<number>()
    for (let i = 0; i < info.width * info.height; i++) {
      const rgb = [...data.subarray(i * 3, i * 3 + 3)]
      const ink = inks.findIndex((stop) => stop.every((v, c) => Math.abs(v - (rgb[c] ?? 0)) <= 6))
      if (ink >= 0) inked.add(ink)
    }
    expect(inks.length).toBeGreaterThanOrEqual(2)
    expect(inked.size).toBeGreaterThanOrEqual(2)
  })
})

describe('pageOgImage', () => {
  const dove = readFileSync(join(repo, 'src/assets/dove.svg'), 'utf8')
  const render = (title: string) =>
    pageOgImage({ title, label: 'Devot · Compare', dove, tokensCss, fontfile: OG_FONT })
  const inked = async (png: Uint8Array) => {
    const { data } = await sharp(png)
      .removeAlpha()
      .extract({ left: 80, top: 200, width: 1040, height: 300 })
      .greyscale()
      .raw()
      .toBuffer({ resolveWithObject: true })
    return data.filter((value) => value < 100).length
  }

  it('renders a PNG at the size the page announces', async () => {
    expect(pngSize(await render('Devot and Obsidian'))).toEqual({
      width: OG_IMAGE.width,
      height: OG_IMAGE.height,
    })
  })

  it('writes the heading in dark ink over the light gradient', async () => {
    expect(await inked(await render('Devot and Obsidian: two ways to keep notes'))).toBeGreaterThan(
      1000,
    )
  })

  it('draws each heading differently, so every page has its own preview', async () => {
    const [a, b] = await Promise.all([render('Pay once'), render('Why Devot runs on Tauri')])
    expect(Buffer.from(a).equals(Buffer.from(b))).toBe(false)
  })
})
