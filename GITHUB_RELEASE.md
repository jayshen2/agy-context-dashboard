# Antigravity Dashboard v1.0.42

## v1.0.42 更新内容

- **修复打开看板后无法从顶部拖动窗口（[#398](https://github.com/wycocoyu/agy-context-dashboard/pull/398)，感谢 [@jayshen2](https://github.com/jayshen2)）**：从左侧栏打开「agy 上下文看板」时，面板盖住了宿主原生的可拖拽标题栏。现在页签栏可拖动窗口（页签仍可点击），单页设置模式新增 36px 顶部拖拽条，Windows 下增加右侧留白，避免版本号被窗口控制按钮遮挡。

## 安装与升级

- **桌面端扩展包**：将 `antigrative-dashboard-1.0.42.zip` 解压到 `~/.gemini/config/plugins/` 之外的独立目录，运行 `python3 manage.py install`（Windows 用 `python manage.py install` 或 `./install.ps1`，已安装用户也可直接在面板点击「检查更新」，详情见 [README.md](README.md)）。
- **IDE 扩展包**：下载 `antigrative-dashboard-ide-1.0.42.vsix`，在 IDE 扩展视图选择「从 VSIX 安装」。
- **CLI 状态栏**：运行 `python3 manage.py install-cli`（或 `python3 manage.py install --with-cli`）。
- **右键菜单汉化（可选）**：安装后在设置页点击安装或运行 `python3 manage.py host-menu-patch --apply`（macOS 需终端有 App 管理权限，宿主更新后 sidecar 会尝试自动重装，完全重启 Antigravity 后生效）。

---

## What changed in v1.0.42

- **Restore window dragging from the dashboard top bar ([#398](https://github.com/wycocoyu/agy-context-dashboard/pull/398), thanks [@jayshen2](https://github.com/jayshen2))**: With `agy Dashboard` open from the left sidebar, the panel covered the host's draggable titlebar, so the window could not be moved from the top. The workspace tab bar is now a drag region (tabs stay clickable), single-page settings mode gets a 36px top drag strip, and on Windows extra right padding keeps the version badge clear of the window control buttons.

## Install or update

- **Desktop App bundle**: Extract `antigrative-dashboard-1.0.42.zip` to a standalone folder outside `~/.gemini/config/plugins/` and run `python3 manage.py install` (`python manage.py install` or `./install.ps1` on Windows, or use **Check for updates** in the panel, see [README.en.md](README.en.md)).
- **IDE extension**: Download `antigrative-dashboard-ide-1.0.42.vsix` and choose **Install from VSIX…** in the IDE Extensions view.
- **CLI status line**: Run `python3 manage.py install-cli` (or `python3 manage.py install --with-cli`).
- **Context-menu localization (optional)**: Install from settings or run `python3 manage.py host-menu-patch --apply` (on macOS the terminal needs App Management permission, after host updates the sidecar attempts to re-apply automatically, taking effect after a full relaunch).
