/* 对外演示版构建脚本：读取 demo/ 源文件 → 脱敏 → 内联为单文件 demo/对外演示版.html
 * 运行：node docs\build_external_demo.js
 * 不修改 demo/ 下任何源文件；自检失败时以退出码 1 结束。 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DEMO = path.join(ROOT, 'demo');
const OUT = path.join(DEMO, '对外演示版.html');

const read = name => fs.readFileSync(path.join(DEMO, name), 'utf8');

let html = read('index.html');
const css = read('styles.css');
const data = read('data.js');
const app = read('app.js');

/* ---------- 1. 自动建立映射 ---------- */
const CN = ['一','二','三','四','五','六','七','八','九','十','十一','十二','十三','十四','十五',
            '十六','十七','十八','十九','二十','二十一','二十二','二十三','二十四','二十五'];

/* 点位名 → 监测点 A-01~A-30（按 POINTS 定义顺序） */
const pointMap = new Map();
[...data.matchAll(/name:\s*'([^']+)',\s*town:/g)]
  .forEach((m, i) => pointMap.set(m[1], '监测点 A-' + String(i + 1).padStart(2, '0')));

/* 街镇 → 片区一~片区二十五（地图标注优先，其余从数据补齐） */
const towns = [...html.matchAll(/class="town-label"[^>]*>([^<]+)<\/text>/g)].map(m => m[1].trim());
[...data.matchAll(/town:\s*'([^']+)'/g)].forEach(m => { if (!towns.includes(m[1])) towns.push(m[1]); });
const townMap = new Map(towns.map((t, i) => [t, '片区' + (CN[i] || (i + 1))]));

/* 人员 → 人员A~人员Y（owner / leader / PERSONS.name） */
const personMap = new Map();
const addPerson = n => { if (!personMap.has(n)) personMap.set(n, '人员' + String.fromCharCode(65 + personMap.size)); };
[...data.matchAll(/owner:\s*'([^']+)'/g)].forEach(m => addPerson(m[1]));
[...data.matchAll(/leader:\s*'([^']+)'/g)].forEach(m => addPerson(m[1]));
[...data.matchAll(/name:\s*'([^']+)',\s*role:/g)].forEach(m => addPerson(m[1]));

/* ---------- 2. 定点字面替换（规模数字 / 品牌名 / 坐标） ---------- */
const LITERALS = [
  /* 品牌与主体 */
  ['大足区水文监测预警平台', '水文监测预警平台'],
  ['大足区水文监测预警', '水文监测预警'],
  ['大足区水利局', '示范单位'],
  ['DAZU HYDROLOGICAL MONITORING &amp; WARNING PLATFORM', 'HYDROLOGICAL MONITORING &amp; WARNING PLATFORM'],
  ['重庆水文感知平台', '水文感知平台'],
  ['大足区', '示范区域'],
  /* 文件名 / 报表 */
  ['大足区预警工单_', '预警工单_'],
  ['大足区统计报表_', '统计报表_'],
  /* 顶部指标：去掉真实点位数与设备数 */
  ['78<small>/82</small>', '正常<small>运行</small>'],
  ['设备在线率 · 242/246', '设备在线率 · 实时'],
  ['>98.4<small>%</small>', '>97.5<small>%</small>'],
  ['演示展示 30 个代表性点位 · 全区共 82 个水文点位', '演示展示代表性点位 · 覆盖水库 / 河道 / 山塘 / 雨量站等类型'],
  ['全区 82 个水文点位基础信息', '辖区内水文点位基础信息'],
  ['本月 186 条 · 闭环 172 条', '本月预警 · 闭环管理'],
  ['已接入 76 路', '已接入 30 路'],
  /* 视频轮播 */
  ['已全选 12 个轮播点位', '已全选轮播点位'],
  /* 点位 / 人员计数（模板字符串与静态文案） */
  ['共 ${rows.length} 个点位（演示）', '演示点位列表'],
  ['共 30 个点位（演示）', '演示点位列表'],
  ['共 ${rows.length} 人', '演示人员名单'],
  ['共 8 人', '演示人员名单'],
  /* 统计页 KPI */
  ["{ label: '设备总数', value: '246', unit: '台', foot: '雨量计 / 水位计 / 摄像头' }",
   "{ label: '设备总数', value: '80', unit: '台', foot: '雨量计 / 水位计 / 摄像头' }"],
  ["{ label: '在线设备', value: '242', unit: '台', foot: '在线率 98.4%', cls: 'ok' }",
   "{ label: '在线设备', value: '78', unit: '台', foot: '在线率 97.5%', cls: 'ok' }"],
  ["{ label: '视频在线', value: '76', unit: '路', foot: '共 78 路' }",
   "{ label: '视频在线', value: '30', unit: '路', foot: '共 30 路' }"],
  ["{ label: '视频在线路数', value: '76', unit: '路', foot: '共接入 78 路' }",
   "{ label: '视频在线路数', value: '30', unit: '路', foot: '共接入 30 路' }"],
  ["{ name: '雨量计', value: 82, color: '#22c8dc' }, { name: '水位计', value: 86, color: '#2b8bf0' }, { name: '摄像头', value: 78, color: '#f0a75a' }",
   "{ name: '雨量计', value: 25, color: '#22c8dc' }, { name: '水位计', value: 25, color: '#2b8bf0' }, { name: '摄像头', value: 30, color: '#f0a75a' }"],
  ['全区平均', '辖区平均'],
  /* 导入模板示例行：坐标 / 姓名 / 手机号 */
  ["'105.7201'", "'100.0000'"],
  ["'29.7012'", "'30.0000'"],
  ["'105.7'", "'100.'"],
  ["'29.7'", "'30.'"],
  ['经度 105.7', '经度 100.0'],
  ['纬度 29.7', '纬度 30.0'],
  ['张示例', '人员示例'],
  ['13800000000', '138****0000'],
  /* 顶栏值班员 */
  ['<span class="avatar">张</span>', '<span class="avatar">值</span>'],
  ['值班员 · 张磊', '值班员'],
  ['张磊', '值班员']
];

function desensitize(text) {
  let s = text;
  for (const [from, to] of LITERALS) s = s.split(from).join(to);
  for (const [from, to] of pointMap) s = s.split(from).join(to);
  for (const [from, to] of townMap) s = s.split(from).join(to);
  for (const [from, to] of personMap) s = s.split(from).join(to);
  /* 半掩码手机号统一为同一示意号，不保留真实尾号 */
  return s.replace(/1[3-9]\d\*{4}\d{4}/g, '138****0000');
}

html = desensitize(html);
const cssOut = desensitize(css);
const dataOut = desensitize(data).replace(/<\/script/gi, '<\\/script');
const appOut = desensitize(app).replace(/<\/script/gi, '<\\/script');

/* ---------- 3. 内联为单文件 ---------- */
html = html.replace(
  /<link\s+rel="stylesheet"\s+href="styles\.css[^"]*">/,
  '<style>\n' + cssOut + '\n</style>'
);
html = html.replace(
  /<script\s+src="data\.js[^"]*"><\/script>\s*<script\s+src="app\.js[^"]*"><\/script>/,
  '<script>\n' + dataOut + '\n</script>\n<script>\n' + appOut + '\n</script>'
);

/* ---------- 4. 残留自检 ---------- */
const BANNED = /大足|DAZU|宝顶|珠溪|中敖|回龙|龙水|龙岗|万古|三驱|铁山|国梁|邮亭|高坪|古龙|雍溪|玉龙|拾万|棠香|石马|季家|智凤|通桥|双路|龙滩子|金山|高升|化龙|响水滩|玉滩|跃进水库|上游水库|濑溪|重庆|陈建国|李红兵|王建军|刘志强|周明|张海峰|杨勇|唐斌|罗刚|谢春梅|蒋伟|邓超|黄德全|吴小军|谭建华|何文斌|秦大勇|曹立新|汪成|曾庆华|廖国平|龚学文|孙立群|邹世杰|彭远志|张示例|张磊|1[3-9]\d\*{4}(?!0000)\d{4}|242\/246|value: '242'|value: '246'|105\.7|29\.7|78 路|76 路/g;

const leftovers = [...new Set(html.match(BANNED) || [])];
if (/<script\s+src=|<link\s+rel="stylesheet"/.test(html)) leftovers.push('外部资源引用');

fs.writeFileSync(OUT, html, 'utf8');

console.log('输出文件: ' + OUT);
console.log('文件大小: ' + (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1) + ' KB');
console.log('映射规模: 点位 ' + pointMap.size + ' / 片区 ' + townMap.size + ' / 人员 ' + personMap.size);
console.log(leftovers.length ? '自检未通过，残留: ' + leftovers.join('、') : '自检通过：无敏感残留，无外部资源引用');
process.exitCode = leftovers.length ? 1 : 0;
