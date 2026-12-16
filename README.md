# LUMA · 灯带构造实验室

一条可拆解、可编辑的柔性 LED 灯带交互页。默认配置为 **500 mm PCB、两端各 3 个焊点、两端各 3 根出线**，表面覆盖可切换的滴胶 / 灌胶封装层。

**在线体验**：[bomu666.github.io/luma-led-strip-anatomy](https://bomu666.github.io/luma-led-strip-anatomy/)  
**源码仓库**：[github.com/bomu666/luma-led-strip-anatomy](https://github.com/bomu666/luma-led-strip-anatomy)

![桌面总览](preview/desktop-overview.png)

![拆解与规格面板](preview/desktop-inspector.png)

## 运行

```bash
npm install
npm run dev      # http://127.0.0.1:4173
npm run build    # 生产构建输出至 dist/
npm run preview  # 本地预览 dist/
```

推送到 `main` 分支后，GitHub Actions 会自动构建并通过 GitHub Pages 发布（见 `.github/workflows/deploy.yml`）。

## 交互一览

- **直接点选灯带**：PCB、LED、IC、贴片电阻、两端焊点、左右出线组与封装胶层都可以直接点击；底部「部件目录」提供同样的入口。
- **拆解 / 装配**：分层上浮动画展示封装胶 → LED → IC → 电阻 → PCB 的装配关系；分解层间距会按画布高度自动计算。
- **规格面板**：展开后先看到尺寸规格与品牌 / 型号，向下滚动可编辑性能与工艺参数。同类部件（如 30 颗 LED、6 个焊点、左右两组出线）可用「实例」步进器逐个查看并高亮定位。
- **实时联动**：
  - PCB 长度可在 100–1000 mm 间调整（50 mm 一步），切段数、LED / IC / 电阻数量、走线与标注会一起重排；
  - PCB 宽度会改变灯带板面宽度，板厚会改变侧边厚度；线长、线径会改变出线长度与线宽；焊盘尺寸与间距会改变焊盘排布；
  - LED 色温会实时改变灯珠发光颜色与色温光晕。
- **封装工艺**：在「滴胶封装」的规格面板里切换「滴胶 / 灌胶」，胶层轮廓与光泽随之变化。
- **点亮 / 熄灭**：切换暖白光晕、灯珠高亮与导线上的电流流动动画。
- **动画演示**：自动走完从点亮装配体、拆解七类部件并逐项展开规格，到重新装配的完整导览；可随时手动停止或接管编辑。
- **本机自动保存、重置撤销与 BOM 导出**：所有编辑自动写入浏览器本地存储；重置后 5 秒内可撤销；「导出 BOM」输出带 UTF-8 BOM 的 CSV，可直接用 Excel 打开。
- **响应式**：桌面为内嵌规格面板；平板为半透明遮罩面板；手机为覆盖式规格面板，灯带画布支持横向滑动。

## 默认示例配置

| 部件 | 数量 | 关键尺寸 / 规格（示例） | 品牌 / 型号（示例） |
| --- | --- | --- | --- |
| PCB 柔性电路板 | 1 块 | 500 × 10 × 0.2 mm，2 层，1 oz 铜厚 | 生益科技 / SY-FPC 020 |
| LED 发光二极管 | 30 颗（10 切段 × 3） | 3.5 × 2.8 × 0.65 mm，3000 K，CRI 90 | Nichia / NF2W757GR-V3 |
| 恒流驱动 IC | 10 颗（每切段 1 颗） | 9.9 × 3.9 × 1.5 mm，SSOP-16 | Macroblock 聚积 / MBI5124 |
| 贴片电阻 | 20 颗（每切段 2 颗） | 3.2 × 1.6 × 0.55 mm，10 kΩ，1% | YAGEO 国巨 / RC1206FR-0710KL |
| 焊点 | 6 点（左 3 + 右 3） | 焊盘 3 × 2 mm，间距 2.54 mm | Senju 千住 / M705 |
| 出线 | 2 组 / 6 根（每端 3 芯） | 单端 150 mm，线径 1.6 mm，22 AWG | LUXSHARE 立讯 / UL2468 22AWG |
| 滴胶封装 | 1 层 | 胶厚 1.2 mm，溢胶边 0.8 mm，IP65 | 回天新材 HUITIAN / 7061 |

> 默认品牌、型号与参数为界面演示用的示例配置，均可在页面内修改；不代表真实采购规格或工程认证。

## 项目结构

```text
.
├─ index.html
├─ .github/workflows/deploy.yml  GitHub Pages 自动部署
├─ src/
│  ├─ App.jsx                  页面状态、导览、导入导出与本机保存
│  ├─ data.js                  默认配置、字段定义、派生数量与 BOM 生成
│  ├─ styles.css               视觉系统、场景细节、交互与响应式样式
│  ├─ main.jsx
│  ├─ assets/fonts/            自托管字体子集（约 165 KB，附 OFL 许可）
│  └─ components/
│     ├─ StripScene.jsx        灯带场景、分层拆解、点选命中与动态尺寸
│     ├─ Inspector.jsx         规格面板与可编辑字段
│     └─ PartGlyph.jsx         七类部件的矢量图形
├─ preview/                    桌面与移动端预览图
└─ vite.config.js
```

`node_modules/`、`dist/`、`qa/` 与本地原有 `work/` 资料不纳入版本控制（见 `.gitignore`）。

本地预览图：[桌面总览](preview/desktop-overview.png) · [拆解视图](preview/desktop-exploded.png) · [规格面板](preview/desktop-inspector.png) · [手机总览](preview/mobile-overview.png) · [手机规格面板](preview/mobile-inspector.png)
