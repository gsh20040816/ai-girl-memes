---
name: ai-girl-meme
description: >-
  Extract funny moments from local Antigravity / antigravity-cli / Swarm
  sessions, bind canonical AI-girl character reference art, and generate
  anime gag-manga memes via Codex (gpt-6-astra, reasoning_effort=medium)
  with verified Chinese speech bubbles. Use when the user asks to turn a
  session, bug, review, or developer story into an AI-girl meme comic.
---

# AI 娘二次元梗图制作工作流

将本地 Antigravity 会话（或用户口述的开发趣事）提炼为日系二次元吐槽漫画，并通过本地 Codex（`gpt-6-astra`，`medium`）内置 `image_gen` 生成并归档到本工作区。

## 工作区目录约定

- `refs/`：角色参考原画立绘（默认优先复用本地已有立绘；缺失时再从 GitHub `shuaizenge/ai-girls` 或 `saya-ch/model-muses` 拉取）。
  - **Gemini 娘**：默认使用经典蓝紫发猫耳版 `refs/gemini-adult.jpg`（不要擅自换成红发 Neon 版，除非用户明确要求）。
  - **GPT / GPT-6 Astra 娘**：使用 `refs/gpt-adult.jpg` 搭配 `refs/gpt-astra-sheet.png`（银白长发白龙娘 + OpenAI 盘扣白礼服 + Astra 淡金色星环光环）。
- `prompts/`：按编号存放每次提取的会话素材、分镜文案与最终生图提示词（`<编号>-<短名>.md`）。
- `output/`：存放生成的梗图成图（`<编号>-<短名>.png`）。

## 执行步骤

### 1. 读取会话与提取梗点
- Antigravity IDE 会话位于：`~/.gemini/antigravity/brain/<conversation-id>/.system_generated/logs/transcript.jsonl`
- Antigravity CLI / Swarm 会话位于：`~/.gemini/antigravity-cli/brain/<conversation-id>/.system_generated/`（Swarm 看板消息在 `swarm/board.jsonl`，成员与模型列表在 `swarm/members.json`）。
- 提炼原则：
  - 保留原话里最有反差或最具情绪价值的金句（不要泛泛总结）。
  - 明确每个角色对应的真实模型，再决定出场的 AI 娘角色。
  - 若用户先要求“提取内容”，先输出原话与 1–2 个分镜方案供确认，再进入出图。

### 2. 准备角色参考图与提示词规范
- 明确写出**角色绑定**：逐一说明哪张参考图对应画面中哪个位置的角色，锁定发型、发色、瞳色、耳/角/翼/尾、服装与核心道具。
- **画风规范**：沿用参考图的日系二次元平涂/吐槽漫画风，简洁黑线、明快赛璐璐平涂，不要画成精致厚涂插画或广告风。
- **可见文字规范**：
  - 将所有需要渲染的中文台词集中放在“可见文字”列表中，用中文双引号括起来，明确每个气泡的归属角色与位置。
  - 明确禁止在纸堆、牌子、警戒线、手机屏幕或背景上出现多余文字、英文标签、水印或指令词。

### 3. 调用本地 Codex 出图
在工作区根目录执行 `codex exec`（固定使用 `gpt-6-astra` + `reasoning_effort=medium` 调用内置 `image_gen`）：

```bash
codex exec --model gpt-6-astra -c model_reasoning_effort=medium -c service_tier=default \
  --sandbox workspace-write --skip-git-repo-check \
  -C . \
  -o output/<name>.reply.md \
  "<完整提示词，明确要求保存到 output/<name>.png>"
```

- 如需多张图并行生成，可同时后台启动多个 `codex exec`，分别指定不同的输出文件名与 `.reply.md`。

### 4. 验收与归档
1. 使用 `read_file` 打开生成的 `output/<name>.png` 逐字核验：
   - 所有中文气泡是否清晰、零错字、无乱码、未遮挡角色脸部；
   - 角色外观（发色、异色瞳、猫耳/龙角/星环、服装）是否与参考图一致；
   - 是否出现多余水印、英文标签或指令词。
2. 若有文字错误或角色漂移，针对单点问题微调提示词重新出图。
3. 将原始素材、台词与最终提示词写入 `prompts/<name>.md`（注意脱敏：不含本地路径、会话 UUID、内部主机名或凭据），更新 `README.md` 索引，并向用户展示成图。
4. 自动同步线上画廊（若本地存在 `.env.cloudflare`）：
   - 在 `site/` 下执行 `npm run build && npm run upload-r2`（增量同步新生成的 WebP 预览图、OG 图与原图 PNG 到 Cloudflare R2）。
   - 将新增的 `prompts/<name>.md` 与 `README.md` 提交并推送到 GitHub `main`，触发 GitHub Actions 自动部署到 `https://memes.shgao.dev/`。
