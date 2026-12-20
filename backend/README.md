# 大足区水文监测预警平台后端

Spring Boot 3 + Java 17 + PostgreSQL/TimescaleDB + Flyway 的模块化单体骨架。

## 本地启动

前置条件：JDK 17、Maven 3.9、PostgreSQL 16（或使用根目录 `deploy/docker-compose.yml`）。

```bash
cd backend
mvn spring-boot:run
```

默认连接：

- PostgreSQL：`localhost:5432/dazu`，账号 `dazu / dazu123`
- 服务端口：`8080`
- Swagger：`http://localhost:8080/swagger-ui.html`
- 健康检查：`http://localhost:8080/actuator/health`

首次启动 Flyway 自动建表并导入 Demo 点位、预警与近 24 小时监测数据；同时创建演示账号：

```text
用户名：admin
密码：admin123
```

## 已实现接口

| 方法 | 路径 | 说明 |
|---|---|---|
| POST | `/api/v1/auth/login` | 登录，返回 JWT |
| GET | `/api/v1/bootstrap` | 点位 + 预警 + 统计一次性加载 |
| GET | `/api/v1/points` | 点位列表，支持 status/town/q |
| GET | `/api/v1/points/{id}` | 点位详情 |
| GET | `/api/v1/points/{id}/telemetry?hours=24` | 监测历史 |
| GET | `/api/v1/warnings` | 预警列表，支持 status/limit |
| GET | `/api/v1/warnings/{id}` | 预警详情 |
| POST | `/api/v1/warnings/{id}/judge` | 研判提交，误报可免填意见 |
| POST | `/api/v1/warnings/simulate` | 模拟厂家推送预警 |
| GET | `/api/v1/warnings/{id}/notifications` | 通知记录 |
| POST | `/api/v1/warnings/{id}/notifications/retry` | 重发失败通知 |
| POST | `/api/v1/ingest/telemetry` | 厂家监测数据接入（X-Vendor-Key） |
| POST | `/api/v1/ingest/warnings` | 厂家预警接入（X-Vendor-Key） |
| POST | `/api/v1/callbacks/sms` | 短信状态回调 |
| POST | `/api/v1/callbacks/voice` | AI 呼叫状态回调 |
| GET | `/api/v1/stats/overview` | 运行统计 |
| GET | `/api/v1/events` | SSE 实时事件 |

## 目录结构

```text
src/main/java/com/dazu/hydro/
├── auth/       登录与 JWT
├── bootstrap/  前端初始化聚合接口
├── common/     统一响应与异常
├── config/     安全与跨域
├── event/      SSE 实时推送
├── ingest/     厂家平台数据接入
├── notify/     短信 / AI 外呼适配器与任务调度
├── point/      点位与监测数据
├── seed/       演示账号初始化
├── stats/      运行统计
└── warning/    预警工单与研判状态机
```

## 生产替换点

- `MockSmsSender` / `MockVoiceCaller` 替换为真实短信、AI 外呼适配器，并保留 `SendResult` 契约。
- `notification_task.phone` 改为加密存储，日志与接口统一脱敏。
- `GET /api/v1/events` 与厂家接入接口按实际网络策略增加鉴权、IP 白名单和验签。
- 视频流不经过本服务，由 ZLMediaKit / WVP-PRO 独立部署。
