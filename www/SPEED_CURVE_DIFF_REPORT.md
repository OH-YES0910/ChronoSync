# 速度曲线实现差异分析报告

> ChronoSync vs a9-telemetry-lab 速度曲线模块技术对比

---

## 1. 架构总览

| 维度 | a9-telemetry-lab | ChronoSync |
|------|------------------|------------|
| OCR引擎 | Tesseract.js + TensorFlow.js 自训练模型 | PP-OCR WASM |
| 数据修正 | 5轮自动修正 | 无修正，原始OCR直出 |
| 曲线绘制 | SVG `<path>` + `M`/`L` 直线段 | Canvas 2D + Catmull-Rom 样条曲线 |
| 坐标系 | X=游戏内时间(s)，Y=速度(km/h) | X=路程% 或 时间(s)，Y=速度(km/h) |
| 平滑算法 | 无（靠高密度采样 + 线性填补） | Catmull-Rom 样条插值 |

两者的核心分歧很清晰：**a9-telemetry-lab 在数据层投入大量修正逻辑来保证准确性，绘图层反而极简；ChronoSync 在绘图层投入平滑曲线来保证视觉效果，数据层几乎没有处理。**

---

## 2. a9-telemetry-lab 数据处理管线

a9-telemetry-lab 的完整处理流程分为四个阶段。

### 2.1 OCR识别

- **模型**: TensorFlow.js 自训练模型，针对3位数字槽位（140×72px）
- **推理**: 批量推理，基于亮度自动检测激活槽位
- **图像预处理**: 灰度 → 对比度 2.2 → 亮度 1.08 → 缩放至 ~800px 宽度

### 2.2 多变体投票

对同一帧生成3种预处理变体，各自信任度打分后取最优：

| 变体 | 预处理方式 |
|------|-----------|
| 原始 | 直接灰度 + 标准增强 |
| OTSU阈值 | OTSU自适应二值化 |
| 反色OTSU | 反色后OTSU二值化 |

评分公式综合考虑：置信度 + 格式匹配奖励 + 同组一致性奖励。最终选择得分最高的变体输出。

### 2.3 数值提取

- **速度正则**: `\d{1,3}`，过滤范围 0–600 km/h
- **计时器正则**: `\d{1,2}[:.]\d{2}[:.]\d{1,3}`，归一化为 `MM:SS.mmm` 格式

### 2.4 去重逻辑

- **去重键**: `videoTime.toFixed(4)`（0.1ms精度）
- **优先级**: 手动锁定点永远优先于OCR点

---

## 3. a9-telemetry-lab 五轮修正

这是a9-telemetry-lab最核心的差异化能力。每一轮修正针对一类特定的OCR噪声。

### Pass 1: 最大速度阈值截断

```
if speed > maxSpeed:
    speed = maxSpeed  # 默认上限600 km/h
```

简单粗暴，但有效。游戏物理引擎的极限速度是已知的，超出范围的OCR结果直接截断。

### Pass 2: 5/9混淆修正

OCR系统性错误中，数字 `5` 和 `9` 的混淆最为常见。a9-telemetry-lab的处理方式：

1. 找出所有包含数字 `9` 的速度值
2. 为每个位置生成 `9→5` 的所有可能替代值（例如 `195` → `155`，`293` → `253`）
3. 用相邻帧的线性插值计算期望值
4. 如果修正后偏差减少 ≥ 3 km/h，则采用修正值

这个设计很巧妙。它不做全局修正，只针对最可能出错的特定数字对，并且用邻域一致性来验证修正的合理性。

### Pass 3: 速度跳变检测

```
if |speed[i] - speed[i-1]| > 35
   AND |speed[i] - speed[i+1]| > 35:
    标记为异常值
```

单方向跳变可能是真实加速/刹车，但**双向都跳**几乎一定是OCR错误。35 km/h阈值是经验值，对应约1秒内0.97g的加速度，在大多数赛车游戏中已属极端操作。

### Pass 4: 局部中位数检验

```
window = speed[i-2 : i+2]  # 5点窗口
median = 中位数(window)
if |speed[i] - median| > localDeviation:
    标记为异常值
```

中位数比均值更抗干扰。5点窗口在60fps视频中对应约83ms，覆盖一个典型的噪声脉冲。

### Pass 5: 缺失帧填补

当连续缺失1-2帧，且间隔 ≤ step × 3.4时，线性插值：

```
ratio = (当前时间 - 左帧时间) / (右帧时间 - 左帧时间)
speed = left.speed + (right.speed - left.speed) × ratio
videoTime = left.videoTime + gap × ratio
```

这里 step × 3.4 的阈值防止在大段缺失数据时做过度外推。

---

## 4. 曲线绘制对比

### 4.1 a9-telemetry-lab 的SVG方案

SVG视口配置：

| 模式 | ViewBox | 用途 |
|------|---------|------|
| 单车 | 900 × 260 | 单辆赛车速度曲线 |
| 对比 | 1200 × 560 | 两车速度对比 |

内边距: `{ left: 60, right: 26, top: 28, bottom: 62 }`

**关键特征：直线段绘制。** 路径命令全部是 `M`（移动到）和 `L`（直线到），没有任何贝塞尔控制点。每个数据点之间用直线连接。

```svg
<path d="M 60 200 L 62 198 L 65 195 ..." 
      stroke="#b7f34b" stroke-width="2" 
      stroke-linejoin="round" stroke-linecap="round" />
```

视觉风格：
- **修正后数据**: 实线，石灰绿 `#b7f34b`，带高斯模糊发光效果
- **原始数据**: 虚线，灰色 `#768084`，stroke-dasharray 6 4
- **面积填充**: 线性渐变 `rgba(183,243,75,.24)` → 透明（面积图效果）

Y轴设计：
- 底部固定在 `max(100, 最大速度值)`
- 5条水平网格线
- 高密度采样（60fps）让直线段在视觉上接近平滑曲线

### 4.2 ChronoSync的Canvas方案

Canvas尺寸由容器动态决定。内边距: `{ top: 30, right: 30, bottom: 50, left: 70 }`

**关键特征：Catmull-Rom样条曲线。** 每个数据点生成4个贝塞尔控制点，让曲线自然通过每个采样点，相邻段之间保持C1连续性。

```
P0, P1, P2, P3 四个控制点
→ 计算 B0, B1, B2, B3 四个贝塞尔控制点
→ ctx.bezierCurveTo(B1.x, B1.y, B2.x, B2.y, P2.x, P2.y)
```

Y轴设计：
- 范围由 `minSpeed` / `maxSpeed` 决定，上下各留10%余量
- 距离模式下自动筛选到当前路段的数据范围

额外交互：
- 支持缩放/平移
- 鼠标悬停显示精确速度值

---

## 5. 关键差异总结

| # | 差异点 | 影响 | 严重程度 |
|---|--------|------|---------|
| 1 | ChronoSync无数据修正 | OCR噪声直接反映在曲线上，出现毛刺和尖峰 | **高** |
| 2 | Catmull-Rom平滑 vs M/L直线 | 视觉效果不同，但a9的高密度采样弥补了直线的生硬感 | 中 |
| 3 | X轴坐标不同 | a9用游戏内时间，ChronoSync用路程%或时间 | 低（功能差异） |
| 4 | 无5/9混淆修正 | `195` 可能被显示为 `155`，或反之 | **高** |
| 5 | 无异常值检测 | 单帧OCR跳变直接显示为速度尖峰 | **高** |
| 6 | 无缺失帧填补 | OCR漏识别的帧导致曲线断点或跳变 | 中 |

**差异1、4、5是导致ChronoSync速度曲线出现毛刺的直接原因。** 仅修复这三个就能显著改善曲线质量。

---

## 6. 改进方案

### 方案A: 移植a9-telemetry-lab的修正管线

将完整的5轮修正逻辑移植到ChronoSync，保留现有的Catmull-Rom曲线绘制。

**需要新增的模块：**

```
src/
  speed-correction/
    max-speed-clamp.ts      # Pass 1
    confusion-fix.ts         # Pass 2 (5/9混淆)
    jump-detection.ts        # Pass 3
    median-filter.ts         # Pass 4
    gap-filling.ts           # Pass 5
    pipeline.ts              # 编排5轮修正
    dedup.ts                 # 去重逻辑
```

**优点**: 数据质量最高，修正逻辑经过a9-telemetry-lab验证
**缺点**: 工作量中等偏高；TensorFlow.js的投票机制依赖特定模型，PP-OCR的噪声模式可能不同，阈值需要重新调优
**预估工作量**: 中高（3-5天）

### 方案B: 切换到直线段绘制

把Catmull-Rom样条替换为a9-telemetry-lab的M/L直线段，加上面积渐变和发光效果。

**视觉改动：**

```typescript
// Before: Catmull-Rom样条
ctx.bezierCurveTo(cp1.x, cp1.y, cp2.x, cp2.y, p2.x, p2.y);

// After: 直线段
ctx.lineTo(point.x, point.y);
```

新增效果层：
- 面积填充: `createLinearGradient` 从 `rgba(183,243,75,.24)` 到透明
- 发光效果: SVG滤镜 `feGaussianBlur` 或Canvas `shadowBlur`

**优点**: 实现简单，视觉风格与a9-telemetry-lab一致
**缺点**: 不解决数据质量问题；在低采样率下曲线会明显生硬
**预估工作量**: 低（0.5-1天）

### 方案C: 混合方案（推荐）

选取a9-telemetry-lab修正管线中最有效的几轮，保留Catmull-Rom曲线。

**具体改动：**

1. **添加异常值检测**（Pass 1 + Pass 3）：
   - 最大速度截断，阈值从游戏配置读取
   - 双向跳变检测，阈值35 km/h

2. **保留Catmull-Rom曲线**

3. **添加缺失帧线性插值**（Pass 5）：
   - 1-2帧缺失时线性填补
   - 大段缺失不处理

```typescript
// 伪代码：最小修正管线
function correctSpeeds(raw: SpeedPoint[]): SpeedPoint[] {
  let result = raw.map(clampMaxSpeed);        // Pass 1
  result = detectJumpOutliers(result);         // Pass 3
  result = interpolateGaps(result);            // Pass 5
  return result;
}
```

**优点**: 用最小改动解决最严重的问题；不引入5/9混淆修正（PP-OCR的噪声模式不同，需要实测验证）
**缺点**: 不如完整移植的效果全面
**预估工作量**: 中（1-2天）

### 方案D: 不改算法，提升OCR精度

改善预处理流程，从源头减少噪声：

- **对比度增强**: 参考a9-telemetry-lab的2.2倍对比度
- **亮度归一化**: 统一到1.08倍亮度
- **缩放至统一宽度**: 800px标准
- **置信度过滤**: 丢弃低置信度结果

**优点**: 不需要修正后处理；对所有下游模块都有益
**缺点**: PP-OCR WASM的预处理接口可能有限制；效果取决于OCR引擎本身的上限
**预估工作量**: 低（0.5-1天）

---

## 7. 方案选择建议

| 场景 | 推荐方案 | 理由 |
|------|---------|------|
| 追求最高数据质量 | A | 完整修正管线，效果最好 |
| 快速改善视觉效果 | B | 工作量最小，立竿见影 |
| 平衡质量与工作量 | **C（推荐）** | 覆盖主要噪声源，保留平滑曲线 |
| 时间极紧 | D | 只改预处理，改动最小 |

**综合推荐方案C。** 理由：

1. Pass 1（截断）和Pass 3（跳变检测）是投入产出比最高的两轮修正，实现简单且能消除大部分可见毛刺
2. Catmull-Rom曲线的视觉效果确实优于直线段，没有必要放弃
3. 5/9混淆修正（Pass 2）依赖于OCR引擎的特定错误模式，PP-OCR和Tesseract.js的混淆模式可能不同，建议先收集实际数据再决定是否引入
4. 中位数滤波（Pass 4）和跳变检测（Pass 3）有功能重叠，可以先只实现跳变检测

---

## 8. 实施路径

如果选择方案C，建议分两步走：

**第一步（0.5天）**: 添加最大速度截断 + 跳变检测

```typescript
// src/speed-correction/quick-fix.ts
export function quickFix(points: SpeedPoint[], maxSpeed = 350): SpeedPoint[] {
  return points
    .map(p => ({ ...p, speed: Math.min(p.speed, maxSpeed) }))
    .map((p, i, arr) => {
      if (i === 0 || i === arr.length - 1) return p;
      const prev = arr[i - 1].speed;
      const next = arr[i + 1].speed;
      if (Math.abs(p.speed - prev) > 35 && Math.abs(p.speed - next) > 35) {
        return { ...p, outlier: true };
      }
      return p;
    });
}
```

**第二步（0.5-1天）**: 添加缺失帧线性插值

```typescript
// src/speed-correction/gap-fill.ts
export function fillGaps(
  points: SpeedPoint[], 
  maxGapMs = 56  // step × 3.4 ≈ 16.67ms × 3.4
): SpeedPoint[] {
  const result: SpeedPoint[] = [];
  for (let i = 0; i < points.length; i++) {
    result.push(points[i]);
    if (i < points.length - 1) {
      const gap = points[i + 1].timeMs - points[i].timeMs;
      if (gap > 16.67 && gap <= maxGapMs) {
        const ratio = 0.5;
        result.push({
          timeMs: points[i].timeMs + gap * ratio,
          speed: points[i].speed + (points[i + 1].speed - points[i].speed) * ratio,
          interpolated: true,
        });
      }
    }
  }
  return result;
}
```

**第三步（可选，需实测）**: 如果PP-OCR存在特定数字混淆，参考Pass 2添加针对性修正。

---

## 附录: a9-telemetry-lab 修正效果示意

```
原始OCR数据:  [120, 125, 123, 195, 128, 130, 127]
                    ↑ Pass 2修正: 195 → 124 (5/9混淆)
修正后数据:   [120, 125, 123, 124, 128, 130, 127]

原始OCR数据:  [200, 210, 180, 500, 190, 205, 200]
                    ↑ Pass 1截断: 500 → 350
修正后数据:   [200, 210, 180, 350, 190, 205, 200]
                    ↑ Pass 3检测: 350 与左右偏差均>35，标记异常
最终数据:     [200, 210, 180, NULL, 190, 205, 200]
                    ↑ Pass 5填补: NULL → 185 (线性插值)
输出数据:     [200, 210, 180, 185, 190, 205, 200]
```

---

*报告生成时间: 2026-08-10*
*对比版本: a9-telemetry-lab (最新), ChronoSync (当前开发分支)*
