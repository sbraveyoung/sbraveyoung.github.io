---
title: 站点全局与首页配置
publish: true
site:
  url: "https://sbrave.cn/"
  title: "sbraveyoung · 字里行间"
  subtitle: "阅读 · 思考 · 实践"
  description: "一个程序员的笔记本：技术拆解、踩坑总结、生活随笔。"
  author: "sbraveyoung"
  profile: "https://sbrave.cn"
  lang: "zh-CN"
  timezone: "Asia/Shanghai"
socials:
  - name: "github"
    url: "https://github.com/sbraveyoung"
    linkTitle: "GitHub (@sbraveyoung)"
  - name: "mail"
    url: "mailto:sbraveyoung@gmail.com"
    linkTitle: "发送邮件给 sbraveyoung"
projects:
  - name: "轻舟 · Qingzhou"
    url: "https://qingzhou-app.github.io/qingzhou/"
    postUrl: "/post/qingzhou/"
    description: "原生 iOS / macOS VPN 客户端，基于 SwiftUI 与 xray-core，开源自托管。"
    tag: "iOS · macOS"
  - name: "OpenStage"
    url: "https://sbrave.cn/openstage/"
    postUrl: "/post/openstage/"
    description: "原生 macOS 多显示器工作台与 TabStack 平铺窗口管理，Swift 6 零依赖。"
    tag: "macOS"
series:
  - name: "AI入门到精通系列"
    priority: 1
    description: "从数学、Python 与深度学习基础出发，循序渐进掌握大语言模型、RAG 与 AI Agent 工程实践。"
  - name: "音视频系列"
    priority: 2
    description: "聚焦 H.264 编码、低延迟 HLS 直播协议、图像处理与实时互动背后的多媒体底层技术。"
  - name: "剑指offer系列"
    priority: 3
    description: "按题号系统拆解 41 道经典算法面试题，涵盖链表、树、动态规划与位运算的思路与代码实现。"
  - name: "数据结构系列"
    priority: 4
    description: "手写实现 Vector、List、Heap、AVL 树、红黑树、B 树与哈希表，夯实底层数据结构直觉。"
  - name: "算法系列"
    priority: 5
    description: "梳理 KMP、动态规划、排序算法与 STL 核心原理，归纳常见算法建模方法。"
  - name: "计算机网络系列"
    priority: 6
    description: "深入拆解 TCP、HTTP 协议、状态码与常见网络通信机制，建立端到端排障视角。"
  - name: "操作系统系列"
    priority: 7
    description: "围绕进程、线程、死锁与虚拟存储器，整理操作系统核心并发与内存管理模型。"
  - name: "Go语言系列"
    priority: 8
    description: "探索 Go 程序启动流程与运行时性能优化实践。"
  - name: "数据库系列"
    priority: 9
    description: "剖析数据库索引结构、事务机制与隔离级别核心原理。"
  - name: "具体技术（AI时代大可不必去看了）"
    priority: 90
    description: "早期写下的工具与算法入门笔记；大模型时代已无需专程查阅，仅作个人历史留档。"
---

本文件是个人博客全局元数据的唯一本地真源（由 Enveloppe 自动同步至公开站 `src/content/pages/site.md`，不会生成独立网页）。

在这里统一维护：
- 站点名称、副标题、简介与作者信息（`site`）
- 社交与联系入口（`socials`）
- 首页「开源作品」展示卡片（`projects`）
- 各专题系列的自定义说明与排序权重（`series`）
