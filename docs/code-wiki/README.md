# 大足区水文监测预警平台 · Code Wiki

本目录是对当前仓库的代码级说明文档，目标读者是准备接手开发、联调或部署的工程师。

## 这个仓库是什么

一个「可运行的 MVP + 高保真演示原型」组合：

| 部分 | 目录 | 形态 | 说明 |
|---|---|---|---|
| 后端服务 | `backend/` | Spring Boot 3 模块化单体 | 点位、监测数据、预警工单研判、通知调度、厂家接入、SSE 实时推送、JWT 登录 |
| 演示前端 | `demo/` | 原生 HTML/CSS/JS 静态站 | PC 端 8 个页面 + 微信小程序 4 个界面原型，可选联调后端 |
| 部署编排 | `deploy/` | Docker Compose | PostgreSQL/TimescaleDB、Redis、EMQX、MinIO、后端、Nginx 静态前端 |
| 项目文档 | `docs/` | Markdown | 实施计划、云资源与对接清单（非代码说明） |

> 注意：`demo/` 是演示原型，视频流、短信、AI 外呼、微信订阅消息均为模拟；`backend/` 已实现的是核心业务闭路中的一部分（登录、点位、预警研判、通知调度、厂家接入、统计），详见各篇「实现边界」说明。

## 文档导航

| 文档 | 内容 |
|---|---|
| [01 项目概览与整体架构](01-项目概览与整体架构.md) | 技术栈、分层架构、模块地图、关键业务链路、部署拓扑 |
| [02 主要模块职责](02-主要模块职责.md) | 按包/前端页面划分的模块职责、对外接口清单 |
| [03 关键类与函数说明](03-关键类与函数说明.md) | 逐个类、逐个方法的签名与行为说明 |
| [04 数据库设计](04-数据库设计.md) | 表结构、字段、索引、约束、种子数据与表关系 |
| [05 接口与契约](05-接口与契约.md) | REST API、统一响应格式、SSE 事件、厂家接入与回调契约 |
| [06 依赖关系](06-依赖关系.md) | Maven 依赖、模块依赖图、基础设施依赖、配置项 |
| [07 运行与部署](07-运行与部署.md) | 本地启动、Docker Compose、环境变量、生产加固清单与排障 |
| [08 前端演示应用说明](08-前端演示应用说明.md) | demo 的文件结构、状态模型、页面渲染函数、API 联调模式 |

## 快速事实卡

| 项 | 值 |
|---|---|
| 后端入口 | `backend/src/main/java/com/dazu/hydro/HydroApplication.java` |
| 后端端口 | `8080`（`SERVER_PORT` 可覆盖） |
| 数据库 | PostgreSQL 16（镜像为 TimescaleDB），库名 `dazu` |
| 数据库迁移 | Flyway，脚本 `backend/src/main/resources/db/migration/` |
| 认证方式 | JWT（HS256），请求头 `Authorization: Bearer <token>` |
| 演示账号 | `admin / admin123`（首次启动由 `UserSeedRunner` 创建） |
| 接口文档 | `http://localhost:8080/swagger-ui.html` |
| 健康检查 | `http://localhost:8080/actuator/health` |
| 前端入口 | `demo/index.html`；联调后端时加 `?api=http://localhost:8080` |
| 一键部署 | `deploy/docker-compose.yml`，前端 `:8088`，后端 `:8080` |

## 约定

- 本文档中的路径均相对仓库根目录。
- 「实现边界」用于标记尚未实现、仅预留或仅在前端模拟的能力，避免把它当作已完成功能使用。
- 行号引用可能随代码变更漂移，定位时以类名/方法名为准。
