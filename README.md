# Wi-Fi Atlas · Wi-Fi Aware 中文协议手册

[网站](https://daidaideaa.github.io/wifi-atlas/) · [协议指南](https://daidaideaa.github.io/wifi-atlas/#guide) · [报文参考](https://daidaideaa.github.io/wifi-atlas/#frames) · [实验室](https://daidaideaa.github.io/wifi-atlas/#lab) · [平台实现](https://daidaideaa.github.io/wifi-atlas/#platform) · [版本索引](https://daidaideaa.github.io/wifi-atlas/#sources)

15 个模块、32 篇原创解读。原有 #read/1 至 #read/20、#guide/1 至 #guide/4、#terms、#lab/1 至 #lab/6 和 #sources 保持可用。Ctrl / ⌘ + K 可搜索字段、节号、版本和 API。

## 复现几个边界

- [服务发现](https://daidaideaa.github.io/wifi-atlas/#lab/1) 中对比按需发布与被动订阅、主动订阅。用 jpeg,* 与 jpeg,small 观察通配。
- [排名与集群等级](https://daidaideaa.github.io/wifi-atlas/#lab/2) 中让 B 离开。比较 TSF 524287 和 524288 微秒。
- [窗口](https://daidaideaa.github.io/wifi-atlas/#lab/3) 中观察第 15、16 TU 的差别。
- [属性解析](https://daidaideaa.github.io/wifi-atlas/#lab/4) 从 Attribute ID 读起，最多输入 4096 个字符。34 类属性支持不同深度的结构解析。未知项按长度跳过。不能直接解析 PCAP、Radiotap 或整帧。
- [FTM](https://daidaideaa.github.io/wifi-atlas/#lab/5) 对照时差与理想距离。[调度](https://daidaideaa.github.io/wifi-atlas/#lab/6) 检查时隙交集。

- [首包路径](https://daidaideaa.github.io/wifi-atlas/#lab/7) 和 [配对推演](https://daidaideaa.github.io/wifi-atlas/#lab/8) 提供成功、拒绝、重试等分支。[统计工具](https://daidaideaa.github.io/wifi-atlas/#lab/9) 计算限时成功率和成功样本分位数。

## 证据与边界

旧版节号来自 v3.2 目录与修订表。[AOSP](https://source.android.com/docs/core/connect/wifi-aware) 和 [Android API](https://developer.android.com/reference/android/net/wifi/aware/AwarePairingConfig) 明确引用 v4.0。[联盟文件入口](https://www.wi-fi.org/file/wi-fi-aware-specification) 在表单前未显示修订号。未核实最新版全文、完整变更或认证计划修订号。文中的平台行为依据公开文档。实验与报文字节均为自制示例，未做真机互通、抓包验证或认证测试。

## 开发

静态 HTML、CSS 和经典 JavaScript，运行时无第三方依赖。content.js 存放章节与证据，app.js 负责路由与搜索，graphics.js 绘制时序，models.js 和 labs.js 分离计算与界面。新增文章追加到 chapters 末尾，避免改变既有编号。

在仓库根目录运行 node test.cjs。修改脚本或样式后运行 node test.cjs --stamp 更新 index.html 的资源版本，再运行 node test.cjs 复核，避免旧缓存与新页面混用。用 python3 -m http.server 8000 启动本地服务，访问 http://localhost:8000/ 。服务名摘要需要 HTTPS 或 localhost。可选的浏览器回归需要 Python Playwright 和 /usr/bin/chromium，运行 python3 browser_test.py http://localhost:8000/ 或传入完整 Pages 首页 URL（含末尾斜杠）。

沿用 main 上的 GitHub Actions，先执行 Node 测试，再按白名单打包静态文件发布到 Pages。新增运行时文件须同步检查工作流的打包清单。浏览器回归独立于部署流水线。

## 验证边界

- Node 检查每个属性示例的字段拼接、每个截断位置、嵌套长度、数字节序，并逐个改写载荷字节，验证结构报错或无损读取。通过这些测试不代表帧符合语义要求。
- v3.2 §9.5 的 25 个小节中有 24 个至少提供一个结构示例。同一小节可能定义多个属性。§9.5.20 的 0x1C 报告体按未知数据保留，未实现 IEEE 测距报告解析。
- v4.0 的 Android、Apple 和开源实现引用单独编目。版本切换只换对照说明。第三方目录中的日期、6 GHz 和章节线索单列，不能视为对联盟当前发布状态的确认。
- 浏览器测试使用 Chromium 视口模拟，覆盖内容页、字段、搜索、深浅主题与实验分支。未在手机硬件、Safari 或原生 SDK 上测试。运行期间不上传用户输入、密钥或抓包。
