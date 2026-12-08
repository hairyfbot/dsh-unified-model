import { ReasoningEffortId } from "@deepseek-ai/dsh-llm";
import { defineWebServer } from "dsh-h3";
import { getServerContext, getServerOptions } from "dsh-h3/utils";
import { HTTPError, defineHandler, readBody } from "h3";
//#region src/server/index.ts
function parseSelectionBody(body) {
	if (typeof body !== "object" || body === null) throw new HTTPError({
		status: 400,
		message: "invalid_selection"
	});
	const record = body;
	const provider = typeof record.provider === "string" ? record.provider.trim() : "";
	const model = typeof record.model === "string" ? record.model.trim() : "";
	if (provider === "" || model === "") throw new HTTPError({
		status: 400,
		message: "invalid_selection"
	});
	if (record.reasoningEffort !== void 0 && typeof record.reasoningEffort !== "string") throw new HTTPError({
		status: 400,
		message: "invalid_selection"
	});
	const reasoningEffort = typeof record.reasoningEffort === "string" ? record.reasoningEffort.trim() : void 0;
	return {
		provider,
		model,
		...reasoningEffort ? { reasoningEffort: ReasoningEffortId(reasoningEffort) } : {}
	};
}
const authorize = defineHandler(async (event) => {
	const options = getServerOptions(event);
	event.res.headers.set("cache-control", "no-store");
	const admission = await options.admit(event);
	if ("rejection" in admission) {
		if (admission.rejection === 403) throw new HTTPError({
			status: 403,
			message: "origin_denied"
		});
		throw new HTTPError({
			status: 401,
			message: "owner_required"
		});
	}
	if (admission.peer.principal.kind !== "owner") throw new HTTPError({
		status: 401,
		message: "owner_required"
	});
});
const server = defineWebServer((app) => {
	app.use("/api/unified-model/**", authorize);
	app.get("/api/unified-model/catalog", defineHandler(async () => {
		const controller = getServerContext(server).get("sessionController");
		if (!controller) throw new HTTPError({
			status: 503,
			message: "session_controller_unavailable"
		});
		return controller.modelCatalog();
	}));
	app.get("/api/unified-model/default", defineHandler(() => {
		const defaultModel = getServerContext(server).get("agentDefaultModel");
		if (!defaultModel) throw new HTTPError({
			status: 503,
			message: "default_model_unavailable"
		});
		return { selection: defaultModel.currentSelection() };
	}));
	app.patch("/api/unified-model/default", defineHandler(async (event) => {
		const ctx = getServerContext(server);
		const defaultModel = ctx.get("agentDefaultModel");
		if (!defaultModel) throw new HTTPError({
			status: 503,
			message: "default_model_unavailable"
		});
		const requested = parseSelectionBody(await readBody(event));
		const llm = ctx.get("llm");
		let resolved = requested;
		if (llm) try {
			const call = await llm.resolveCallConfig({
				provider: requested.provider,
				model: requested.model,
				...requested.reasoningEffort ? { reasoningEffort: requested.reasoningEffort } : {}
			});
			resolved = {
				provider: call.provider,
				model: call.model,
				...call.reasoningEffort ? { reasoningEffort: call.reasoningEffort } : {}
			};
		} catch (error) {
			throw new HTTPError({
				status: 400,
				message: error instanceof Error ? error.message : "invalid_selection"
			});
		}
		await defaultModel.saveSelection(resolved);
		return { selection: defaultModel.currentSelection() };
	}));
});
//#endregion
//#region src/index.ts
const inject = ["webServer", "connection"];
function apply(ctx) {
	ctx.plugin(server, { admit: (event) => ctx.connection.admit({ headers: event.req.headers }) });
}
//#endregion
export { apply, inject };
