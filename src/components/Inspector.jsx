import { useEffect, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Info,
  Layers3,
  LockKeyhole,
  X,
} from 'lucide-react';
import PartGlyph from './PartGlyph.jsx';
import {
  FIELDS,
  PART_META,
  SECTIONS,
  cctToHex,
  countLabel,
  instanceCount,
  instanceLabel,
  partCode,
  partTitle,
} from '../data.js';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function decimalsOf(step) {
  const s = String(step ?? 1);
  const i = s.indexOf('.');
  return i === -1 ? 0 : s.length - i - 1;
}

function cleanNumber(num, field) {
  const decimals = decimalsOf(field.step);
  let next = clamp(Number(num), field.min ?? -Infinity, field.max ?? Infinity);
  if (field.step) {
    next = Number((Math.round(next / field.step) * field.step).toFixed(decimals));
  }
  next = clamp(next, field.min ?? -Infinity, field.max ?? Infinity);
  return Number(next.toFixed(decimals));
}

function NumberField({ field, value, onChange }) {
  const decimals = decimalsOf(field.step);
  const [text, setText] = useState(String(value));

  useEffect(() => {
    setText(String(value));
  }, [value]);

  const parse = (raw) => Number(String(raw).trim().replace(',', '.'));

  const handleChange = (event) => {
    const raw = event.target.value;
    if (!/^-?\d*(\.\d*)?$/.test(raw)) return;
    setText(raw);
    const num = parse(raw);
    if (raw.trim() !== '' && Number.isFinite(num) && num >= field.min && num <= field.max) {
      onChange(num);
    }
  };

  const commit = (raw = text) => {
    const rawText = String(raw).trim();
    if (rawText === '') {
      setText(String(value));
      return;
    }
    const num = parse(rawText);
    if (!Number.isFinite(num)) {
      setText(String(value));
      return;
    }
    const next = cleanNumber(num, field);
    setText(String(next));
    if (next !== value) onChange(next);
  };

  const nudge = (direction) => {
    const current = Number.isFinite(parse(text)) ? parse(text) : value;
    const next = cleanNumber(current + direction * field.step, field);
    setText(String(next));
    if (next !== value) onChange(next);
  };

  return (
    <div className="num-field">
      <input
        type="text"
        inputMode="decimal"
        value={text}
        aria-label={field.label}
        autoComplete="off"
        spellCheck="false"
        onFocus={(event) => event.target.select()}
        onChange={handleChange}
        onBlur={() => commit()}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.currentTarget.blur();
          } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            nudge(1);
          } else if (event.key === 'ArrowDown') {
            event.preventDefault();
            nudge(-1);
          }
        }}
      />
      {field.unit && <span className="field-unit">{field.unit}</span>}
    </div>
  );
}

function TextField({ field, value, onChange }) {
  return (
    <div className="text-field">
      <input
        type="text"
        value={value}
        aria-label={field.label}
        placeholder={field.placeholder || '输入内容'}
        maxLength={56}
        autoComplete="off"
        spellCheck="false"
        onFocus={(event) => event.target.select()}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}

function SegmentedField({ field, value, onChange }) {
  return (
    <div className="seg-field" role="group" aria-label={field.label}>
      {field.options.map((option) => (
        <button
          type="button"
          key={option.value}
          className={value === option.value ? 'is-active' : ''}
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

function SelectField({ field, value, onChange }) {
  return (
    <div className="select-field">
      <select value={value} aria-label={field.label} onChange={(event) => onChange(event.target.value)}>
        {field.options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      <ChevronDown size={14} strokeWidth={2} aria-hidden="true" />
    </div>
  );
}

function Field({ part, field, config, onChange }) {
  const value = config[part][field.key];
  const wide = field.kind === 'text' || field.kind === 'segmented';
  let displayValue = '';
  if (field.kind === 'readonly') {
    displayValue = field.key === 'coverage' ? `${Math.max(0, Math.round(Number(config.pcb.length) - 12))} mm` : field.value;
  }

  return (
    <div className={`field ${wide ? 'field-wide' : ''} ${field.kind === 'readonly' ? 'field-readonly' : ''}`}>
      <span className="field-label">
        {field.label}
        {field.key === 'cct' && (
          <i className="label-swatch" style={{ background: cctToHex(value).hex }} aria-hidden="true" />
        )}
      </span>
      {field.kind === 'number' && <NumberField field={field} value={value} onChange={(next) => onChange(next)} />}
      {field.kind === 'text' && <TextField field={field} value={value} onChange={(next) => onChange(next)} />}
      {field.kind === 'segmented' && <SegmentedField field={field} value={value} onChange={(next) => onChange(next)} />}
      {field.kind === 'select' && <SelectField field={field} value={value} onChange={(next) => onChange(next)} />}
      {field.kind === 'readonly' && (
        <span className="readonly-box">
          <LockKeyhole size={11} strokeWidth={2} aria-hidden="true" />
          {displayValue}
        </span>
      )}
    </div>
  );
}

function PcbLengthControl({ value, onChange }) {
  const current = clamp(Number(value) || 500, 100, 1000);
  const presets = [
    { label: '0.25 m', value: 250 },
    { label: '0.5 m', value: 500 },
    { label: '0.75 m', value: 750 },
    { label: '1 m', value: 1000 },
  ];
  const percentage = ((current - 100) / 900) * 100;

  return (
    <div className="length-control">
      <div className="length-head">
        <span>
          <b>PCB 长度</b>
          <small>自动重排</small>
        </span>
        <div className="length-presets" role="group" aria-label="常用长度">
          {presets.map((preset) => (
            <button
              type="button"
              key={preset.value}
              className={Math.round(current) === preset.value ? 'is-active' : ''}
              onClick={() => onChange(preset.value)}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>
      <input
        className="length-range"
        type="range"
        min="100"
        max="1000"
        step="50"
        value={current}
        aria-label="PCB 长度滑块"
        style={{ '--range-fill': `${percentage}%` }}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  );
}

export default function Inspector({
  selected,
  lastPart,
  config,
  counts,
  onClose,
  onFieldChange,
  onInstance,
}) {
  const open = Boolean(selected);
  const part = selected?.part ?? lastPart ?? 'pcb';
  const meta = PART_META[part];
  const title = partTitle(part, config);
  const fields = FIELDS[part];
  const total = instanceCount(part, counts);
  const index = Math.min(selected?.index ?? 0, Math.max(0, total - 1));
  const instName = instanceLabel(part, index);
  const isGlue = part === 'glue';

  return (
    <aside
      className={`inspector ${open ? 'is-open' : ''} ${isGlue ? 'is-glue' : ''}`}
      aria-hidden={!open}
      aria-label={`${title} 规格面板`}
      inert={open ? undefined : true}
    >
      <div className="sheet">
        <div className="sheet-header">
          <div className="sheet-heading">
            <span className="sheet-label">SPEC SHEET</span>
            <span className="sheet-page">
              {meta.no} <i>/</i> 07
            </span>
          </div>
          <button type="button" className="sheet-close" onClick={onClose} aria-label="收起规格面板">
            <X size={18} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        <div className="sheet-scroll" key={`${part}-${open ? 'open' : 'closed'}`}>
          <div className="sheet-intro">
            <div className="sheet-icon">
              <PartGlyph part={part} size={58} />
            </div>
            <div className="sheet-title-block">
              <span className="sheet-eyebrow">{meta.en}</span>
              <h2>{title}</h2>
              <div className="sheet-code-row">
                <span className="sheet-code">{partCode(part, config)}</span>
                {instName && <span className="sheet-code-inst">{instName}</span>}
              </div>
            </div>
          </div>

          <p className="sheet-desc">{meta.desc}</p>

          <div className="sheet-meta-row">
            <div className="count-pill">
              <Layers3 size={13} strokeWidth={1.9} aria-hidden="true" />
              <span>同类数量</span>
              <b>{countLabel(part, counts)}</b>
            </div>
            {total > 1 && (
              <div className="instance-nav">
                <span className="instance-caption">实例</span>
                <div className="instance-stepper">
                  <button
                    type="button"
                    onClick={() => onInstance(-1)}
                    aria-label="上一个同类部件"
                    title="上一个"
                  >
                    <ChevronLeft size={14} strokeWidth={2.2} aria-hidden="true" />
                  </button>
                  <span>
                    <b>{String(index + 1).padStart(2, '0')}</b>
                    <i>/</i>
                    {String(total).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    onClick={() => onInstance(1)}
                    aria-label="下一个同类部件"
                    title="下一个"
                  >
                    <ChevronRight size={14} strokeWidth={2.2} aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {SECTIONS.map((section) => {
            const sectionFields = fields.filter((field) => field.section === section.id);
            if (!sectionFields.length) return null;
            return (
              <section className={`sheet-section section-${section.id}`} key={section.id}>
                <div className="section-heading">
                  <span className="section-no">{section.no}</span>
                  <h3>{section.title}</h3>
                  <span className="section-en">{section.en}</span>
                </div>
                <div className={`field-grid ${section.id === 'dim' ? 'fields-dims' : 'fields-two'}`}>
                  {sectionFields.map((field) => (
                    <Field
                      key={field.key}
                      part={part}
                      field={field}
                      config={config}
                      onChange={(value) => onFieldChange(part, field.key, value)}
                    />
                  ))}
                </div>
                {part === 'pcb' && section.id === 'dim' && (
                  <PcbLengthControl
                    value={config.pcb.length}
                    onChange={(value) => onFieldChange('pcb', 'length', value)}
                  />
                )}
              </section>
            );
          })}

          <div className="sheet-note">
            <Info size={13} strokeWidth={2} aria-hidden="true" />
            <span>所有修改实时同步到灯带、物料数量与导出的 BOM。</span>
          </div>
        </div>

        <div className="sheet-footer">
          <span className="sheet-save-state">
            <i aria-hidden="true" />
            本机自动保存
          </span>
          <button type="button" className="sheet-done" onClick={onClose}>
            完成编辑
            <Check size={15} strokeWidth={2.4} aria-hidden="true" />
          </button>
        </div>
      </div>
    </aside>
  );
}
