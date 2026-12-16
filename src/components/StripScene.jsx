import { useEffect, useMemo, useRef, useState } from 'react';
import { Droplets } from 'lucide-react';

const LED_POS = [0.08, 0.225, 0.37];
const IC_POS = 0.63;
const RES_POS = [0.78, 0.91];
const WIRE_COLORS = ['#ff6b55', '#65756c', '#ffd36a'];
const WIRE_SHADOWS = ['#7b2b1d', '#1d2923', '#876024'];
const WIRE_LABELS = ['+24V', 'GND', 'DIM'];
const PAD_ZONE = 30;
const SIDE_MARGIN = 28;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const n = (value, fallback = 0) => (Number.isFinite(Number(value)) ? Number(value) : fallback);

function TraceMap({ segments }) {
  return (
    <svg
      className="trace-map"
      viewBox={`0 0 ${segments * 100} 100`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {Array.from({ length: segments }, (_, s) => (
        <g key={s} transform={`translate(${s * 100} 0)`}>
          <path d="M 0 17 H 100" />
          <path d="M 0 83 H 100" />
          {LED_POS.map((pos) => (
            <g key={pos}>
              <path d={`M ${pos * 100} 17 V 34`} />
              <path d={`M ${pos * 100} 83 V 66`} />
            </g>
          ))}
          <path d="M 63 17 V 43 M 63 83 V 57" />
          <path d="M 78 17 V 47 M 78 83 V 53 M 91 17 V 47 M 91 83 V 53" />
          <path d="M 8 34 H 22 M 22 66 H 36 M 36 34 H 52 L 63 43 M 63 57 H 78" />
          <circle cx="8" cy="17" r="1.8" />
          <circle cx="8" cy="83" r="1.8" />
          <circle cx="63" cy="43" r="1.8" />
          <circle cx="63" cy="57" r="1.8" />
        </g>
      ))}
    </svg>
  );
}

export default function StripScene({
  config,
  counts,
  selected,
  exploded,
  lightOn,
  glow,
  demo,
  onSelect,
  onBackgroundClick,
}) {
  const sceneRef = useRef(null);
  const viewportRef = useRef(null);
  const [sceneSize, setSceneSize] = useState({ w: 940, h: 480 });

  useEffect(() => {
    const node = sceneRef.current;
    if (!node) return undefined;
    const update = () => {
      const w = node.clientWidth || 940;
      const h = node.clientHeight || 480;
      setSceneSize((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
    };
    update();
    let observer;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(update);
      observer.observe(node);
    }
    window.addEventListener('resize', update);
    return () => {
      if (observer) observer.disconnect();
      window.removeEventListener('resize', update);
    };
  }, []);

  const sceneW = sceneSize.w;
  const sceneH = sceneSize.h;

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const frame = window.requestAnimationFrame(() => {
      if (viewport.scrollWidth > viewport.clientWidth + 4) {
        viewport.scrollLeft = Math.round((viewport.scrollWidth - viewport.clientWidth) / 2);
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const derived = useMemo(() => {
    const segments = counts.segments;
    const pcbH = Math.round(clamp(38 + n(config.pcb.width, 10) * 2.4, 42, 94));
    const gluePad = Math.round(clamp(10 + n(config.glue.thickness, 1.2) * 7, 12, 32));
    const padW = clamp(n(config.solder.padLength, 3) / 3, 0.68, 1.9);
    const padH = clamp(n(config.solder.padWidth, 2) / 2, 0.68, 1.8);
    const padHeightPx = clamp(7 * padH, 5, 11);
    const pitch = clamp(n(config.solder.pitch, 2.54), 1.5, 5);
    const padStepPx = clamp(
      (pitch / 2.54) * pcbH * 0.21,
      Math.max(pcbH * 0.13, padHeightPx + 2),
      Math.max(pcbH * 0.275, padHeightPx + 2),
    );
    const stepPct = (padStepPx / pcbH) * 100;
    const wirePx = Math.round(
      clamp(Math.min(46 + n(config.wire.length, 150) * 0.3, sceneW * 0.14), 64, 156),
    );
    const pcbPx = Math.max(270, sceneW - SIDE_MARGIN * 2 - wirePx * 2);
    const segPx = Math.max(12, pcbPx - PAD_ZONE * 2) / segments;
    const cscale = clamp(segPx / 72, 0.56, 1.18);

    const wireStroke = clamp(3.7 + n(config.wire.outerDia, 1.6) * 1.15, 4.4, 8.2);
    const edgePx = clamp(n(config.glue.edge, 0.8) * 4, 0, 12);
    const pcbDepth = clamp(1.2 + n(config.pcb.thickness, 0.2) * 8, 1.5, 7);
    const wireYs = [0, 1, 2].map((i) => 50 + (i - 1) * stepPct);
    const wireOuterYs = wireYs.map((y, i) => clamp(y + (i - 1) * 5, 9, 91));
    const wirePaths = wireYs.map(
      (y, i) => `M 0 ${wireOuterYs[i]} C 38 ${wireOuterYs[i]}, 82 ${y}, 140 ${y}`,
    );

    const ledScaleW = clamp(n(config.led.length, 3.5) / 3.5, 0.72, 1.55);
    const ledScaleH = clamp(n(config.led.width, 2.8) / 2.8, 0.72, 1.55);
    const icScaleW = clamp(n(config.ic.length, 9.9) / 9.9, 0.65, 1.65);
    const icScaleH = clamp(n(config.ic.width, 3.9) / 3.9, 0.7, 1.65);
    const resScaleW = clamp(n(config.resistor.length, 3.2) / 3.2, 0.65, 1.7);
    const resScaleH = clamp(n(config.resistor.width, 1.6) / 1.6, 0.65, 1.7);

    // Lay out the exploded stack from the measured scene height so the glue layer
    // and every component row always stay clear of each other and of the PCB.
    const glueH = pcbH + gluePad;
    const ledItemH = 19 * cscale * ledScaleH;
    const icPinH = Math.max(2, 3 * cscale);
    const icItemH = 11 * cscale * icScaleH + icPinH * 2;
    const resItemH = 4.8 * cscale * resScaleH;
    const itemsTotal = ledItemH + icItemH + resItemH;
    const baseCenter = sceneH / 2;
    const pcbTop = baseCenter - pcbH / 2;
    let glueTop = 22;
    let glueBottom = glueTop + glueH;
    const minGap = 2;
    if (pcbTop - glueBottom < itemsTotal + minGap * 4) {
      glueTop = Math.max(14, glueTop - (itemsTotal + minGap * 4 - (pcbTop - glueBottom)));
      glueBottom = glueTop + glueH;
    }
    const stackGap = clamp((pcbTop - glueBottom - itemsTotal) / 4, 0.75, 22);
    let stackCursor = glueBottom + stackGap;
    const ledCenter = stackCursor + ledItemH / 2;
    stackCursor += ledItemH + stackGap;
    const icCenter = stackCursor + icItemH / 2;
    stackCursor += icItemH + stackGap;
    const resCenter = stackCursor + resItemH / 2;
    const glueTravel = Math.max(0, baseCenter - glueH / 2 - glueTop);
    const ledTravel = Math.max(0, baseCenter - ledCenter);
    const icTravel = Math.max(0, baseCenter - icCenter);
    const resTravel = Math.max(0, baseCenter - resCenter);

    return {
      pcbH,
      gluePad,
      glueH,
      padStepPx,
      stepPct,
      wirePx,
      pcbPx,
      segPx,
      cscale,
      padW,
      padH,
      wireStroke,
      edgePx,
      pcbDepth,
      wireYs,
      wirePaths,
      ledScaleW,
      ledScaleH,
      icScaleW,
      icScaleH,
      resScaleW,
      resScaleH,
      glueTravel,
      ledTravel,
      icTravel,
      resTravel,
    };
  }, [config, counts.segments, sceneW, sceneH]);

  const selectedPart = selected?.part ?? null;
  const selectedIndex = selected?.index ?? -1;
  const isActive = (part, index) => selectedPart === part && selectedIndex === index;

  const sceneStyle = {
    '--pcb-h': `${derived.pcbH}px`,
    '--pcb-depth': `${derived.pcbDepth}px`,
    '--glue-h': `${derived.glueH}px`,
    '--cscale': derived.cscale,
    '--wire-px': `${derived.wirePx}px`,
    '--pad-step': `${derived.padStepPx}px`,
    '--pad-w': `${clamp(14 * derived.padW, 9, 24)}px`,
    '--pad-h': `${clamp(7 * derived.padH, 5, 11)}px`,
    '--glue-edge': `${derived.edgePx}px`,
    '--glue-travel': `${derived.glueTravel}px`,
    '--led-travel': `${derived.ledTravel}px`,
    '--ic-travel': `${derived.icTravel}px`,
    '--res-travel': `${derived.resTravel}px`,
    '--led-w': derived.ledScaleW,
    '--led-h': derived.ledScaleH,
    '--ic-w': derived.icScaleW,
    '--ic-h': derived.icScaleH,
    '--res-w': derived.resScaleW,
    '--res-h': derived.resScaleH,
    '--glow': glow.hex,
    '--glow-rgb': glow.rgb,
  };

  const segments = counts.segments;
  const LED_POS = [0.08, 0.225, 0.37];
  const IC_POS = 0.63;
  const RES_POS = [0.78, 0.91];

  const select = (part, index, event) => {
    if (event) event.stopPropagation();
    onSelect(part, index);
  };

  const handleSceneClick = (event) => {
    if (event.target.closest?.('[data-part]')) return;
    onBackgroundClick?.();
  };

  const wireGroups = [0, 1].map((side) => ({
    side,
    sideName: side === 0 ? '左端输入线组' : '右端输出线组',
    tag: side === 0 ? '输入 · IN' : '输出 · OUT',
  }));

  const glueName = config.glue.process === 'potting' ? '灌胶封装' : '滴胶封装';

  return (
    <div className="scene-shell">
      <div className="scene-viewport" ref={viewportRef} onClick={handleSceneClick}>
        <div
          className={`scene ${exploded ? 'is-exploded' : ''} ${lightOn ? 'is-lit' : 'is-dark'}`}
          ref={sceneRef}
          style={sceneStyle}
        >
        <div className="scene-grid" aria-hidden="true" />
        <div className="scene-aura" aria-hidden="true" />
        <div className="scene-watermark" aria-hidden="true">
          {String(Math.round(n(config.pcb.length, 500))).padStart(4, '0')}
        </div>

        <div className="scene-topline" aria-hidden="true">
          <span>
            TOP VIEW <i /> 俯视示意 · 非等比例
          </span>
          <span>FLEX SERIES / {counts.segments} 切段</span>
        </div>

        <span className="scene-corner corner-tl" aria-hidden="true" />
        <span className="scene-corner corner-tr" aria-hidden="true" />
        <span className="scene-corner corner-bl" aria-hidden="true" />
        <span className="scene-corner corner-br" aria-hidden="true" />

        <div className="assembly">
          {/* Lead wires, left / right */}
          {wireGroups.map(({ side, sideName, tag }) => (
            <div className={`wire-block ${side === 0 ? 'wire-left' : 'wire-right'}`} key={side}>
              <span className="wire-tag">{tag}</span>
              <span className="wire-mm">
                {config.wire.length} mm <i>·</i> {config.wire.gauge} AWG
              </span>
              <svg
                className={`wire-svg ${side === 1 ? 'is-right' : ''}`}
                viewBox="0 0 140 100"
                preserveAspectRatio="none"
                aria-label={`${sideName}，共三根`}
              >
                {[0, 1, 2].map((wireIndex) => (
                  <g
                    key={wireIndex}
                    className={`wire-group ${selectedPart === 'wire' ? 'is-group' : ''} ${
                      isActive('wire', side) ? 'is-active' : ''
                    }`}
                    data-part="wire"
                    data-index={side}
                    role="button"
                    tabIndex={0}
                    aria-label={`${sideName}，${WIRE_LABELS[wireIndex]} 线`}
                    onClick={(event) => select('wire', side, event)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        select('wire', side, event);
                      }
                    }}
                  >
                    <path
                      className="wire-under"
                      d={derived.wirePaths[wireIndex]}
                      strokeWidth={derived.wireStroke + 3.2}
                      strokeLinecap="round"
                    />
                    <path
                      className="wire-core"
                      d={derived.wirePaths[wireIndex]}
                      stroke={WIRE_COLORS[wireIndex]}
                      strokeWidth={derived.wireStroke}
                      strokeLinecap="round"
                    />
                    <path
                      className="wire-glint"
                      d={derived.wirePaths[wireIndex]}
                      stroke="rgba(255,255,255,.34)"
                      strokeWidth={Math.max(1, derived.wireStroke * 0.2)}
                      strokeLinecap="round"
                      transform={`translate(0 ${-derived.wireStroke * 0.18})`}
                    />
                    <path
                      className="wire-flow"
                      d={derived.wirePaths[wireIndex]}
                      strokeWidth={Math.max(1.1, derived.wireStroke * 0.24)}
                      strokeLinecap="round"
                      strokeDasharray="2 18"
                    />
                    <path
                      className="wire-hit"
                      d={derived.wirePaths[wireIndex]}
                      stroke="transparent"
                      strokeWidth="19"
                      fill="none"
                    />
                  </g>
                ))}
              </svg>
            </div>
          ))}

          {/* Flexible PCB */}
          <div
            className={`pcb ${selectedPart === 'pcb' ? 'is-group' : ''} ${
              isActive('pcb', 0) ? 'is-active' : ''
            }`}
            data-part="pcb"
            data-index="0"
            role="button"
            tabIndex={0}
            aria-label={`柔性电路板，长 ${config.pcb.length} 毫米，宽 ${config.pcb.width} 毫米`}
            onClick={(event) => select('pcb', 0, event)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                select('pcb', 0, event);
              }
            }}
          >
            <span className="pcb-edge-light" aria-hidden="true" />
            <div className="pcb-content" aria-hidden="true">
              <TraceMap segments={segments} />
              <div className="cut-guides">
                {Array.from({ length: Math.max(0, segments - 1) }, (_, i) => (
                  <span key={i} className="cut-line" style={{ left: `${((i + 1) / segments) * 100}%` }} />
                ))}
              </div>
            </div>
            <span className="pcb-stamp" aria-hidden="true">
              LUMA / FLEX
            </span>
          </div>

          {/* Resistors */}
          <div className={`layer resistor-layer ${selectedPart === 'resistor' ? 'is-group' : ''}`}>
            {Array.from({ length: counts.resistor }, (_, i) => {
              const seg = Math.floor(i / 2);
              const pos = RES_POS[i % 2];
              return (
                <button
                  type="button"
                  key={i}
                  className={`piece resistor-piece ${selectedPart === 'resistor' ? 'is-group' : ''} ${
                    isActive('resistor', i) ? 'is-active' : ''
                  }`}
                  style={{ left: `${((seg + pos) / segments) * 100}%`, '--i': i }}
                  data-part="resistor"
                  data-index={i}
                  title={`电阻 R${String(i + 1).padStart(2, '0')} · ${config.resistor.brand} ${config.resistor.model}`}
                  aria-label={`选择电阻 ${i + 1}，${config.resistor.brand} ${config.resistor.model}`}
                  onClick={(event) => select('resistor', i, event)}
                >
                  <span className="resistor-body" aria-hidden="true" />
                </button>
              );
            })}
          </div>

          {/* Driver ICs */}
          <div className={`layer ic-layer ${selectedPart === 'ic' ? 'is-group' : ''}`}>
            {Array.from({ length: counts.ic }, (_, i) => (
              <button
                type="button"
                key={i}
                className={`piece ic-piece ${selectedPart === 'ic' ? 'is-group' : ''} ${
                  isActive('ic', i) ? 'is-active' : ''
                }`}
                style={{ left: `${((i + IC_POS) / segments) * 100}%`, '--i': i }}
                data-part="ic"
                data-index={i}
                title={`驱动 IC U${String(i + 1).padStart(2, '0')} · ${config.ic.brand} ${config.ic.model}`}
                aria-label={`选择驱动芯片 ${i + 1}，${config.ic.brand} ${config.ic.model}`}
                onClick={(event) => select('ic', i, event)}
              >
                <span className="ic-pin-row ic-pins-top" aria-hidden="true" />
                <span className="ic-body" aria-hidden="true">
                  <i />
                </span>
                <span className="ic-pin-row ic-pins-bottom" aria-hidden="true" />
              </button>
            ))}
          </div>

          {/* LEDs */}
          <div className={`layer led-layer ${selectedPart === 'led' ? 'is-group' : ''}`}>
            {Array.from({ length: counts.led }, (_, i) => {
              const seg = Math.floor(i / 3);
              const pos = LED_POS[i % 3];
              return (
                <button
                  type="button"
                  key={i}
                  className={`piece led-piece ${selectedPart === 'led' ? 'is-group' : ''} ${
                    isActive('led', i) ? 'is-active' : ''
                  }`}
                  style={{ left: `${((seg + pos) / segments) * 100}%`, '--i': i }}
                  data-part="led"
                  data-index={i}
                  title={`LED ${String(i + 1).padStart(2, '0')} · ${config.led.brand} ${config.led.model}`}
                  aria-label={`选择 LED ${i + 1}，${config.led.brand} ${config.led.model}`}
                  onClick={(event) => select('led', i, event)}
                >
                  <span className="led-halo" aria-hidden="true" />
                  <span className="led-body" aria-hidden="true">
                    <i />
                  </span>
                </button>
              );
            })}
          </div>

          {/* Encapsulant layer */}
          <div
            className={`layer glue-layer ${config.glue.process === 'potting' ? 'is-potting' : 'is-drip'} ${
              selectedPart === 'glue' ? 'is-group' : ''
            } ${isActive('glue', 0) ? 'is-active' : ''}`}
          >
            <div className="glue-surface" aria-hidden="true">
              <span className="glue-sheen" />
              <span className="glue-bubble bubble-one" />
              <span className="glue-bubble bubble-two" />
              <span className="glue-bubble bubble-three" />
            </div>
            <button
              type="button"
              className={`glue-handle ${isActive('glue', 0) ? 'is-active' : ''}`}
              data-part="glue"
              data-index="0"
              onClick={(event) => select('glue', 0, event)}
              aria-label={`选择${glueName}层`}
            >
              <Droplets size={11} strokeWidth={2.2} aria-hidden="true" />
              <span>{glueName}</span>
              <i aria-hidden="true">07</i>
            </button>
            <button
              type="button"
              className="glue-rim-hit"
              data-part="glue"
              data-index="0"
              onClick={(event) => select('glue', 0, event)}
              tabIndex={-1}
              aria-hidden="true"
            />
          </div>

          {/* Solder pads, three on each end */}
          <div className={`layer solder-layer ${selectedPart === 'solder' ? 'is-group' : ''}`}>
            {[0, 1].map((side) => (
              <div className={`pad-stack ${side === 0 ? 'pad-left' : 'pad-right'}`} key={side}>
                {[0, 1, 2].map((j) => {
                  const idx = side * 3 + j;
                  return (
                    <button
                      type="button"
                      key={j}
                      className={`pad ${selectedPart === 'solder' ? 'is-group' : ''} ${
                        isActive('solder', idx) ? 'is-active' : ''
                      }`}
                      style={{ top: `calc(50% + ${(j - 1) * derived.padStepPx}px)` }}
                      data-part="solder"
                      data-index={idx}
                      title={`${side === 0 ? '左端' : '右端'}焊点 ${WIRE_LABELS[j]} · ${config.solder.brand} ${config.solder.model}`}
                      aria-label={`选择${side === 0 ? '左端' : '右端'} ${WIRE_LABELS[j]} 焊点`}
                      onClick={(event) => select('solder', idx, event)}
                    >
                      <span className="pad-fill" aria-hidden="true" />
                      <span className="pad-solder" aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Dimension callout below the board */}
          <div className="dimension">
            <span className="dimension-tick" aria-hidden="true" />
            <span className="dimension-rule" aria-hidden="true" />
            <button
              type="button"
              className="dimension-label"
              data-part="pcb"
              data-index="0"
              aria-label={`选择柔性电路板，长 ${config.pcb.length} 毫米，${segments} 个切段`}
              onClick={(event) => select('pcb', 0, event)}
            >
              <b>{config.pcb.length}</b> mm
              <span>· {segments} 个切段</span>
            </button>
            <span className="dimension-rule" aria-hidden="true" />
            <span className="dimension-tick" aria-hidden="true" />
          </div>
        </div>

        {demo?.active && demo?.caption && (
          <div className="demo-caption" role="status" aria-live="polite" key={demo.step}>
            <span className="demo-counter">
              GUIDED TOUR <b>{String(demo.step).padStart(2, '0')}</b>
              <i>/</i>
              {String(demo.total ?? 10).padStart(2, '0')}
            </span>
            <span className="demo-separator" />
            <span className="demo-text">{demo.caption}</span>
          </div>
        )}
        </div>
      </div>
      {!demo?.active && (
        <div className="scene-scroll-hint" aria-hidden="true">
          ← 左右滑动 · 查看整条灯带 →
        </div>
      )}
    </div>
  );
}
