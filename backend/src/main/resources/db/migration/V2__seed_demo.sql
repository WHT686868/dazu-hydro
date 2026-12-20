-- 由 Demo 数据生成的演示种子（点位 / 设备 / 预警 / 历史监测）

INSERT INTO hydro_point(id, name, type, town, x, y, status, rain, rain1h, rain24, level_value, level_limit, pressure, owner, phone, team, devices, updated_at)
VALUES ('P001', '化龙水库', '水库', '宝顶镇', 600, 230, 'alert', 38.6, 22.4, 66.8, 42.8, 42, 396, '陈建国', '13800006621', '宝顶镇防汛巡护队', '雨量计 · 水位计 · 球机', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-RG-P001', 'P001', 'rain', 'RG-P001', 'online', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-WL-P001', 'P001', 'level', 'WL-P001', 'online', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-CAM-P001', 'P001', 'camera', 'CAM-P001', 'online', now())
ON CONFLICT (id) DO NOTHING;

INSERT INTO hydro_point(id, name, type, town, x, y, status, rain, rain1h, rain24, level_value, level_limit, pressure, owner, phone, team, devices, updated_at)
VALUES ('P002', '响水滩', '河道', '珠溪镇', 522, 468, 'alert', 68.4, 41.2, 92.6, 5.62, 5.2, 58, '李红兵', '13900003078', '珠溪镇应急抢险队', '雨量计 · 水位计 · 球机', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-RG-P002', 'P002', 'rain', 'RG-P002', 'online', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-WL-P002', 'P002', 'level', 'WL-P002', 'online', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-CAM-P002', 'P002', 'camera', 'CAM-P002', 'online', now())
ON CONFLICT (id) DO NOTHING;

INSERT INTO hydro_point(id, name, type, town, x, y, status, rain, rain1h, rain24, level_value, level_limit, pressure, owner, phone, team, devices, updated_at)
VALUES ('P003', '玉滩水库', '水库', '珠溪镇', 566, 522, 'normal', 12.2, 8.6, 41.2, 38.24, 40, 342, '李红兵', '13900003078', '珠溪镇应急抢险队', '雨量计 · 水位计 · 球机', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-RG-P003', 'P003', 'rain', 'RG-P003', 'online', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-WL-P003', 'P003', 'level', 'WL-P003', 'online', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-CAM-P003', 'P003', 'camera', 'CAM-P003', 'online', now())
ON CONFLICT (id) DO NOTHING;

INSERT INTO hydro_point(id, name, type, town, x, y, status, rain, rain1h, rain24, level_value, level_limit, pressure, owner, phone, team, devices, updated_at)
VALUES ('P004', '跃进水库', '水库', '中敖镇', 332, 180, 'normal', 9.8, 5.2, 36.4, 33.6, 35.5, 315, '王建军', '13600009042', '中敖镇水务站', '雨量计 · 水位计 · 球机', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-RG-P004', 'P004', 'rain', 'RG-P004', 'online', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-WL-P004', 'P004', 'level', 'WL-P004', 'online', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-CAM-P004', 'P004', 'camera', 'CAM-P004', 'online', now())
ON CONFLICT (id) DO NOTHING;

INSERT INTO hydro_point(id, name, type, town, x, y, status, rain, rain1h, rain24, level_value, level_limit, pressure, owner, phone, team, devices, updated_at)
VALUES ('P005', '上游水库', '水库', '回龙镇', 412, 112, 'normal', 7.4, 4.8, 28.6, 30.12, 32, 302, '刘志强', '13700002280', '回龙镇防汛队', '雨量计 · 水位计 · 球机', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-RG-P005', 'P005', 'rain', 'RG-P005', 'online', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-WL-P005', 'P005', 'level', 'WL-P005', 'online', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-CAM-P005', 'P005', 'camera', 'CAM-P005', 'online', now())
ON CONFLICT (id) DO NOTHING;

INSERT INTO hydro_point(id, name, type, town, x, y, status, rain, rain1h, rain24, level_value, level_limit, pressure, owner, phone, team, devices, updated_at)
VALUES ('P006', '龙水湖', '水库', '龙水镇', 480, 382, 'normal', 15.6, 9.4, 48.8, 36.42, 38, 356, '周明', '13500007719', '龙水镇防汛队', '雨量计 · 水位计 · 球机', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-RG-P006', 'P006', 'rain', 'RG-P006', 'online', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-WL-P006', 'P006', 'level', 'WL-P006', 'online', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-CAM-P006', 'P006', 'camera', 'CAM-P006', 'online', now())
ON CONFLICT (id) DO NOTHING;

INSERT INTO hydro_point(id, name, type, town, x, y, status, rain, rain1h, rain24, level_value, level_limit, pressure, owner, phone, team, devices, updated_at)
VALUES ('P007', '濑溪河·龙岗段', '河道', '龙岗街道', 392, 300, 'normal', 11.2, 6.8, 34.2, 3.46, 4.2, 42, '张海峰', '13800005150', '龙岗街道巡护队', '雨量计 · 水位计 · 球机', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-RG-P007', 'P007', 'rain', 'RG-P007', 'online', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-WL-P007', 'P007', 'level', 'WL-P007', 'online', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-CAM-P007', 'P007', 'camera', 'CAM-P007', 'online', now())
ON CONFLICT (id) DO NOTHING;

INSERT INTO hydro_point(id, name, type, town, x, y, status, rain, rain1h, rain24, level_value, level_limit, pressure, owner, phone, team, devices, updated_at)
VALUES ('P008', '濑溪河·棠香段', '河道', '棠香街道', 434, 338, 'normal', 10.5, 6.2, 31.6, 3.12, 4, 38, '杨勇', '13900004086', '棠香街道巡护队', '雨量计 · 水位计 · 球机', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-RG-P008', 'P008', 'rain', 'RG-P008', 'online', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-WL-P008', 'P008', 'level', 'WL-P008', 'online', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-CAM-P008', 'P008', 'camera', 'CAM-P008', 'online', now())
ON CONFLICT (id) DO NOTHING;

INSERT INTO hydro_point(id, name, type, town, x, y, status, rain, rain1h, rain24, level_value, level_limit, pressure, owner, phone, team, devices, updated_at)
VALUES ('P009', '宝顶山塘', '山塘', '宝顶镇', 642, 206, 'normal', 18.2, 11.6, 52.4, 6.82, 8, 72, '陈建国', '13800006621', '宝顶镇防汛巡护队', '雨量计 · 水位计', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-RG-P009', 'P009', 'rain', 'RG-P009', 'online', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-WL-P009', 'P009', 'level', 'WL-P009', 'online', now())
ON CONFLICT (id) DO NOTHING;

INSERT INTO hydro_point(id, name, type, town, x, y, status, rain, rain1h, rain24, level_value, level_limit, pressure, owner, phone, team, devices, updated_at)
VALUES ('P010', '石马河', '河道', '石马镇', 612, 380, 'normal', 13.4, 8.2, 38.6, 3.88, 4.6, 46, '罗刚', '13600003391', '石马镇防汛队', '雨量计 · 水位计 · 球机', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-RG-P010', 'P010', 'rain', 'RG-P010', 'online', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-WL-P010', 'P010', 'level', 'WL-P010', 'online', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-CAM-P010', 'P010', 'camera', 'CAM-P010', 'online', now())
ON CONFLICT (id) DO NOTHING;

INSERT INTO hydro_point(id, name, type, town, x, y, status, rain, rain1h, rain24, level_value, level_limit, pressure, owner, phone, team, devices, updated_at)
VALUES ('P011', '万古水文站', '河道', '万古镇', 722, 300, 'normal', 8.6, 5.6, 26.8, 2.94, 3.8, 34, '唐斌', '13700006620', '万古镇巡护队', '雨量计 · 水位计 · 球机', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-RG-P011', 'P011', 'rain', 'RG-P011', 'online', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-WL-P011', 'P011', 'level', 'WL-P011', 'online', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-CAM-P011', 'P011', 'camera', 'CAM-P011', 'online', now())
ON CONFLICT (id) DO NOTHING;

INSERT INTO hydro_point(id, name, type, town, x, y, status, rain, rain1h, rain24, level_value, level_limit, pressure, owner, phone, team, devices, updated_at)
VALUES ('P012', '三驱水库', '水库', '三驱镇', 300, 362, 'normal', 6.2, 3.8, 22.6, 28.46, 30.5, 288, '谢春梅', '13500008802', '三驱镇水务站', '雨量计 · 水位计 · 球机', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-RG-P012', 'P012', 'rain', 'RG-P012', 'online', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-WL-P012', 'P012', 'level', 'WL-P012', 'online', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-CAM-P012', 'P012', 'camera', 'CAM-P012', 'online', now())
ON CONFLICT (id) DO NOTHING;

INSERT INTO hydro_point(id, name, type, town, x, y, status, rain, rain1h, rain24, level_value, level_limit, pressure, owner, phone, team, devices, updated_at)
VALUES ('P013', '铁山桥', '河道', '铁山镇', 252, 300, 'normal', 5.8, 3.2, 19.4, 2.46, 3.4, 27, '蒋伟', '13800001207', '铁山镇巡护队', '雨量计 · 水位计', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-RG-P013', 'P013', 'rain', 'RG-P013', 'online', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-WL-P013', 'P013', 'level', 'WL-P013', 'online', now())
ON CONFLICT (id) DO NOTHING;

INSERT INTO hydro_point(id, name, type, town, x, y, status, rain, rain1h, rain24, level_value, level_limit, pressure, owner, phone, team, devices, updated_at)
VALUES ('P014', '国梁水库', '水库', '国梁镇', 700, 182, 'normal', 9.2, 5.4, 27.2, 31.24, 33, 306, '邓超', '13600004415', '国梁镇防汛队', '雨量计 · 水位计 · 球机', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-RG-P014', 'P014', 'rain', 'RG-P014', 'online', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-WL-P014', 'P014', 'level', 'WL-P014', 'online', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-CAM-P014', 'P014', 'camera', 'CAM-P014', 'online', now())
ON CONFLICT (id) DO NOTHING;

INSERT INTO hydro_point(id, name, type, town, x, y, status, rain, rain1h, rain24, level_value, level_limit, pressure, owner, phone, team, devices, updated_at)
VALUES ('P015', '季家沟', '山塘', '季家镇', 762, 428, 'normal', 7.6, 4.4, 23.8, 5.42, 7, 62, '黄德全', '13900009931', '季家镇巡护队', '雨量计 · 水位计', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-RG-P015', 'P015', 'rain', 'RG-P015', 'online', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-WL-P015', 'P015', 'level', 'WL-P015', 'online', now())
ON CONFLICT (id) DO NOTHING;

INSERT INTO hydro_point(id, name, type, town, x, y, status, rain, rain1h, rain24, level_value, level_limit, pressure, owner, phone, team, devices, updated_at)
VALUES ('P016', '邮亭雨量站', '雨量站', '邮亭镇', 620, 540, 'normal', 16.8, 10.2, 44.6, 0, 0, 0, '吴小军', '13500007763', '邮亭镇防汛队', '雨量计 · 球机', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-RG-P016', 'P016', 'rain', 'RG-P016', 'online', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-CAM-P016', 'P016', 'camera', 'CAM-P016', 'online', now())
ON CONFLICT (id) DO NOTHING;

INSERT INTO hydro_point(id, name, type, town, x, y, status, rain, rain1h, rain24, level_value, level_limit, pressure, owner, phone, team, devices, updated_at)
VALUES ('P017', '珠溪雨量站', '雨量站', '珠溪镇', 500, 520, 'normal', 14.2, 9, 40.2, 0, 0, 0, '李红兵', '13900003078', '珠溪镇应急抢险队', '雨量计 · 球机', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-RG-P017', 'P017', 'rain', 'RG-P017', 'online', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-CAM-P017', 'P017', 'camera', 'CAM-P017', 'online', now())
ON CONFLICT (id) DO NOTHING;

INSERT INTO hydro_point(id, name, type, town, x, y, status, rain, rain1h, rain24, level_value, level_limit, pressure, owner, phone, team, devices, updated_at)
VALUES ('P018', '中敖雨量站', '雨量站', '中敖镇', 362, 216, 'normal', 8.4, 5, 25.4, 0, 0, 0, '王建军', '13600009042', '中敖镇水务站', '雨量计 · 球机', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-RG-P018', 'P018', 'rain', 'RG-P018', 'online', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-CAM-P018', 'P018', 'camera', 'CAM-P018', 'online', now())
ON CONFLICT (id) DO NOTHING;

INSERT INTO hydro_point(id, name, type, town, x, y, status, rain, rain1h, rain24, level_value, level_limit, pressure, owner, phone, team, devices, updated_at)
VALUES ('P019', '回龙雨量站', '雨量站', '回龙镇', 450, 132, 'normal', 6.6, 3.6, 20.8, 0, 0, 0, '刘志强', '13700002280', '回龙镇防汛队', '雨量计 · 球机', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-RG-P019', 'P019', 'rain', 'RG-P019', 'online', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-CAM-P019', 'P019', 'camera', 'CAM-P019', 'online', now())
ON CONFLICT (id) DO NOTHING;

INSERT INTO hydro_point(id, name, type, town, x, y, status, rain, rain1h, rain24, level_value, level_limit, pressure, owner, phone, team, devices, updated_at)
VALUES ('P020', '高坪水库', '水库', '高坪镇', 280, 440, 'offline', 0, 0, 18.2, 26.4, 29, 262, '彭远志', '13800006654', '高坪镇水务站', '雨量计 · 水位计', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-RG-P020', 'P020', 'rain', 'RG-P020', 'offline', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-WL-P020', 'P020', 'level', 'WL-P020', 'offline', now())
ON CONFLICT (id) DO NOTHING;

INSERT INTO hydro_point(id, name, type, town, x, y, status, rain, rain1h, rain24, level_value, level_limit, pressure, owner, phone, team, devices, updated_at)
VALUES ('P021', '古龙河', '河道', '古龙镇', 820, 360, 'normal', 10.8, 6.4, 33.6, 3.22, 4.1, 40, '谭建华', '13700008836', '古龙镇巡护队', '雨量计 · 水位计 · 球机', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-RG-P021', 'P021', 'rain', 'RG-P021', 'online', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-WL-P021', 'P021', 'level', 'WL-P021', 'online', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-CAM-P021', 'P021', 'camera', 'CAM-P021', 'online', now())
ON CONFLICT (id) DO NOTHING;

INSERT INTO hydro_point(id, name, type, town, x, y, status, rain, rain1h, rain24, level_value, level_limit, pressure, owner, phone, team, devices, updated_at)
VALUES ('P022', '雍溪水库', '水库', '雍溪镇', 760, 520, 'normal', 11.4, 7, 35.8, 29.88, 32, 296, '何文斌', '13600002204', '雍溪镇防汛队', '雨量计 · 水位计 · 球机', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-RG-P022', 'P022', 'rain', 'RG-P022', 'online', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-WL-P022', 'P022', 'level', 'WL-P022', 'online', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-CAM-P022', 'P022', 'camera', 'CAM-P022', 'online', now())
ON CONFLICT (id) DO NOTHING;

INSERT INTO hydro_point(id, name, type, town, x, y, status, rain, rain1h, rain24, level_value, level_limit, pressure, owner, phone, team, devices, updated_at)
VALUES ('P023', '智凤山塘', '山塘', '智凤街道', 560, 300, 'normal', 9.6, 5.8, 29.4, 4.68, 6.2, 54, '秦大勇', '13500009908', '智凤街道巡护队', '雨量计 · 水位计', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-RG-P023', 'P023', 'rain', 'RG-P023', 'online', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-WL-P023', 'P023', 'level', 'WL-P023', 'online', now())
ON CONFLICT (id) DO NOTHING;

INSERT INTO hydro_point(id, name, type, town, x, y, status, rain, rain1h, rain24, level_value, level_limit, pressure, owner, phone, team, devices, updated_at)
VALUES ('P024', '通桥水位站', '水位站', '通桥街道', 452, 418, 'normal', 12.6, 7.4, 36.2, 3.68, 4.5, 44, '曹立新', '13900005512', '通桥街道巡护队', '雨量计 · 水位计 · 球机', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-RG-P024', 'P024', 'rain', 'RG-P024', 'online', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-WL-P024', 'P024', 'level', 'WL-P024', 'online', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-CAM-P024', 'P024', 'camera', 'CAM-P024', 'online', now())
ON CONFLICT (id) DO NOTHING;

INSERT INTO hydro_point(id, name, type, town, x, y, status, rain, rain1h, rain24, level_value, level_limit, pressure, owner, phone, team, devices, updated_at)
VALUES ('P025', '双路雨量站', '雨量站', '双路街道', 520, 362, 'normal', 13.8, 8.4, 39.4, 0, 0, 0, '汪成', '13800003317', '双路街道巡护队', '雨量计 · 球机', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-RG-P025', 'P025', 'rain', 'RG-P025', 'online', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-CAM-P025', 'P025', 'camera', 'CAM-P025', 'online', now())
ON CONFLICT (id) DO NOTHING;

INSERT INTO hydro_point(id, name, type, town, x, y, status, rain, rain1h, rain24, level_value, level_limit, pressure, owner, phone, team, devices, updated_at)
VALUES ('P026', '龙滩子水库', '水库', '龙滩子街道', 682, 452, 'offline', 0, 0, 21.6, 27.3, 30, 271, '曾庆华', '13600007781', '龙滩子街道防汛队', '雨量计 · 水位计 · 球机', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-RG-P026', 'P026', 'rain', 'RG-P026', 'offline', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-WL-P026', 'P026', 'level', 'WL-P026', 'offline', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-CAM-P026', 'P026', 'camera', 'CAM-P026', 'offline', now())
ON CONFLICT (id) DO NOTHING;

INSERT INTO hydro_point(id, name, type, town, x, y, status, rain, rain1h, rain24, level_value, level_limit, pressure, owner, phone, team, devices, updated_at)
VALUES ('P027', '玉龙河', '河道', '玉龙镇', 718, 356, 'normal', 8.8, 5.2, 26.4, 2.88, 3.9, 32, '廖国平', '13700006603', '玉龙镇巡护队', '雨量计 · 水位计 · 球机', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-RG-P027', 'P027', 'rain', 'RG-P027', 'online', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-WL-P027', 'P027', 'level', 'WL-P027', 'online', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-CAM-P027', 'P027', 'camera', 'CAM-P027', 'online', now())
ON CONFLICT (id) DO NOTHING;

INSERT INTO hydro_point(id, name, type, town, x, y, status, rain, rain1h, rain24, level_value, level_limit, pressure, owner, phone, team, devices, updated_at)
VALUES ('P028', '拾万水库', '水库', '拾万镇', 682, 520, 'normal', 10.2, 6, 31.8, 28.92, 31, 283, '龚学文', '13500004478', '拾万镇防汛队', '雨量计 · 水位计', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-RG-P028', 'P028', 'rain', 'RG-P028', 'online', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-WL-P028', 'P028', 'level', 'WL-P028', 'online', now())
ON CONFLICT (id) DO NOTHING;

INSERT INTO hydro_point(id, name, type, town, x, y, status, rain, rain1h, rain24, level_value, level_limit, pressure, owner, phone, team, devices, updated_at)
VALUES ('P029', '金山雨量站', '雨量站', '金山镇', 322, 480, 'normal', 7.2, 4.2, 22.4, 0, 0, 0, '孙立群', '13800008895', '金山镇巡护队', '雨量计 · 球机', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-RG-P029', 'P029', 'rain', 'RG-P029', 'online', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-CAM-P029', 'P029', 'camera', 'CAM-P029', 'online', now())
ON CONFLICT (id) DO NOTHING;

INSERT INTO hydro_point(id, name, type, town, x, y, status, rain, rain1h, rain24, level_value, level_limit, pressure, owner, phone, team, devices, updated_at)
VALUES ('P030', '高升桥', '河道', '高升镇', 242, 232, 'normal', 6.8, 4, 21.2, 2.62, 3.5, 30, '邹世杰', '13600001129', '高升镇巡护队', '雨量计 · 水位计 · 球机', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-RG-P030', 'P030', 'rain', 'RG-P030', 'online', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-WL-P030', 'P030', 'level', 'WL-P030', 'online', now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO hydro_device(id, point_id, device_type, vendor_code, status, last_seen_at)
VALUES ('DEV-CAM-P030', 'P030', 'camera', 'CAM-P030', 'online', now())
ON CONFLICT (id) DO NOTHING;

INSERT INTO hydro_warning(id, vendor_warning_id, point_id, point_name, town, type, value_text, status, judge_result, judge_note, judge_user, judged_at, notify_status, feedback_status, device, source, created_at, updated_at)
VALUES ('YJ202612030012', 'SEED-YJ202612030012', 'P001', '化龙水库', '宝顶镇', '水位超限', '42.80 m（阈值 42.00 m）', 'pending', NULL, NULL, NULL, NULL, '待通知', '—', 'WL-0213 雷达水位计', 'seed', now() - interval '3 minutes', now() - interval '3 minutes')
ON CONFLICT (id) DO NOTHING;
INSERT INTO warning_log(warning_id, action, detail, operator)
SELECT 'YJ202612030012', 'created', '演示种子数据', 'seed'
WHERE NOT EXISTS (SELECT 1 FROM warning_log WHERE warning_id = 'YJ202612030012' AND action = 'created');

INSERT INTO hydro_warning(id, vendor_warning_id, point_id, point_name, town, type, value_text, status, judge_result, judge_note, judge_user, judged_at, notify_status, feedback_status, device, source, created_at, updated_at)
VALUES ('YJ202612030011', 'SEED-YJ202612030011', 'P002', '响水滩', '珠溪镇', '雨量超限', '68.4 mm/h（阈值 50.0 mm/h）', 'pending', NULL, NULL, NULL, NULL, '待通知', '—', 'RG-0087 翻斗式雨量计', 'seed', now() - interval '14 minutes', now() - interval '14 minutes')
ON CONFLICT (id) DO NOTHING;
INSERT INTO warning_log(warning_id, action, detail, operator)
SELECT 'YJ202612030011', 'created', '演示种子数据', 'seed'
WHERE NOT EXISTS (SELECT 1 FROM warning_log WHERE warning_id = 'YJ202612030011' AND action = 'created');

INSERT INTO hydro_warning(id, vendor_warning_id, point_id, point_name, town, type, value_text, status, judge_result, judge_note, judge_user, judged_at, notify_status, feedback_status, device, source, created_at, updated_at)
VALUES ('YJ202612020018', 'SEED-YJ202612020018', 'P006', '龙水湖', '龙水镇', '水位超限', '38.16 m（阈值 38.00 m）', 'waiting', '真实', NULL, '张磊', now() - interval '23 minutes', '短信已送达 · AI已接通', '—', 'WL-0102 雷达水位计', 'seed', now() - interval '25 minutes', now() - interval '25 minutes')
ON CONFLICT (id) DO NOTHING;
INSERT INTO warning_log(warning_id, action, detail, operator)
SELECT 'YJ202612020018', 'created', '演示种子数据', 'seed'
WHERE NOT EXISTS (SELECT 1 FROM warning_log WHERE warning_id = 'YJ202612020018' AND action = 'created');

INSERT INTO hydro_warning(id, vendor_warning_id, point_id, point_name, town, type, value_text, status, judge_result, judge_note, judge_user, judged_at, notify_status, feedback_status, device, source, created_at, updated_at)
VALUES ('YJ202612020015', 'SEED-YJ202612020015', 'P004', '跃进水库', '中敖镇', '水位超限', '35.62 m（阈值 35.50 m）', 'fed', '真实', NULL, '张磊', now() - interval '34 minutes', '短信已送达 · AI未接', '险情属实', 'WL-0064 雷达水位计', 'seed', now() - interval '36 minutes', now() - interval '36 minutes')
ON CONFLICT (id) DO NOTHING;
INSERT INTO warning_log(warning_id, action, detail, operator)
SELECT 'YJ202612020015', 'created', '演示种子数据', 'seed'
WHERE NOT EXISTS (SELECT 1 FROM warning_log WHERE warning_id = 'YJ202612020015' AND action = 'created');

INSERT INTO hydro_warning(id, vendor_warning_id, point_id, point_name, town, type, value_text, status, judge_result, judge_note, judge_user, judged_at, notify_status, feedback_status, device, source, created_at, updated_at)
VALUES ('YJ202612020009', 'SEED-YJ202612020009', 'P009', '宝顶山塘', '宝顶镇', '雨量超限', '56.8 mm/h（阈值 50.0 mm/h）', 'closed', '真实', NULL, '张磊', now() - interval '45 minutes', '短信已送达 · AI已接通', '无险情', 'RG-0101 翻斗式雨量计', 'seed', now() - interval '47 minutes', now() - interval '47 minutes')
ON CONFLICT (id) DO NOTHING;
INSERT INTO warning_log(warning_id, action, detail, operator)
SELECT 'YJ202612020009', 'created', '演示种子数据', 'seed'
WHERE NOT EXISTS (SELECT 1 FROM warning_log WHERE warning_id = 'YJ202612020009' AND action = 'created');

INSERT INTO hydro_warning(id, vendor_warning_id, point_id, point_name, town, type, value_text, status, judge_result, judge_note, judge_user, judged_at, notify_status, feedback_status, device, source, created_at, updated_at)
VALUES ('YJ202612010021', 'SEED-YJ202612010021', 'P010', '石马河', '石马镇', '水位超限', '4.02 m（阈值 4.60 m）', 'false', '误报', NULL, '张磊', now() - interval '56 minutes', '未发送', '—', 'WL-0176 压力式水位计', 'seed', now() - interval '58 minutes', now() - interval '58 minutes')
ON CONFLICT (id) DO NOTHING;
INSERT INTO warning_log(warning_id, action, detail, operator)
SELECT 'YJ202612010021', 'created', '演示种子数据', 'seed'
WHERE NOT EXISTS (SELECT 1 FROM warning_log WHERE warning_id = 'YJ202612010021' AND action = 'created');

INSERT INTO hydro_warning(id, vendor_warning_id, point_id, point_name, town, type, value_text, status, judge_result, judge_note, judge_user, judged_at, notify_status, feedback_status, device, source, created_at, updated_at)
VALUES ('YJ202612010014', 'SEED-YJ202612010014', 'P012', '三驱水库', '三驱镇', '设备离线', '离线 46 分钟', 'closed', '真实', NULL, '张磊', now() - interval '67 minutes', '短信已送达 · AI已接通', '需支援', 'WL-0042 雷达水位计', 'seed', now() - interval '69 minutes', now() - interval '69 minutes')
ON CONFLICT (id) DO NOTHING;
INSERT INTO warning_log(warning_id, action, detail, operator)
SELECT 'YJ202612010014', 'created', '演示种子数据', 'seed'
WHERE NOT EXISTS (SELECT 1 FROM warning_log WHERE warning_id = 'YJ202612010014' AND action = 'created');

INSERT INTO hydro_warning(id, vendor_warning_id, point_id, point_name, town, type, value_text, status, judge_result, judge_note, judge_user, judged_at, notify_status, feedback_status, device, source, created_at, updated_at)
VALUES ('YJ202611300026', 'SEED-YJ202611300026', 'P017', '珠溪雨量站', '珠溪镇', '雨量超限', '52.6 mm/h（阈值 50.0 mm/h）', 'closed', '真实', NULL, '张磊', now() - interval '78 minutes', '短信已送达 · AI已接通', '无险情', 'RG-0031 翻斗式雨量计', 'seed', now() - interval '80 minutes', now() - interval '80 minutes')
ON CONFLICT (id) DO NOTHING;
INSERT INTO warning_log(warning_id, action, detail, operator)
SELECT 'YJ202611300026', 'created', '演示种子数据', 'seed'
WHERE NOT EXISTS (SELECT 1 FROM warning_log WHERE warning_id = 'YJ202611300026' AND action = 'created');

INSERT INTO hydro_warning(id, vendor_warning_id, point_id, point_name, town, type, value_text, status, judge_result, judge_note, judge_user, judged_at, notify_status, feedback_status, device, source, created_at, updated_at)
VALUES ('YJ202611300011', 'SEED-YJ202611300011', 'P020', '高坪水库', '高坪镇', '设备离线', '离线 2 小时 12 分', 'waiting', '真实', NULL, '张磊', now() - interval '89 minutes', '短信已送达 · AI未接', '险情属实', 'RG-0053 翻斗式雨量计', 'seed', now() - interval '91 minutes', now() - interval '91 minutes')
ON CONFLICT (id) DO NOTHING;
INSERT INTO warning_log(warning_id, action, detail, operator)
SELECT 'YJ202611300011', 'created', '演示种子数据', 'seed'
WHERE NOT EXISTS (SELECT 1 FROM warning_log WHERE warning_id = 'YJ202611300011' AND action = 'created');

-- 每个点位生成近 24 小时雨量序列
INSERT INTO hydro_telemetry(point_id, device_id, metric, value, ts, vendor_msg_id)
SELECT p.id, 'DEV-RG-' || p.id, 'rain',
       GREATEST(0, p.rain + ((g % 7) - 3) * 1.7),
       now() - (g || ' hour')::interval,
       'seed-' || p.id || '-rain-' || g
FROM hydro_point p, generate_series(0, 23) g
ON CONFLICT (vendor_msg_id, metric, ts) DO NOTHING;

-- 水位序列（仅水位大于 0 的点位）
INSERT INTO hydro_telemetry(point_id, device_id, metric, value, ts, vendor_msg_id)
SELECT p.id, 'DEV-WL-' || p.id, 'level',
       GREATEST(0, p.level_value + ((g % 9) - 4) * 0.03),
       now() - (g || ' hour')::interval,
       'seed-' || p.id || '-level-' || g
FROM hydro_point p, generate_series(0, 23) g
WHERE p.level_value > 0
ON CONFLICT (vendor_msg_id, metric, ts) DO NOTHING;

-- 水压序列（仅水压大于 0 的点位）
INSERT INTO hydro_telemetry(point_id, device_id, metric, value, ts, vendor_msg_id)
SELECT p.id, 'DEV-WL-' || p.id, 'pressure',
       GREATEST(0, p.pressure + ((g % 7) - 3) * 1.2),
       now() - (g || ' hour')::interval,
       'seed-' || p.id || '-pressure-' || g
FROM hydro_point p, generate_series(0, 23) g
WHERE p.pressure > 0
ON CONFLICT (vendor_msg_id, metric, ts) DO NOTHING;
