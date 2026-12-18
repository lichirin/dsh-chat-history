window.__ModuleLoader__.load({
	id: "dsh-chat-history-fix",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react = require("react");
		//#region styles
		const css = ".dsh-toc-root{box-sizing:border-box;height:100%;min-height:0;color:var(--dsw-alias-label-primary);flex-direction:column;display:flex;overflow:hidden}.dsh-toc-header{border-bottom:1px solid var(--dsw-alias-border-l2);flex:none;padding:14px 28px 10px 20px;font-size:14px;font-weight:500;line-height:20px}.dsh-toc-sub{color:var(--dsw-alias-label-tertiary);font-size:12px;font-weight:400;line-height:18px;margin-left:8px}.dsh-toc-list{flex:1;min-height:0;padding:8px 20px;overflow-y:auto;--dsh-scrollbar-thumb:var(--dsw-alias-scrollbar-bg-l2);--dsh-scrollbar-thumb-hover:var(--dsw-alias-scrollbar-hover-l2)}.dsh-toc-empty{color:var(--dsw-alias-label-tertiary);padding:16px 20px;font-size:13px;line-height:20px}.dsh-toc-loading{color:var(--dsw-alias-label-tertiary);padding:10px 20px;font-size:12px;line-height:18px}.dsh-toc-item{box-sizing:border-box;min-width:0;width:100%;color:var(--dsw-alias-label-secondary);text-align:left;cursor:pointer;background:transparent;border:none;border-radius:8px;align-items:baseline;gap:8px;padding:6px 8px;display:flex}.dsh-toc-item:hover{background:var(--dsw-alias-interactive-bg-hover)}.dsh-toc-item:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:-2px}.dsh-toc-item.dsh-toc-active{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary);box-shadow:inset 2px 0 0 var(--dsw-alias-state-business-primary)}.dsh-toc-num{color:var(--dsw-alias-label-caption);flex:none;font-size:12px;line-height:20px;min-width:16px}.dsh-toc-text{flex:1;min-width:0;text-overflow:ellipsis;white-space:nowrap;overflow:hidden;font-size:13px;line-height:20px}.dsh-toc-tag{flex:none;color:var(--dsw-alias-label-tertiary);background:var(--dsw-alias-interactive-bg-hover);border-radius:4px;padding:1px 5px;font-size:11px;line-height:16px}.dsh-toc-attach{flex:none;color:var(--dsw-alias-label-caption);font-size:11px;line-height:18px}.dsh-toc-error{display:flex;align-items:center;justify-content:space-between;gap:8px;color:var(--dsw-alias-label-tertiary);padding:10px 20px;font-size:12px;line-height:18px}.dsh-toc-retry{flex:none;cursor:pointer;color:var(--dsw-alias-label-secondary);background:transparent;border:1px solid var(--dsw-alias-border-l2);border-radius:6px;padding:2px 8px;font-size:12px;line-height:18px}.dsh-toc-retry:hover{background:var(--dsw-alias-interactive-bg-hover)}.dsh-toc-retry:disabled{opacity:.55;cursor:default}[data-history-flash]{box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-state-business-primary) 40%,transparent)}";
		const tagId = "dsh-chat-history/toc.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "dsh-chat-history";
			tag.dataset.pluginCss = tagId;
			tag.textContent = css;
			document.head.appendChild(tag);
		}
		//#endregion
		//#region locales
		/** Dictionary namespace owned by this plugin. */
		const NS = "chat-history";
		/** Simplified Chinese dictionary (the key-set source of truth). */
		const zh = {
			"view.toc": "目录",
			"toc.title": "对话目录",
			"toc.empty": "暂无对话记录",
			"toc.loading": "正在加载更早的历史…",
			"toc.count": "共 {count} 条",
			"toc.steering": "追加",
			"toc.image": "图片消息",
			"toc.file": "文件消息",
			"toc.attachment": "附件消息",
			"toc.attachments": "附件 {count}",
			"toc.error": "加载更早的历史失败",
			"toc.stalled": "未能继续加载更早的历史",
			"toc.retry": "重试"
		};
		/** English dictionary, checked complete against the zh key set. */
		const en = {
			"view.toc": "History",
			"toc.title": "Chat History",
			"toc.empty": "No messages yet",
			"toc.loading": "Loading earlier history…",
			"toc.count": "{count} entries",
			"toc.steering": "Follow-up",
			"toc.image": "Image message",
			"toc.file": "File message",
			"toc.attachment": "Attachment message",
			"toc.attachments": "{count} attachment(s)",
			"toc.error": "Failed to load earlier history",
			"toc.stalled": "Stopped loading earlier history",
			"toc.retry": "Retry"
		};
		//#endregion
		//#region helpers
		/** Find the DOM row bound to one chat node key (ui-conversation stamps data-chat-anchor-key). */
		function anchorElement(key) {
			for (const el of document.querySelectorAll("[data-chat-anchor-key]")) {
				if (el.dataset.chatAnchorKey === key) return el;
			}
			return null;
		}
		/** Switch back to the Chat view tab by clicking its tab button. The current
		*  Conversation shell honors openView only for views that accept a focus
		*  kind, and the Chat view accepts none, so the tab click is the actual
		*  switch. Returns whether a tab button was found. */
		function switchToChatTab(chatLabel) {
			const tabs = document.querySelectorAll('[role="tab"]');
			const label = typeof chatLabel === "function" ? chatLabel() : chatLabel;
			for (const tab of tabs) {
				const text = (tab.textContent ?? "").trim();
				if ((typeof label === "string" && label !== "" && text === label)
					|| text === "对话" || text === "Chat" || text === "チャット" || text === "Чат") {
					if (tab.getAttribute("aria-selected") !== "true") tab.click();
					return true;
				}
			}
			const first = tabs[0];
			if (first !== void 0) {
				if (first.getAttribute("aria-selected") !== "true") first.click();
				return true;
			}
			return false;
		}
		/** Read the text and attachment counts from a user-message node. */
		function parseMessageContent(data) {
			if (data === void 0 || typeof data !== "object") {
				return { text: "", images: 0, files: 0, other: 0 };
			}
			const content = data.content;
			if (!Array.isArray(content)) {
				return { text: "", images: 0, files: 0, other: 0 };
			}
			const texts = [];
			let images = 0;
			let files = 0;
			let other = 0;
			for (const block of content) {
				if (block === null || typeof block !== "object") {
					other++;
					continue;
				}
				if (block.type === "text" && typeof block.text === "string") {
					texts.push(block.text);
				} else if (block.type === "image") {
					images++;
				} else if (block.type === "file") {
					files++;
				} else {
					other++;
				}
			}
			return {
				text: texts.join(" ").replace(/\s+/g, " ").trim(),
				images,
				files,
				other
			};
		}
		/** Previous explicit jump, retained for the lifetime of the page. */
		const lastJumpBySession = new Map();
		/** Localized label for a message that has no text of its own. */
		function fallbackLabel(item, t) {
			if (item.images > 0 && item.files === 0 && item.other === 0) return t("toc.image");
			if (item.files > 0 && item.images === 0 && item.other === 0) return t("toc.file");
			return t("toc.attachment");
		}
		//#endregion
		//#region TocPanel
		/** The chat-history directory as a conversation view tab. While the tab is
		*  active it auto-pages older history until the whole session log is in the
		*  client window (so the directory is complete, not just the already-loaded
		*  tail), and clicking a row switches back to the Chat view, waits for the
		*  target message DOM, smooth-scrolls it into view, and flashes it. */
		function TocPanel({ useSession, useChat, useConversation, sessionId, loadOlderPage, openView, chatLabel, t }) {
			// 聊天数据来自会话范围内的标准 hook `useChat`（ui-chat 注册）。
			// 0.3.0-rc.2 把轮内追加的用户消息归为 steering；两种都要收录。
			const readChat = typeof useChat === "function"
				? useChat
				: (selector) => selector({ order: [], nodes: { get() { return undefined; } } });
			const order = readChat((snapshot) => snapshot.order);
			const nodes = readChat((snapshot) => snapshot.nodes);
			const inheritedFolded = typeof useConversation === "function"
				? useConversation((snapshot) => snapshot.inheritedHistoryFolded === true)
				: false;
			const hasMore = useSession((snapshot) => snapshot.hasMore) && !inheritedFolded;
			const loadingOlder = useSession((snapshot) => snapshot.loadingOlder);
			const historyLoadStatus = useSession((snapshot) => snapshot.historyLoadStatus);
			const [activeKey, setActiveKey] = react.useState(() => sessionId === void 0 ? null : lastJumpBySession.get(sessionId) ?? null);
			const [stalled, setStalled] = react.useState(false);
			const [retryNonce, setRetryNonce] = react.useState(0);
			react.useEffect(() => {
				setActiveKey(sessionId === void 0 ? null : lastJumpBySession.get(sessionId) ?? null);
			}, [sessionId]);
			const items = react.useMemo(() => {
				const out = [];
				for (const key of order) {
					const node = nodes.get(key);
					if (node === void 0) continue;
					if (node.kind !== "user" && node.kind !== "steering") continue;
					const content = parseMessageContent(node.data);
					if (content.text === "" && content.images === 0 && content.files === 0 && content.other === 0) continue;
					out.push({ key, kind: node.kind, ...content });
				}
				return out;
			}, [order, nodes]);
			const flashTimerRef = react.useRef(null);
			react.useEffect(() => () => {
				if (flashTimerRef.current !== null) clearTimeout(flashTimerRef.current);
			}, []);
			/** Auto-page: while the tab is mounted and more history exists, keep
			*  pulling older pages. The session's loadOlder guard (open && hasMore &&
			*  !loadingOlder) makes this safe to call whenever the effect re-runs;
			*  we additionally bail after 3 no-progress pages so a stuck host cannot
			*  loop forever. Progress is measured against the current `useChat`
			*  order length (the host's loadOlderPage used the removed chat
			*  snapshot field). */
			const orderRef = react.useRef(order);
			orderRef.current = order;
			const loadPage = react.useCallback(async () => {
				if (typeof loadOlderPage !== "function") return false;
				const before = orderRef.current.length;
				await loadOlderPage();
				await new Promise((resolve) => {
					if (typeof requestAnimationFrame === "function") requestAnimationFrame(() => resolve());
					else setTimeout(resolve, 0);
				});
				return orderRef.current.length > before;
			}, [loadOlderPage]);
			const stallRef = react.useRef(0);
			react.useEffect(() => {
				if (!hasMore || loadingOlder || historyLoadStatus === "error" || stalled) return;
				if (typeof loadOlderPage !== "function") {
					setStalled(true);
					return;
				}
				if (stallRef.current >= 3) {
					setStalled(true);
					return;
				}
				let cancelled = false;
				loadPage().then((progress) => {
					if (cancelled) return;
					stallRef.current = progress ? 0 : stallRef.current + 1;
					if (!progress && stallRef.current >= 3) setStalled(true);
				}).catch(() => {
					if (!cancelled) setStalled(true);
				});
				return () => {
					cancelled = true;
				};
			}, [hasMore, loadingOlder, historyLoadStatus, stalled, retryNonce, loadPage]);
			const loadError = hasMore && (historyLoadStatus === "error" || stalled);
			const statusText = loadError
				? historyLoadStatus === "error" ? t("toc.error") : t("toc.stalled")
				: hasMore ? t("toc.loading") : t("toc.count", { count: String(items.length) });
			const retryLoad = async () => {
				if (loadingOlder) return;
				setStalled(false);
				stallRef.current = 0;
				setRetryNonce((value) => value + 1);
				if (historyLoadStatus === "error" && typeof loadOlderPage === "function") {
					try {
						await loadOlderPage();
					} catch {
						setStalled(true);
					}
				}
			};
			const jump = (item) => {
				if (flashTimerRef.current !== null) clearTimeout(flashTimerRef.current);
				if (sessionId !== void 0) lastJumpBySession.set(sessionId, item.key);
				setActiveKey(item.key);
				if (typeof openView === "function") {
					try { openView("chat"); } catch {}
				}
				switchToChatTab(chatLabel);
				const started = performance.now();
				const probe = () => {
					const el = anchorElement(item.key);
					if (el !== null) {
						el.setAttribute("data-history-flash", "");
						el.scrollIntoView({ behavior: "smooth", block: "start" });
						flashTimerRef.current = setTimeout(() => {
							el.removeAttribute("data-history-flash");
							flashTimerRef.current = null;
						}, 1500);
						return;
					}
					if (performance.now() - started > 10000) return;
					requestAnimationFrame(probe);
				};
				requestAnimationFrame(probe);
			};
			return react.createElement(
				"div",
				{ className: "dsh-toc-root" },
				react.createElement(
					"div",
					{ className: "dsh-toc-header" },
					t("toc.title"),
					react.createElement("span", { className: "dsh-toc-sub" }, statusText)
				),
				items.length === 0 && !hasMore
					? react.createElement("div", { className: "dsh-toc-empty" }, t("toc.empty"))
					: react.createElement(
						"div",
						{ className: "dsh-toc-list" },
						items.map((item, index) => {
							const label = item.text !== "" ? item.text : fallbackLabel(item, t);
							const display = label.length > 160 ? label.slice(0, 160) + "…" : label;
							const attachments = item.images + item.files + item.other;
							return react.createElement(
								"button",
								{
									key: item.key,
									type: "button",
									className: "dsh-toc-item" + (item.key === activeKey ? " dsh-toc-active" : ""),
									title: label,
									onClick: () => jump(item)
								},
								react.createElement("span", { className: "dsh-toc-num" }, String(index + 1)),
								item.kind === "steering" && react.createElement("span", { className: "dsh-toc-tag" }, t("toc.steering")),
								react.createElement("span", { className: "dsh-toc-text" }, display),
								item.text !== "" && attachments > 0 && react.createElement("span", { className: "dsh-toc-attach" }, t("toc.attachments", { count: String(attachments) }))
							);
						}),
						hasMore && (loadError
							? react.createElement(
								"div",
								{ className: "dsh-toc-error" },
								react.createElement("span", null, statusText),
								react.createElement(
									"button",
									{
										type: "button",
										className: "dsh-toc-retry",
										disabled: loadingOlder || typeof loadOlderPage !== "function",
										onClick: retryLoad
									},
									t("toc.retry")
								)
							)
							: react.createElement("div", { className: "dsh-toc-loading" }, t("toc.loading")))
					)
			);
		}
		//#endregion
		//#region apply
		/** Services required by the plugin fiber. */
		const inject = ["slots", "sessions", "locale"];
		/** Mount the plugin: register the directory as a conversation view tab
		*  (id "toc") once ui-conversation declares the conversation.view slot. */
		function apply(ctx) {
			ctx.effect(() => ctx.locale.register(NS, {
				zh,
				en
			}), "dsh-chat-history: dictionaries");
			const t = ctx.locale.bind(NS);
			ctx.effect(() => ctx.slots.inject("conversation.view", () => ctx.slots.register({
				name: "conversation.view",
				id: "toc",
				order: 20,
				locale: NS,
				label: () => t("view.toc"),
				inject: (sessionId) => {
					const session = ctx.sessions.binding(sessionId)?.session;
					const chatLabel = () => {
						try {
							const entries = typeof ctx.slots.entries === "function"
								? ctx.slots.entries("conversation.view")
								: [];
							const chat = entries.find((entry) => entry.options && entry.options.id === "chat");
							const label = chat === void 0 ? void 0 : chat.options.label;
							if (typeof label === "function") return label();
							return typeof label === "string" ? label : "";
						} catch {
							return "";
						}
					};
					if (session === void 0) return { chatLabel };
					return {
						chatLabel,
						/** Pull one older page; progress is measured by the panel
						*  against the live `useChat` order length. */
						loadOlderPage: async () => {
							await session.loadOlder();
							if (typeof session.consumeOlder === "function") session.consumeOlder();
						}
					};
				}
			}, TocPanel)), "dsh-chat-history: conversation view tab");
		}
		//#endregion
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});
