# Wi-Fi Atlas

[阅读 Wi-Fi Aware 中文指南](https://daidaideaa.github.io/wifi-atlas/) · [交互实验室](https://daidaideaa.github.io/wifi-atlas/#lab) · [资料库](https://daidaideaa.github.io/wifi-atlas/#sources)

围绕附近两台设备怎样发现服务并建立连接，整理 Wi-Fi Aware（NAN）协议与工程笔记。首版有 20 篇短文、36 个术语和六个交互实验。首页的中心图标代表共享发现节拍，设备间通信不依赖中央接入点。

## 可以动手验证的问题

- [服务发现](https://daidaideaa.github.io/wifi-atlas/#lab/1) 中把发布改为 Solicited，再将订阅从 Passive 改为 Active。观察哪一端先发消息。
- [Master Rank](https://daidaideaa.github.io/wifi-atlas/#lab/2) 使用固定地址，区分偏好、随机因子和地址的比较优先级。
- [发现窗口](https://daidaideaa.github.io/wifi-atlas/#lab/3) 可对照窗口内与窗口外的等待时间。
- [属性解析器](https://daidaideaa.github.io/wifi-atlas/#lab/4) 从 Attribute ID 开始，支持 0x00–0x03 的基本字段。请先剥离整帧的外层头。
- [FTM 测距](https://daidaideaa.github.io/wifi-atlas/#lab/5) 演示往返时间与应答延迟的关系。
- [调度交集](https://daidaideaa.github.io/wifi-atlas/#lab/6) 用同信道时隙展示双方共同可用的时间。

## 维护和验证

使用 HTML、CSS、JavaScript 和 SVG，无第三方运行时依赖。GitHub Pages 从 main 根目录发布，页面均可用 URL 片段直接访问。克隆后在仓库根目录运行 `python3 -m http.server 8000`，打开 http://localhost:8000/ 。计算 Service ID 需要 HTTPS 或 localhost 的 Web Crypto 支持。运行 `node test.cjs` 验证实验逻辑。

| 文件 | 内容 |
| --- | --- |
| content.js | 指南、分组、参考资料和实验索引 |
| app.js | 页面、术语、路由、搜索和主题 |
| models.js、labs.js | 实验模型与界面 |
| graphics.js、atlas.svg、ui.css | 矢量插画、图标和响应式样式 |

## 资料范围

规范章节定位以 Wi-Fi Aware Specification v3.2 为准，平台接口请结合对应版本的开发文档。本站是独立学习项目，未附带受版权保护的标准原文。交互演示为简化模型，不代表厂商实测数据或一致性测试结果。
