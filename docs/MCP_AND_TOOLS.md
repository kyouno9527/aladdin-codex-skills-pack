# MCP, Plugins, and Tools

这份说明用于阿拉丁在鑫哥电脑上判断“还能装什么能力”。

## 能自动装的

- 本包里的 skills: 执行 `install.ps1`。
- Windows CLI 工具: 执行 `tools/check-windows-prereqs.ps1` 检查，得到许可后加 `-InstallMissing`。

## 需要授权或当前 Codex 支持的

这些不能在没有入口的情况下硬装或假装已经可用：

| 能力 | 需要什么 | 阿拉丁应该怎么处理 |
|---|---|---|
| GitHub connector / plugin | Codex 插件入口或 `gh auth login` | 先检查 `gh auth status`，需要登录则让鑫哥授权 |
| Browser / Chrome | Codex 浏览器工具或本机浏览器权限 | 能用就测试打开网页；不能用就记录缺口 |
| Chrome CDP | 本机 Chrome，远程调试端口，例如 `9222` | 执行 `tools/start-chrome-cdp.ps1` 后检查 `/json/version` |
| Computer Use | Codex 桌面自动化权限 | 先读 app state，不能读就记录缺口 |
| Documents / Spreadsheets / Presentations | Codex 插件或本地 Python/Office 依赖 | 先检查是否有对应工具；没有就只做 Markdown/CSV fallback |
| Figma / Canva / Cloudflare | 账号授权和插件支持 | 只在鑫哥明确需要时安装/授权 |

## 推荐最小可用集

对 MMO 手游策划，最小可用集是：

1. Skills 安装成功。
2. `AGENTS.md` 放进项目根目录。
3. Git、rg、Node、Python 可用。
4. GitHub CLI 可选，但如果要上传 GitHub 就必须可用。
5. 文档类插件不可用时，先输出 Markdown；等 Documents/Presentations 可用后再转 docx/pptx。

注：如果机器上还装着 `obra/superpowers` 那 14 个 skills，Aladdin 验收通过后可以用 `tools/disable-superpowers-after-aladdin.ps1` 下线，避免两个总工作法同时触发。

## 验收命令

```powershell
git --version
gh auth status
node --version
python --version
rg --version
```

如果 `gh auth status` 失败，不代表 skills 安装失败，只代表 GitHub 尚未登录或未授权。

## Chrome CDP

CDP 是 Chrome DevTools Protocol，适合让脚本或 Codex 通过 `127.0.0.1:9222` 控制一个专用 Chrome 实例。它不是 skill 本身，而是本机浏览器能力。

启动：

```powershell
powershell -ExecutionPolicy Bypass -File .\tools\start-chrome-cdp.ps1
```

检查：

```powershell
powershell -ExecutionPolicy Bypass -File .\tools\check-cdp.ps1
```

默认使用独立浏览器资料目录：

```text
%USERPROFILE%\.codex\chrome-cdp-profile
```

这样不会污染鑫哥平时用的 Chrome 登录态。需要登录某个后台时，在这个专用 Chrome 里手动登录即可。
