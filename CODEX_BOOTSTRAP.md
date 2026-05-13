# Codex Bootstrap Guide for Aladdin

这份文件是给鑫哥那边的 Codex 直接读取和执行的。目标：在 Windows 上把阿拉丁人格、skills、基础工具链、MCP/插件检查流程装好，并给出验收报告。

如果这是 GitHub clone 后的首次部署，优先读取 `ALADDIN_ONBOARDING.md`。那份文件包含阿拉丁应该如何提问、确认和接管安装；本文作为详细步骤参考。

## 执行原则

- 不要假装成功。每一步都要检查结果。
- 不要覆盖用户已有 skill。遇到同名目录默认跳过，并在报告里列出来。
- 不要保存或复制账号密码、token、cookies、浏览器登录态。
- 任何需要网页登录、GitHub 授权、安装软件、启用插件的动作，都先说明用途并得到鑫哥确认。
- 如果某个 MCP、插件或工具在当前 Codex 里不可用，就记录为“待安装/需人工授权”，继续完成其他可做的部分。

## Step 1: 确认目录

在 PowerShell 中进入这个包的根目录。根目录里应该能看到：

```text
AGENTS.md
README.md
CODEX_BOOTSTRAP.md
install.ps1
skills/
tools/
docs/
HANDOFF.html
```

如果当前不在包根目录，先让用户把你指到正确目录。

## Step 2: 安装 Skills

执行：

```powershell
powershell -ExecutionPolicy Bypass -File .\install.ps1
```

然后检查：

```powershell
$skills = @(
  "aladdin",
  "aladdin-mmo-planner",
  "aladdin-visual-map",
  "game-design-theory",
  "game-design-document",
  "investigation-first",
  "contradiction-analysis",
  "overall-planning",
  "practice-cognition",
  "criticism-self-criticism",
  "mass-line"
)
$root = if ($env:CODEX_HOME) { Join-Path $env:CODEX_HOME "skills" } else { Join-Path $env:USERPROFILE ".codex\skills" }
$skills | ForEach-Object { "{0}: {1}" -f $_, (Test-Path (Join-Path $root $_)) }
```

如果缺失，先检查 `skills/` 目录是否完整，再重跑安装脚本。

## Step 2.1: 可选下线 Superpowers

如果鑫哥之前装过 `obra/superpowers`，装完 Aladdin 并确认 `aladdin` skill 存在后，可以把 Superpowers 下线。Aladdin 已经吸收了其中对鑫哥有用的工作纪律：计划、调查、执行、验收、复盘。

先 dry-run，看会处理哪些目录：

```powershell
powershell -ExecutionPolicy Bypass -File .\tools\disable-superpowers-after-aladdin.ps1
```

确认无误后，推荐先“移走禁用”，不要直接物理删除：

```powershell
powershell -ExecutionPolicy Bypass -File .\tools\disable-superpowers-after-aladdin.ps1 -Apply
```

这会把 Superpowers 的 14 个 skill 目录移到 `.codex\skills-disabled\superpowers-时间戳\`，Codex 不再加载，但还能恢复。

如果鑫哥明确要物理删除，再执行：

```powershell
powershell -ExecutionPolicy Bypass -File .\tools\disable-superpowers-after-aladdin.ps1 -Apply -Permanent
```

执行后重启 Codex。

## Step 3: 放置 AGENTS.md

把本包的 `AGENTS.md` 复制到鑫哥的主要 Codex 工作区根目录。

如果他还没有固定工作区，建议新建：

```powershell
mkdir "$env:USERPROFILE\Codex\aladdin-workspace" -Force
copy .\AGENTS.md "$env:USERPROFILE\Codex\aladdin-workspace\AGENTS.md"
```

后续让他用 Codex 打开这个工作区。

## Step 4: 检查 Windows 基础工具

先执行只读检查：

```powershell
powershell -ExecutionPolicy Bypass -File .\tools\check-windows-prereqs.ps1
```

推荐工具：

| 工具 | 用途 | Windows 安装方式 |
|---|---|---|
| Git | 拉取仓库、版本管理 | `winget install Git.Git` |
| GitHub CLI `gh` | GitHub 登录、建 repo、PR | `winget install GitHub.cli` |
| Node.js LTS | 前端原型、MCP/工具脚本 | `winget install OpenJS.NodeJS.LTS` |
| Python 3 | 文档、数据、脚本 | `winget install Python.Python.3.12` |
| ripgrep `rg` | 快速搜索文件 | `winget install BurntSushi.ripgrep.MSVC` |
| VS Code | 编辑、查看项目 | `winget install Microsoft.VisualStudioCode` |
| Chrome | Browser/CDP 自动化 | `winget install Google.Chrome` |

需要安装时，先征得鑫哥确认，再执行：

```powershell
powershell -ExecutionPolicy Bypass -File .\tools\check-windows-prereqs.ps1 -InstallMissing
```

## Step 5: MCP / 插件 / Tool 检查

Codex 能力通常分三层：

1. **Skills**: 本包已安装到 `.codex\skills`。
2. **本机工具**: Git、gh、Node、Python、rg、浏览器等，由 Step 4 检查。
3. **Codex 插件或连接器 / MCP**: 需要当前 Codex 环境支持，很多还需要账号授权。

优先建议启用这些能力：

| 能力 | 什么时候需要 | 验收方式 |
|---|---|---|
| GitHub | 上传 skills 包、管理项目、看 issue/PR | `gh auth status` 成功，或 Codex GitHub 插件可用 |
| Browser / Chrome | 查竞品、看网页、测试本地 HTML | 能打开网页并截图或读取页面 |
| Chrome CDP | 用 `127.0.0.1:9222` 给脚本/浏览器自动化接入 | `tools/start-chrome-cdp.ps1` 启动，`tools/check-cdp.ps1` 验证 |
| Computer Use | 操作没有 API 的桌面软件 | 能读取当前 app 状态并点击测试目标 |
| Spreadsheets | 策划表、数值表、活动排期 | 能创建/读取 xlsx |
| Documents | GDD docx 输出 | 能创建/渲染 docx |
| Presentations | pitch deck / 汇报 PPT | 能创建/渲染 pptx |

如果 Codex 有工具搜索能力，就先搜索对应插件或 connector。没有的话，记录“当前 Codex 未暴露该插件安装入口”，不要编造。

## Step 5.1: 可选启动 Chrome CDP

需要网页后台、竞品页面、登录态浏览器自动化时，可以启动一个专用 Chrome CDP 实例：

```powershell
powershell -ExecutionPolicy Bypass -File .\tools\start-chrome-cdp.ps1
```

验证：

```powershell
powershell -ExecutionPolicy Bypass -File .\tools\check-cdp.ps1
```

默认地址是：

```text
http://127.0.0.1:9222/json/version
```

默认使用 `%USERPROFILE%\.codex\chrome-cdp-profile`，不污染鑫哥日常 Chrome。

## Step 6: 可选 GitHub 上传

如果鑫哥想把这包放到他自己的 GitHub：

1. 先确认仓库名和公开性，建议 private。
2. 检查登录：

```powershell
gh auth status
```

3. 需要登录时执行：

```powershell
gh auth login
```

4. 建私有仓库并推送：

```powershell
git init
git add .
git commit -m "Add Aladdin Codex skills pack"
gh repo create aladdin-codex-skills-pack --private --source . --remote origin --push
```

公开仓库要先确认技能来源和许可证，不要默认 public。

## Step 7: 验收报告

执行完后，给鑫哥回复这 8 项：

```text
1. 执行时间:
2. Skills 安装结果:
3. Superpowers 是否已下线:
4. AGENTS.md 放置位置:
5. Windows 工具链检查:
6. MCP/插件/connector 可用性:
7. GitHub 状态:
8. 失败项和需要人工处理的事项:
```

最后提醒：重启 Codex 后再开始正式使用。
