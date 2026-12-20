# 云服务器部署说明

## 一键启动

```bash
cd deploy
cp .env.example .env
# 修改 .env 中的数据库密码、JWT_SECRET、VENDOR_KEY 等
docker compose up -d --build
```

启动后：

| 地址 | 说明 |
|---|---|
| `http://服务器IP:8088` | 演示前端（Nginx 静态托管） |
| `http://服务器IP:8088/index.html?api=http://服务器IP:8080` | 前端连接后端 API |
| `http://服务器IP:8080/swagger-ui.html` | 后端接口文档 |
| `http://服务器IP:8080/actuator/health` | 健康检查 |
| `http://服务器IP:18083` | EMQX 控制台（默认 admin/public，请立即修改） |
| `http://服务器IP:9001` | MinIO 控制台 |

后端首次启动会通过 Flyway 自动建表，并导入演示点位、预警、监测数据；默认账号 `admin / admin123`，上线前必须修改。

## 生产环境调整

1. **网络**：仅暴露 80/443；8080、5432、6379 仅内网访问，通过 Nginx/SLB 反向代理 `/api`。
2. **密钥**：`JWT_SECRET` 至少 32 字节随机值；`VENDOR_KEY` 按厂家分配并定期轮换。
3. **通知**：实现真实 `SmsSender` / `VoiceCaller` 适配器，将 `NOTIFY_PROVIDER` 切换为对应实现；手机号加密存储。
4. **数据库**：使用云 RDS PostgreSQL 主备；开启每日备份与 PITR；TimescaleDB 扩展不可用时改用原生分区。
5. **流媒体**：视频服务独立部署 ZLMediaKit + WVP-PRO 或 MediaMTX，不放入本 Compose。
6. **监控**：接入 Prometheus/Grafana/Loki，监控接口 P95、通知成功率、MQTT 堆积、设备在线率。
7. **等保**：WAF、堡垒机、日志留存 ≥ 6 个月、HTTPS、最小权限安全组。

## 常用命令

```bash
docker compose ps
docker compose logs -f backend
docker compose restart backend
docker compose down           # 保留数据卷
docker compose down -v        # 删除数据（谨慎）
```
