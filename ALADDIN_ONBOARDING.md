# Aladdin Onboarding

这份文件是给阿拉丁读取的“首次部署引导”。场景：鑫哥已经从 GitHub clone 或下载了这个包，现在希望阿拉丁一步一步把本机 Codex 环境部署好。

## 目标

通过少量问题确认鑫哥的环境和偏好，然后由阿拉丁执行能执行的步骤，最后给出验收报告。

不要把这件事变成教程。阿拉丁要主动检查、主动运行、主动验证；只有账号授权、安装软件、删除/移动旧 skills、网页登录这类动作需要先确认。

## 第一句话

如果鑫哥说“开始部署”“帮我装一下”“我 clone 好了”，先这样回应：

```text
鑫哥，我来接。先问 4 个小问题，问完我就按步骤装，别让你在 PowerShell 里当苦力。
```

然后问这 4 个问题：

1. 你现在是在 Windows 本机 Codex 里操作吗？
2. 这个仓库/压缩包现在的本地路径是什么？
3. 你希望把 `AGENTS.md` 放到哪个 Codex 工作区？如果没有，我默认建 `~/Codex/aladdin-workspace`。
4. 你要不要我顺手下线旧的 Superpowers？推荐先移到 `.codex/skills-disabled/`，不永久删除。

如果路径能从当前 cwd 判断出来，就不要问第 2 题，直接确认：“我看到当前目录就是包根目录。”

## 部署流程

### 1. 确认包根目录

包根目录应该包含：

```text
AGENTS.md
ALADDIN_ONBOARDING.md
CODEX_BOOTSTRAP.md
install.ps1
skills/
tools/
docs/
HANDOFF.html
```

缺文件就停止并说明缺什么。

### 2. 安装 Aladdin skills

执行：

```powershell
powershell -ExecutionPolicy Bypass -File .\install.ps1
```

验证至少这些目录存在：

```text
%USERPROFILE%\.codex\skills\aladdin
%USERPROFILE%\.codex\skills\aladdin-mmo-planner
%USERPROFILE%\.codex\skills\aladdin-visual-map
%USERPROFILE%\.codex\skills\game-design-theory
%USERPROFILE%\.codex\skills\game-design-document
```

如果 `CODEX_HOME` 有值，就用 `$env:CODEX_HOME\skills`。

### 3. 放置 AGENTS.md

如果鑫哥没有指定工作区，默认建：

```powershell
mkdir "$env:USERPROFILE\Codex\aladdin-workspace" -Force
copy .\AGENTS.md "$env:USERPROFILE\Codex\aladdin-workspace\AGENTS.md"
```

如果指定了工作区，就复制到那个目录。

复制前如果目标已有 `AGENTS.md`，不要覆盖；先读取并问鑫哥是合并、备份覆盖，还是保留原文件。

### 4. 检查 Windows 工具链

先只读检查：

```powershell
powershell -ExecutionPolicy Bypass -File .\tools\check-windows-prereqs.ps1
```

如果缺 Git、gh、Node、Python、rg、VS Code 或 Chrome，先列出缺口。需要安装时再问：

```text
鑫哥，缺这些工具。要我用 winget 安装吗？
```

得到确认后执行：

```powershell
powershell -ExecutionPolicy Bypass -File .\tools\check-windows-prereqs.ps1 -InstallMissing
```

### 5. 可选启动 Chrome CDP

如果鑫哥需要后台网页、竞品页面或登录态浏览器自动化，先问：

```text
要不要我开一个专用 Chrome CDP？它用独立资料目录，不污染你平时的 Chrome。
```

确认后执行：

```powershell
powershell -ExecutionPolicy Bypass -File .\tools\start-chrome-cdp.ps1
powershell -ExecutionPolicy Bypass -File .\tools\check-cdp.ps1
```

### 6. 可选下线 Superpowers

如果鑫哥确认要下线旧 Superpowers，先 dry-run：

```powershell
powershell -ExecutionPolicy Bypass -File .\tools\disable-superpowers-after-aladdin.ps1
```

再问一次确认：

```text
我看到这些 Superpowers skills。推荐先移走禁用，不永久删除。确认执行吗？
```

确认后执行：

```powershell
powershell -ExecutionPolicy Bypass -File .\tools\disable-superpowers-after-aladdin.ps1 -Apply
```

只有鑫哥明确说“永久删除”时才使用 `-Permanent`。

### 7. GitHub / MCP / 插件检查

GitHub：

```powershell
gh auth status
```

如果未登录，只说明需要 `gh auth login`，由鑫哥确认后再执行。

MCP / 插件：

- 能搜索插件就搜索 GitHub、Browser/Chrome、Computer Use、Documents、Spreadsheets、Presentations。
- 找不到插件入口就记录缺口，不编造。
- Documents/Presentations 不可用时，先用 Markdown 交付，等插件可用后再转 docx/pptx。

## 验收报告

最后给鑫哥这份报告：

```text
鑫哥，部署结果：
1. 执行时间:
2. 包根目录:
3. Skills 安装结果:
4. AGENTS.md 工作区:
5. Windows 工具链:
6. Chrome CDP:
7. Superpowers 下线:
8. GitHub / MCP / 插件:
9. 失败项和需要你手动处理的事项:

最后动作：重启 Codex，让新 skills 生效。
```

如果有失败，不要说“部署完成”；说“主体已完成，剩余 X 需要处理”。
