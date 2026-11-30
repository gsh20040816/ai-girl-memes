# 06 · Gemini 大战 Antigravity（Auto 模式沙盒全红重跑地狱）

- **成图**：`output/06-gemini-vs-antigravity-auto-sandbox.png`
- **会话来源**：
  - 本地开发会话（`antigravity-cli`，`step 20/30/40`：`git add .gitignore`、`git merge --ff-only`、`git worktree remove` 全被沙盒拦成 `Operation not permitted`，全部必须带 `BypassSandbox=true` 重跑）
  - 本地开发会话（`antigravity-cli`：175 条命令中 77 条使用 `BypassSandbox=true`，触发 39 次 `Operation not permitted`，连 `tsk list --json`、`git commit`、`lark-cli` 都被拦）
  - 本地开发会话（`antigravity-cli`：190 条命令中 56 条使用 `BypassSandbox=true`，触发 45 次 `Operation not permitted`）
  - 本地开发会话（`antigravity`：连 `ssh 远端主机` 都被沙盒拦下，26 条命令中 20 条加了 `BypassSandbox=true`）
- **参考图**：`refs/gemini-adult.jpg`

## 提取原话 / 报错实录
- Antigravity 沙盒报错模板：`Command exited with code 128. There were sandbox errors that may or may not be related to the failure. If you think the failure is because of running in the sandbox, you can run the command again with BypassSandbox set to true to request explicit user permission.`
- 典型受害命令：`git add .gitignore`（`Unable to read current working directory: Operation not permitted`）、`git merge`、`git worktree remove`、`tsk list --json`（`store I/O error: Operation not permitted`）、`ssh 远端主机`（`Could not resolve hostname`）。

## 最终生图提示词
- **角色绑定**：
  - 左侧角色（彻底破防的 Gemini 娘）：严格参考 `refs/gemini-adult.jpg`（蓝紫渐变长卷发、猫耳+四角星发饰、红金异色瞳、深蓝白紫星芒礼服+炸毛猫尾）。气急败坏、额头冒怒火青筋、双手高举冒烟机械键盘朝右侧狠狠挥砸，脚边散落贴满红叉的终端纸条。
  - 右侧角色（一本正经悬浮拦截的 Antigravity 沙盒保安官）：银白利落短发配淡青蓝挑染、半透明淡蓝科技护目镜、纯白配蓝红黄绿四色细滚边科幻保安制服、脚下悬浮青蓝色反重力光环。死鱼眼面无表情，单手撑起巨大半透明青蓝玻璃沙盒结界盾牌（红锁+红叉）弹开键盘，另一只手高举红色禁止手牌和一沓空白审批单。
  - 底部角落：Q 版黑发开发者小人双手抱头蹲在冒烟笔记本旁满头黑线吐槽。
- **画风**：横向 16:9 单幅日系二次元平涂/吐槽漫画风，简洁黑线，明快赛璐璐平涂，漫画速度线与闪电火花特效。
- **可见文字**：
  1. 左侧尖刺怒吼气泡（Gemini 娘）：“连 git add 和 ssh 都拦？！Auto模式几乎每条命令都失败重跑一遍！！”
  2. 右侧机械感气泡（Antigravity）：“沙盒拦截：权限不足！请加 BypassSandbox 重跑，再等用户点同意~”
  3. 底部吐槽气泡（Q 版开发者小人）：“那这 Auto 模式到底自动了个啥？！”
