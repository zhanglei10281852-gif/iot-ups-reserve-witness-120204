# UPS 备用能力的带载证明与检修许可

配电机房的机柜功率、UPS 试验格式及检修班次资料。 设备、标识和数值均为本地联调用的合成资料。

## 环境与联调

需要 Node.js 22.23.4 至 24.x 及自带的 npm，仅使用 Node.js 标准库。运行 `npm ci --offline --ignore-scripts --no-audit --no-fund` 准备环境，运行 `npm test` 核对资料的关联、时序和本机设备传输。

`tools/device-link.mjs` 提供一个可独立启动和退出的设备连接。它接受一个本机监听端口作为唯一参数，从标准输入发送 UTF-8 数据，接收到的数据写到标准输出。联调帧每行一个 JSON 对象，设备 ID、时间或代次由各类观测记录带入。同一设备换次连接后可用新的进程送报文。设备连接只面向回环地址。

## 资料

`fixtures/room.json`、`fixtures/witness.json`、`fixtures/mobile-ups.json`。

试验的 steps 记录相对秒、实测瓦数、电池荷电百分比和端电压伏值。summary 由旧设备给出覆盖时长、功率区间和区间最低荷电量。档位表是独立负载箱可提供的功率，实测负载箱功率仍有波动。机柜的 sharePct 为双路同时供电的分配比例；只剩一路时由该路承担全部 demandW。检修区间的时间与 signals 一样按班次相对秒记录，boot 是设备启动编号。 operatingLimits 中的 minStartSoc 是允许继续作维护备用的回充下限，rechargeWitnessSeconds 是该下限在观测中需覆盖的秒数，minVoltageV 是带载证明的最低端电压。 transferLimitMs 是备用路接管时机柜电源可承受的转换空档。sharePct 顺序与 paths 一致。

mobile-ups.json 记录临时 UPS 接入点、转换空窗、回库充电，t 为班次相对秒。trace 的 samples 依次为秒、实测 W、端电压 V 和荷电百分比。tuple 里不同 cellSet 不代表可混用。 south 的 racks 是南房机柜负载及接驳许可，eligible 是允许的在役供电路，maxTransferMs 是本机柜可承受的换接空档。
