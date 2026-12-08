import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-client-connection'
import type {} from '@deepseek-ai/dsh-host-webserver'
import { server } from '@/server/index'

export const inject = ['webServer', 'connection'] as const

export function apply(ctx: Context): void {
  ctx.plugin(server, {
    admit: event => ctx.connection.admit({ headers: event.req.headers }),
  })
}
