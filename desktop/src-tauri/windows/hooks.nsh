; 自定义 NSIS 安装器配置（通过 tauri.conf.json -> bundle.windows.nsis.installerHooks 引入）
; 作用：Tauri 模板只会 !define MUI_ICON，但不调用 MUI_INTERFACE 也不会写入 exe 资源，
;       导致安装器/卸载器 exe 图标不生效。这里用编译期的 Icon / UninstallIcon 指令强制写入。
; Icon 指令为编译期指令，放在被 !include 的文件中同样全局生效。

; 安装器 exe 图标（独立安装包图标，区别于应用秒表图标）
Icon "C:\Users\houjia\Documents\GitHub\ChronoSync\desktop\src-tauri\icons\installer-icon.ico"
; 卸载器 exe 图标
UninstallIcon "C:\Users\houjia\Documents\GitHub\ChronoSync\desktop\src-tauri\icons\installer-icon.ico"
