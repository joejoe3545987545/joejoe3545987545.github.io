# 林贤九 · 个人主页

手写 HTML + CSS，零依赖、零构建。线上地址：<https://joejoe3545987545.github.io/>

## 本地预览

```powershell
node serve.mjs
```

打开 <http://127.0.0.1:5173/>。端口被占用会自动往后试，控制台会打印真实地址。
也可以直接双击 `index.html`。

## 文件

| 文件 | 说明 |
|---|---|
| `index.html` | 页面结构（关于 / 作品 / 联系） |
| `styles.css` | 全部样式，颜色和尺寸写在顶部 `:root` |
| `assets/` | 作品截图（NotePlus 主窗口、ChessBoardGame 主菜单） |
| `serve.mjs` | 本地预览服务器，只用 Node 内置模块 |

## 改样式

`styles.css` 顶部：`--accent` 强调色、`--maxw` 内容宽度、`--radius` 圆角；深色模式跟着系统走。
