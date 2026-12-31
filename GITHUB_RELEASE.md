# Antigravity Dashboard v1.0.43

## v1.0.43 更新内容

- **状态栏新增可选的「压缩次数」模块（[#401](https://github.com/wycocoyu/agy-context-dashboard/pull/401)，感谢 [@jayshen2](https://github.com/jayshen2)）**：显示当前会话上下文已压缩几次，点开浮卡可看上下文占用、触发 `/compact`、跳到上下文详情。默认隐藏，在「底栏模块与顺序」里开启（支持 12 种语言）。状态栏布局设置仍能被旧版本读取，原有上下文浮卡的压缩计数来源保持不变。

## 安装与升级

- **桌面端扩展包**：将 `antigrative-dashboard-1.0.43.zip` 解压到 `~/.gemini/config/plugins/` 之外的独立目录，运行 `python3 manage.py install`（Windows 用 `python manage.py install` 或 `./install.ps1`，已安装用户也可直接在面板点击「检查更新」，详情见 [README.md](README.md)）。
- **IDE 扩展包**：下载 `antigrative-dashboard-ide-1.0.43.vsix`，在 IDE 扩展视图选择「从 VSIX 安装」。
- **CLI 状态栏**：运行 `python3 manage.py install-cli`（或 `python3 manage.py install --with-cli`）。
- **右键菜单汉化（可选）**：安装后在设置页点击安装或运行 `python3 manage.py host-menu-patch --apply`（macOS 需终端有 App 管理权限，宿主更新后 sidecar 会尝试自动重装，完全重启 Antigravity 后生效）。

---

## What changed in v1.0.43

- **Optional Compactions module in the status bar ([#401](https://github.com/wycocoyu/agy-context-dashboard/pull/401), thanks [@jayshen2](https://github.com/jayshen2))**: Shows how many times the current conversation's context has been compacted, with a popover offering context usage, a `/compact` button and a shortcut to context details. Hidden by default, turn it on under Status Bar Modules (all 12 languages). The layout preference stays readable by older releases, and the existing context card keeps its previous compaction count source.

## Install or update

- **Desktop App bundle**: Extract `antigrative-dashboard-1.0.43.zip` to a standalone folder outside `~/.gemini/config/plugins/` and run `python3 manage.py install` (`python manage.py install` or `./install.ps1` on Windows, or use **Check for updates** in the panel, see [README.en.md](README.en.md)).
- **IDE extension**: Download `antigrative-dashboard-ide-1.0.43.vsix` and choose **Install from VSIX…** in the IDE Extensions view.
- **CLI status line**: Run `python3 manage.py install-cli` (or `python3 manage.py install --with-cli`).
- **Context-menu localization (optional)**: Install from settings or run `python3 manage.py host-menu-patch --apply` (on macOS the terminal needs App Management permission, after host updates the sidecar attempts to re-apply automatically, taking effect after a full relaunch).
