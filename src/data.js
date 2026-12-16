export const STORAGE_KEY = 'luma-strip-anatomy-v1';

export const PART_ORDER = ['pcb', 'led', 'ic', 'resistor', 'solder', 'wire', 'glue'];

export const DEFAULT_CONFIG = {
  pcb: {
    length: 500,
    width: 10,
    thickness: 0.2,
    brand: '生益科技',
    model: 'SY-FPC 020',
    copper: 1,
    layers: 2,
    material: '聚酰亚胺 (PI)',
  },
  led: {
    length: 3.5,
    width: 2.8,
    height: 0.65,
    brand: 'Nichia',
    model: 'NF2W757GR-V3',
    cct: 3000,
    cri: 90,
    power: 0.2,
    beam: 120,
  },
  ic: {
    length: 9.9,
    width: 3.9,
    height: 1.5,
    brand: 'Macroblock 聚积',
    model: 'MBI5124',
    package: 'SSOP-16',
    channels: 16,
    current: 20,
  },
  resistor: {
    length: 3.2,
    width: 1.6,
    height: 0.55,
    brand: 'YAGEO 国巨',
    model: 'RC1206FR-0710KL',
    resistance: 10,
    tolerance: 1,
    power: 0.25,
  },
  solder: {
    padLength: 3,
    padWidth: 2,
    pitch: 2.54,
    brand: 'Senju 千住',
    model: 'M705',
    alloy: 'Sn96.5Ag3Cu0.5',
    meltingPoint: 217,
    flux: '免清洗助焊剂',
  },
  wire: {
    length: 150,
    outerDia: 1.6,
    gauge: 22,
    brand: 'LUXSHARE 立讯',
    model: 'UL2468 22AWG',
    conductor: '镀锡铜绞线',
    ratedTemp: 80,
  },
  glue: {
    thickness: 1.2,
    edge: 0.8,
    brand: '回天新材 HUITIAN',
    model: '7061 透明环氧',
    process: 'drip',
    hardness: 'Shore D 70',
    ingress: 'IP65',
    tempRange: '-40 ~ 85 °C',
  },
};

export const PART_META = {
  pcb: {
    no: '01',
    name: '柔性电路板',
    short: 'PCB',
    en: 'FLEX PCB',
    desc: '聚酰亚胺柔性基板，承载全部铜箔走线与 50 mm 可裁剪切段。',
  },
  led: {
    no: '02',
    name: '发光二极管',
    short: 'LED',
    en: 'LIGHT ENGINE',
    desc: '表面贴装灯珠，每 50 mm 切段排布 3 颗，点亮后形成连续光带。',
  },
  ic: {
    no: '03',
    name: '恒流驱动 IC',
    short: 'IC',
    en: 'CONSTANT CURRENT DRIVER',
    desc: '每个切段配置一颗多通道恒流驱动，让每一颗灯珠的亮度保持一致。',
  },
  resistor: {
    no: '04',
    name: '贴片电阻',
    short: '电阻',
    en: 'SMD RESISTOR',
    desc: '1206 封装精密电阻，为驱动 IC 设定偏置电流并抑制线路浪涌。',
  },
  solder: {
    no: '05',
    name: '焊点',
    short: '焊点',
    en: 'SOLDER JOINT',
    desc: '左右两端各 3 个焊接点，分别对应 +24V、GND 与 DIM，无铅回流焊接。',
  },
  wire: {
    no: '06',
    name: '出线',
    short: '出线',
    en: 'LEAD WIRE',
    desc: '两端各一组三芯电缆，输入与输出可首尾级联，外被阻燃 PVC。',
  },
  glue: {
    no: '07',
    name: '滴胶封装',
    short: '滴胶',
    en: 'ENCAPSULANT',
    desc: '透明环氧封装层，隔绝水汽与灰尘，同时保留灯珠柔和的光学扩散。',
  },
};

export const FIELDS = {
  pcb: [
    { key: 'length', label: '长度', unit: 'mm', kind: 'number', min: 100, max: 1000, step: 50, section: 'dim' },
    { key: 'width', label: '宽度', unit: 'mm', kind: 'number', min: 6, max: 20, step: 0.5, section: 'dim' },
    { key: 'thickness', label: '板厚', unit: 'mm', kind: 'number', min: 0.05, max: 1, step: 0.05, section: 'dim' },
    { key: 'brand', label: '品牌', kind: 'text', section: 'brand', placeholder: '输入品牌' },
    { key: 'model', label: '型号 / 牌号', kind: 'text', section: 'brand', placeholder: '输入型号' },
    { key: 'copper', label: '铜厚', unit: 'oz', kind: 'number', min: 0.5, max: 3, step: 0.5, section: 'spec' },
    { key: 'layers', label: '层数', unit: '层', kind: 'number', min: 1, max: 4, step: 1, section: 'spec' },
    { key: 'material', label: '基材', kind: 'text', section: 'spec' },
  ],
  led: [
    { key: 'length', label: '长度', unit: 'mm', kind: 'number', min: 1, max: 8, step: 0.1, section: 'dim' },
    { key: 'width', label: '宽度', unit: 'mm', kind: 'number', min: 1, max: 8, step: 0.1, section: 'dim' },
    { key: 'height', label: '高度', unit: 'mm', kind: 'number', min: 0.2, max: 4, step: 0.05, section: 'dim' },
    { key: 'brand', label: '品牌', kind: 'text', section: 'brand' },
    { key: 'model', label: '型号', kind: 'text', section: 'brand' },
    { key: 'cct', label: '色温', unit: 'K', kind: 'number', min: 2200, max: 6500, step: 100, section: 'spec' },
    { key: 'cri', label: '显色指数', unit: 'Ra', kind: 'number', min: 70, max: 98, step: 1, section: 'spec' },
    { key: 'power', label: '单颗功率', unit: 'W', kind: 'number', min: 0.05, max: 2, step: 0.01, section: 'spec' },
    { key: 'beam', label: '发光角度', unit: '°', kind: 'number', min: 60, max: 180, step: 5, section: 'spec' },
  ],
  ic: [
    { key: 'length', label: '长度', unit: 'mm', kind: 'number', min: 3, max: 24, step: 0.1, section: 'dim' },
    { key: 'width', label: '宽度', unit: 'mm', kind: 'number', min: 2, max: 12, step: 0.1, section: 'dim' },
    { key: 'height', label: '高度', unit: 'mm', kind: 'number', min: 0.4, max: 4, step: 0.1, section: 'dim' },
    { key: 'brand', label: '品牌', kind: 'text', section: 'brand' },
    { key: 'model', label: '型号', kind: 'text', section: 'brand' },
    { key: 'package', label: '封装', kind: 'text', section: 'spec' },
    { key: 'channels', label: '通道数', unit: 'CH', kind: 'number', min: 1, max: 32, step: 1, section: 'spec' },
    { key: 'current', label: '单通道电流', unit: 'mA', kind: 'number', min: 1, max: 120, step: 1, section: 'spec' },
  ],
  resistor: [
    { key: 'length', label: '长度', unit: 'mm', kind: 'number', min: 0.8, max: 8, step: 0.1, section: 'dim' },
    { key: 'width', label: '宽度', unit: 'mm', kind: 'number', min: 0.4, max: 5, step: 0.1, section: 'dim' },
    { key: 'height', label: '高度', unit: 'mm', kind: 'number', min: 0.15, max: 2, step: 0.05, section: 'dim' },
    { key: 'brand', label: '品牌', kind: 'text', section: 'brand' },
    { key: 'model', label: '型号', kind: 'text', section: 'brand' },
    { key: 'resistance', label: '阻值', unit: 'kΩ', kind: 'number', min: 0.01, max: 1000, step: 0.1, section: 'spec' },
    { key: 'tolerance', label: '精度', unit: '%', kind: 'number', min: 0.1, max: 10, step: 0.1, section: 'spec' },
    { key: 'power', label: '额定功率', unit: 'W', kind: 'number', min: 0.01, max: 2, step: 0.01, section: 'spec' },
  ],
  solder: [
    { key: 'padLength', label: '焊盘长度', unit: 'mm', kind: 'number', min: 1, max: 6, step: 0.1, section: 'dim' },
    { key: 'padWidth', label: '焊盘宽度', unit: 'mm', kind: 'number', min: 1, max: 4, step: 0.1, section: 'dim' },
    { key: 'pitch', label: '引脚间距', unit: 'mm', kind: 'number', min: 1.5, max: 5, step: 0.01, section: 'dim' },
    { key: 'brand', label: '品牌', kind: 'text', section: 'brand' },
    { key: 'model', label: '型号', kind: 'text', section: 'brand' },
    { key: 'alloy', label: '合金成分', kind: 'text', section: 'spec' },
    { key: 'meltingPoint', label: '熔点', unit: '°C', kind: 'number', min: 120, max: 400, step: 1, section: 'spec' },
    { key: 'flux', label: '助焊剂', kind: 'text', section: 'spec' },
  ],
  wire: [
    { key: 'length', label: '单端线长', unit: 'mm', kind: 'number', min: 50, max: 300, step: 10, section: 'dim' },
    { key: 'outerDia', label: '线径', unit: 'mm', kind: 'number', min: 0.6, max: 4, step: 0.1, section: 'dim' },
    { key: 'lengthHint', label: '端头线数', value: '3 根 / 端', kind: 'readonly', section: 'dim' },
    { key: 'brand', label: '品牌', kind: 'text', section: 'brand' },
    { key: 'model', label: '型号', kind: 'text', section: 'brand' },
    { key: 'gauge', label: '线规', unit: 'AWG', kind: 'number', min: 14, max: 30, step: 1, section: 'spec' },
    { key: 'conductor', label: '导体材质', kind: 'text', section: 'spec' },
    { key: 'ratedTemp', label: '额定温度', unit: '°C', kind: 'number', min: 60, max: 200, step: 5, section: 'spec' },
  ],
  glue: [
    { key: 'thickness', label: '胶层厚度', unit: 'mm', kind: 'number', min: 0.2, max: 3, step: 0.1, section: 'dim' },
    { key: 'edge', label: '溢胶边宽', unit: 'mm', kind: 'number', min: 0, max: 3, step: 0.1, section: 'dim' },
    { key: 'coverage', label: '覆盖长度', value: '', kind: 'readonly', section: 'dim' },
    { key: 'brand', label: '品牌', kind: 'text', section: 'brand' },
    { key: 'model', label: '型号', kind: 'text', section: 'brand' },
    {
      key: 'process',
      label: '封装工艺',
      kind: 'segmented',
      section: 'spec',
      options: [
        { value: 'drip', label: '滴胶' },
        { value: 'potting', label: '灌胶' },
      ],
    },
    { key: 'ingress', label: '防护等级', kind: 'select', section: 'spec', options: ['IP20', 'IP65', 'IP67', 'IP68'] },
    { key: 'hardness', label: '硬度', kind: 'text', section: 'spec' },
    { key: 'tempRange', label: '工作温度', kind: 'text', section: 'spec' },
  ],
};

export const SECTIONS = [
  { id: 'dim', no: '01', title: '尺寸规格', en: 'DIMENSIONS' },
  { id: 'brand', no: '02', title: '品牌与型号', en: 'BRAND / PART NO.' },
  { id: 'spec', no: '03', title: '性能与工艺', en: 'PERFORMANCE' },
];

export function cloneDefaults() {
  return JSON.parse(JSON.stringify(DEFAULT_CONFIG));
}

export function mergeConfig(saved) {
  const base = cloneDefaults();
  if (!saved || typeof saved !== 'object') return base;
  for (const part of PART_ORDER) {
    if (saved[part] && typeof saved[part] === 'object') {
      for (const field of FIELDS[part]) {
        if (field.kind === 'readonly') continue;
        const value = saved[part][field.key];
        if (value !== undefined && value !== null) {
          base[part][field.key] = value;
        }
      }
    }
  }
  return base;
}

export function getCounts(config) {
  const segments = Math.max(1, Math.round(Number(config.pcb.length) / 50));
  return {
    segments,
    pcb: 1,
    led: segments * 3,
    ic: segments,
    resistor: segments * 2,
    solder: 6,
    solderPerEnd: 3,
    wire: 6,
    wireGroups: 2,
    glue: 1,
  };
}

export function partTitle(part, config) {
  if (part === 'glue') {
    return config.glue.process === 'potting' ? '灌胶封装' : '滴胶封装';
  }
  return PART_META[part].name;
}

export function partCode(part, config) {
  if (part === 'pcb') return `FPC · ${config.pcb.layers}L`;
  if (part === 'led') return `LED · ${config.led.length} × ${config.led.width}`;
  if (part === 'ic') return `IC · ${config.ic.package}`;
  if (part === 'resistor') return `RES · ${resistorPackage(config)}`;
  if (part === 'solder') return 'PAD · 3P × 2';
  if (part === 'wire') return 'WIRE · 3C';
  if (part === 'glue') {
    return config.glue.process === 'potting' ? 'POT · CLEAR' : 'DRIP · CLEAR';
  }
  return '';
}

export function ledPackage(config) {
  const length = Number(config.led.length);
  const width = Number(config.led.width);
  if (Math.abs(length - 3.5) < 0.01 && Math.abs(width - 2.8) < 0.01) return '2835';
  return `${length} × ${width}`;
}

export function resistorPackage(config) {
  const length = Number(config.resistor.length);
  const width = Number(config.resistor.width);
  if (Math.abs(length - 3.2) < 0.01 && Math.abs(width - 1.6) < 0.01) return '1206';
  return `${length} × ${width}`;
}

export function countLabel(part, counts) {
  switch (part) {
    case 'pcb':
      return '1 块';
    case 'led':
      return `${counts.led} 颗`;
    case 'ic':
      return `${counts.ic} 颗`;
    case 'resistor':
      return `${counts.resistor} 颗`;
    case 'solder':
      return '6 点';
    case 'wire':
      return '2 组 · 6 根';
    case 'glue':
      return '1 层';
    default:
      return '';
  }
}

export function catalogSubLabel(part, config, counts) {
  switch (part) {
    case 'pcb':
      return `${config.pcb.length} mm · ${config.pcb.layers} 层 FPC`;
    case 'led':
      return `${counts.led} 颗 · ${ledPackage(config)}`;
    case 'ic':
      return `${counts.ic} 颗 · ${config.ic.channels} 通道`;
    case 'resistor':
      return `${counts.resistor} 颗 · ${resistorPackage(config)}`;
    case 'solder':
      return `6 点 · 两端各 3`;
    case 'wire':
      return `2 组 · ${config.wire.length} mm`;
    case 'glue':
      return `${counts.glue} 层 · ${config.glue.process === 'potting' ? '灌胶' : '滴胶'}`;
    default:
      return '';
  }
}

export function instanceLabel(part, index) {
  if (part === 'solder') {
    const side = index < 3 ? '左端' : '右端';
    const labels = ['L1 · +24V', 'L2 · GND', 'L3 · DIM'];
    const i = index % 3;
    return `${side} ${labels[i].replace(/^L/, side === '左端' ? 'L' : 'R')}`;
  }
  if (part === 'wire') return index === 0 ? '左端 · 输入线组' : '右端 · 输出线组';
  return '';
}

export function instanceCount(part, counts) {
  if (part === 'solder') return counts.solder;
  if (part === 'wire') return 2;
  if (part === 'led') return counts.led;
  if (part === 'ic') return counts.ic;
  if (part === 'resistor') return counts.resistor;
  return 1;
}

export function cctToHex(k) {
  const stops = [
    [1800, [255, 137, 52]],
    [2200, [255, 155, 69]],
    [2700, [255, 177, 92]],
    [3000, [255, 190, 116]],
    [3500, [255, 206, 147]],
    [4000, [255, 218, 171]],
    [5000, [255, 231, 202]],
    [6500, [222, 235, 255]],
  ];
  const temp = Math.min(6500, Math.max(1800, Number(k) || 3000));
  let a = stops[0];
  let b = stops[stops.length - 1];
  for (let i = 0; i < stops.length - 1; i += 1) {
    if (temp >= stops[i][0] && temp <= stops[i + 1][0]) {
      a = stops[i];
      b = stops[i + 1];
      break;
    }
  }
  const t = b[0] === a[0] ? 0 : (temp - a[0]) / (b[0] - a[0]);
  const rgb = a[1].map((n, i) => Math.round(n + (b[1][i] - n) * t));
  return {
    hex: `#${rgb.map((n) => n.toString(16).padStart(2, '0')).join('')}`,
    rgb: rgb.join(', '),
  };
}

export function fieldValueText(part, field, config) {
  if (field.kind === 'readonly') {
    if (field.key === 'coverage') {
      return `${Math.max(0, Math.round(Number(config.pcb.length) - 12))} mm`;
    }
    return field.value;
  }
  const value = config[part][field.key];
  if (field.kind === 'segmented' || field.kind === 'select') {
    const option = field.options.find((item) => (typeof item === 'object' ? item.value === value : item === value));
    return typeof option === 'object' ? option.label : option ?? value;
  }
  return field.unit ? `${value} ${field.unit}` : `${value}`;
}

export function buildBomRows(config, counts) {
  return PART_ORDER.map((part, i) => {
    const meta = PART_META[part];
    const fields = FIELDS[part];
    const dims = fields.filter((f) => f.section === 'dim').map((f) => `${f.label} ${fieldValueText(part, f, config)}`).join('；');
    const specs = fields.filter((f) => f.section === 'spec').map((f) => `${f.label} ${fieldValueText(part, f, config)}`).join('；');
    return {
      no: String(i + 1).padStart(2, '0'),
      part: partTitle(part, config),
      count: part === 'solder' ? '6 点（两端各 3）' : part === 'wire' ? '2 组 / 6 根' : String(counts[part] ?? 1),
      brand: config[part].brand,
      model: config[part].model,
      dimensions: dims,
      specs,
      desc: meta.desc,
    };
  });
}

export function buildBomCsv(config, counts) {
  const rows = buildBomRows(config, counts);
  const header = ['序号', '部件', '数量', '品牌', '型号', '尺寸规格', '性能与工艺', '说明'];
  const body = rows.map((r) => [r.no, r.part, r.count, r.brand, r.model, r.dimensions, r.specs, r.desc]);
  const escape = (cell) => `"${String(cell).replace(/"/g, '""')}"`;
  return `\uFEFF${[header, ...body].map((row) => row.map(escape).join(',')).join('\r\n')}`;
}
