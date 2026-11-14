# 今天我们要做什么？ · Project Ledger

只保存在本机的项目记录本：项目、进度、待办、下一步，外加一块能乱贴的线索板。
Windows 端，数据落在自己的 `AppData`，换机器用导出 / 导入搬家。

## 技术栈

Electron + 单文件网页。`main.js` 是窗口外壳，`index.html` 里内联了全部界面与逻辑，
没有后端、没有网络请求、没有外部依赖（除 Electron 本身）。

```
main.js        Electron 主进程：窗口、菜单、数据目录固定
index.html     应用本体（HTML/CSS/JS 全内联）
package.json   electron-builder 配置
build/icon.ico 应用图标
```

## 运行与打包

```bash
npm install
npm start          # 本地运行
npm run dist       # 用 electron-builder 打 Windows 安装包与便携版
```

打包产物落在 `dist/`，不入库。`main.js` 里把 `userData` 目录钉在了一个固定路径上，
是为了改产品名时老数据不会「变没」；换环境时可按自己的需要调整。

## 相关

- 发布页：<https://blacktimeishere.pages.dev/apps/today>
- 作者博客：<https://blacktimeishere.pages.dev/>

## 许可证

[MIT](LICENSE)
