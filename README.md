# 今天我们要做什么？ · Project Ledger

只保存在本机的项目记录本：项目、进度、待办、下一步，外加能乱贴的线索板。
Windows 端，数据落在自己的 `AppData`，换机器用导出 / 导入搬家。

当前版本：**1.7.0**

## 功能

- **项目档案**：项目名称、状态、进度、待办与下一步；主界面卡片可按住拖动排序，顺序会记住。
- **归档**：完成（`done`）的项目可收进独立的归档板块，编号从 `NO.xx` 变为 `A.xx`，还原后回到在册末尾。
- **线索板**：便签、照片与连线。
  - **多块线索板**：顶部标签切换、`＋ 新建`、`F2` 改名、复制、删除；`[` `]` 翻页。每块板各自保存卡片、连线、缩放比例与滚动位置，切板自动退出连线 / 堆叠并清空撤销栈。
  - **按住空白处拖动页面**：画布空白处按住鼠标左键或中键平移整页；卡片顶部条仍只拖卡片。
  - **可拖动的悬浮工具坞**：便签、照片、连线、堆叠、新建一页、看全部收进画布上的「工具」方块；按住方块可拖到任意位置并记住落点，按下缩放、松手回弹；点开每个按钮都有一句说明文字。
- **备份**：导出 / 导入 JSON 备份（`version: 3`），导入兼容旧版单板备份。
- 单文件、无后端、无网络请求；数据全部保存在本机 `localStorage`。

## 下载

- 安装包 / 便携版：<https://github.com/blacktimeishere/today-project/releases/latest>
- 也可以通过发布页的夸克网盘下载：<https://blacktimeishere.pages.dev/apps/today>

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
