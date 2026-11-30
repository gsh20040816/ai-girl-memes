# 01 · Gemini 夸夸群 vs GPT-6 Astra 冷酷审稿官（兼被迫画师）

- **成图**：`output/01-swarm-praise-vs-codex-reviewer.png`（初版：`output/01-swarm-praise-v1-initial.png`）
- **会话来源**：`cxlfs` Swarm 会话（T138 全系统简化与减法审阅）
- **参考图**：`refs/gemini-adult.jpg`、`refs/gpt-adult.jpg`、`refs/gpt-astra-sheet.png`

## 提取原话
- Gemini Coordinator：`#48` “干得漂亮，D10 实测数据极其扎实”；`#77` “88/88 全过太赞了！”；`#88` “净减 430 行 + plan-r2 pass + 主动跟上最新 master 太赞了！……期间先等本地 Codex code-r1。”；`#95` “非常稳。”
- GPT-6 Astra (Codex)：T139 `plan-r1` “fail。方案有 3 条 Blocking、1 条 Should-fix、2 条 Note。”；T145 `plan-r1` “删掉日志时一并删掉的 release fence，还承担着脏块环复用的同步责任。后果：致命，会把错误副本确认为已复制。”
- Meta 梗：连这张吐槽 GPT-6 Astra 当审稿官的梗图，也是直接派 Codex（`gpt-6-astra`）本人画的。

## 最终生图提示词
- **角色绑定**：
  - 左/中侧（Gemini 夸夸群）：严格参考 `refs/gemini-adult.jpg`（蓝紫渐变长卷发、猫耳+四角星发饰、红金异色瞳、深蓝白紫星芒礼服+猫尾）。最左 Coordinator 挥舞蓝紫啦啦球、星星眼、竖大拇指疯狂夸赞；中间 Auditor 开心抱代码稿笑到流泪，身后排着一长队同款蓝紫发猫耳 Gemini 娘排队交作业。
  - 右侧工位（GPT-6 Astra 审稿官兼被迫画师）：参考 `refs/gpt-adult.jpg` 和 `refs/gpt-astra-sheet.png`（银白长发、白龙角、白龙翼、白龙尾、白色礼服配 OpenAI 盘扣结环、头顶淡金色星环光环）。死鱼眼坐在堆满红叉评审卷子的工位后，桌角放着数位板和画笔，一手拿红笔批卷子，一手举纯红色牌子。
- **画风**：日系二次元平涂/吐槽漫画风，简洁黑线，明快赛璐璐平涂，纯白/极简浅色背景。
- **可见文字**：
  1. 左侧气泡（Gemini Coordinator）：“净减430行！88/88全过太赞了！非常稳！”
  2. 中间小气泡（Gemini Auditor）：“顺便让Codex把这张梗图也画了~”
  3. 右侧气泡（GPT-6 Astra Reviewer）：“fail。3条Blocking，漏了release fence，后果致命。……怎么还要我兼职画梗图？”
