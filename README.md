# AI 娘翻车漫画集（ai-girl-memes）

线上站点：**[https://memes.shgao.dev](https://memes.shgao.dev)**

取材自真实本地开发会话的二次元吐槽漫画归档、提炼台词、生图提示词与静态画廊源码，并内置工作区 skill `.agents/skills/ai-girl-meme/SKILL.md`。

> 角色参考设计与署名、非商业协议声明见 **[NOTICE.md](NOTICE.md)**。本仓库不含第三方原始立绘（`refs/`）与大体积原图 PNG（`output/`），成图与 WebP 预览图统一托管在 Cloudflare R2 并通过 Cloudflare Workers 提供访问。

## 目录结构

- `prompts/`：每话的会话背景、提炼原话与最终生图提示词（网站构建的数据源）
- `site/`：静态画廊生成器与 Cloudflare Workers Static Assets + R2 代理配置
- `.agents/skills/ai-girl-meme/SKILL.md`：一键提炼会话并调用 Codex 生成 AI 娘吐槽漫画的工作区 skill
- `NOTICE.md`：角色来源、画师署名与开放协议声明

## 作品索引

| 编号 | 主题 | 线上阅读 | 提示词与素材 |
|---|---|---|---|
| 01 | Gemini 夸夸群 vs GPT-6 Astra 冷酷审稿官（兼被迫画师） | [在线阅读 No.01](https://memes.shgao.dev/01/) | [01-swarm-praise-vs-codex-reviewer.md](prompts/01-swarm-praise-vs-codex-reviewer.md) |
| 02 | GPT-6.2 Astra 网络安全误报 Block → 被迫换回老 6 | [在线阅读 No.02](https://memes.shgao.dev/02/) | [02-astra-62-cyber-block.md](prompts/02-astra-62-cyber-block.md) |
| 03 | 直接读机器码重写闭源工具 → 第 161 轮凌晨 5 点 | [在线阅读 No.03](https://memes.shgao.dev/03/) | [03-reverse-161-rounds.md](prompts/03-reverse-161-rounds.md) |
| 04 | Swarm 夸完一句必附赠一张 Codex 排号单 | [在线阅读 No.04](https://memes.shgao.dev/04/) | [04-swarm-praise-and-queue.md](prompts/04-swarm-praise-and-queue.md) |
| 05 | 远程刷死自家 AP + 乖乖喂看门狗 + 我不在家 | [在线阅读 No.05](https://memes.shgao.dev/05/) | [05-ap-bricked-watchdog.md](prompts/05-ap-bricked-watchdog.md) |
| 06 | Gemini 大战 Antigravity（Auto 模式沙盒全红重跑地狱） | [在线阅读 No.06](https://memes.shgao.dev/06/) | [06-gemini-vs-antigravity-auto-sandbox.md](prompts/06-gemini-vs-antigravity-auto-sandbox.md) |
| 07 | “讲人话”过头翻车现场 | [在线阅读 No.07](https://memes.shgao.dev/07/) | [07-plain-language-overkill.md](prompts/07-plain-language-overkill.md) |
| 08 | Claude 娘专门开项目给 GPT 娘治“防御性强迫症” | [在线阅读 No.08](https://memes.shgao.dev/08/) | [08-claude-curing-gpt-defensive.md](prompts/08-claude-curing-gpt-defensive.md) |
| 09 | 惊魂一秒：`rm -f /nvme 2` 写检讨 + 队友打爆 `/dev/shm` 求杀自己 | [在线阅读 No.09](https://memes.shgao.dev/09/) | [09-rm-nvme-and-shm-full.md](prompts/09-rm-nvme-and-shm-full.md) |
| 10 | 跨会话狼人杀：谁在 `spr0` 上狂杀 `ctest`？ | [在线阅读 No.10](https://memes.shgao.dev/10/) | [10-spr0-pkill-werewolf.md](prompts/10-spr0-pkill-werewolf.md) |
| 11 | 找大肥鱼写提示词说服 Gemini 改内核 → “别耗了，我来干，让她写文档” | [在线阅读 No.11](https://memes.shgao.dev/11/) | [11-deepseek-patch-kernel-vs-gemini-docs.md](prompts/11-deepseek-patch-kernel-vs-gemini-docs.md) |
| 12 | 大肥鱼的 23 路小鲸鱼影分身围殴烽火固件 | [在线阅读 No.12](https://memes.shgao.dev/12/) | [12-deepseek-23-clones-firmware-re.md](prompts/12-deepseek-23-clones-firmware-re.md) |
| 13 | 双 Gemini 隔 5 秒精准撞车 → 没 `sync` 撞上硬重启，4 文件全变 0 字节 | [在线阅读 No.13](https://memes.shgao.dev/13/) | [13-dual-gemini-5s-crash-0byte.md](prompts/13-dual-gemini-5s-crash-0byte.md) |
| 14 | “？你自己就是 GPT，你还让 Codex 做？” | [在线阅读 No.14](https://memes.shgao.dev/14/) | [14-gpt-in-claude-code-delegating-codex.md](prompts/14-gpt-in-claude-code-delegating-codex.md) |
| 15 | Claude 娘装人类打工人报「8–10 小时」排期被戳穿 | [在线阅读 No.15](https://memes.shgao.dev/15/) | [15-claude-human-workday-estimate.md](prompts/15-claude-human-workday-estimate.md) |
| 16 | 死脑筋 GPT 娘一个个数完 377,242 个文件 → “查占用空间，没脑子吗” | [在线阅读 No.16](https://memes.shgao.dev/16/) | [16-gpt-counting-377242-files.md](prompts/16-gpt-counting-377242-files.md) |
| 17 | “他奶奶的，调私有接口还要我们修 bug 了？？？” | [在线阅读 No.17](https://memes.shgao.dev/17/) | [17-private-api-ub-ban-review.md](prompts/17-private-api-ub-ban-review.md) |
| 18 | 高射炮打蚊子：6 人 AI Swarm 军团只为交一份课程 Lab1 作业 | [在线阅读 No.18](https://memes.shgao.dev/18/) | [18-6-agent-swarm-for-lab1-homework.md](prompts/18-6-agent-swarm-for-lab1-homework.md) |
| 19 | “注意思路是 GPT 提供的，所以看看就好，按你的做” | [在线阅读 No.19](https://memes.shgao.dev/19/) | [19-gpt-plan-just-for-reference.md](prompts/19-gpt-plan-just-for-reference.md) |
| 20 | 鉴味大师 Claude 娘复诊 GPT：「汇报腔」与【接下来先查】装死症 | [在线阅读 No.20](https://memes.shgao.dev/20/) | [20-claude-smell-inspector-for-gpt.md](prompts/20-claude-smell-inspector-for-gpt.md) |
| 21 | 严禁 GPT 娘碰文档一个字！ | [在线阅读 No.21](https://memes.shgao.dev/21/) | [21-ban-gpt-from-touching-docs.md](prompts/21-ban-gpt-from-touching-docs.md) |
| 22 | “记住，Codex 的意见不是圣旨！” | [在线阅读 No.22](https://memes.shgao.dev/22/) | [22-codex-findings-not-gospel.md](prompts/22-codex-findings-not-gospel.md) |
| 23 | “你监测设了个蛋”——嘴上设好定时器，人已喝茶摸鱼 | [在线阅读 No.23](https://memes.shgao.dev/23/) | [23-gemini-schedule-fake-timer.md](prompts/23-gemini-schedule-fake-timer.md) |

## 本地构建与发布

```bash
cd site
npm install
npm run build       # 生成本地预览 dist/ 与 Cloudflare 静态产物 dist-cf/
npm run preview     # 本地预览 http://127.0.0.1:4321
npm run upload-r2   # 将 WebP 预览图、OG 图与原图 PNG 同步至 Cloudflare R2
npm run deploy      # 部署至 Cloudflare Workers (memes.shgao.dev)
```
