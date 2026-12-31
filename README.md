# 豆包运动室 · 本机播放器

[打开播放器](https://arekejoker.github.io/doubao-motion/)

公开演示已下线。页面只读取已获授权的本机文件。选择 `Doubao-Motion.html` 可打开原版，选择 `试装.html` 可对照两种脸型。浏览器校验文件后在隔离框架中运行，文件不会上传。仓库当前版本不含人物模型和离线包。

## 测试与发布

使用 Node.js 22 或更新版本和 Chromium。运行 `npm ci` 安装测试依赖。用 `BROWSER_BIN=/path/to/chromium npm test` 验证本地静态文件。设置 `LOCAL_PLAYER` 可以额外验证本机文件的读取和退出。通过 `npm test -- --live` 检查正式页面，此模式忽略本机文件。

`site/` 无需构建。提交改动后用 `git subtree push --prefix site origin gh-pages` 更新 GitHub Pages。
