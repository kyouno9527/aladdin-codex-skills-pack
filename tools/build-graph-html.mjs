#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

function argValue(name, fallback = null) {
  const index = process.argv.indexOf(name);
  if (index === -1 || index + 1 >= process.argv.length) return fallback;
  return process.argv[index + 1];
}

const input = argValue("--input");
const output = argValue("--output", "graph.html");
const title = argValue("--title", "中文图谱");

if (!input) {
  console.error("Usage: node tools/build-graph-html.mjs --input graph.json --output graph.html --title 中文图谱");
  process.exit(1);
}

const raw = fs.readFileSync(input, "utf8");
const graph = JSON.parse(raw);

if (!Array.isArray(graph.nodes) || !Array.isArray(graph.links)) {
  console.error("Graph JSON must contain { nodes: [], links: [] }.");
  process.exit(1);
}

const safeData = JSON.stringify({
  title: graph.title || title,
  nodes: graph.nodes,
  links: graph.links,
});

const html = `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <style>
    :root {
      --bg: #f7f8fa;
      --ink: #1f2933;
      --muted: #667085;
      --line: #d0d7de;
      --panel: #ffffff;
      --accent: #2563eb;
      --accent-2: #d97706;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      color: var(--ink);
      background: var(--bg);
    }
    header {
      padding: 18px 22px;
      background: var(--panel);
      border-bottom: 1px solid var(--line);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }
    h1 { margin: 0; font-size: 20px; letter-spacing: 0; }
    .meta { color: var(--muted); font-size: 13px; }
    main { display: grid; grid-template-columns: minmax(0, 1fr) 320px; min-height: calc(100vh - 65px); }
    #stage { width: 100%; height: calc(100vh - 65px); background: #fbfcfe; }
    aside {
      border-left: 1px solid var(--line);
      background: var(--panel);
      padding: 16px;
      overflow: auto;
      height: calc(100vh - 65px);
    }
    .hint { color: var(--muted); font-size: 13px; line-height: 1.5; margin: 0 0 14px; }
    .card { border: 1px solid var(--line); border-radius: 6px; padding: 12px; margin-bottom: 10px; }
    .card h2 { margin: 0 0 8px; font-size: 16px; }
    .card p { margin: 6px 0; color: var(--muted); line-height: 1.45; font-size: 13px; }
    .tag { display: inline-block; font-size: 12px; color: #0f766e; background: #ccfbf1; padding: 2px 6px; border-radius: 999px; }
    svg text { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
    .node circle { fill: #ffffff; stroke: var(--accent); stroke-width: 2; }
    .node.primary circle { stroke: var(--accent-2); stroke-width: 3; }
    .node text { fill: var(--ink); font-size: 13px; pointer-events: none; }
    .link { stroke: #9aa4b2; stroke-width: 1.5; }
    .link-label { fill: #5b6472; font-size: 12px; pointer-events: none; }
    @media (max-width: 900px) {
      main { grid-template-columns: 1fr; }
      aside { height: auto; border-left: 0; border-top: 1px solid var(--line); }
      #stage { height: 68vh; }
    }
  </style>
</head>
<body>
  <header>
    <h1 id="title"></h1>
    <div class="meta" id="meta"></div>
  </header>
  <main>
    <svg id="stage" role="img" aria-label="图谱"></svg>
    <aside>
      <p class="hint">拖动节点调整位置。点击节点查看详情。节点和关系都使用中文，方便给团队直接看。</p>
      <div id="details" class="card">
        <h2>图谱说明</h2>
        <p>选择一个节点查看说明。</p>
      </div>
      <div class="card">
        <h2>关系</h2>
        <div id="links"></div>
      </div>
    </aside>
  </main>
  <script>
    const graph = ${safeData};
    const width = () => document.getElementById("stage").clientWidth || 900;
    const height = () => document.getElementById("stage").clientHeight || 640;
    const svg = document.getElementById("stage");
    const details = document.getElementById("details");
    const linksPanel = document.getElementById("links");
    document.getElementById("title").textContent = graph.title || "中文图谱";
    document.getElementById("meta").textContent = graph.nodes.length + " 节点 · " + graph.links.length + " 关系";

    const nodes = graph.nodes.map((node, index) => ({
      id: String(node.id),
      label: node.label || String(node.id),
      group: node.group || "",
      note: node.note || "",
      primary: Boolean(node.primary),
      x: width() / 2 + Math.cos(index) * 180,
      y: height() / 2 + Math.sin(index) * 180,
      vx: 0,
      vy: 0,
    }));
    const byId = new Map(nodes.map(node => [node.id, node]));
    const links = graph.links
      .map(link => ({
        source: byId.get(String(link.source)),
        target: byId.get(String(link.target)),
        label: link.label || "",
      }))
      .filter(link => link.source && link.target);

    function tick() {
      const w = width();
      const h = height();
      for (const node of nodes) {
        node.vx += (w / 2 - node.x) * 0.0008;
        node.vy += (h / 2 - node.y) * 0.0008;
      }
      for (const link of links) {
        const dx = link.target.x - link.source.x;
        const dy = link.target.y - link.source.y;
        const distance = Math.max(1, Math.hypot(dx, dy));
        const force = (distance - 170) * 0.0016;
        const fx = dx / distance * force;
        const fy = dy / distance * force;
        link.source.vx += fx;
        link.source.vy += fy;
        link.target.vx -= fx;
        link.target.vy -= fy;
      }
      for (let i = 0; i < nodes.length; i += 1) {
        for (let j = i + 1; j < nodes.length; j += 1) {
          const a = nodes[i];
          const b = nodes[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const distance = Math.max(1, Math.hypot(dx, dy));
          const force = Math.min(2.5, 1600 / (distance * distance));
          const fx = dx / distance * force;
          const fy = dy / distance * force;
          a.vx -= fx;
          a.vy -= fy;
          b.vx += fx;
          b.vy += fy;
        }
      }
      for (const node of nodes) {
        if (node.dragging) continue;
        node.vx *= 0.86;
        node.vy *= 0.86;
        node.x = Math.max(45, Math.min(w - 45, node.x + node.vx));
        node.y = Math.max(35, Math.min(h - 35, node.y + node.vy));
      }
      render();
      requestAnimationFrame(tick);
    }

    function render() {
      svg.setAttribute("viewBox", "0 0 " + width() + " " + height());
      svg.innerHTML = "";
      for (const link of links) {
        const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
        line.setAttribute("class", "link");
        line.setAttribute("x1", link.source.x);
        line.setAttribute("y1", link.source.y);
        line.setAttribute("x2", link.target.x);
        line.setAttribute("y2", link.target.y);
        svg.appendChild(line);
        if (link.label) {
          const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
          text.setAttribute("class", "link-label");
          text.setAttribute("x", (link.source.x + link.target.x) / 2);
          text.setAttribute("y", (link.source.y + link.target.y) / 2 - 6);
          text.setAttribute("text-anchor", "middle");
          text.textContent = link.label;
          svg.appendChild(text);
        }
      }
      for (const node of nodes) {
        const group = document.createElementNS("http://www.w3.org/2000/svg", "g");
        group.setAttribute("class", "node" + (node.primary ? " primary" : ""));
        group.setAttribute("transform", "translate(" + node.x + "," + node.y + ")");
        group.style.cursor = "grab";
        const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        circle.setAttribute("r", node.primary ? 28 : 23);
        const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
        text.setAttribute("text-anchor", "middle");
        text.setAttribute("dy", "4");
        text.textContent = node.label;
        group.appendChild(circle);
        group.appendChild(text);
        group.addEventListener("pointerdown", event => startDrag(event, node, group));
        group.addEventListener("click", () => showNode(node));
        svg.appendChild(group);
      }
    }

    function showNode(node) {
      details.innerHTML =
        "<h2>" + escapeHtml(node.label) + "</h2>" +
        (node.group ? "<span class='tag'>" + escapeHtml(node.group) + "</span>" : "") +
        "<p>" + escapeHtml(node.note || "暂无说明") + "</p>";
      const related = links.filter(link => link.source === node || link.target === node);
      linksPanel.innerHTML = related.length
        ? related.map(link => {
            const other = link.source === node ? link.target : link.source;
            return "<p><strong>" + escapeHtml(link.label || "关联") + "</strong> → " + escapeHtml(other.label) + "</p>";
          }).join("")
        : "<p>暂无关系。</p>";
    }

    function startDrag(event, node, group) {
      event.preventDefault();
      node.dragging = true;
      group.style.cursor = "grabbing";
      const move = moveEvent => {
        const rect = svg.getBoundingClientRect();
        node.x = moveEvent.clientX - rect.left;
        node.y = moveEvent.clientY - rect.top;
        node.vx = 0;
        node.vy = 0;
      };
      const up = () => {
        node.dragging = false;
        group.style.cursor = "grab";
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
      };
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
    }

    function escapeHtml(value) {
      return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;");
    }

    render();
    requestAnimationFrame(tick);
  </script>
</body>
</html>`;

fs.mkdirSync(path.dirname(path.resolve(output)), { recursive: true });
fs.writeFileSync(output, html, "utf8");
console.log(`Wrote ${output}`);

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
