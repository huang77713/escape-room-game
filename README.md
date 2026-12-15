# 深海禁区 · ABYSS

第一人称深海解谜试玩版，包含医疗舱序章。建议使用支持 WebGL 2 的桌面浏览器和键鼠。

## 部署

将 main 分支根目录作为静态站点发布，入口为 index.html，无需安装依赖或执行构建。也可以下载 index.html 离线试玩。

## 操作

WASD 移动，鼠标环顾，左键检查或按住拖动机关。F 切换手电，H 查看提示，Esc 暂停。浏览器未锁定指针时可按住右键环顾。

## 开发

main.js 包含场景和交互逻辑，ui 包含页面结构和样式。使用 Node.js 和 Bash 重新构建。

```sh
npm install --no-save three@0.170.0 esbuild@0.28.2
bash build
```

Three.js 授权见 THREE-LICENSE.txt。
