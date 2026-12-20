/* 演示数据：大足区水文监测预警平台 */

const POINTS = [
  { id: 'P001', code: 'P001', name: '化龙水库', town: '宝顶镇', type: '水库', x: 600, y: 230, status: 'alert', rain: 38.6, rain1h: 22.4, rain24: 66.8, level: 42.80, limit: 42.00, pressure: 396, owner: '陈建国', phone: '138****6621', team: '宝顶镇防汛巡护队', devices: '雨量计 · 水位计 · 球机', updated: '09:14:22' },
  { id: 'P002', code: 'P002', name: '响水滩', town: '珠溪镇', type: '河道', x: 522, y: 468, status: 'alert', rain: 68.4, rain1h: 41.2, rain24: 92.6, level: 5.62, limit: 5.20, pressure: 58, owner: '李红兵', phone: '139****3078', team: '珠溪镇应急抢险队', devices: '雨量计 · 水位计 · 球机', updated: '09:13:58' },
  { id: 'P003', code: 'P003', name: '玉滩水库', town: '珠溪镇', type: '水库', x: 566, y: 522, status: 'normal', rain: 12.2, rain1h: 8.6, rain24: 41.2, level: 38.24, limit: 40.00, pressure: 342, owner: '李红兵', phone: '139****3078', team: '珠溪镇应急抢险队', devices: '雨量计 · 水位计 · 球机', updated: '09:14:05' },
  { id: 'P004', code: 'P004', name: '跃进水库', town: '中敖镇', type: '水库', x: 332, y: 180, status: 'normal', rain: 9.8, rain1h: 5.2, rain24: 36.4, level: 33.60, limit: 35.50, pressure: 315, owner: '王建军', phone: '136****9042', team: '中敖镇水务站', devices: '雨量计 · 水位计 · 球机', updated: '09:14:11' },
  { id: 'P005', code: 'P005', name: '上游水库', town: '回龙镇', type: '水库', x: 412, y: 112, status: 'normal', rain: 7.4, rain1h: 4.8, rain24: 28.6, level: 30.12, limit: 32.00, pressure: 302, owner: '刘志强', phone: '137****2280', team: '回龙镇防汛队', devices: '雨量计 · 水位计 · 球机', updated: '09:14:16' },
  { id: 'P006', code: 'P006', name: '龙水湖', town: '龙水镇', type: '水库', x: 480, y: 382, status: 'normal', rain: 15.6, rain1h: 9.4, rain24: 48.8, level: 36.42, limit: 38.00, pressure: 356, owner: '周明', phone: '135****7719', team: '龙水镇防汛队', devices: '雨量计 · 水位计 · 球机', updated: '09:14:02' },
  { id: 'P007', code: 'P007', name: '濑溪河·龙岗段', town: '龙岗街道', type: '河道', x: 392, y: 300, status: 'normal', rain: 11.2, rain1h: 6.8, rain24: 34.2, level: 3.46, limit: 4.20, pressure: 42, owner: '张海峰', phone: '138****5150', team: '龙岗街道巡护队', devices: '雨量计 · 水位计 · 球机', updated: '09:14:20' },
  { id: 'P008', code: 'P008', name: '濑溪河·棠香段', town: '棠香街道', type: '河道', x: 434, y: 338, status: 'normal', rain: 10.5, rain1h: 6.2, rain24: 31.6, level: 3.12, limit: 4.00, pressure: 38, owner: '杨勇', phone: '139****4086', team: '棠香街道巡护队', devices: '雨量计 · 水位计 · 球机', updated: '09:14:08' },
  { id: 'P009', code: 'P009', name: '宝顶山塘', town: '宝顶镇', type: '山塘', x: 642, y: 206, status: 'normal', rain: 18.2, rain1h: 11.6, rain24: 52.4, level: 6.82, limit: 8.00, pressure: 72, owner: '陈建国', phone: '138****6621', team: '宝顶镇防汛巡护队', devices: '雨量计 · 水位计', updated: '09:13:49' },
  { id: 'P010', code: 'P010', name: '石马河', town: '石马镇', type: '河道', x: 612, y: 380, status: 'normal', rain: 13.4, rain1h: 8.2, rain24: 38.6, level: 3.88, limit: 4.60, pressure: 46, owner: '罗刚', phone: '136****3391', team: '石马镇防汛队', devices: '雨量计 · 水位计 · 球机', updated: '09:14:13' },
  { id: 'P011', code: 'P011', name: '万古水文站', town: '万古镇', type: '河道', x: 722, y: 300, status: 'normal', rain: 8.6, rain1h: 5.6, rain24: 26.8, level: 2.94, limit: 3.80, pressure: 34, owner: '唐斌', phone: '137****6620', team: '万古镇巡护队', devices: '雨量计 · 水位计 · 球机', updated: '09:13:55' },
  { id: 'P012', code: 'P012', name: '三驱水库', town: '三驱镇', type: '水库', x: 300, y: 362, status: 'normal', rain: 6.2, rain1h: 3.8, rain24: 22.6, level: 28.46, limit: 30.50, pressure: 288, owner: '谢春梅', phone: '135****8802', team: '三驱镇水务站', devices: '雨量计 · 水位计 · 球机', updated: '09:14:18' },
  { id: 'P013', code: 'P013', name: '铁山桥', town: '铁山镇', type: '河道', x: 252, y: 300, status: 'normal', rain: 5.8, rain1h: 3.2, rain24: 19.4, level: 2.46, limit: 3.40, pressure: 27, owner: '蒋伟', phone: '138****1207', team: '铁山镇巡护队', devices: '雨量计 · 水位计', updated: '09:14:01' },
  { id: 'P014', code: 'P014', name: '国梁水库', town: '国梁镇', type: '水库', x: 700, y: 182, status: 'normal', rain: 9.2, rain1h: 5.4, rain24: 27.2, level: 31.24, limit: 33.00, pressure: 306, owner: '邓超', phone: '136****4415', team: '国梁镇防汛队', devices: '雨量计 · 水位计 · 球机', updated: '09:14:07' },
  { id: 'P015', code: 'P015', name: '季家沟', town: '季家镇', type: '山塘', x: 762, y: 428, status: 'normal', rain: 7.6, rain1h: 4.4, rain24: 23.8, level: 5.42, limit: 7.00, pressure: 62, owner: '黄德全', phone: '139****9931', team: '季家镇巡护队', devices: '雨量计 · 水位计', updated: '09:13:46' },
  { id: 'P016', code: 'P016', name: '邮亭雨量站', town: '邮亭镇', type: '雨量站', x: 620, y: 540, status: 'normal', rain: 16.8, rain1h: 10.2, rain24: 44.6, level: 0, limit: 0, pressure: 0, owner: '吴小军', phone: '135****7763', team: '邮亭镇防汛队', devices: '雨量计 · 球机', updated: '09:14:24' },
  { id: 'P017', code: 'P017', name: '珠溪雨量站', town: '珠溪镇', type: '雨量站', x: 500, y: 520, status: 'normal', rain: 14.2, rain1h: 9.0, rain24: 40.2, level: 0, limit: 0, pressure: 0, owner: '李红兵', phone: '139****3078', team: '珠溪镇应急抢险队', devices: '雨量计 · 球机', updated: '09:14:19' },
  { id: 'P018', code: 'P018', name: '中敖雨量站', town: '中敖镇', type: '雨量站', x: 362, y: 216, status: 'normal', rain: 8.4, rain1h: 5.0, rain24: 25.4, level: 0, limit: 0, pressure: 0, owner: '王建军', phone: '136****9042', team: '中敖镇水务站', devices: '雨量计 · 球机', updated: '09:14:10' },
  { id: 'P019', code: 'P019', name: '回龙雨量站', town: '回龙镇', type: '雨量站', x: 450, y: 132, status: 'normal', rain: 6.6, rain1h: 3.6, rain24: 20.8, level: 0, limit: 0, pressure: 0, owner: '刘志强', phone: '137****2280', team: '回龙镇防汛队', devices: '雨量计 · 球机', updated: '09:14:12' },
  { id: 'P020', code: 'P020', name: '高坪水库', town: '高坪镇', type: '水库', x: 280, y: 440, status: 'offline', rain: 0, rain1h: 0, rain24: 18.2, level: 26.40, limit: 29.00, pressure: 262, owner: '彭远志', phone: '138****6654', team: '高坪镇水务站', devices: '雨量计 · 水位计', updated: '08:41:06' },
  { id: 'P021', code: 'P021', name: '古龙河', town: '古龙镇', type: '河道', x: 820, y: 360, status: 'normal', rain: 10.8, rain1h: 6.4, rain24: 33.6, level: 3.22, limit: 4.10, pressure: 40, owner: '谭建华', phone: '137****8836', team: '古龙镇巡护队', devices: '雨量计 · 水位计 · 球机', updated: '09:13:57' },
  { id: 'P022', code: 'P022', name: '雍溪水库', town: '雍溪镇', type: '水库', x: 760, y: 520, status: 'normal', rain: 11.4, rain1h: 7.0, rain24: 35.8, level: 29.88, limit: 32.00, pressure: 296, owner: '何文斌', phone: '136****2204', team: '雍溪镇防汛队', devices: '雨量计 · 水位计 · 球机', updated: '09:14:03' },
  { id: 'P023', code: 'P023', name: '智凤山塘', town: '智凤街道', type: '山塘', x: 560, y: 300, status: 'normal', rain: 9.6, rain1h: 5.8, rain24: 29.4, level: 4.68, limit: 6.20, pressure: 54, owner: '秦大勇', phone: '135****9908', team: '智凤街道巡护队', devices: '雨量计 · 水位计', updated: '09:13:52' },
  { id: 'P024', code: 'P024', name: '通桥水位站', town: '通桥街道', type: '水位站', x: 452, y: 418, status: 'normal', rain: 12.6, rain1h: 7.4, rain24: 36.2, level: 3.68, limit: 4.50, pressure: 44, owner: '曹立新', phone: '139****5512', team: '通桥街道巡护队', devices: '雨量计 · 水位计 · 球机', updated: '09:14:15' },
  { id: 'P025', code: 'P025', name: '双路雨量站', town: '双路街道', type: '雨量站', x: 520, y: 362, status: 'normal', rain: 13.8, rain1h: 8.4, rain24: 39.4, level: 0, limit: 0, pressure: 0, owner: '汪成', phone: '138****3317', team: '双路街道巡护队', devices: '雨量计 · 球机', updated: '09:14:21' },
  { id: 'P026', code: 'P026', name: '龙滩子水库', town: '龙滩子街道', type: '水库', x: 682, y: 452, status: 'offline', rain: 0, rain1h: 0, rain24: 21.6, level: 27.30, limit: 30.00, pressure: 271, owner: '曾庆华', phone: '136****7781', team: '龙滩子街道防汛队', devices: '雨量计 · 水位计 · 球机', updated: '07:58:33' },
  { id: 'P027', code: 'P027', name: '玉龙河', town: '玉龙镇', type: '河道', x: 718, y: 356, status: 'normal', rain: 8.8, rain1h: 5.2, rain24: 26.4, level: 2.88, limit: 3.90, pressure: 32, owner: '廖国平', phone: '137****6603', team: '玉龙镇巡护队', devices: '雨量计 · 水位计 · 球机', updated: '09:14:09' },
  { id: 'P028', code: 'P028', name: '拾万水库', town: '拾万镇', type: '水库', x: 682, y: 520, status: 'normal', rain: 10.2, rain1h: 6.0, rain24: 31.8, level: 28.92, limit: 31.00, pressure: 283, owner: '龚学文', phone: '135****4478', team: '拾万镇防汛队', devices: '雨量计 · 水位计', updated: '09:14:00' },
  { id: 'P029', code: 'P029', name: '金山雨量站', town: '金山镇', type: '雨量站', x: 322, y: 480, status: 'normal', rain: 7.2, rain1h: 4.2, rain24: 22.4, level: 0, limit: 0, pressure: 0, owner: '孙立群', phone: '138****8895', team: '金山镇巡护队', devices: '雨量计 · 球机', updated: '09:13:54' },
  { id: 'P030', code: 'P030', name: '高升桥', town: '高升镇', type: '河道', x: 242, y: 232, status: 'normal', rain: 6.8, rain1h: 4.0, rain24: 21.2, level: 2.62, limit: 3.50, pressure: 30, owner: '邹世杰', phone: '136****1129', team: '高升镇巡护队', devices: '雨量计 · 水位计 · 球机', updated: '09:14:06' }
];

const WARNINGS = [
  {
    id: 'YJ202612030012', time: '2026-12-03 09:12', point: '化龙水库', pointId: 'P001', town: '宝顶镇',
    type: '水位超限', value: '42.80 m（阈值 42.00 m）', judge: '—', notify: '待通知', feedback: '—',
    status: 'pending', overdue: false, device: 'WL-0213 雷达水位计',
    raw: { warningId: 'YJ202612030012', pointCode: 'P001', warningType: 'WATER_LEVEL_OVER', warningValue: 42.8, threshold: 42.0, deviceCode: 'WL-0213', pushTime: '2026-12-03T09:12:08+08:00', vendor: '重庆水文感知平台' }
  },
  {
    id: 'YJ202612030011', time: '2026-12-03 08:56', point: '响水滩', pointId: 'P002', town: '珠溪镇',
    type: '雨量超限', value: '68.4 mm/h（阈值 50.0 mm/h）', judge: '—', notify: '待通知', feedback: '—',
    status: 'pending', overdue: false, device: 'RG-0087 翻斗式雨量计',
    raw: { warningId: 'YJ202612030011', pointCode: 'P002', warningType: 'RAIN_OVER', warningValue: 68.4, threshold: 50.0, deviceCode: 'RG-0087', pushTime: '2026-12-03T08:56:41+08:00', vendor: '重庆水文感知平台' }
  },
  {
    id: 'YJ202612020018', time: '2026-12-02 22:41', point: '龙水湖', pointId: 'P006', town: '龙水镇',
    type: '水位超限', value: '38.16 m（阈值 38.00 m）', judge: '真实', notify: '短信已送达 · AI已接通', feedback: '—',
    status: 'waiting', overdue: true, device: 'WL-0102 雷达水位计',
    raw: { warningId: 'YJ202612020018', pointCode: 'P006', warningType: 'WATER_LEVEL_OVER', warningValue: 38.16, threshold: 38.0, deviceCode: 'WL-0102', pushTime: '2026-12-02T22:41:12+08:00', vendor: '重庆水文感知平台' }
  },
  {
    id: 'YJ202612020015', time: '2026-12-02 19:26', point: '跃进水库', pointId: 'P004', town: '中敖镇',
    type: '水位超限', value: '35.62 m（阈值 35.50 m）', judge: '真实', notify: '短信已送达 · AI未接', feedback: '险情属实',
    status: 'fed', overdue: false, device: 'WL-0064 雷达水位计',
    raw: { warningId: 'YJ202612020015', pointCode: 'P004', warningType: 'WATER_LEVEL_OVER', warningValue: 35.62, threshold: 35.5, deviceCode: 'WL-0064', pushTime: '2026-12-02T19:26:33+08:00', vendor: '重庆水文感知平台' }
  },
  {
    id: 'YJ202612020009', time: '2026-12-02 15:08', point: '宝顶山塘', pointId: 'P009', town: '宝顶镇',
    type: '雨量超限', value: '56.8 mm/h（阈值 50.0 mm/h）', judge: '真实', notify: '短信已送达 · AI已接通', feedback: '无险情',
    status: 'closed', overdue: false, device: 'RG-0101 翻斗式雨量计',
    raw: { warningId: 'YJ202612020009', pointCode: 'P009', warningType: 'RAIN_OVER', warningValue: 56.8, threshold: 50.0, deviceCode: 'RG-0101', pushTime: '2026-12-02T15:08:20+08:00', vendor: '重庆水文感知平台' }
  },
  {
    id: 'YJ202612010021', time: '2026-12-01 21:33', point: '石马河', pointId: 'P010', town: '石马镇',
    type: '水位超限', value: '4.02 m（阈值 4.60 m）', judge: '误报', notify: '未发送', feedback: '—',
    status: 'false', overdue: false, device: 'WL-0176 压力式水位计',
    raw: { warningId: 'YJ202612010021', pointCode: 'P010', warningType: 'WATER_LEVEL_OVER', warningValue: 4.62, threshold: 4.6, deviceCode: 'WL-0176', pushTime: '2026-12-01T21:33:09+08:00', vendor: '重庆水文感知平台' }
  },
  {
    id: 'YJ202612010014', time: '2026-12-01 16:47', point: '三驱水库', pointId: 'P012', town: '三驱镇',
    type: '设备离线', value: '离线 46 分钟', judge: '真实', notify: '短信已送达 · AI已接通', feedback: '需支援',
    status: 'closed', overdue: false, device: 'WL-0042 雷达水位计',
    raw: { warningId: 'YJ202612010014', pointCode: 'P012', warningType: 'DEVICE_OFFLINE', warningValue: 46, threshold: 30, deviceCode: 'WL-0042', pushTime: '2026-12-01T16:47:55+08:00', vendor: '重庆水文感知平台' }
  },
  {
    id: 'YJ202611300026', time: '2026-11-30 10:15', point: '珠溪雨量站', pointId: 'P017', town: '珠溪镇',
    type: '雨量超限', value: '52.6 mm/h（阈值 50.0 mm/h）', judge: '真实', notify: '短信已送达 · AI已接通', feedback: '无险情',
    status: 'closed', overdue: false, device: 'RG-0031 翻斗式雨量计',
    raw: { warningId: 'YJ202611300026', pointCode: 'P017', warningType: 'RAIN_OVER', warningValue: 52.6, threshold: 50.0, deviceCode: 'RG-0031', pushTime: '2026-11-30T10:15:44+08:00', vendor: '重庆水文感知平台' }
  },
  {
    id: 'YJ202611300011', time: '2026-11-30 07:02', point: '高坪水库', pointId: 'P020', town: '高坪镇',
    type: '设备离线', value: '离线 2 小时 12 分', judge: '真实', notify: '短信已送达 · AI未接', feedback: '险情属实',
    status: 'waiting', overdue: false, device: 'RG-0053 翻斗式雨量计',
    raw: { warningId: 'YJ202611300011', pointCode: 'P020', warningType: 'DEVICE_OFFLINE', warningValue: 132, threshold: 30, deviceCode: 'RG-0053', pushTime: '2026-11-30T07:02:18+08:00', vendor: '重庆水文感知平台' }
  }
];

const TEAMS = [
  { id: 'T1', name: '宝顶镇防汛巡护队', unit: '宝顶镇人民政府', leader: '陈建国', count: 8, points: 6 },
  { id: 'T2', name: '珠溪镇应急抢险队', unit: '珠溪镇人民政府', leader: '李红兵', count: 11, points: 9 },
  { id: 'T3', name: '中敖镇水务站', unit: '中敖镇人民政府', leader: '王建军', count: 6, points: 5 },
  { id: 'T4', name: '龙水镇防汛队', unit: '龙水镇人民政府', leader: '周明', count: 9, points: 8 },
  { id: 'T5', name: '万古镇巡护队', unit: '万古镇人民政府', leader: '唐斌', count: 7, points: 6 },
  { id: 'T6', name: '龙岗街道巡护队', unit: '龙岗街道办事处', leader: '张海峰', count: 5, points: 4 }
];

const PERSONS = [
  { name: '陈建国', role: '点位负责人', phone: '138****6621', points: '化龙水库、宝顶山塘', team: '宝顶镇防汛巡护队', status: '正常' },
  { name: '李红兵', role: '点位负责人', phone: '139****3078', points: '响水滩、玉滩水库、珠溪雨量站', team: '珠溪镇应急抢险队', status: '正常' },
  { name: '王建军', role: '点位负责人', phone: '136****9042', points: '跃进水库、中敖雨量站', team: '中敖镇水务站', status: '正常' },
  { name: '周明', role: '点位负责人', phone: '135****7719', points: '龙水湖', team: '龙水镇防汛队', status: '正常' },
  { name: '张海峰', role: '平台管理员', phone: '138****5150', points: '—', team: '龙岗街道巡护队', status: '正常' },
  { name: '杨勇', role: '点位负责人', phone: '139****4086', points: '濑溪河·棠香段', team: '龙岗街道巡护队', status: '正常' },
  { name: '唐斌', role: '点位负责人', phone: '137****6620', points: '万古水文站', team: '万古镇巡护队', status: '正常' },
  { name: '彭远志', role: '点位负责人', phone: '138****6654', points: '高坪水库', team: '中敖镇水务站', status: '停用' }
];
