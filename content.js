const sources=[
['Wi-Fi Alliance','Wi-Fi Aware™','技术概览与规范入口。本站使用 v3.2 的章节编号，查阅新版时请按章节名定位。','https://www.wi-fi.org/discover-wi-fi/wi-fi-aware'],
['Android Developers','Wi-Fi Aware overview','设备能力、发现会话、消息交换、数据连接与距离约束。','https://developer.android.com/develop/connectivity/wifi/wifi-aware'],
['Android Developers','PublishConfig.Builder','查阅服务名、过滤条件、发布模式和测距配置。','https://developer.android.com/reference/android/net/wifi/aware/PublishConfig.Builder'],
['Android Developers','SubscribeConfig.Builder','核对主动与被动订阅、最小和最大距离的接口语义。','https://developer.android.com/reference/android/net/wifi/aware/SubscribeConfig.Builder'],
['Android Open Source Project','WifiAwareStateManager.java','固定到一个源码快照，跟踪 attach、publish、subscribe 和异步事件。','https://android.googlesource.com/platform/packages/modules/Wifi/+/3464c66959556f5afb45f9f0233d8f1205ef95a6/service/java/com/android/server/wifi/aware/WifiAwareStateManager.java'],
['Apple Developer','Wi-Fi Aware framework','查阅支持条件、服务声明、设备配对与连接接口。','https://developer.apple.com/documentation/wifiaware'],
['Wireshark','Wi-Fi Neighbor Awareness Networking','抓包时对照 Wireshark 的 NAN 显示过滤字段。','https://www.wireshark.org/docs/dfref/w/wifi_nan.html'],
['Android Developers','Wi-Fi RTT','测距能力、权限与测距结果处理。','https://developer.android.com/develop/connectivity/wifi/wifi-rtt'],
['Android Open Source Project','Wi-Fi Aware 实现','平台、HAL 与设备支持的集成要点。','https://source.android.com/docs/core/connect/wifi-aware']
]
const groups=[
['基础与同步','集群、角色选举与发现窗口','layers','#2265ed'],
['服务发现','发布、订阅与服务匹配','signal','#008c8d'],
['数据通路','连接建立、调度与测距','link','#7851df'],
['报文与实现','帧结构、字段与平台接口','chip','#d77320']]
const experiments=[
['服务发现模拟器','切换发布和订阅模式，观察双方何时能发现服务。','signal'],
['Master Rank 计算器','修改优先级和随机因子，对比设备的排名。','layers'],
['发现窗口时间轴','移动观察起点，检查接收端何时能参加下一个窗口。','signal'],
['NAN 属性解析器','检查管理帧、帧体、信息元素或属性，下载合成 PCAP 复核。','chip'],
['FTM 测距计算器','改变往返时间和应答延迟，分离传播时间。','link'],
['调度重叠分析','点选两端在同一信道上的可用时隙，寻找交集。','list']]
const chapters=[
// 标题、英文索引、规范章节、交互实验、补充来源、问题、三个阶段、要点、例子、排查
['附近设备如何互联','Neighbor Awareness Networking','§2–4、§6',0,1,'没有路由器，两台手机如何互相发现并传一张照片？','对齐时间|发现服务|建立数据通路','Wi-Fi Aware 也称 NAN。设备先协调发现时间，应用再发布或订阅有名字的服务。只有需要传送业务数据时，才需要另行申请数据通路。','手机 A 发布 photo-share，手机 B 订阅同名服务。B 得到对端句柄后可以先询问是否接收，再为照片申请传输网络。','把日志拆成三处检查。系统能否启用 Aware，应用是否收到了发现回调，最后才是网络和套接字是否可用。'],
['集群的建立与合并','NAN Cluster','§3.3.8、§3.4',1,1,'附近同时存在两个集群，设备怎么选？','扫描信标|比较集群|调整同步','Cluster 是采用共同时间基准的设备集合。设备扫描已有集群，在没有合适集群时可建立新集群。集群选择要按规范比较 Cluster Grade 等信息。','两个房间原先各自形成集群，打开隔断后有设备听到了另一边的信标。它先评估是否应切换，再按新集群的节拍工作。','比较集群时，不能只拿两部手机的 Master Rank 做决定。记录 Cluster ID、时间戳与锚点信息，区分集群切换和集群内角色变化。'],
['主节点与锚点选举','Master Rank · Anchor Master','§3.3.2–3.3.4、§3.3.6',1,0,'相同的 Master Preference 会导致平局吗？','Master Preference|Random Factor|接口地址','Master Rank 是 64 位无符号数。最高 8 位是 Master Preference，接着 8 位是 Random Factor，低 48 位按 MAC[5] 到 MAC[0] 排列。稳定集群以最高排名设备为同步锚点。','若 A 的偏好值是 110，B 是 109，即便 B 的随机因子更大也无法反超。偏好相同时，才轮到随机因子决定次序。','实际设备维护 Anchor Master Record，信息通过信标传播。抓包中短时出现不同锚点是可能的。静态排名与离开示例分开看。离开示例假定旧记录已过期，未实现传播和完整角色迁移。'],
['时间同步与发现窗口','Discovery Window · TSF','§3.3.1、§3.3.5、§3.5',2,0,'两部设备怎样约在同一时刻醒来？','同步 TSF|等待 DWST|窗口内争用','以 v3.2 的 2.4 GHz 基本发现信道为例，相邻发现窗口起点相隔 512 TU，每个窗口持续 16 TU。1 TU 为 1.024 ms，因此两个数分别是 524.288 ms 和 16.384 ms。','若从窗口开始后第 100 TU 加入观察，且设备参加下一窗口，需要再等 412 TU，即 421.888 ms，才到下一窗口起点。','窗口开始只给出了通信机会。竞争、丢包、错过窗口和设备的实际监听安排都会改变发现时延。'],
['信标与节能','Sync Beacon · Discovery Beacon','§3.5–3.6、§9.2',2,0,'为什么在发现窗口以外也能抓到信标？','发现集群|同步时钟|按计划监听','Discovery Beacon 可帮助尚未同步的设备发现集群。Synchronization Beacon 在发现窗口内传播同步信息。二者服务于不同阶段，抓包要结合时间和属性判断。','在基本模型中，16 除以 512 得到 3.125%。这只表示发现窗口占一个周期的时间比例。','不要据此直接估算整机功耗。额外扫描、数据业务、其他网络的共存以及射频唤醒开销都不包含在这个比例中。'],
['发布与订阅','Publish · Subscribe','§4.1.3–4.1.4',0,2,'两端都启动了发现会话，为什么一直没结果？','发布端配置|订阅端配置|空口交互','Unsolicited 发布端主动发出通告。Solicited 发布端等待匹配的订阅请求。Active 订阅会发送请求，Passive 订阅只监听。','将发布设为 Solicited，订阅设为 Passive。只有这两台设备时，双方都在等待。把订阅改成 Active，就能观察请求和响应。','先确认会话成功启动且仍然有效，再检查有没有主动发送的一方。会话启动回调只说明本地操作成功。'],
['服务名与标识符','Service Name · Service ID','术语 Service ID、§4.1、§9.5.4',0,2,'抓包里只看到六个字节，如何判断是哪项服务？','规范化服务名|计算摘要|取前 6 字节','普通服务标识用服务名中的 ASCII 大写字母转小写后计算 SHA-256，取摘要前 48 位。两端应用需要事先约定服务名。','Photo-Share 和 photo-share 会得到同一普通 Service ID。photo.share 改变了分隔符，会得到另一个标识。可在模拟器里直接对照。','服务标识用来筛选候选服务，不能证明对端身份。还要区分规范中的隐私机制和普通服务标识，避免把敏感信息放进服务名。'],
['匹配过滤与服务信息','Match Filter · SSI','§4.1.3–4、§4.1.9、§9.5.4、附录 H',0,2,'同名服务很多，如何只找到合适的设备？','比较 Service ID|检查过滤条件|读取 SSI','Match Filter 可以进一步筛选服务。Service Specific Info 承载应用希望告知对方的服务信息。两类字段的用途不同，不能默认 SSI 会参与匹配。','打印服务可约定一个表示彩色能力的过滤项，另用 SSI 说明协议版本。字节编码、顺序以及收发方向都需要双方约定。','先做无过滤的对照实验，再只加一项。模拟器用逗号分隔有序项，星号表示零长度通配项。分别检查发布接收端与订阅接收端。'],
['发现后的短消息','Follow-up · PeerHandle','§4.1.7、§9.3',0,1,'订阅端发现了发布端，发布端也知道它吗？','接收发现回调|发送 Follow-up|对端收到消息','在 Android 的典型被动订阅流程里，订阅端先获得 PeerHandle。它可以通过发现会话发送短消息，使发布端也获得回复所需的对端上下文。','B 发现 A 后发送支持的文件类型。A 回复是否接受，再决定申请数据网络。短消息适合交换少量控制信息。','应用要处理消息丢失、重复与会话关闭。不要把临时句柄持久化成设备身份，也不要直接在发现消息里发送隐私数据。'],
['发现失败的排查顺序','Discovery troubleshooting','§4.1–4.2',0,3,'有时秒发现，有时一直收不到回调，先看哪里？','能力与权限|会话与匹配|窗口与无线环境','先核对系统是否支持且当前可用，再确认两端会话创建成功。记录发布类型、订阅类型、服务名、过滤项和有效期。','固定两台近距离设备，使用主动通告与被动订阅，关闭额外过滤条件。恢复原配置时每次只更改一个变量，重复记录首次发现时间。','有距离限制时还要核对 RTT 能力及回调种类。将超时次数单列，单看成功样本的平均时延会遗漏失败。'],
['建立数据通路','NAN Data Path · NDP','§6.2.1–6.2.4、§9.4.3',5,1,'为什么收到服务发现回调后还不能直接用 TCP？','请求通路|协商并接受|网络可用','NDP 是设备间承载业务数据的逻辑通路。在无需新建调度且不建立成对安全关联的简化分支中，可以通过 Data Path Request 与 Response 完成协商。','在 Android 里，用发现会话、对端句柄和安全配置构造网络请求。获得对应 Network 并确认地址信息后，再用该网络的 SocketFactory 创建连接。','带安全关联或新调度的分支可能有更多交互。区分对端拒绝、调度失败、网络不可用和应用端口未监听。'],
['链路与可用时间','NAN Data Link · NDL','§5.1–5.2、§6.2.3',5,0,'两台设备都支持同一个信道，为什么还需要协商？','公布可用性|寻找资源交集|协商 NDL','NDL 管理一对设备间的链路与调度关系，NDP 对应具体数据通路。两端需要在相同时间使用可兼容的信道资源。','若 A 在时隙 1、2、5 可用，B 在 2、3、5 可用，同一信道上的候选交集为 2 和 5。多个业务可以复用符合要求的链路资源。','位图相交只是可行性检查。实际还要考虑信道、周期、承诺类型、服务质量和并发约束。'],
['安全关联与隐私','Pairwise Security · Privacy','§6.2.2、§7',0,1,'发现同名服务后，可以直接相信对方吗？','识别候选|验证对端|保护数据','服务名用于发现。数据通路的保护和应用层的身份确认要分别设计。双方可以通过平台支持的安全配置来建立受保护的数据通路。','两台相机都发布同一服务，用户希望只连接自己的相机。应用可以先让用户确认配对对象，再按平台要求使用约定的凭据申请连接。','不要把长期稳定的账号、设备序列号或密钥放进公开的发现信息。服务可见性、设备配对和业务授权应分别测试。'],
['双向测距原理','Fine Timing Measurement · FTM','§8.1、§8.3.8',4,7,'两台设备没有共同的绝对时钟，如何估算距离？','测量往返时间|扣除应答间隔|换算单程距离','设响应方发出 FTM 的时刻为 t₁，发起方收到和发出 ACK 的时刻为 t₂ 与 t₃，响应方收到 ACK 为 t₄。理想单程传播时间为 [(t₄−t₁)−(t₃−t₂)] / 2。','两组差分分别来自各自的本地时钟。若往返间隔比应答间隔长 20 ns，理想传播距离约为 3 m。','时钟频偏、硬件延迟、首径识别和多径都会带来偏差。实验只演示时差换算，不代表设备能达到相应精度。'],
['按距离筛选服务','Ranging · Wi-Fi RTT','§8.3.1–8.3.4',4,3,'能否只显示身边两米内的打印机？','核对能力|设置距离条件|检查回调','支持 Aware 和 Wi-Fi RTT 的设备可以将距离用于发现筛选。Android 发布端启用测距，订阅端可指定以毫米计的距离条件。','针对两米范围可配置 2000 mm 的上限。收到带距离的回调时，再用实际距离和应用策略决定是否显示。','对端没有启用测距或设备缺少能力时，可能收到普通发现回调。若产品必须满足距离条件，应将未知距离单列处理。'],
['识别 NAN 管理帧','Beacon · SDF · NAF','§9.1–9.4',3,6,'抓包时如何区分同步、发现和通路协商？','识别帧类别|定位 NAN 头|解析属性','Beacon 用于发现与同步。Service Discovery Frame 可携带发布、订阅和 Follow-up 信息。NAN Action Frame 包括测距和数据通路建立等过程。','从一次连接日志中先定位带服务描述的 SDF，再寻找有关联的通路请求与响应。抓包时要确保监听信道覆盖目标交互。','完整 802.11 帧可能包含 Radiotap、MAC 头和其他字段。使用实验室的管理帧模式时，去掉 Radiotap 和尾部 FCS，保留 Frame Control 起的 MAC 头。属性模式则从 Attribute ID 开始。'],
['逐字节阅读属性','NAN Attributes · SDA','§9.5.1–9.5.4',3,6,'怎样定位下一项属性的起点？','读取 1 字节 ID|读取 2 字节长度|跳过指定载荷','属性由标识符、长度和载荷组成。长度按小端读取，指向后续载荷的字节数。Master Indication 的标识符为 0x00，载荷中依次是偏好值和随机因子。','00 02 00 64 2A 表示 ID 为 0、载荷长度为 2、Master Preference 为 100、Random Factor 为 42。下一项从偏移 5 开始。','先检查剩余长度。未知 ID 仍可按长度跳过。Service Descriptor 的可选字段取决于控制位，不能假定所有实例一样长。'],
['Android 接口与源码','WifiAwareManager · AOSP','§4、§6',0,4,'如何把 Android API 的事件映射到协议流程？','attach()|publish() / subscribe()|requestNetwork()','先检查 FEATURE_WIFI_AWARE、当前可用状态和目标系统要求的权限。通过 attach() 得到 WifiAwareSession，再创建发布或订阅会话。','跟踪 WifiAwareStateManager 中的会话处理与回调分发。给每次会话标记本地时间、会话 ID、发现事件和网络事件，避免混淆并行请求。','应用通常不直接控制集群选举。退出时释放网络请求、发现会话和父会话。源码快照便于跟读，具体机型还涉及 HAL 与固件。'],
['Apple 平台接入','WiFiAware · Network framework','§4、§6（概念对照）',0,5,'在 Apple 平台做附近连接，哪些约束要先对齐？','声明服务|完成设备配对|打开连接','Apple 提供 WiFiAware 框架，开发者需要按平台要求配置能力、声明服务并处理配对。建立业务连接还涉及 Network 框架。','做跨平台原型时，先列出双方支持的服务类型、角色和配对路径。把可发现、用户授权、网络就绪和应用握手分成四个检查点。','相同的技术名称不能保证应用互通。具体设备、系统版本、权限、配对方式及传输层约定都需要逐项验证。'],
['实测与日志对照','Measurement · Interoperability','§4、§6、§8',2,8,'怎样测出用户真正感受到的连接速度？','会话就绪|首次发现|首包到达','在同一台设备上用单调时钟记录请求、会话启动、首次发现、网络可用和第一条业务响应。把发现时延、建链时延和端到端时延分开统计。','例如 100 轮中 95 轮在设定时间内拿到首包，限时成功率是 95%。另外列出 95 轮成功样本的 P50 和 P95，注明 5 次失败停在哪个阶段。','此处数字仅示范统计口径。实测应固定机型、系统、距离和超时阈值，区分冷启动与已有集群，并报告干扰条件。']
]

sources.push(
 ['Wi-Fi Alliance','Wi-Fi Aware Specification','联盟下载入口。表单前未显示修订号，未提交资料或接受许可。','https://www.wi-fi.org/file/wi-fi-aware-specification'],
 ['Android Developers','AwarePairingConfig','API 34 引导方式常量直接引用 v4.0 §9.5.21.7。','https://developer.android.com/reference/android/net/wifi/aware/AwarePairingConfig'],
 ['Android Developers','Characteristics','运行时查询配对、即时通信等能力。','https://developer.android.com/reference/android/net/wifi/aware/Characteristics'],
 ['AOSP · wpa_supplicant','README-NAN-USD','v4.0 非同步发现的实现示例。','https://android.googlesource.com/platform/external/wpa_supplicant_8/+/88611417f21e6329aadf8f0e300392dd3738e804/wpa_supplicant/README-NAN-USD'],
 ['Wi-Fi Alliance','WFA128708 · 第 5 页','该证书列出 BLE、NDP、测距、配对及非同步发现。证书不能证明规范修订号。','https://api.cert.wi-fi.org/api/certificate/download/public?variantId=128666#page=5'],
 ['Wireshark','NAN 解析实现 · a7c7ace','用于交叉核对 ID、字段顺序和条件分支。实现可能与规范有差异。','https://github.com/wireshark/wireshark/blob/a7c7ace36addb973a0337f6cd243949f374af9f3/epan/dissectors/packet-wifi-nan.c'],
 ['IEEE 802.11 工作组','定位技术演进','802.11-2016 中的 FTM 与后续定位工作。','https://www.ieee802.org/11/Reports/tgbk_update.htm'],
 ['Apple Developer','Adopting Wi-Fi Aware','授权、服务声明与发现角色。','https://developer.apple.com/documentation/wifiaware/adopting-wi-fi-aware'],
 ['旧版书目 · 第三方索引','v3.2 修订表与目录','仅作历史定位，第三方直链不可用。请经联盟入口核对现行版本。','#sources/0/history'],
 ['AOSP','Android 17 架构说明','对比此前以固件为主的实现。','https://source.android.com/docs/core/connect/wifi-aware-architecture.pdf'],
 ['Android Developers','DiscoverySession','配对请求、引导和会话关闭。','https://developer.android.com/reference/android/net/wifi/aware/DiscoverySession'],
 ['Wi-Fi Alliance','规范目录','按 Wi-Fi Aware 筛选，核对正式文件入口。','https://www.wi-fi.org/specifications']
)
chapters.push(
 ['进一步发现服务','FSD · SDEA · GAS','§4.3、§9.5.4.1、附录 I',3,14,'首次匹配后，怎样再问打印机支持哪些纸型？','SDA 发现实例|SDEA 检查能力|进一步查询','进一步服务发现（Further Service Discovery）把详细查询放到初次相遇之后。先按 Instance ID 对齐描述和扩展，再看是否请求 FSD、是否采用 GAS。','打印机先通告简短服务信息。若采用 GAS 路径，查询方可通过 ANQP 请求更多服务属性，按会话关联响应。服务更新指示变化时，应重新评估本地缓存。','在 0x0E 示例中检查小端控制字。不要把普通 Follow-up、GAS 查询与业务套接字混为一个接口。平台未暴露原始动作帧时，只能记录可见的回调。'],
 ['从可用性到公共资源块','Availability · FAW · NDC · CRB','§5、§9.5.17、附录 K',5,14,'为什么两个位图都置 1，业务仍发不出去？','对齐时间基准|核对信道|确认承诺','先把 Map ID、起点、周期和位持续时间还原到同一时间轴。FAW 描述发现窗口以外的可用窗口。Potential 表示可协商的机会，Committed 表示已有承诺。相交部分仍要核对信道。','若 A 在 0–32 TU、B 在 16–48 TU 使用同一信道，交集仅为 16–32 TU。换到互不兼容的信道则没有共同资源。NDC 是共享调度关系的数据集群，CRB 是双方共同使用的时间与信道资源块。','分别记录 NDC 公共时段与 NDL 的额外安排。抓到新的 Sequence ID 时，先更新对应通告，再检查原先的延迟预算。附录 K 的布局仅供举例。'],
 ['在数据通路上连接 IPv6','Link-local · Network · Socket','§6.2.7、附录 J',5,1,'发现回调里没有 IP 地址，应该在哪一步连接？','申请 NDP|确认网络与对端|连接服务端口','IPv6 链路本地地址需要接口作用域。Android 客户端在网络能力变化回调中取得 WifiAwareNetworkInfo，读取 peerIpv6Addr，保留其作用域，并通过对应 Network 的 SocketFactory 创建套接字。','服务端先打开监听套接字，在支持的安全连接配置中声明端口。客户端核对端口与传输协议。若地址已经出现但 TCP 被拒绝，先检查服务是否还在监听，再重试发现。','onAvailable 只说明网络可用。记录 onCapabilitiesChanged、连接结果和首条业务响应。onLost 后关闭旧套接字，避免把上次会话地址用于新网络。'],
 ['配对引导与再次连接','Aware Pairing · Bootstrapping','v4.0 §9.5.21.7（Android 引用）',3,10,'扫描二维码以后，为什么还要等待配对结果？','公布能力|选择引导|核验结果','引导帮助双方选定建立信任的方式。先查询 Characteristics.isAwarePairingSupported()。对照远端公布的方式，让显示端与扫描端、NFC 标签与读取端互补。常量是能力位，不能把位图当作单一枚举。','在 Android API 34 以上的支持设备，发现后可用 initiateBootstrappingRequest 发起引导。按返回结果处理接受、拒绝或等待。继续配对后，分别记录配对结果、缓存策略和下一次验证结果。','0x2C 的状态仅描述引导。拒绝后停止本次路径，稍后重试时关联 Cookie，勿把 Cookie 写入共享日志。配对成功仍须检查数据通路保护与应用授权。字段布局按 Wireshark 交叉核对。'],
 ['非同步服务发现','USD · Unsynchronized Service Discovery','v4.0 §4.5（第三方目录线索，节号待核）',0,12,'没有共享发现窗口时，怎么解释一次成功的服务发现？','选择监听频率|收发发现帧|关联实例','USD 的设备无需先同步到同一个 NAN 集群。分析时把频率、停留时段和服务实例放在一条时间线上，不能直接套用 512 TU 的等待模型。','以 wpa_supplicant 的 NAN_PUBLISH 和 NAN_SUBSCRIBE 为例，先限定相同服务名和重叠的监听时间，再改变发布频率。记录开始、首次发现和到期事件，比较漏发现比例。','这是公开实现的实验设计。仅观察到 SDF 不能判定使用 USD，还要检查配置与同步上下文。下方实验只能验证服务匹配，未模拟扫描。'],
 ['用 Bloom Filter 筛选候选','Bloom Filter · SRF','§10、附录 D、F、G',3,17,'位图命中能证明对方在集合里吗？','构造位图|查询各位|确认候选','把多个对象映射到有限位图时，不同对象可能设置相同的位。在相同参数、未老化的模型里，所需位缺失可以排除，全部命中仍可能误报。SRF 还要看过滤策略。','假设甲设置 1、4 位，乙设置 2、5 位，第三个对象查询 1、5 位也会命中。此处位置为人工指定，便于观察误报。','核对字节序、过滤器长度、输入和散列参数。不要将集群规模估计的老化机制直接套给服务响应过滤。解析器仅划分 SRF 边界。'],
 ['由低功耗蓝牙触发发现','BLE · TDS · Seeker · Provider','§11、附录 N',0,13,'收到蓝牙广播后，Wi-Fi 已经连上了吗？','BLE 发现候选|启动 NAN|复核服务','Bluetooth LE 可以承担早期提示。按 Seeker、Provider 或 Browser 角色记录触发消息，再确认 Wi-Fi 侧是否启动发现。两种无线链路有独立的时序与失败原因。','对同一服务分别运行普通发现与 BLE 触发路径。用发起端单调时钟标记广播命中、NAN 启动和首次服务发现。若只有广播事件，排查触发策略和 Wi-Fi 可用状态。','位图命中可能误报。保留触发次数与实际匹配次数两个分母。证书中不同 BLE 角色独立列示，不能从一个角色推断所有角色都支持。'],
 ['NFC 交接与即时通信','NFC Handover · Instant Communication','§12.1–12.3',2,2,'触碰设备后，哪些步骤可以加速？','近场交接|加速发现|恢复常规节奏','协商交接有双方参与选择，静态交接由标签提供预置线索。两者都要继续检查目标服务与 Wi-Fi 可用性。近场触发与 v4.0 的配对引导属于不同问题。','Android 的 setInstantCommunicationModeEnabled 需先检查能力。该接口从发现会话启动起加速 30 秒，5 GHz 请求可能因监管限制回落到 2.4 GHz。这个期限属于平台接口。','把触碰时刻与会话启动时刻分开记录。比较 30 秒内和之后的首次发现分布，超时单列。普通 DW 实验只提供基准，未实现 NFC 或加速无线调度。'],
 ['从框架追到固件','Android 17 · AOSP · HAL','平台架构 · 无对应规范节号',0,18,'同一应用在两代 Android 上的日志为什么对不上？','应用请求|系统控制|芯片事件','AOSP 将 Android 16 及更早的设计描述为以固件为中心。Android 17 的架构文档重新划分了控制职责。排查前先确认设备实际采用的实现路径和构建版本。','针对一次 attach 失败，记录系统可用状态、并发 Wi-Fi 功能、框架请求与底层回调时间。只有请求且无回调时，继续核对接口边界，不能直接归因于空口丢包。','固定源码版本后再比对调用链。AOSP 架构说明不能替代具体厂商固件日志，也不能证明某台设备获得认证。']
)
const modulesIndex=[
 ['架构与接口',[1]],['集群与同步',[2,4,5]],['角色与锚点',[3]],['发布与订阅',[6,9,10]],['服务匹配与进一步发现',[7,8,21,26]],['可用性与调度',[22]],['数据链路与通路',[12,11]],['IPv6 与业务连接',[23]],['配对与安全',[13,24]],['测距与距离筛选',[14,15]],['快速与非同步发现',[25,27,28]],['帧与属性',[16,17]],['Android 实现',[18,29]],['Apple 实现',[19]],['跨平台验证',[20]]
]
const versions=[
 ['1.0','2015-05-01','首个公开版。仅核对历史条目。'],
 ['2.0','2017-10-20','Release 2 功能更新。AOSP 列出该版，逐项差异待核。'],
 ['3.0','2018-12-10','Release 3 功能更新。逐项差异待核。'],
 ['3.1','2020-01-15','加入 NFC 触发。参见交接与即时通信。'],
 ['3.2','2020-10-23','编辑性更新。本站旧版节号、附录与机制的定位依据。'],
 ['4.0','日期待核','Android、Apple 明确引用。配对、调度和 USD 有实现依据，完整变更待核。']
]
sources.push(
 ['Apple · 2026-12-17','Accessory Design Guidelines §55','第 329–335 页。适用于与 Apple 设备互通的对端，明确要求支持 v4.0。Apple 可能更新同一网址下的章节编号。','https://developer.apple.com/accessories/Accessory-Design-Guidelines.pdf#page=329'],
 ['Android Developers','Android 10 网络行为','通过 Wi-Fi Aware 建链传递 IPv6 地址和端口。','https://developer.android.com/about/versions/10/behavior-changes-all'],
 ['Apple Developer','Connecting devices for peer-to-peer Wi-Fi','配对后用 Network 框架建立连接。','https://developer.apple.com/documentation/wifiaware/connecting-paired-devices']
)
chapters.push(
 ['与 iPhone 互通的配对流程','iOS 26 · iPadOS 26 · NIRA · NIK','v4.0 §7.6.4、§9.5.21.2、§9.5.21.7（Apple §55.2–55.5）',3,21,'普通服务发现正常，为什么 iPhone 仍不能和配件配对？','核对认证与能力|按角色引导|设置或验证配对','Apple 要求互通对端通过 Wi-Fi Aware 认证，支持 NIK 缓存、成对保护、组播数据与管理帧保护、信标保护。首次配对和验证已有关系要分开记录。配件作为订阅端时使用主动订阅，发现 Apple 发布端后按六位 PIN 输入路径引导。','如果配件作为发布端，可在用户操作后暂时打开 Pairing Setup，配对时才发送 vendorName、modelName 和 pairingName 等 TXT 记录。配对完成后关闭新配对入口，重连时靠既有关系验证。NIRA 中的 Nonce 与 Tag 不是可以直接读取的长期密钥。','先核对 0x2A 的配对开关与缓存位，再检查 0x2C 的引导状态和 0x22 的套件声明。发现阶段避免传送稳定标识。此处描述 Apple 的对端要求，不能外推到任意两台 Android 设备。'],
 ['从发现到首包的 Apple 互通检查','GTK Required · Bulk · Realtime','v4.0 §9.5.4.2、§9.5.12、§9.5.17.1、§9.5.23.3、附录 J（Apple §55）',5,21,'配对成功后，为什么数据通路仍被拒绝或首包很慢？','发现声明|通路协商|地址与调度','检查发现阶段 SDEA 的 GTK Required，再检查数据通路请求中 NDPE 的同名位。前者在 v4.0 的引用位置为 §9.5.4.2 表 55，旧版 SDEA 位于 §9.5.4.1。AOSP nan.h 把 SDEA 标志放在控制字位 10，Wireshark 在 NDPE 控制字位 5 检查同名标志。不要跨字段复用掩码。','Apple 指南中 NDP 有两种含义。NAN Data Path 是承载链路，IPv6 Neighbor Discovery Protocol 是邻居发现。该互通路径不依赖后者解析地址。对端按附录 J 推导链路本地地址并更新路由，应用仍需选对接口。','Bulk 适合突发传输。Realtime 需要两端协调更高的可用性，检查基础设施信道、承诺时间和潜在可用性偏好。国家信息未知时，Apple 指南的 XZ 路径不使用 5 GHz。并发连接 AP 时再核对扩展基础设施属性。']
)
modulesIndex[13][1].push(30,31)
const v4Evidence=[
 [30,'§7.6.4','首次配对与验证','Apple §55.3',21],
 [31,'§9.5.4.2 表 55','SDEA · GTK Required','与 v3.2 编号不同',21],
 [31,'§9.5.12','国家信息与频段','Apple §55.3–4',21],
 [31,'§9.5.17.1','Availability 偏好','Apple §55.6',21],
 [30,'§9.5.21.2','套件与组密钥能力','Apple §55.3–4',21],
 [24,'§9.5.21.7','配对引导方式','Android API 34',10],
 [31,'§9.5.23.3','并发连接的信道信息','Apple §55.3–4',21],
 [31,'附录 J','Apple 对端的 IPv6 地址','Apple §55.6',21],
 [25,'节号待核','非同步发现 USD','wpa_supplicant',12]
]
experiments.push(
 ['数据通路与首包','切换新调度、拒绝、网络丢失和 TCP 端口状态。','link'],
 ['配对与重试','比较首次引导、稍后重试、拒绝和已配对验证。','chip'],
 ['首包时延统计','输入多轮毫秒数，将失败与超时纳入成功率。','list']
)
for(const [index,ids] of [[6,[11,23]],[7,[24,30]],[8,[20]]])for(const id of ids)chapters[id-1][3]=index
const platformSnippets=[
 ['Kotlin · Android 8.0+',`val request = SubscribeConfig.Builder()
    .setServiceName("atlas-print")
    .setSubscribeType(SubscribeConfig.SUBSCRIBE_TYPE_ACTIVE)
    .build()
session.subscribe(request, callback, handler)`,'假设已有 WifiAwareSession、DiscoverySessionCallback 与 Handler。先检查权限和可用性。等待 onSubscribeStarted，再记录 onServiceDiscovered。退出时关闭订阅。',3],
 ['Java · Android 8.0+',`PublishConfig config = new PublishConfig.Builder()
    .setServiceName("atlas-print")
    .setPublishType(PublishConfig.PUBLISH_TYPE_SOLICITED)
    .build();
session.publish(config, callback, handler);`,'此端等待匹配请求，与左侧 Kotlin 主动订阅搭配。onPublishStarted 后仍需监听对端消息，才能取得向该对端申请通路所需的 PeerHandle。',2],
 ['Swift · iOS 26+',`if let service = WASubscribableService
    .allServices["_atlas-print._tcp"] {
    let browser = NetworkBrowser(
        for: .wifiAware(.connecting(
            to: .matching(allowedPeers), from: service
        ))
    )
    // 在异步任务中运行 browser，选择已授权的端点
}`,'导入 WiFiAware 与 Network。服务需预先声明，allowedPeers 是应用针对已配对设备的 Predicate。这里仅构造浏览器。服务名未与 Android 示例做互通映射。',23]
]
const comparisons={
 14:['§9.5.4.1 · 按旧版布局拆分 SDEA。','Apple §55.3–4 引用 §9.5.4.2 表 55，要求检查 GTK Required。AOSP nan.h 将该标志定义在位 10。'],
 11:['§9.5.12 · 读取两字节国家信息。','Apple §55.3–4 引用 §9.5.12，说明位置未知时的 XZ 与频段限制。'],
 18:['§9.5.17 · 对照表 88–92 读取条目控制、位图与信道。','Apple §55.6 引用 §9.5.17.1，建议实时模式的基础设施信道潜在可用性偏好为 3。'],
 30:['§9.5.23.3 · 读取并发网络的信道与信标信息。','Apple §55.3–4 引用 §9.5.23.3，连接 AP 的对端需检查该扩展。'],
 34:['§9.5.21 · 安全属性组。','Apple §55.3–4 引用 §9.5.21.2，列出套件 ID 5 和 7。'],
 41:['§9.5.16 · 按公共前缀和 TLV 拆分。','Apple §55.3–4 要求通路请求检查 GTK Required。该位按 Wireshark 解释。'],
 44:['旧版 §9.5.21 仅作安全属性组对照，未据此推导引导属性。','Android AwarePairingConfig 与 Apple §55.3 都指向 §9.5.21.7。详细布局按 Wireshark 核对。']
}
sources.push(['AOSP · Wi-Fi HAL','NanBandIndex.aidl','固定源码快照。区分发现频段枚举、设备能力与实际通路。','https://android.googlesource.com/platform/hardware/interfaces/+/ee02c9a971b61396f98cb426b8fda99265dfea78/wifi/aidl/android/hardware/wifi/NanBandIndex.aidl'])
chapters.push(
 ['如何确认 6 GHz 数据通路','6 GHz · NDP · Transmit Power Envelope','v4.0 §6.2.8、§9.5.26–27（目录线索）',5,24,'设备支持 Wi-Fi 6E，就能确认这次 Aware 通路用了 6 GHz 吗？','确认平台实现|检查调度协商|核对业务信道','AOSP 的 NanBandIndex 将 6 GHz 发现频段编为 2。这个数字是 HAL 枚举，不能直接当作空口 Band ID。芯片能连接 6 GHz 接入点、系统能表达该频段、实际 NDP 在该频段承载数据，是三项独立证据。','先记录机型、固件、地区与并发 AP 频率。对照双方可用性通告的 Operating Class、Channel Bitmap 和最终协商，再从设备日志或授权抓包核实业务实际频率。只看到 AP 在 6 GHz 时，通路频段应填未知。','v4.0 的第三方目录另列设备能力扩展和发射功率包络。0x2A 的监管信息存在位只能提示字段是否有效。缺少正式原文与授权帧时，不能据此计算功率、推断监管许可或判断互通合规。下方模型只演示信道错配。']
)
modulesIndex[5][1].push(32)
const v4Index=[
 ['§4.5.1–4.5.5','USD 的两端行为、信道与终止',25,'AOSP 示例确认机制，未独立确认节号'],
 ['§6.2.8','6 GHz 通路',32,'AOSP 仅核对发现频段枚举'],
 ['§7.6.1–7.6.6','身份、能力、配对设置与验证',30,'AOSP 引用 §7.6.1.1–4，Apple 引用 §7.6.4'],
 ['§9.5.26','设备能力扩展',30,'Wireshark 可定位 0x2A'],
 ['§9.5.27','发射功率包络',32,'AOSP 仅确认 ID 0x2E，载荷与适用条件待核']
]
sources.push(
 ['AOSP · wpa_supplicant','nan.h · ab49c33','SDEA 控制位、服务协议类型与 0x2A–0x2E 的枚举。源码定义不能替代规范。','https://android.googlesource.com/platform/external/wpa_supplicant_8/+/ab49c33aef291e4d9cabe9a16f535bca40569a10/src/common/nan.h'],
 ['AOSP · wpa_supplicant','nan_de.c · ab49c33','对照 nan_de_alloc_sdf 和服务描述扩展的写入顺序。','https://android.googlesource.com/platform/external/wpa_supplicant_8/+/ab49c33aef291e4d9cabe9a16f535bca40569a10/src/common/nan_de.c'],
 ['Linux · mac80211','ieee80211-nan.h','核对 Beacon 标识、设备能力位与天线数量。','https://github.com/torvalds/linux/blob/60033c8dd82da88b3dc7bfdd0895dfcea7017078/include/linux/ieee80211-nan.h']
)
chapters.push(
 ['在 Wireshark 复核三种管理帧','PCAP · TShark · Public Action','§9.1–9.5（布局对照）',3,25,'为什么同一个属性在两个工具中显示的偏移不同？','核对输入起点|找到厂商标识|用字段交叉验证','实验室的合成文件使用原始 802.11 链路类型 105。按 24 B 管理帧头计算，SDF 在 6 B Public Action 前缀后进入属性区。NAF 还要经过 1 B 子类型。信标则先跳过 12 B 固定字段，逐个读取信息元素。实际抓包若含 Radiotap，文件中的位置要另加相应头长。','下载 atlas-synthetic.pcap，以 Wireshark 的 wifi_nan 显示过滤器查看。第二帧 SDEA 的两个控制字节是 44 04。按小端得到 0x0444，对应位 2、6 和 10。Wireshark 旧版可能只显示控制字，位 10 的解释来自 AOSP 定义。','三个示例用于验证结构，未填充某一真实业务所需的所有属性。TShark 4.4.19 已独立识别三种帧类型。导出文件始终由固定示例生成，输入框中的内容不会被下载。不要把示例时间、地址或状态关联成一次真实会话。']
)
modulesIndex[11][1].push(33)

const aidlRoot='https://android.googlesource.com/platform/hardware/interfaces/+/1a56e38edc2f2f6189ef405ee1edce554e15cbc0/wifi/aidl/android/hardware/wifi/Nan'
for(const [file,desc] of [
 ['PairingRequest','§7.6.1.1 · 发起请求时指定设置或验证。'],
 ['RespondToPairingIndicationRequest','§7.6.1.2 · 响应方按配对实例作决定。'],
 ['PairingRequestInd','§7.6.1.3 · 收到请求的事件。'],
 ['PairingConfirmInd','§7.6.1.4 · 配对结果与类型。'],
 ['IdentityResolutionAttribute','§9.5.21.6 · NIRA 的随机量与标记。'],
 ['BootstrappingMethod','§9.5.21.7 表 128 · 引导方式位定义。'],
 ['BootstrappingRequest','请求使用的会话与重试信息。'],
 ['BootstrappingConfirmInd','区分响应码、失败原因与等待秒数。'],
 ['PairingConfig','设置、缓存、验证和引导方式是不同配置项。'],
 ['Capabilities','核对 supports6g 与 supportsPairing。'],
 ['DataPathConfirmInd','区分通路实例号、建链结果与信道信息。'],
 ['DataPathChannelInfo','频率、带宽枚举与空间流。'],
 ['DataPathScheduleUpdateInd','调度更新可同时涉及多个 NDP。']
])sources.push(['AOSP · Wi-Fi HAL','Nan'+file,desc,aidlRoot+file+'.aidl'])
sources.push(['Linux · nl80211','NAN 调度接口 · 60033c8','直接引用 v4.0 表 80、93、100、109 与第 13 章。','https://github.com/torvalds/linux/blob/60033c8dd82da88b3dc7bfdd0895dfcea7017078/include/uapi/linux/nl80211.h#L3215-L3289'])
chapters.push(
 ['把配对请求与结果关联起来','Pairing Setup · Verification · NIRA','v4.0 §7.6.1.1–4、§9.5.21.6–7（AOSP 引用）',7,28,'引导已经收到 Accepted，为什么系统还在等待配对确认？','引导方式协商|设置或验证|读取最终结果','先看事件属于哪个过程。Bootstrapping 用 bootstrappingInstanceId 跟踪引导，Pairing 用 pairingInstanceId 跟踪设置或验证。发现会话和对端也有各自的标识。不能因两个整数相同就把它们视为同一请求。','假设设备 A 首次请求，设备 B 返回 Comeback。记录引导确认的等待值，按 Android HAL 给出的秒数等待，重试时带回同一次交互的 Cookie 并标为重试。只有收到配对确认，才核对 requestType、pairingSuccess 和 status。标准的节号排列与事件的时间顺序不同。','重连时先查双方是否保留关系、是否启用验证。NIRA 版本 0 的示例含 8 B Nonce 和 8 B Tag。AIDL 将两者分开交付，不能从这些字节直接读出配对身份密钥。共享诊断记录只保留本地别名、事件类型和结果，省略密钥、Cookie 与身份标记。'],
 ['调度切换时，哪一张时间表有效？','ULW · Unaligned Schedule · nl80211','v4.0 表 80、93、100、109（Linux 引用）',5,41,'发布了新的可用性，为什么短时间内还沿用旧信道？','读取计划|通知对端|确认切换','Linux nl80211 将本地调度拆成信道定义与 32 个时隙索引。每格 16 TU，合计 512 TU。0xFF 表示该格未调度。索引 0 是列表中的第一条信道定义，不是无线信道 0。空口的 Availability 属性仍要单独读出。','在延后切换模式下，设更新在编号 7 的格内发出。以编号 0 为周期起点，Linux 接口约定在紧接着的第 8 格结束后切换，即 144 TU 边界。若在第 31 格发送，下一格已经跨周期。保留两套信道定义直至获知更新结果。','核对更新完成事件是否带成功标志。更新失败时不能直接用拟议计划计算交集。另看对端 Sequence ID、Committed DW 和 ULW。0x17 可描述未与常规时隙边界对齐的安排。Linux 的固定 32 格是实现约束，不能推广为所有设备的空口格式。'],
 ['分清即时通信与非同步发现','Instant Communication · USD · Linux','v4.0 第 13 章（Linux 引用）',2,41,'缩短连接等待时间，一定意味着没有集群同步吗？','检查同步模式|记录发现时刻|观察数据通路','即时通信（IC）调整发现与连接的节奏。Linux 在同步配置中定义 INSTANT_COMM 开关，要求同时设置发现信标间隔，启用时由用户空间配置相应调度。USD 则不要求预先建立共享集群时钟。仅凭一次快速发现不能确定使用了哪条路径。','比较三组同服务、同距离的试验。基准组记录常规参与窗口。IC 组记录能力查询、请求频段与会话启动时刻。USD 组记录各端实际驻留频率和监听区间。分别报告未发现次数与限时首包成功率。','Android 的 30 秒限制是平台接口约束。Linux 在能力中区分可配置同步和即时通信。两者不应当作 v4.0 所有设备的统一时限。下方窗口实验仅提供常规 DW 参照。']
)
modulesIndex[8][1].push(34)
modulesIndex[5][1].push(35)
modulesIndex[10][1].push(36)
v4Evidence.push(
 ...['发起配对','响应配对','请求到达','配对确认'].map((label,i)=>[34,'§7.6.1.'+(i+1),label,'AOSP · '+sources[28+i][1],28+i]),
 [34,'§9.5.21.6','身份解析 NIRA','AOSP · Nonce 与 Tag',32],
 [34,'§9.5.21.7 表 128','引导方式位图','AOSP · NanBootstrappingMethod',33],
 [35,'表 80','Committed DW','Linux · NAN_COMMITTED_DW',41],
 [35,'表 93、100','Availability 与信道条目','Linux · NAN_AVAIL_BLOB / NAN_CHANNEL',41],
 [35,'表 109','未对齐调度 ULW','Linux · NAN_ULW',41],
 [36,'第 13 章','即时通信 IC','Linux · NAN_CONF_INSTANT_COMM',41]
)
comparisons[23]=['§9.5.17 · 调度属性组。','Linux nl80211 对端 ULW 配置直接引用 v4.0 表 109。字段边界按 Wireshark 实现。']
comparisons[43]=['旧版未用作该项的字段依据。','AOSP 的 NanIdentityResolutionAttribute 明确引用 §9.5.21.6，列出 8 B Nonce 与 8 B Tag。Cipher Version 按 Wireshark 解析。']
experiments.push(['调度切换时间轴','从 32 格索引还原两个周期，检查延后切换与同频候选。','layers'])
chapters[34][3]=9
