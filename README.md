# Gradient Background Generator

一个功能强大的 Next.js 应用程序，用于创建令人惊叹的 SVG 渐变背景，具有实时预览和智能色彩推荐功能。

## 功能特性

- **实时预览**: 修改颜色时即时查看渐变背景更新
- **交互式色轮**: 在一个色轮上同时选择和可视化两种颜色
- **双模式色彩选择**:
  - **自由选择模式**: 在色轮上自由选择和拖拽两种颜色
  - **推荐选择模式**: 选择一个主色，系统将使用智能算法推荐最佳配色
- **6种色彩和谐算法**:
  - 互补色 (Complementary)
  - 类似色 (Analogous)
  - 三角色 (Triadic)
  - 分裂互补色 (Split-Complementary)
  - 四角色 (Tetradic)
  - 单色系 (Monochromatic)
- **智能色彩分析**: 实时分析颜色特征（色温、饱和度、情感倾向）
- **WCAG对比度检查**: 确保配色方案符合无障碍标准
- **多色渐变推荐**: 基于色彩和谐理论推荐多种渐变方案
- **SVG导出**: 下载高质量的 SVG 文件
- **响应式设计**: 在桌面和移动设备上无缝工作

## 色彩推荐算法

本项目的核心是一个基于色彩科学和人工智能的推荐系统，采用多维度评分机制：

### 评分维度

1. **色相和谐度 (25%)**: 
   - 基于经典色彩和谐理论
   - 评估色相差异是否符合互补(180°)、三角色(120°)、类似色(30°)等和谐模式

2. **对比度评分 (25%)**:
   - 基于 WCAG 2.0 标准
   - AAA级(≥7): 100分
   - AA级(≥4.5): 80分
   - 一般(≥3): 60分

3. **饱和度平衡 (20%)**:
   - 理想饱和度范围: 30%-80%
   - 奖励饱和度一致性（差异≤20%）

4. **明度对比 (20%)**:
   - 最佳明度差异: 20%-60%
   - 确保良好的视觉层次

5. **色温平衡 (10%)**:
   - 冷暖对比奖励
   - 同温和谐评估

### LAB色彩空间

使用 CIE LAB 色彩空间进行精确的颜色差异计算，更符合人类视觉感知。

### 算法流程

1. 接收主色输入
2. 生成6种色彩和谐方案
3. 对每个方案进行多维度评分
4. 返回排序后的推荐列表
5. 提供详细的推荐理由

## 开始使用

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000) 查看应用。

### 构建项目

```bash
npm run build
```

## 如何使用色彩选择器

### 自由选择模式

1. 点击"自由选择"按钮
2. 在色轮上拖拽两个标记点来选择颜色
   - 标记点1: 主色
   - 标记点2: 辅色
3. 或使用颜色输入框直接输入 HEX 代码
4. 实时预览渐变效果

### 推荐选择模式

1. 点击"推荐选择"按钮
2. 在色轮上选择主色，或输入 HEX 代码
3. 系统自动分析并推荐最佳配色
4. 查看颜色分析面板：
   - 色温（暖色/冷色/中性）
   - 饱和度强度
   - 和谐度评分
   - 情感标签
5. 从6种配色方案中选择：
   - **互补色**: 高对比度，视觉冲击力强
   - **类似色**: 柔和自然，过渡流畅
   - **三角色**: 丰富平衡，充满活力
   - **分裂互补色**: 对比强烈但柔和
   - **四角色**: 色彩丰富，层次分明
   - **单色系**: 简约统一，专业感强
6. 查看详细评分，了解推荐理由
7. 探索更多渐变推荐

## 测试

项目包含全面的测试套件，覆盖所有色彩工具函数：

### 运行测试

```bash
# 使用 Node.js 直接运行测试
node --test src/lib/colorUtils.test.ts

# 或使用 ts-node
npx ts-node src/lib/colorUtils.test.ts
```

### 测试覆盖范围

- **颜色转换测试**: HEX ↔ RGB ↔ HSL ↔ HSV ↔ LAB
- **色彩和谐测试**: 6种和谐算法的正确性
- **推荐系统测试**: 评分算法的准确性
- **WCAG对比度测试**: 无障碍标准合规性
- **边界条件测试**: 极端颜色值的处理
- **集成测试**: 完整工作流程验证

### 示例测试用例

```typescript
// 测试色彩推荐
const recommendation = getBestColorRecommendation('#3498db');
console.log('推荐颜色:', recommendation);

// 测试详细推荐
const detailed = getDetailedRecommendations('#e74c3c');
detailed.forEach(rec => {
  console.log(`${rec.harmony}: ${rec.score}分 - ${rec.reason}`);
});

// 测试颜色分析
const analysis = analyzeColor('#9b59b6');
console.log('色温:', analysis.isWarm ? '暖色' : '冷色');
console.log('情感:', analysis.mood.join(', '));
```

## API 使用

### 颜色转换

```typescript
import { hexToRgb, rgbToHsl, hslToHex } from '@/lib/colorUtils';

const rgb = hexToRgb('#FF5733');
const hsl = rgbToHsl(rgb);
const hex = hslToHex(hsl);
```

### 获取推荐

```typescript
import { 
  getBestColorRecommendation,
  getDetailedRecommendations,
  getGradientRecommendations 
} from '@/lib/colorUtils';

// 获取最佳推荐
const best = getBestColorRecommendation('#FF0000');

// 获取详细推荐列表
const detailed = getDetailedRecommendations('#FF0000');

// 获取渐变推荐
const gradients = getGradientRecommendations('#FF0000');
```

### 颜色分析

```typescript
import { analyzeColor, getContrastRatio } from '@/lib/colorUtils';

// 分析颜色特征
const analysis = analyzeColor('#3498db');

// 计算对比度
const contrast = getContrastRatio('#000000', '#FFFFFF');
```

## 技术栈

- **框架**: Next.js 15 + React 19
- **语言**: TypeScript
- **样式**: Tailwind CSS 4
- **组件**: Radix UI + Lucide Icons
- **构建**: OpenNext + Cloudflare

## 项目结构

```
src/
├── app/                    # Next.js 应用路由
│   ├── api/               # API 路由
│   ├── globals.css        # 全局样式
│   ├── layout.tsx         # 根布局
│   └── page.tsx           # 首页
├── components/            # React 组件
│   ├── ui/               # UI 基础组件
│   ├── ColorPicker.tsx   # 色彩选择器
│   └── ColorWheel.tsx    # 色轮组件
├── hooks/                # 自定义 Hooks
│   └── useGradientGenerator.tsx
└── lib/                  # 工具函数
    ├── colorUtils.ts     # 色彩工具函数
    ├── colorUtils.test.ts # 测试文件
    ├── utils.ts          # 通用工具
    └── constants.ts      # 常量定义
```

## 预览与部署

### 本地预览

```bash
npm run preview
```

### 部署到 Cloudflare

```bash
npm run deploy
```

## 色彩理论参考

本项目基于以下色彩理论：

- **Itten 色彩和谐理论**: 12色色轮