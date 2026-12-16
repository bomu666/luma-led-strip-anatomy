import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Download,
  Layers2,
  Lightbulb,
  MousePointer2,
  PencilLine,
  Play,
  RotateCcw,
  Square,
  Ungroup,
} from 'lucide-react';
import StripScene from './components/StripScene.jsx';
import Inspector from './components/Inspector.jsx';
import PartGlyph from './components/PartGlyph.jsx';
import {
  PART_META,
  PART_ORDER,
  STORAGE_KEY,
  buildBomCsv,
  catalogSubLabel,
  cctToHex,
  cloneDefaults,
  getCounts,
  instanceCount,
  mergeConfig,
  partTitle,
} from './data.js';

function loadInitialConfig() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) return mergeConfig(JSON.parse(raw));
  } catch {
    // Storage can be unavailable in private or restricted contexts.
  }
  return cloneDefaults();
}

function Topbar({ storageOk, onReset, onExport }) {
  return (
    <header className="topbar">
      <div className="brand" aria-label="LUMA 灯带构造实验室">
        <span className="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 36 36" width="34" height="34">
            <rect x="1" y="1" width="34" height="34" rx="10" fill="#171C19" />
            <path d="M8 19.5h20" stroke="#FF7C3E" strokeWidth="7.5" strokeLinecap="round" />
            <path d="M10.5 19.5h5M20.5 19.5h5" stroke="#FFDBA2" strokeWidth="2.1" strokeLinecap="round" />
            <circle cx="18" cy="19.5" r="2.4" fill="#FFF5DE" />
            <path d="M9 10.5c5-2.8 13-2.8 18 0" stroke="#F8F2E7" strokeOpacity=".55" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
        </span>
        <span className="brand-name">LUMA</span>
        <span className="brand-slash" aria-hidden="true">/</span>
        <span className="brand-caption">灯带构造实验室</span>
      </div>

      <div className="topbar-actions">
        <span className={`save-status ${storageOk ? '' : 'is-offline'}`} title="配置自动保存在当前浏览器">
          <i aria-hidden="true" />
          {storageOk ? '本机已保存' : '仅当前会话'}
        </span>
        <button type="button" className="tb-button tb-reset" onClick={onReset}>
          <RotateCcw size={15} strokeWidth={2} aria-hidden="true" />
          <span>重置</span>
        </button>
        <button type="button" className="tb-button tb-export" onClick={onExport}>
          <Download size={15} strokeWidth={2.2} aria-hidden="true" />
          <span>导出 BOM</span>
        </button>
      </div>
    </header>
  );
}

function Hero({ length }) {
  return (
    <section className="hero" aria-labelledby="page-title">
      <div className="hero-copy">
        <div className="eyebrow">
          <span className="eyebrow-line" aria-hidden="true" />
          <span>INTERACTIVE TEARDOWN</span>
          <i>NO. 01</i>
        </div>
        <h1 id="page-title">
          一条灯带的
          <span className="h1-rest">
            <span className="h1-serif">解剖学</span>
            <span className="h1-dot">。</span>
          </span>
        </h1>
      </div>
      <div className="hero-aside">
        <p>
          从柔性基板到透明封装，逐层拆解一条 <strong>{length} mm</strong> 灯带。点选任意部件，编辑它的尺寸与品牌，让参数在眼前实时变化。
        </p>
        <div className="hero-tips">
          <span>
            <MousePointer2 size={13} strokeWidth={2} aria-hidden="true" />
            点击部件，展开规格
          </span>
          <span>
            <PencilLine size={13} strokeWidth={2} aria-hidden="true" />
            参数可编辑，实时生效
          </span>
        </div>
      </div>
    </section>
  );
}

function Catalog({ config, counts, activePart, onSelect }) {
  return (
    <div className="catalog" aria-label="部件目录">
      {PART_ORDER.map((part) => {
        const meta = PART_META[part];
        const title = partTitle(part, config);
        const sub = catalogSubLabel(part, config, counts);
        return (
          <button
            type="button"
            key={part}
            className={`catalog-item ${activePart === part ? 'is-active' : ''}`}
            aria-pressed={activePart === part}
            aria-label={`${meta.no} ${title}，${sub}，展开规格`}
            onClick={() => onSelect(part, 0)}
          >
            <span className="cat-glyph" aria-hidden="true">
              <PartGlyph part={part} size={29} />
            </span>
            <span className="cat-text">
              <span className="cat-name">
                <i>{meta.no}</i>
                {meta.short}
              </span>
              <span className="cat-sub">{sub}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default function App() {
  const [config, setConfig] = useState(loadInitialConfig);
  const [selected, setSelected] = useState(null);
  const [lastPart, setLastPart] = useState('pcb');
  const [exploded, setExploded] = useState(false);
  const [lightOn, setLightOn] = useState(true);
  const [demoInfo, setDemoInfo] = useState({ active: false, caption: null, step: 0, total: 10 });
  const [toast, setToast] = useState(null);
  const [storageOk, setStorageOk] = useState(true);

  const demoTimersRef = useRef([]);
  const demoActiveRef = useRef(false);
  const toastTimerRef = useRef(null);

  const counts = useMemo(() => getCounts(config), [config]);
  const glow = useMemo(() => cctToHex(config.led.cct), [config.led.cct]);

  const selectedValid = useMemo(() => {
    if (!selected) return null;
    const total = instanceCount(selected.part, counts);
    return { part: selected.part, index: Math.min(selected.index, Math.max(0, total - 1)) };
  }, [selected, counts]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
      setStorageOk(true);
    } catch {
      setStorageOk(false);
    }
  }, [config]);

  const clearDemoTimers = () => {
    demoActiveRef.current = false;
    for (const id of demoTimersRef.current) window.clearTimeout(id);
    demoTimersRef.current = [];
  };

  useEffect(
    () => () => {
      demoActiveRef.current = false;
      for (const id of demoTimersRef.current) window.clearTimeout(id);
      window.clearTimeout(toastTimerRef.current);
    },
    [],
  );

  const stopDemo = () => {
    clearDemoTimers();
    setDemoInfo((prev) => (prev.active ? { active: false, caption: null, step: 0, total: 10 } : prev));
  };

  const clearToast = () => {
    window.clearTimeout(toastTimerRef.current);
    setToast(null);
  };

  const showToast = (message, action = null) => {
    window.clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), message, action });
    toastTimerRef.current = window.setTimeout(() => setToast(null), 5200);
  };

  const selectFromUser = (part, index = 0) => {
    stopDemo();
    const total = instanceCount(part, counts);
    setSelected({ part, index: Math.min(index, Math.max(0, total - 1)) });
    setLastPart(part);
  };

  const closeInspector = () => {
    stopDemo();
    setSelected(null);
  };

  const updateField = (part, key, value) => {
    stopDemo();
    if (toast?.action) clearToast();
    setConfig((prev) => ({ ...prev, [part]: { ...prev[part], [key]: value } }));
  };

  const changeInstance = (delta) => {
    if (!selectedValid) return;
    stopDemo();
    const { part, index } = selectedValid;
    const total = instanceCount(part, counts);
    const next = (index + delta + total) % total;
    setSelected({ part, index: next });
    setLastPart(part);
  };

  const handleView = (nextExploded) => {
    stopDemo();
    setExploded(nextExploded);
  };

  const handleLight = () => {
    stopDemo();
    setLightOn((prev) => !prev);
  };

  const handleBackgroundClick = () => {
    if (demoActiveRef.current) stopDemo();
    if (selected) setSelected(null);
  };

  const handleReset = () => {
    stopDemo();
    const previous = JSON.parse(JSON.stringify(config));
    setConfig(cloneDefaults());
    setSelected(null);
    setExploded(false);
    setLightOn(true);
    showToast('已恢复默认配置', {
      label: '撤销',
      onClick: () => {
        setConfig(previous);
        showToast('已撤销重置，恢复之前的参数');
      },
    });
  };

  const handleExport = () => {
    stopDemo();
    const csv = buildBomCsv(config, counts);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `LUMA-FLEX-${config.pcb.length}mm-BOM.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 5000);
    showToast(`BOM 已导出 · ${config.pcb.length} mm / ${counts.led} 颗 LED`);
  };

  const startDemo = () => {
    if (demoActiveRef.current) {
      stopDemo();
      return;
    }
    window.clearTimeout(toastTimerRef.current);
    setToast(null);
    clearDemoTimers();
    demoActiveRef.current = true;

    const snapshot = JSON.parse(JSON.stringify(config));
    const c = counts;
    setSelected(null);
    setLastPart('pcb');
    setExploded(false);
    setLightOn(true);
    setDemoInfo({
      active: true,
      step: 1,
      total: 10,
      caption: `装配完成 · 点亮测试，${snapshot.led.cct} K 暖白光`,
    });

    const schedule = (delay, fn) => {
      const id = window.setTimeout(() => {
        demoTimersRef.current = demoTimersRef.current.filter((timerId) => timerId !== id);
        if (!demoActiveRef.current) return;
        fn();
      }, delay);
      demoTimersRef.current.push(id);
    };

    const stepFor = (part, caption, step) => {
      setSelected({ part, index: 0 });
      setLastPart(part);
      setDemoInfo({ active: true, step, total: 10, caption });
    };

    let elapsed = 0;
    const at = (delay, fn) => {
      elapsed += delay;
      schedule(elapsed, fn);
    };

    at(1500, () => {
      setExploded(true);
      setDemoInfo({
        active: true,
        step: 2,
        total: 10,
        caption: '进入拆解视图 · 封装、灯珠、IC、电阻与基板依次分离',
      });
    });
    at(1500, () =>
      stepFor(
        'glue',
        `封装层 · ${snapshot.glue.process === 'potting' ? '灌胶' : '滴胶'}，${snapshot.glue.brand} ${snapshot.glue.model}`,
        3,
      ),
    );
    at(1450, () =>
      stepFor(
        'led',
        `LED 阵列 · ${c.led} 颗 2835 灯珠，色温 ${snapshot.led.cct} K / CRI ${snapshot.led.cri}`,
        4,
      ),
    );
    at(1450, () =>
      stepFor(
        'ic',
        `恒流驱动 · 每 50 mm 切段 1 颗 ${snapshot.ic.brand} ${snapshot.ic.model}`,
        5,
      ),
    );
    at(1450, () =>
      stepFor(
        'resistor',
        `贴片电阻 · ${snapshot.resistor.brand} ${snapshot.resistor.model}，${snapshot.resistor.resistance} kΩ`,
        6,
      ),
    );
    at(1450, () =>
      stepFor(
        'solder',
        `焊点 · 两端各 3 点，${snapshot.solder.alloy} 无铅合金`,
        7,
      ),
    );
    at(1450, () =>
      stepFor(
        'wire',
        `出线 · 两端各一组 3 芯，${snapshot.wire.gauge} AWG / 单端 ${snapshot.wire.length} mm`,
        8,
      ),
    );
    at(1450, () =>
      stepFor(
        'pcb',
        `柔性基板 · ${snapshot.pcb.brand}，${snapshot.pcb.length} mm / ${c.segments} 个切段`,
        9,
      ),
    );
    at(1800, () => {
      setExploded(false);
      setSelected(null);
      setDemoInfo({
        active: true,
        step: 10,
        total: 10,
        caption: '重新装配 · 演示完成，现在轮到你亲手拆解了',
      });
    });
    at(2400, () => {
      demoActiveRef.current = false;
      setDemoInfo({ active: false, step: 0, total: 10, caption: null });
    });
  };

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      if (selected) closeInspector();
      else if (demoActiveRef.current) stopDemo();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const activePart = selectedValid?.part ?? null;

  return (
    <div className="app" style={{ '--glow': glow.hex, '--glow-rgb': glow.rgb }}>
      <Topbar storageOk={storageOk} onReset={handleReset} onExport={handleExport} />

      <main>
        <Hero length={config.pcb.length} />

        <section
          className={`workbench ${selectedValid ? 'is-open' : ''} ${exploded ? 'is-exploded' : ''}`}
          aria-label="灯带交互工作台"
        >
          <div className="workbench-head">
            <div className="wb-title">
              <span className={`wb-pulse ${lightOn ? 'is-on' : ''}`} aria-hidden="true" />
              <div>
                <span className="wb-kicker">WORKBENCH / 灯带总成</span>
                <span className="wb-id">
                  FLEX—{config.pcb.length}
                  <i>/</i>
                  {counts.segments} 切段
                </span>
              </div>
            </div>

            <div className="view-switch" role="tablist" aria-label="视图模式">
              <span className={`view-switch-thumb ${exploded ? 'is-right' : ''}`} aria-hidden="true" />
              <button
                type="button"
                role="tab"
                aria-selected={!exploded}
                className={!exploded ? 'is-active' : ''}
                onClick={() => handleView(false)}
              >
                <Layers2 size={15} strokeWidth={2} aria-hidden="true" />
                <span>装配</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={exploded}
                className={exploded ? 'is-active' : ''}
                onClick={() => handleView(true)}
              >
                <Ungroup size={15} strokeWidth={2} aria-hidden="true" />
                <span>拆解</span>
              </button>
            </div>

            <div className="wb-actions">
              <button
                type="button"
                className={`wb-pill light-pill ${lightOn ? 'is-on' : ''}`}
                aria-pressed={lightOn}
                onClick={handleLight}
                title={lightOn ? '熄灭灯带' : '点亮灯带'}
                aria-label={lightOn ? '点亮状态，点击熄灭灯带' : '已熄灭，点击点亮灯带'}
              >
                <Lightbulb size={15} strokeWidth={2} aria-hidden="true" />
                <span>点亮</span>
                <i className="pill-switch" aria-hidden="true" />
              </button>
              <button
                type="button"
                className={`wb-pill demo-pill ${demoInfo.active ? 'is-running' : ''}`}
                onClick={startDemo}
                aria-pressed={demoInfo.active}
              >
                {demoInfo.active ? (
                  <Square size={13} fill="currentColor" strokeWidth={1.5} aria-hidden="true" />
                ) : (
                  <Play size={14} fill="currentColor" strokeWidth={1.5} aria-hidden="true" />
                )}
                <span>{demoInfo.active ? '停止演示' : '动画演示'}</span>
              </button>
            </div>
          </div>

          <div className="workbench-main">
            <div className="stage">
              <StripScene
                config={config}
                counts={counts}
                selected={selectedValid}
                exploded={exploded}
                lightOn={lightOn}
                glow={glow}
                demo={demoInfo}
                onSelect={selectFromUser}
                onBackgroundClick={handleBackgroundClick}
              />
              <Catalog
                config={config}
                counts={counts}
                activePart={activePart}
                onSelect={selectFromUser}
              />
            </div>

            <button
              type="button"
              className="inspector-scrim"
              onClick={closeInspector}
              aria-label="关闭规格面板"
              tabIndex={selectedValid ? 0 : -1}
            />

            <Inspector
              selected={selectedValid}
              lastPart={lastPart}
              config={config}
              counts={counts}
              onClose={closeInspector}
              onFieldChange={updateField}
              onInstance={changeInstance}
            />
          </div>
        </section>

        <footer className="site-footer">
          <span>LUMA / FLEX SERIES</span>
          <span>七层结构 · 一条灯带 · 无限种配置</span>
        </footer>
      </main>

      {toast && (
        <div className="toast" role="status" aria-live="polite" key={toast.id}>
          <span className="toast-icon" aria-hidden="true">
            <Check size={14} strokeWidth={2.5} />
          </span>
          <span className="toast-message">{toast.message}</span>
          {toast.action && (
            <button
              type="button"
              className="toast-action"
              onClick={() => {
                toast.action.onClick();
              }}
            >
              {toast.action.label}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
