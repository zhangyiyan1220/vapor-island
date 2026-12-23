# 奶油云岛 · 霓虹旧梦 — 详细开发步骤清单

> 项目目标：Three.js 交互式 3D 动态世界地图，复古蒸汽波都市 + 韩系奶油色系，最终发布为可直接访问的网址。
> 核心约束：`index.html` 仅作入口主框架；地图与每一个模型资产拆分为独立模块文件；每个物件独立建模、独立网格，不合并、不简化；质量优先。

---

## 阶段 0 — 需求解构与规划

- [x] 步骤 01｜逐张分析 6 张蒸汽波都市参考图，提取构图、建筑语汇、光照时段、招牌密度、地形关系
- [x] 步骤 02｜分析韩系奶油色板图，确定四主色与霓虹辅色的分工规则
- [x] 步骤 03｜输出 `LAYOUT.md` 布局方案：分区、坐标、动线、色板、材质规范、资产清单

## 阶段 1 — 工程骨架

- [x] 步骤 04｜下载并本地化 Three.js 0.160.1 及 OrbitControls / RoundedBoxGeometry / EffectComposer / UnrealBloomPass 等插件
- [x] 步骤 05｜编写 `index.html`（仅 importmap + canvas + 启动脚本，无 UI 水印、无多余文字）
- [x] 步骤 06｜编写 `styles.css`（全屏画布、淡出操作提示、无装饰性文字）
- [x] 步骤 07｜核心模块：`core/renderer.js`（ACES 色调映射、sRGB、4096 软阴影）
- [x] 步骤 08｜核心模块：`core/scene.js`（黄昏雾效）、`core/camera.js`（轨道 + 漫游）、`core/lights.js`（主光/补光/半球光）
- [x] 步骤 09｜核心模块：`core/postfx.js`（UnrealBloom 泛光）、`core/animation.js`（统一 tick 注册）、`core/interaction.js`（射线拾取聚焦）

## 阶段 2 — 程序化纹理与材质库

- [x] 步骤 10｜`core/textures.js`：瓷砖、玻璃幕墙窗格、沥青、木纹、草地、霓虹文字、CRT 画面等 canvas 纹理
- [x] 步骤 11｜`core/materials.js`：金属 / 玻璃 / 木材 / 塑胶 / 沥青 / 花瓣 / 建筑瓷砖等独立材质定义

## 阶段 3 — 地形与天空资产（逐个独立模块）

- [x] 步骤 12｜`world/terrain.js`：起伏草坪高度场 + 高度查询函数，供所有资产贴合地面
- [x] 步骤 13｜`world/island.js`：奶油云岛基座，多层云瓣、柔和边缘、粉调环境光
- [x] 步骤 14｜`world/sky.js`：黄昏渐变天空着色器、星空、月牙、云层漂移、远景城市剪影
- [x] 步骤 15｜`assets/searchlight.js`：旋转探照灯光锥

## 阶段 4 — 道路与绿化资产（逐个独立模块）

- [x] 步骤 16｜`world/roads.js`：Catmull-Rom 蜿蜒道路、路缘石、瓷砖铺装、中心虚线
- [x] 步骤 17｜`assets/streetlight.js`：复古路灯
- [x] 步骤 18｜`assets/palm-tree.js`：弯曲棕榈树与叶片
- [x] 步骤 19｜`assets/bush.js`：灌木丛
- [x] 步骤 20｜`assets/flower.js`：花瓣 / 花蕊独立建模
- [x] 步骤 21｜`assets/grass-tuft.js`：草簇

## 阶段 5 — 建筑群资产（逐个独立模块）

- [x] 步骤 22｜`assets/building-pink.js`：草莓粉瓷砖商业楼（窗格、雨棚、阳台、水箱、空调外机、天线）
- [x] 步骤 23｜`assets/building-tower.js`：玻璃幕墙摩天楼（发光窗格、竖梃、尖顶天线、冠部）
- [x] 步骤 24｜`assets/building-dome.js`：薄荷绿圆顶楼（Lathe 穹顶、舷窗、环形檐口）
- [x] 步骤 25｜`assets/building-house.js`：奶油系圆角小屋（坡屋顶、暖光窗、烟囱、栅栏）
- [x] 步骤 26｜`assets/star-tower.js`：星顶尖塔

## 阶段 6 — 道具与霓虹资产（逐个独立模块）

- [x] 步骤 27｜`assets/crt-tv.js`：CRT 电视（圆角外壳、边框、动态着色器屏幕、旋钮、天线）
- [x] 步骤 28｜`assets/retro-computer.js`：复古电脑（逐键键帽、摇杆、线缆）
- [x] 步骤 29｜`assets/robot.js`：复古机器人（圆角壳体、屏幕脸、关节、天线上小球）
- [x] 步骤 30｜`assets/car.js`：复古汽车（圆角车身、玻璃、轮毂、车灯）
- [x] 步骤 31｜`assets/neon-sign.js`：霓虹文字招牌（canvas 发光字 + 灯管轮廓 + 点光源）
- [x] 步骤 32｜`assets/billboard.js`：大型广告屏（合成波夕阳 / 网格地平线）
- [x] 步骤 33｜`assets/neon-heart.js`：霓虹爱心
- [x] 步骤 34｜`assets/rainbow.js`：分层彩虹拱
- [x] 步骤 35｜`assets/cloud.js`：奶油云朵（漂浮动画）

## 阶段 7 — 组装与交互

- [x] 步骤 36｜`world/layout.js`：全部资产实例的坐标、旋转、参数统一配置
- [x] 步骤 37｜`js/main.js`：按布局实例化所有资产、注册动画、启动渲染循环
- [x] 步骤 38｜交互：鼠标拖拽旋转、滚轮缩放、右键平移、WASD 漫游、点击物体平滑聚焦
- [x] 步骤 39｜动态：车流沿道路行驶、霓虹闪烁、屏幕动画、云朵漂移、萤火粒子、机器人轻微动作

## 阶段 8 — 验收与交付

- [x] 步骤 40｜本地启动服务器，浏览器截图验收构图、材质、光影、泛光强度
- [x] 步骤 41｜逐项修正问题（穿模、悬浮、过曝、材质失真、性能）
- [x] 步骤 42｜发布为在线网址：GitHub 仓库 `zhangyiyan1220/vapor-island`，GitHub Pages 地址 `https://zhangyiyan1220.github.io/vapor-island/`，已浏览器验证正常渲染

---

## 阶段 9 — 进阶：第一人称行走（v2 新增）

> 当前 v1 轨道视角版本已完整备份为 `vapor-island-v1-orbit/`，本阶段改动只作用于 `vapor-island/`。

- [x] 步骤 43｜备份当前版本，确保轨道视角模式完整保留
- [x] 步骤 44｜`core/first-person.js`：Pointer Lock 鼠标环视、WASD 行走、Shift 奔跑、空格跳跃、重力与地形高度跟随
- [x] 步骤 45｜建筑 / 道具包围盒碰撞、棕榈树圆形碰撞、岛屿边界限制、沿墙滑动
- [x] 步骤 46｜行走头部摇晃、平滑加减速、出生点选址
- [x] 步骤 47｜`core/interaction.js` 增加启用开关，轨道与第一人称互不干扰
- [x] 步骤 48｜极简模式切换按钮、准星、锁定提示；按 V 或按钮互切，Esc / V 返回全景
- [x] 步骤 49｜浏览器验收：模式切换、行走、跳跃、碰撞、视角恢复、无控制台错误

### 第一人称操作
- 点击右上角「第一人称」按钮或按 `V` 进入；点击画面锁定鼠标，移动鼠标环视
- `W/A/S/D` 行走，`Shift` 奔跑，`空格` 跳跃
- 按 `V` 或 `Esc` 返回全景轨道视角（相机回到切换前的位置）

---

## 阶段 10 — 大世界探索版（v3 · 星尘纪元）

- [x] 步骤 50｜备份 v2 上线版本为 `vapor-island-v2-fp/`，重写 `LAYOUT.md` 为七岛大世界布局
- [x] 步骤 51｜`world/world-config.js`：七座岛屿、12 条桥梁、区域配色与主题配置
- [x] 步骤 52｜`world/terrain.js` 升级为全局多岛高度场（主城高度 100% 兼容）+ 独立岛屿地形网格
- [x] 步骤 53｜`world/island.js` 扩展为多岛奶油云瓣基座；`world/bridges.js` 弧形云桥与护栏路灯
- [x] 步骤 54｜`world/cloud-sea.js` 全图云海层；`world/sky.js` 扩至 1600 半径，增加极光、流星、远景城市
- [x] 步骤 55｜`assets/player-character.js` 主控形象「小奶油」，独立部件 + 待机/行走/奔跑/跳跃动画
- [x] 步骤 56｜`core/third-person.js` 肩后跟随相机（环视、缩放、避障）与 `core/navigation.js` 三模式统一
- [x] 步骤 57｜`assets/treasure-chest.js` 精致宝箱与开盖动画；`assets/stardust-shard.js` 星尘水晶
- [x] 步骤 58｜`assets/portal.js` 区域传送门；`assets/landmark.js` 六座区域主题地标
- [x] 步骤 59｜`world/world-layout.js` 外围六岛的精细资产分布
- [x] 步骤 60｜`game/progression.js` 宝箱/星尘/区域发现/任务链/存档/Web Audio 音效
- [x] 步骤 61｜`ui/hud.js` 游戏 HUD、实时小地图、交互提示、传送菜单
- [x] 步骤 62｜重写 `main.js` 组装全部系统，优化光影与距离可见性
- [x] 步骤 63｜浏览器验收两种视角、宝箱、星尘、传送门、小地图，推送更新 GitHub Pages

- [x] 步骤 64｜可进入建筑内景：42 座建筑门口标识 + 按需生成的精细室内房间、室内宝箱与星尘、进出交互
