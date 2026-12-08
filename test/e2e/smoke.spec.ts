import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { commands } from './setup'

describe('dsh-unified-model in the official DSH shell', () => {
  beforeAll(commands.launch)
  afterAll(commands.close)

  it('opens the authenticated shell', async () => {
    const url = new URL((await commands.page()).url())
    expect(url.protocol).toMatch(/^https?:$/u)
    expect(url.pathname).toBe('/')
  })

  it('renders the shell and serves unified-model host routes', async () => {
    const page = await commands.page()
    expect(await page.locator('body').isVisible()).toBe(true)
    expect(await page.title()).not.toBe('')

    const catalog = await commands.request('/api/unified-model/catalog', { method: 'GET' })
    expect(catalog.status).toBe(200)
    expect(catalog.body).toMatchObject({
      groups: expect.any(Array),
      failures: expect.any(Array),
    })

    const current = await commands.request('/api/unified-model/default', { method: 'GET' })
    expect(current.status).toBe(200)
    expect(current.body).toMatchObject({
      selection: expect.objectContaining({
        provider: expect.any(String),
        model: expect.any(String),
      }),
    })

    const metadata = await commands.request('/api/unified-model/metadata', { method: 'GET' })
    expect(metadata.status).toBe(200)
    expect(metadata.body).toMatchObject({
      models: expect.objectContaining({
        'deepseek-flash': {
          name: 'DeepSeek V4.1 Flash',
          group: 'DeepSeek',
        },
      }),
    })

    const invalid = await commands.request('/api/unified-model/default', {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ provider: '', model: '' }),
    })
    expect(invalid.status).toBe(400)
  })
})
