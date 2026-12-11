/// <reference types="node" />
import type { Context } from '@deepseek-ai/cordis'
import type { ModelSelection } from '@deepseek-ai/dsh-agent'
import type {} from '@deepseek-ai/dsh-agent-default-model'
import type {} from '@deepseek-ai/dsh-api-session-controller'
import type {} from '@deepseek-ai/dsh-api-settings-controller'
import type { PeerAdmission } from '@deepseek-ai/dsh-client-connection'
import type {} from '@deepseek-ai/dsh-llm'
import type { H3Event } from 'h3'
import { ReasoningEffortId } from '@deepseek-ai/dsh-llm'
import { defineWebServer } from 'dsh-h3'
import { getServerContext, getServerOptions } from 'dsh-h3/utils'
import { defineHandler, HTTPError, readBody } from 'h3'
import { getPiAiModelMetadata } from '@/server/model-metadata'

export interface ServerOptions {
  admit: (event: H3Event) => PeerAdmission | Promise<PeerAdmission>
}

function parseSelectionBody(body: unknown): ModelSelection {
  if (typeof body !== 'object' || body === null)
    throw new HTTPError({ status: 400, message: 'invalid_selection' })
  const record = body as Record<string, unknown>
  const provider = typeof record.provider === 'string' ? record.provider.trim() : ''
  const model = typeof record.model === 'string' ? record.model.trim() : ''
  if (provider === '' || model === '')
    throw new HTTPError({ status: 400, message: 'invalid_selection' })
  if (record.reasoningEffort !== undefined && typeof record.reasoningEffort !== 'string')
    throw new HTTPError({ status: 400, message: 'invalid_selection' })
  const reasoningEffort = typeof record.reasoningEffort === 'string' ? record.reasoningEffort.trim() : undefined
  return {
    provider,
    model,
    ...(reasoningEffort ? { reasoningEffort: ReasoningEffortId(reasoningEffort) } : {}),
  }
}

export const authorize = defineHandler(async (event) => {
  const options = getServerOptions<ServerOptions>(event)
  event.res.headers.set('cache-control', 'no-store')
  const admission = await options.admit(event)
  if ('rejection' in admission) {
    if (admission.rejection === 403)
      throw new HTTPError({ status: 403, message: 'origin_denied' })
    throw new HTTPError({ status: 401, message: 'owner_required' })
  }
  if (admission.peer.principal.kind !== 'owner')
    throw new HTTPError({ status: 401, message: 'owner_required' })
})

export const server = defineWebServer<ServerOptions>((app) => {
  app.use('/api/unified-model/**', authorize)

  app.get('/api/unified-model/catalog', defineHandler(async () => {
    const ctx = getServerContext<Context>(server)
    const controller = ctx.get('modelController') as Context['modelController'] | undefined
    if (!controller)
      throw new HTTPError({ status: 503, message: 'model_controller_unavailable' })
    return controller.catalog()
  }))

  app.get('/api/unified-model/metadata', defineHandler(async () => {
    const models = await getPiAiModelMetadata()
    return { models }
  }))

  app.get('/api/unified-model/default', defineHandler(() => {
    const ctx = getServerContext<Context>(server)
    const defaultModel = ctx.get('agentDefaultModel') as Context['agentDefaultModel'] | undefined
    if (!defaultModel)
      throw new HTTPError({ status: 503, message: 'default_model_unavailable' })
    return { selection: defaultModel.currentSelection() }
  }))

  app.patch('/api/unified-model/default', defineHandler(async (event) => {
    const ctx = getServerContext<Context>(server)
    const defaultModel = ctx.get('agentDefaultModel') as Context['agentDefaultModel'] | undefined
    if (!defaultModel)
      throw new HTTPError({ status: 503, message: 'default_model_unavailable' })
    const requested = parseSelectionBody(await readBody(event))
    const llm = ctx.get('llm') as Context['llm'] | undefined
    let resolved: ModelSelection = requested
    if (llm) {
      try {
        const call = await llm.resolveCallConfig({
          provider: requested.provider,
          model: requested.model,
          ...(requested.reasoningEffort ? { reasoningEffort: requested.reasoningEffort } : {}),
        })
        resolved = {
          provider: call.provider,
          model: call.model,
          ...(call.reasoningEffort ? { reasoningEffort: call.reasoningEffort } : {}),
        }
      }
      catch (error) {
        throw new HTTPError({
          status: 400,
          message: error instanceof Error ? error.message : 'invalid_selection',
        })
      }
    }
    await defaultModel.saveSelection(resolved)
    return { selection: defaultModel.currentSelection() }
  }))
})
