# 中文可视化图谱

Aladdin 包里带了三类图谱能力：

- `aladdin-visual-map`: 阿拉丁的中文可视化图谱入口。
- `mindmap`: 适合主题树、脑图、版本规划。
- `json-canvas`: 适合输出 Obsidian Canvas / `.canvas` 文件。

## 最简单用法

直接对阿拉丁说：

```text
阿拉丁，把这个系统拆成中文可视化图谱，优先 Mermaid。
```

或：

```text
阿拉丁，给我一张中文 Mermaid 图，说明这套经济循环。
```

## 推荐格式

| 需求 | 推荐格式 |
|---|---|
| 直接在 Codex 对话里看 | Mermaid |
| 脑图 / 主题树 | Mermaid mindmap 或 PlantUML mindmap |
| 系统关系 / 依赖 / 产消循环 | Mermaid flowchart |
| Obsidian 可编辑图谱 | JSON Canvas |
| 发给别人打开 | 自包含 HTML + Mermaid |
| 像网站一样拖动/点击查看 | `tools/build-graph-html.mjs` |

## 中文图谱规则

- 节点用中文短词。
- 关系线用中文动词：`产出`、`消耗`、`驱动`、`限制`、`解锁`、`转化`、`验证`。
- 不把长段话塞进节点，解释放在图下面。
- 图谱必须服务判断、沟通或交付，不做装饰。

## 示例提示词

```text
阿拉丁，把这个新服活动拆成：玩家路径、资源产消、付费点、风险指标四块，用中文 Mermaid 输出。
```

```text
阿拉丁，把这些系统整理成 Obsidian Canvas，节点用中文，关系线写清楚“产出/消耗/解锁/限制”。
```

```text
阿拉丁，把这个版本需求画成制作依赖图，标出哪些环节会卡程序、美术、运营。
```

## 生成网页图谱

如果要像我们之前那种 `graph.html` 一样打开看图谱内容，使用内置脚本：

```powershell
node .\tools\build-graph-html.mjs --input .\examples\sample-visual-graph.json --output .\graph.html --title 中文图谱
```

输入 JSON 格式：

```json
{
  "title": "新服活动结构图",
  "nodes": [
    { "id": "活动目标", "label": "活动目标", "group": "目标", "primary": true, "note": "提高首周留存。" }
  ],
  "links": [
    { "source": "活动目标", "target": "主线任务", "label": "落到" }
  ]
}
```

阿拉丁可以先根据策划内容生成这个 JSON，再运行脚本生成 `graph.html`。
