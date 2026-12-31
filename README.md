# 豆包运动室

[打开线上游玩页](https://arekejoker.github.io/doubao-motion/)

轻量版在浏览器里实时绘制三维角色。黑短发、红围巾和黑裙保持固定，支持 16 个动作、连续播放、三个景别、环绕视角和三种灯光。需要支持 WebGL 2 的浏览器。

- 拖动舞台旋转镜头，用滚轮或双指缩放。双击或按 `0` 回到全身视角。
- 拖动进度条暂停并查看姿势。空格切换播放，`[` 和 `]` 切换动作。
- 手机竖屏下左右滑动动作列表，通过「视角」和「灯光」切换面板。

「打开本机完整版」仅供已持有对应版本、获得授权的用户使用。选择解压后的 `Doubao-Motion.html`，浏览器会检查文件大小和 SHA-256，通过后在隔离的框架中运行。文件不会上传或保存在网站中。公开仓库不含写实版模型、贴图、音频或离线包。

## 本地构建和自测

使用 Node.js 22 或更新版本和 Chromium。

```sh
npm ci
npm run build
BROWSER_BIN=/path/to/chromium npm test
```

默认测试拦截请求并从本地 `site/` 读取网页。设置 `LOCAL_PLAYER` 为本机文件路径可以额外测试本地载入。使用 `npm test -- --live` 复查线上资源和交互，该模式忽略 `LOCAL_PLAYER`。

## 发布

`main` 保存源代码和构建输出。GitHub Pages 从 `gh-pages` 分支根目录提供 `site/` 的内容。更新前请核对待发布文件，仅包含页面、脚本、样式、图标、许可和 `.nojekyll`。

```sh
git subtree push --prefix site origin gh-pages
```

三维渲染使用 [Three.js](site/three-license.txt)。依赖随页面一起加载。
