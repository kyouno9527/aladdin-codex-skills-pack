# Aladdin Codex Skills Pack

给 Windows 上刚开始使用 Codex 的 MMO 手游策划准备的一套 starter skills。

## GitHub 拉取后怎么开始

鑫哥从 GitHub clone 完后，在 Codex 里打开这个目录，然后直接发：

```text
阿拉丁，我 clone 好了。请读取 ALADDIN_ONBOARDING.md，通过问题引导我把本机 Codex 环境部署好；能自动执行的你直接执行，需要账号授权、安装软件、移动旧 Superpowers、网页登录的步骤先问我确认。
```

阿拉丁会先问少量问题，然后安装 skills、检查 Windows 工具链、配置工作区 `AGENTS.md`、按需启动 Chrome CDP、按需下线 Superpowers，并输出验收报告。

## 里面有什么

- `skills/aladdin-mmo-planner`: MMO 手游策划专用入口。
- `skills/aladdin`: 阿拉丁主工作法，按知、行、验、结推进任务。
- `skills/aladdin-visual-map`: 中文可视化图谱、Mermaid、脑图、Canvas、系统关系图。
- `skills/game-design-theory`: 游戏设计理论、MDA、玩家心理、平衡。
- `skills/game-design-document`: GDD、一页案、pitch deck、系统文档生成。
- `skills/*`: 调查、矛盾分析、统筹、迭代、复盘、用户反馈、长期推进等方法论技能。
- `AGENTS.md`: 可复制到项目根目录的“阿拉丁”Codex 人格入口。
- `ALADDIN_ONBOARDING.md`: clone 后给阿拉丁读的首次部署引导。
- `docs/PERSONA.md`: 阿拉丁的人格口径，会贫但靠谱。
- `docs/VISUAL_MAPS.md`: 中文图谱输出指南。
- `tools/start-chrome-cdp.ps1`: Windows 上启动 Chrome CDP，默认端口 `9222`。
- `tools/check-cdp.ps1`: 检查 CDP 是否可连。
- `tools/disable-superpowers-after-aladdin.ps1`: Aladdin 安装成功后，安全下线旧 Superpowers skills。
- `tools/build-graph-html.mjs`: 把中文 nodes/links JSON 生成可打开的图谱网页。

## Windows 安装

1. 解压这个目录。
2. 右键 PowerShell，选择“以普通用户运行”。
3. 在 PowerShell 里进入本目录，例如：

```powershell
cd C:\Users\YourName\Downloads\aladdin-codex-skills-pack
```

4. 执行安装：

```powershell
powershell -ExecutionPolicy Bypass -File .\install.ps1
```

5. 重启 Codex，让新 skills 生效。

## Superpowers 清理

如果鑫哥之前装过 `obra/superpowers`，装好 Aladdin 后可以下线它。先看 dry-run：

```powershell
powershell -ExecutionPolicy Bypass -File .\tools\disable-superpowers-after-aladdin.ps1
```

确认后推荐先移走禁用：

```powershell
powershell -ExecutionPolicy Bypass -File .\tools\disable-superpowers-after-aladdin.ps1 -Apply
```

这会移到 `.codex\skills-disabled\...`，不是直接永久删除。确认不需要恢复时，再用 `-Apply -Permanent`。

## 中文图谱网站

如果需要像网页一样查看图谱，先让阿拉丁输出 `graph.json`，再执行：

```powershell
node .\tools\build-graph-html.mjs --input .\examples\sample-visual-graph.json --output .\graph.html --title 中文图谱
```

然后用浏览器打开 `graph.html`。

## 给 Codex 直接执行

如果希望鑫哥那边的 Codex 自己按部就班检查、安装和汇报，把这句发给它：

```text
请读取当前目录的 ALADDIN_ONBOARDING.md，通过问题引导我把本机 Codex 环境部署好。能自动执行的你直接执行，需要账号授权、安装软件、移动旧 Superpowers、网页登录的步骤先问我确认。不要保存或复制任何账号密码、token、cookies 或私人记忆。
```

## 建议使用方式

把本目录里的 `AGENTS.md` 放到鑫哥自己的项目根目录。之后在 Codex 里打开那个项目，就可以直接说：

```text
阿拉丁，帮我审一下这个 MMO 新服活动节奏。
```

或：

```text
阿拉丁，把这个职业设计整理成可给程序看的系统文档。
```

或：

```text
阿拉丁，把这套系统拆成中文可视化图谱，优先 Mermaid。
```

## 注意

本包不包含任何私人工作区路径、登录态、密钥或个人记忆。若要上传到 GitHub，建议先建私有仓库。
