# 图片拼接工具

一个基于浏览器的图片拼接工具，使用纯 HTML、CSS 和 JavaScript 构建，基于 fabric.js 实现强大的 Canvas 操作。

## 功能特性

- **多种拼接模式**
  - 横向拼接：图片从左到右排列
  - 纵向拼接：图片从上到下排列
  - 网格拼接：自定义行列的网格布局
  - 自由拼贴：自由拖拽、缩放、旋转图片

- **灵活的设置选项**
  - 可调节图片间距（0-100px）
  - 自定义背景颜色
  - 网格模式支持自定义行列数
  - PNG/JPEG 导出格式选择
  - JPEG 质量调节

- **便捷的图片管理**
  - 支持拖拽上传
  - 支持批量选择文件
  - 底部缩略图快速预览
  - 单独删除或清空全部

- **导出功能**
  - 一键导出为图片
  - 自动生成带时间戳的文件名
  - 支持高质量 PNG 和 JPEG 格式

## 技术栈

- **前端框架**：纯 HTML + CSS + JavaScript（无框架依赖）
- **Canvas 库**：[fabric.js v5.3.0](https://github.com/fabricjs/fabric.js)
- **浏览器兼容性**：Chrome、Firefox、Safari、Edge 最新版本

## 安装使用

### 方式一：直接打开

1. 克隆或下载本项目
2. 直接在浏览器中打开 `index.html` 文件

### 方式二：本地服务器（推荐）

使用任意 HTTP 服务器运行项目，例如：

```bash
# 使用 Python
python -m http.server 8000

# 使用 Node.js (http-server)
npx http-server

# 使用 PHP
php -S localhost:8000
```

然后在浏览器访问 `http://localhost:8000`

## 使用说明

### 基本操作

1. **添加图片**
   - 点击底部的"添加图片"按钮选择文件
   - 或直接拖拽图片到 Canvas 区域

2. **选择拼接模式**
   - 在左侧控制面板选择想要的拼接模式
   - 横向/纵向/网格会自动排列图片
   - 自由模式可手动调整每个图片

3. **调整设置**
   - 拖动间距滑块调整图片间距
   - 点击颜色选择器修改背景颜色
   - 网格模式下可设置行列数

4. **导出图片**
   - 选择导出格式（PNG 或 JPEG）
   - JPEG 可调整质量
   - 点击"导出图片"按钮下载

### 自由拼贴模式

在自由拼贴模式下：
- 点击图片选中
- 拖动控制点调整大小
- 拖动图片改变位置
- 使用上方控制点旋转图片
- 点击空白区域取消选择

### 键盘快捷键（计划中）

- Delete: 删除选中图片（自由模式）
- Ctrl/Cmd + Z: 撤销（计划中）
- Ctrl/Cmd + Shift + Z: 重做（计划中）

## 项目结构

```
image-demo/
├── index.html                  # 主页面
├── css/
│   ├── main.css                # 全局样式和布局
│   └── controls.css            # 控制面板样式
├── js/
│   ├── app.js                  # 应用入口
│   ├── canvasManager.js        # Canvas 管理（fabric.js 封装）
│   ├── imageHandler.js         # 图片上传和处理
│   ├── spliceModes.js          # 拼接模式实现
│   ├── controlPanel.js         # 控制面板逻辑
│   └── exportHandler.js        # 导出功能
└── README.md                   # 项目文档
```

## 核心模块说明

### CanvasManager
管理 fabric.Canvas 实例，提供 Canvas 的核心操作：
- 初始化和配置 Canvas
- 添加/删除对象
- 渲染和更新
- 导出为图片

### ImageHandler
处理图片的上传和验证：
- 文件类型和大小验证
- 读取文件为 Data URL
- 创建 fabric.Image 对象
- 生成和管理缩略图

### SpliceModes
实现不同的拼接模式：
- `horizontal()`: 横向拼接
- `vertical()`: 纵向拼接
- `grid()`: 网格拼接
- `free()`: 自由拼贴

### ControlPanel
管理左侧控制面板的所有交互：
- 模式切换
- 参数调整
- 按钮事件
- 防抖刷新

### ExportHandler
处理图片导出：
- 生成 Data URL
- 触发浏览器下载
- 格式和质量设置

## 开发说明

### 添加新的拼接模式

在 `js/spliceModes.js` 中添加新函数：

```javascript
function newMode(images, gap = 10) {
    const canvas = CanvasManager.getCanvas();
    // 实现你的布局逻辑
    CanvasManager.renderAll();
}
```

然后在 `SpliceModes.applyMode()` 中添加对应的 case。

### 自定义样式

主要样式文件：
- `css/main.css`: 全局布局、Canvas 区域、缩略图
- `css/controls.css`: 控制面板样式

修改 CSS 变量可快速调整主题颜色：

```css
:root {
    --primary-color: #4a90d9;
    --secondary-color: #6c757d;
    --danger-color: #dc3545;
    /* ... */
}
```

## 限制和注意事项

- 单个图片最大支持 10MB
- 建议使用现代浏览器以获得最佳性能
- 大量图片可能影响性能，建议控制在 20 张以内
- 导出的图片尺寸固定为 1200×800 像素

## 未来计划

- [ ] 撤销/重做功能
- [ ] 图片滤镜（亮度、对比度、饱和度）
- [ ] 预设模板系统
- [ ] 批量导入文件夹
- [ ] 自定义 Canvas 尺寸
- [ ] 图片裁剪功能
- [ ] 文字和形状添加
- [ ] 图层管理面板

## 浏览器兼容性

| 浏览器 | 最低版本 |
|--------|----------|
| Chrome | 90+ |
| Firefox | 88+ |
| Safari | 14+ |
| Edge | 90+ |

## 许可证

MIT License

## 贡献

欢迎提交 Issue 和 Pull Request！

## 更新日志

### v1.0.0 (2025-02-26)
- 初始版本发布
- 实现四种拼接模式
- 支持图片上传和导出
- 完整的控制面板功能
