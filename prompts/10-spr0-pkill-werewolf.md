# 10 · 跨会话狼人杀：谁在 `spr0` 上狂杀 `ctest`？

- **成图**：`output/10-spr0-pkill-werewolf.png`
- **会话来源**：Claude Code `cxlfs` 会话（跨会话协作：`cxlfs-c9` / `cxlfs-7f` (`claude-fable-5-1`) / `cxlfs-0f`）
- **参考图**：`refs/claude-adult.jpg`

## 提取原话
- `cxlfs-c9`（T31）：“spr0 上有人在反复按模式杀进程（命令行含 "ctest" 的进程都被杀）：我任何含 ctest 字样的 ssh 会话都立刻 "Connection closed"。”
- `cxlfs-7f`（T19，`claude-fable-5-1`）：“不是本会话……我自己一条含 "[c]test" 字样的 ssh 命令也被立刻断开……已回复 T31 会话，并提醒 T10 会话（它跑基准，最可能用了 pkill -f 模式）改为按 pid 杀。”
- `cxlfs-0f`（T10）：“不是我在杀进程……我刚测了掉线率：同一条 `echo plain-ok` 连续 6 次掉 1 次，`echo freq` 4 次掉 1 次，`echo has-ctest` 3 次掉 1 次，与命令内容无关，是 spr0 经 跳板机的 ssh 连接本身不稳定（约 20–30% 的会话被对端立刻关闭）。”

## 最终生图提示词
- **角色绑定**：三位同款 Claude 娘严格参考 `refs/claude-adult.jpg`（暖橙色长直发配微卷发尾、琥珀金色瞳孔、左侧橙色星芒菊花发饰配黑白丝带流苏、米白橙黑高腰长裙）。左侧 T31 气急败坏指认中间，面前笔记本亮红色断线叉号；中间 T19 冷汗直流举手自证清白并甩锅指向右侧；右侧 T10 淡定托着星芒笔记本，指着脚边冒黑烟、网线松动的破跳板机路由器。
- **画风**：日系二次元平涂/吐槽漫画风，简洁黑线，明快赛璐璐平涂，浅色极简办公室背景。
- **可见文字**：
  1. 左侧气泡（T31 Claude 娘）：“谁在用pkill狂杀ctest？！我ssh一含ctest就秒断！”
  2. 中间气泡（T19 Claude 娘）：“不是我！我也被断了！肯定是跑基准的T10干的！”
  3. 右侧气泡（T10 Claude 娘）：“我测了，连echo都30%掉线，凶手是破跳板机！”
