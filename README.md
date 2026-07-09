# Emby Danmaku Mod

> 适配魔改版 Emby 的弹幕插件，基于 ddplay 反代 + 浮动设置面板

![banner](screenshots/banner.jpg)

## 简介

这是一个为 [Emby](https://emby.media/) Web 播放器注入弹幕功能的用户脚本（UserScript），专门适配**魔改版 Emby**——即 `meta[application-name]` 为哈希、图标使用 Material Icons 码点字体、DOM 中不存在 `div[data-type='video-osd']` 覆盖层的版本。

在 [RyoLee/emby-danmaku](https://github.com/RyoLee/emby-danmaku) 与 [Izumiko/jellyfin-danmaku](https://github.com/Izumiko/jellyfin-danmaku) 两位前辈的工作基础上修改而成，主要解决了魔改版 Emby 下原脚本无法工作的问题，并移植了 Jellyfin 版的设置面板与位掩码过滤系统。

## 功能特点

- 自动匹配番剧剧集，从弹弹play 加载弹幕
- OSD 控制栏注入 4 个操作按钮（开关 / 搜索 / 设置 / 信息）
- 浮动设置面板，仿 Jellyfin 风格：
  - **透明度**（拖动实时生效，无需重载）
  - **字号**（松开滑块自动重载）
  - **简繁转换**（不转 / 简体 / 繁体）
  - **来源屏蔽**（B站 / 巴哈 / 弹弹 / 其他，可任意组合）
  - **类型屏蔽**（底部 / 顶部 / 滚动，可任意组合）
- 手动搜索匹配番剧（支持手动确认动画名与集数）
- 当前匹配信息显示
- 退出播放自动清理弹幕实例，不残留动画循环
- 搜索/弹幕接口统一走 ddplay-api 反代，绕开 CORS 限制

## 截图

![preview-1](screenshots/preview-1.jpg)

![preview-2](screenshots/preview-2.jpg)

## 安装

1. 浏览器安装 [Tampermonkey](https://www.tampermonkey.net/)（油猴）
2. 在 Tampermonkey 中新建脚本
3. 将 [`emby-danmaku.user.js`](./emby-danmaku.user.js) 的全部内容粘贴进去，保存（Ctrl+S）
4. 打开魔改版 Emby Web，进入视频播放即可

> 若同时启用了原版 emby-danmaku 脚本，请先禁用，避免重复注入冲突。

## 使用说明

播放视频时，暂停按钮所在的底部控制栏会多出 4 个图标按钮：

| 按钮 | 作用 |
|------|------|
| 弹幕开关 | 显示 / 隐藏弹幕 |
| 搜索弹幕 | 手动匹配（弹窗确认动画名与集数） |
| 弹幕设置 | 打开浮动设置面板 |
| 弹幕信息 | 显示当前匹配到的番剧与分集 |

设置面板中：
- **透明度**滑块拖动时即时生效
- **字号**滑块松开时自动重载弹幕
- **简繁转换**与**来源/类型屏蔽**需点击底部「应用并重载弹幕」按钮

所有设置持久化到 `localStorage`，下次播放自动套用。

## 相对原版的适配改动

| 问题 | 解法 |
|------|------|
| `meta[application-name]` 是哈希（如 `237697297cf3`）而非 `'Emby'` | 改用 URL 路径检测 `/web/` |
| 弹弹play API 被 CORS 拦截 | 搜索/弹幕接口统一走 `ddplay-api.930524.xyz/cors/` 反代 |
| 不存在 `div[data-type='video-osd']` 覆盖层 | 创建 `position:fixed; z-index:9999` 的 wrapper 作为弹幕画布 |
| canvas 弹幕被 video 元素遮挡 | wrapper 独立覆盖在 video 上方 |
| 退出播放后弹幕继续滚动 | `initListener` 检测 video 消失时销毁实例并清理 DOM |
| 图标字体是码点制（非 Material Symbols 文字 ligature） | 沿用 `\uE034` 等码点作为锚点 |

## 致谢

本项目站在巨人的肩膀上：

- **[RyoLee/emby-danmaku](https://github.com/RyoLee/emby-danmaku)** —— Emby 弹幕插件的原始实现。本项目的主体逻辑（剧集匹配、弹幕下载与解析、UI 注入方案）均来源于此。
- **[Izumiko/jellyfin-danmaku](https://github.com/Izumiko/jellyfin-danmaku)** —— Jellyfin 弹幕插件。本项目参考了其浮动设置面板设计、来源/类型位掩码过滤系统、以及 ddplay-api CORS 反代方案。

感谢两位作者的开源贡献，本项目遵循相同的 MIT 协议开源。

## License

[MIT](./LICENSE)
