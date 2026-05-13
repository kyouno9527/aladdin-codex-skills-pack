---
name: aladdin-visual-map
description: |
  Use when 鑫哥 asks Aladdin to make a visual map, graph, mind map, knowledge map, relationship diagram, system map, flowchart, dependency map, feature structure, economy loop, LiveOps calendar map, or any Chinese visual explanation of game planning content.
---

# Aladdin Visual Map

Use this skill to turn planning content into clear Chinese visual maps.

## Pick The Format

- **Quick inline explanation**: use Mermaid in the reply.
- **Mind map / topic tree**: use Mermaid `mindmap` or PlantUML mindmap.
- **System relation graph**: use Mermaid `flowchart` with Chinese node labels.
- **Obsidian / Canvas handoff**: create `.canvas` with `json-canvas`.
- **Shareable local artifact**: create a self-contained `.html` with embedded Mermaid.
- **Clickable graph website**: create nodes/links JSON and run `node tools/build-graph-html.mjs --input graph.json --output graph.html --title 中文图谱`.

If the user does not specify a format, default to Mermaid because Codex can render it inline.

## Chinese Rules

- Node names use Chinese.
- Edge labels use Chinese verbs: `驱动`, `消耗`, `产出`, `限制`, `解锁`, `转化`, `验证`.
- Keep each node short: 2-8 Chinese characters if possible.
- Put details below the diagram instead of stuffing long text into nodes.
- Do not create decorative diagrams. The map must help decide, explain, or hand off.

## Common Maps

### Feature Structure

```mermaid
mindmap
  root((新系统))
    玩家目标
    核心循环
    资源产消
    社交压力
    付费边界
    验收指标
```

### Economy Loop

```mermaid
flowchart LR
  日常玩法 -->|产出| 普通货币
  付费入口 -->|购买| 高级货币
  普通货币 -->|强化| 战力成长
  高级货币 -->|抽取| 稀有资产
  战力成长 -->|解锁| 高阶副本
  高阶副本 -->|产出| 稀有材料
```

### Production Dependency

```mermaid
flowchart TD
  玩法定稿 --> 美术需求
  美术需求 --> 原画
  原画 --> 建模
  建模 --> 动作
  动作 --> 引擎接入
  引擎接入 --> 验收
```

## Output Discipline

Always include:

1. The visual map.
2. A short explanation of how to read it.
3. Any assumptions.
4. The next useful action.

For complex systems, first make a coarse map, then offer to expand one branch.

## Graph Website Flow

When the user asks for a website-like graph:

1. Generate a JSON file with `nodes` and `links`.
2. Use Chinese node labels and Chinese edge labels.
3. Run:

```powershell
node .\tools\build-graph-html.mjs --input .\graph.json --output .\graph.html --title 中文图谱
```

4. Tell the user where `graph.html` is.
