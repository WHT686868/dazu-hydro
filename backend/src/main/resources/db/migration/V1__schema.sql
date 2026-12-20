-- 大足区水文监测预警平台基础表结构

CREATE TABLE sys_user (
    id            BIGSERIAL PRIMARY KEY,
    username      VARCHAR(50)  NOT NULL UNIQUE,
    password_hash VARCHAR(100) NOT NULL,
    name          VARCHAR(50)  NOT NULL,
    role          VARCHAR(30)  NOT NULL DEFAULT 'USER',
    enabled       BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE hydro_point (
    id            VARCHAR(20) PRIMARY KEY,
    name          VARCHAR(100) NOT NULL,
    type          VARCHAR(20)  NOT NULL,
    town          VARCHAR(50),
    x             NUMERIC(10, 2),
    y             NUMERIC(10, 2),
    status        VARCHAR(20)  NOT NULL DEFAULT 'normal',
    rain          NUMERIC(8, 2) DEFAULT 0,
    rain1h        NUMERIC(8, 2) DEFAULT 0,
    rain24        NUMERIC(8, 2) DEFAULT 0,
    level_value   NUMERIC(8, 2) DEFAULT 0,
    level_limit   NUMERIC(8, 2) DEFAULT 0,
    pressure      NUMERIC(8, 2) DEFAULT 0,
    owner         VARCHAR(50),
    phone         VARCHAR(30),
    team          VARCHAR(100),
    devices       VARCHAR(200),
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_point_status ON hydro_point (status);

CREATE TABLE hydro_device (
    id            VARCHAR(40) PRIMARY KEY,
    point_id      VARCHAR(20) NOT NULL REFERENCES hydro_point (id),
    device_type   VARCHAR(20) NOT NULL,
    vendor_code   VARCHAR(80) UNIQUE,
    status        VARCHAR(20) NOT NULL DEFAULT 'offline',
    last_seen_at  TIMESTAMPTZ
);

CREATE INDEX idx_device_point ON hydro_device (point_id);

CREATE TABLE hydro_telemetry (
    id            BIGSERIAL PRIMARY KEY,
    point_id      VARCHAR(20) NOT NULL,
    device_id     VARCHAR(40),
    metric        VARCHAR(30) NOT NULL,
    value         NUMERIC(12, 3) NOT NULL,
    ts            TIMESTAMPTZ NOT NULL,
    vendor_msg_id VARCHAR(80),
    quality       SMALLINT NOT NULL DEFAULT 0,
    UNIQUE (vendor_msg_id, metric, ts)
);

CREATE INDEX idx_telemetry_point_metric_ts ON hydro_telemetry (point_id, metric, ts DESC);

CREATE TABLE hydro_warning (
    id                VARCHAR(40) PRIMARY KEY,
    vendor_warning_id VARCHAR(80) UNIQUE,
    point_id          VARCHAR(20) NOT NULL,
    point_name        VARCHAR(100) NOT NULL,
    town              VARCHAR(50),
    type              VARCHAR(30) NOT NULL,
    value_text        VARCHAR(120),
    status            VARCHAR(20) NOT NULL DEFAULT 'pending',
    judge_result      VARCHAR(20),
    judge_note        VARCHAR(500),
    judge_user        VARCHAR(50),
    judged_at         TIMESTAMPTZ,
    notify_status     VARCHAR(50) NOT NULL DEFAULT '待通知',
    feedback_status   VARCHAR(50) NOT NULL DEFAULT '—',
    device            VARCHAR(100),
    source            VARCHAR(20) NOT NULL DEFAULT 'vendor',
    created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_warning_status_created ON hydro_warning (status, created_at DESC);
CREATE INDEX idx_warning_point ON hydro_warning (point_id, created_at DESC);

CREATE TABLE warning_log (
    id          BIGSERIAL PRIMARY KEY,
    warning_id  VARCHAR(40) NOT NULL REFERENCES hydro_warning (id) ON DELETE CASCADE,
    action      VARCHAR(40) NOT NULL,
    detail      VARCHAR(500),
    operator    VARCHAR(50),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_warning_log_warning ON warning_log (warning_id, created_at);

CREATE TABLE notification_task (
    id              BIGSERIAL PRIMARY KEY,
    warning_id      VARCHAR(40) NOT NULL REFERENCES hydro_warning (id) ON DELETE CASCADE,
    channel         VARCHAR(20) NOT NULL,
    phone           VARCHAR(30) NOT NULL,
    content         VARCHAR(500),
    status          VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    attempt         INT NOT NULL DEFAULT 1,
    provider        VARCHAR(30),
    provider_msg_id VARCHAR(80),
    error_code      VARCHAR(50),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    done_at         TIMESTAMPTZ,
    UNIQUE (warning_id, channel, attempt)
);

CREATE INDEX idx_notification_status ON notification_task (status, created_at);

CREATE TABLE vendor_message (
    id            BIGSERIAL PRIMARY KEY,
    vendor_msg_id VARCHAR(80) NOT NULL UNIQUE,
    message_type  VARCHAR(40) NOT NULL,
    payload       JSONB NOT NULL,
    received_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE audit_log (
    id          BIGSERIAL PRIMARY KEY,
    username    VARCHAR(50),
    action      VARCHAR(80) NOT NULL,
    target      VARCHAR(80),
    ip          VARCHAR(60),
    detail      JSONB,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_audit_created ON audit_log (created_at DESC);
