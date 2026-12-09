import { createRequire } from "node:module";
import { ReasoningEffortId } from "@deepseek-ai/dsh-llm";
import { defineWebServer } from "dsh-h3";
import { getServerContext, getServerOptions } from "dsh-h3/utils";
import { HTTPError, defineHandler, readBody } from "h3";
import process from "node:process";
import { pathToFileURL } from "node:url";
const FIRST_PARTY_PROVIDER_GROUPS = {
	"deepseek": "DeepSeek",
	"anthropic": "Anthropic",
	"openai": "OpenAI",
	"openai-codex": "OpenAI",
	"google": "Google",
	"zai": "Z.AI",
	"z-ai": "Z.AI",
	"zai-coding-cn": "Z.AI",
	"moonshotai": "Moonshot",
	"moonshotai-cn": "Moonshot",
	"kimi-coding": "Moonshot",
	"minimax": "MiniMax",
	"minimax-cn": "MiniMax",
	"xai": "xAI",
	"x-ai": "xAI",
	"mistral": "Mistral",
	"mistralai": "Mistral",
	"meta": "Meta",
	"meta-llama": "Meta",
	"qwen": "Qwen",
	"tencent": "Tencent",
	"bytedance": "ByteDance",
	"xiaomi": "Xiaomi",
	"ant-ling": "Ant"
};
const ID_PREFIX_GROUPS = [
	{
		pattern: /(?:^|[/.:-])deepseek/iu,
		group: "DeepSeek"
	},
	{
		pattern: /(?:^|[/.:-])(anthropic|claude)/iu,
		group: "Anthropic"
	},
	{
		pattern: /(?:^|[/.:-])(openai|gpt(?:[-._\d]|$)|o[134](?:[-._]|$)|chatgpt|codex|sora|dall-?e)/iu,
		group: "OpenAI"
	},
	{
		pattern: /(?:^|[/.:-])(google|gemini|gemma|imagen|veo)/iu,
		group: "Google"
	},
	{
		pattern: /(?:^|[/.:-])(zai|zhipu|glm(?:[-._\d]|$)|cogview|cogvideo)/iu,
		group: "Z.AI"
	},
	{
		pattern: /(?:^|[/.:-])(qwen|qwq|qvq|wan\d)/iu,
		group: "Qwen"
	},
	{
		pattern: /(?:^|[/.:-])(moonshot|kimi)/iu,
		group: "Moonshot"
	},
	{
		pattern: /(?:^|[/.:-])(minimax|abab\d)/iu,
		group: "MiniMax"
	},
	{
		pattern: /(?:^|[/.:-])(x-?ai|grok)/iu,
		group: "xAI"
	},
	{
		pattern: /(?:^|[/.:-])(mistral|codestral|pixtral|ministral|devstral|mixtral|magistral)/iu,
		group: "Mistral"
	},
	{
		pattern: /(?:^|[/.:-])(meta|llama|muse-)/iu,
		group: "Meta"
	},
	{
		pattern: /(?:^|[/.:-])(tencent|hunyuan|hy\d)/iu,
		group: "Tencent"
	},
	{
		pattern: /(?:^|[/.:-])(bytedance|doubao|seed(?:[-._\d]|$))/iu,
		group: "ByteDance"
	},
	{
		pattern: /(?:^|[/.:-])(xiaomi|mimo)/iu,
		group: "Xiaomi"
	},
	{
		pattern: /(?:^|[/.:-])(amazon\.|nova-)/iu,
		group: "Amazon"
	},
	{
		pattern: /(?:^|[/.:-])(ant-ling|ling-|bailing)/iu,
		group: "Ant"
	},
	{
		pattern: /(?:^|[/.:-])(stepfun|step-\d)/iu,
		group: "StepFun"
	},
	{
		pattern: /(?:^|[/.:-])(cohere|command-[ar])/iu,
		group: "Cohere"
	},
	{
		pattern: /(?:^|[/.:-])(flux(?:[-._\d]|$)|bfl)/iu,
		group: "Black Forest Labs"
	},
	{
		pattern: /(?:^|[/.:-])(midjourney|mj-)/iu,
		group: "Midjourney"
	},
	{
		pattern: /(?:^|[/.:-])kling/iu,
		group: "Kling"
	},
	{
		pattern: /(?:^|[/.:-])devin/iu,
		group: "Cognition"
	}
];
function normalizeIdKey(raw) {
	return raw.trim().toLowerCase();
}
function bareIdKey(normalized) {
	const withoutTilde = normalized.startsWith("~") ? normalized.slice(1) : normalized;
	const slash = withoutTilde.lastIndexOf("/");
	const afterSlash = slash >= 0 ? withoutTilde.slice(slash + 1) : withoutTilde;
	const colon = afterSlash.indexOf(":");
	return colon >= 0 ? afterSlash.slice(0, colon) : afterSlash;
}
function cleanDisplayName(rawName) {
	let cleaned = rawName.trim();
	const colonIndex = cleaned.indexOf(": ");
	if (colonIndex >= 2 && colonIndex <= 24 && /^[\w .-]+$/iu.test(cleaned.slice(0, colonIndex))) cleaned = cleaned.slice(colonIndex + 2).trim();
	cleaned = cleaned.replace(/\s+\((?:Global|US|EU|APAC|India|Japan|TEE)\)$/iu, "").trim();
	return cleaned;
}
function inferModelGroupFromId(id) {
	const normalized = normalizeIdKey(id);
	if (normalized === "") return void 0;
	for (const rule of ID_PREFIX_GROUPS) if (rule.pattern.test(normalized)) return rule.group;
}
/** Build a lookup table of friendly model names and family groups from provider model lists. */
function buildModelMetadataTable(providers) {
	const table = {};
	const ordered = [...providers].sort((left, right) => {
		return (left.id.toLowerCase() in FIRST_PARTY_PROVIDER_GROUPS ? 0 : 1) - (right.id.toLowerCase() in FIRST_PARTY_PROVIDER_GROUPS ? 0 : 1);
	});
	for (const provider of ordered) {
		const providerKey = provider.id.toLowerCase();
		const firstPartyGroup = FIRST_PARTY_PROVIDER_GROUPS[providerKey];
		for (const model of provider.models) {
			const normalized = normalizeIdKey(model.id);
			if (normalized === "") continue;
			const name = cleanDisplayName(model.name ?? "");
			if (name === "") continue;
			const entry = {
				name,
				group: inferModelGroupFromId(model.id) ?? firstPartyGroup ?? "Others"
			};
			const fullKey = `${providerKey}/${normalized}`;
			if (table[fullKey] === void 0) table[fullKey] = entry;
			if (table[normalized] === void 0) table[normalized] = entry;
			const bare = bareIdKey(normalized);
			if (bare !== "" && table[bare] === void 0) table[bare] = entry;
		}
	}
	return table;
}
//#endregion
//#region src/server/model-metadata.ts
let cachedTable;
let pendingLoad;
async function importPiAiAll() {
	try {
		return await import("@earendil-works/pi-ai/providers/all");
	} catch {
		const anchors = [import.meta.url];
		if (process.argv[1]) anchors.push(pathToFileURL(process.argv[1]).href);
		for (const anchor of anchors) try {
			return await import(pathToFileURL(createRequire(createRequire(anchor).resolve("@deepseek-ai/dsh-llm-pi-ai/package.json")).resolve("@earendil-works/pi-ai/providers/all")).href);
		} catch {}
		return;
	}
}
async function loadTable() {
	const piAi = await importPiAiAll();
	if (piAi === void 0) return {};
	try {
		return buildModelMetadataTable(piAi.getBuiltinProviders().map((id) => ({
			id,
			models: piAi.getBuiltinModels(id).map((model) => ({
				id: model.id,
				name: model.name,
				provider: model.provider
			}))
		})));
	} catch {
		return {};
	}
}
/** Load and cache the `@earendil-works/pi-ai` display-name and family-group lookup table on the DSH host. */
async function getPiAiModelMetadata() {
	if (cachedTable !== void 0) return cachedTable;
	if (pendingLoad === void 0) pendingLoad = loadTable().then((table) => {
		cachedTable = table;
		return table;
	});
	return pendingLoad;
}
//#endregion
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
	app.get("/api/unified-model/metadata", defineHandler(async () => {
		return { models: await getPiAiModelMetadata() };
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
