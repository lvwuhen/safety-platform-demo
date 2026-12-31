/* =========================================================================
 * ui.js —— 通用 UI 组件（表格 / 筛选 / 弹窗 / 表单校验 / 规格标注抽屉 / 图表）
 * 所有组件共用 data.js 的实体字段模型，标注编号与字段编号一一对应。
 * ========================================================================= */
(function (global) {
  'use strict';

  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const TYPES = {
    text: 'varchar', textarea: 'text', number: 'decimal(12,2)', money: 'decimal(12,2)',
    date: 'date', datetime: 'datetime', select: 'varchar + 字典', multiselect: 'json',
    tags: 'json（标签数组）', file: '附件表', phone: 'varchar(11)', idcard: 'varchar(18)',
    geo: 'varchar(64)（经度,纬度）', org: 'varchar(16)（机构编码）', project: 'varchar(16)（项目编码）',
    projectmulti: 'json（项目编码数组）', switch: 'tinyint'
  };

  /* 实体字段编号：F01、F02 …（同一实体在多个页面复用同一编号，便于开发对表） */
  function fieldMeta(entity, key) {
    const ent = ENTITIES[entity];
    if (!ent) return null;
    const idx = ent.fields.findIndex(f => f[0] === key);
    if (idx < 0) return null;
    const f = ent.fields[idx];
    return { code: 'F' + String(idx + 1).padStart(2, '0'), key: f[0], label: f[1], type: f[2], opt: f[3] || {}, idx };
  }
  function fieldsOf(entity) {
    const ent = ENTITIES[entity];
    if (!ent) return [];
    return ent.fields.map((f, i) => ({ code: 'F' + String(i + 1).padStart(2, '0'), key: f[0], label: f[1], type: f[2], opt: f[3] || {}, idx: i }));
  }

  /* 字段校验规则的文字描述（供规格抽屉与开发对照） */
  function ruleText(f) {
    const o = f.opt, out = [];
    if (o.req) out.push('必填');
    if (f.type === 'select' || f.type === 'multiselect') {
      const items = enumOf(o.enum || '').map(x => x[0]);
      if (items.length) out.push('枚举：' + items.join(' / '));
    }
    if (f.type === 'phone') out.push('正则 ^1[3-9]\\d{9}$');
    if (f.type === 'idcard') out.push('18 位 + 校验位校验');
    if (o.len) out.push('长度 ≤ ' + o.len);
    if (o.min != null || o.max != null) out.push('取值 ' + (o.min != null ? o.min : '-∞') + ' ~ ' + (o.max != null ? o.max : '+∞'));
    if (f.type === 'date' || f.type === 'datetime') out.push('日期格式 yyyy-MM-dd' + (f.type === 'datetime' ? ' HH:mm' : ''));
    if (o.ro) out.push('系统生成，不可编辑');
    return out.length ? out.join('；') : '—';
  }

  const UI = {};

  /* ---------------- 基础 ---------------- */
  UI.esc = esc;
  UI.fieldMeta = fieldMeta;
  UI.fieldsOf = fieldsOf;
  UI.ruleText = ruleText;
  UI.typeOf = (t) => TYPES[t] || t;

  UI.sp = function (code, tip) {
    if (!code) return '';
    return `<span class="sp" data-spec="${esc(code)}" title="${esc(tip || '点击查看实现规则')}">${esc(code)}</span>`;
  };
  UI.spStatic = function (code) { return code ? `<span class="sp static">${esc(code)}</span>` : ''; };
  UI.tag = function (color, text) { return `<span class="tag ${color || 'gray'}">${esc(text)}</span>`; };
  UI.enumTag = function (enumKey, v) {
    if (v == null || v === '') return '—';
    return `<span class="tag ${enumColor(enumKey, v)}">${esc(enumLabel(enumKey, v))}</span>`;
  };
  UI.money = (n) => (Number(n) || 0).toLocaleString('zh-CN', { minimumFractionDigits: 0, maximumFractionDigits: 2 });

  /* ---------------- 单元格渲染 ---------------- */
  UI.cell = function (row, f, page) {
    const v = row[f.key];
    switch (f.type) {
      case 'select':
        if (f.opt.enum) {
          if (v === '—' || v == null || v === '') return '—';
          if (f.key === 'riskLevel' || f.key === 'maxLevel' || f.key === 'hazardLevel') return `<span class="tag ${f.key === 'riskLevel' && v === '一级' ? 'red' : enumColor(f.opt.enum, v)}">${esc(enumLabel(f.opt.enum, v))}</span>`;
          return UI.enumTag(f.opt.enum, v);
        }
        return esc(v);
      case 'tags':
        if (!v || !v.length) return '—';
        return `<span class="cell-multi">${(Array.isArray(v) ? v : [v]).map(t => `<span class="tag gold">${esc(t)}</span>`).join('')}</span>`;
      case 'project':
        return `<span title="${esc(projectName(v))}">${esc(projectName(v))}</span>`;
      case 'projectmulti':
        if (!v) return '—';
        return (Array.isArray(v) ? v : [v]).map(c => `<span class="tag outline">${esc(projectName(c))}</span>`).join(' ');
      case 'org':
        return esc(orgName(v));
      case 'file':
        return v ? `<span class="cell-link">${esc(v)}</span>` : '—';
      case 'number': case 'money':
        return esc(v == null || v === '' ? '—' : UI.money(v));
      case 'date': case 'datetime':
        return esc(v || '—');
      case 'geo':
        return v ? `<span class="mono tiny">${esc(v)}</span>` : '—';
      default:
        if (v == null || v === '') return '—';
        if (f.key === f.primaryLink || (f.idx === 0 && page && page.linkFirst)) {
          return `<span class="cell-link" data-act="detail" data-key="${esc(row[(ENTITIES[page.entity] || {}).key])}">${esc(v)}</span>`;
        }
        return esc(v);
    }
  };

  /* ---------------- 表格 ---------------- */
  UI.table = function (page, rows, state, total) {
    const meta = fieldsOf(page.entity);
    const cols = (page.columns && page.columns.length ? page.columns : meta.filter(f => f.opt.list !== 0 && !f.opt.w === 0).map(f => f.key))
      .map(k => meta.find(m => m.key === k)).filter(Boolean);
    const ths = cols.map(f => {
      const sortable = !page.noSort;
      const on = state.sort && state.sort.k === f.key;
      return `<th class="${sortable ? 'sortable' : ''} ${on ? 'sorted' : ''}" ${sortable ? `data-act="sort" data-key="${f.key}"` : ''}>
        ${esc(f.label)}${UI.sp(f.code)}${sortable ? `<span class="sort-ind">${on ? (state.sort.dir === 'desc' ? '▼' : '▲') : '↕'}</span>` : ''}</th>`;
    }).join('');
    const rowActs = page.rowActions || [{ key: 'detail', label: '详情' }];
    const trs = rows.map(r => {
      const key = r[(ENTITIES[page.entity] || {}).key];
      const tds = cols.map(f => {
        let html = UI.cell(r, f, page);
        if (f.key === page.warnField && r[f.key] === page.warnVal) html = `<span class="cell-warn">${html}</span>`;
        return `<td class="${['datetime', 'date', 'number', 'select'].includes(f.type) ? 'nowrap' : ''}">${html}</td>`;
      }).join('');
      const acts = rowActs.map(a => `<a class="btn sm ghost" data-act="${a.key}" data-key="${esc(key)}">${esc(a.label)}</a>`).join('');
      return `<tr>${tds}<td class="nowrap" style="text-align:right">${acts}</td></tr>`;
    }).join('');
    if (!rows.length) {
      return `<div class="empty"><div class="e-ico">◌</div><div class="e-txt">${esc(page.emptyText || '当前筛选条件下没有数据，可调整筛选条件或新建记录')}</div>
        ${page.actions && page.actions.length ? `<button class="btn primary" data-act="${page.actions[0].key}">${esc(page.actions[0].label)}</button>` : ''}</div>`;
    }
    return `<div class="table-wrap"><table class="tb"><thead><tr>${ths}<th class="nowrap" style="text-align:right">操作${UI.spStatic('A01')}</th></tr></thead><tbody>${trs}</tbody></table></div>`;
  };

  /* ---------------- 分页 ---------------- */
  UI.pager = function (state, total) {
    const size = state.size || 10, page = state.page || 1;
    const pages = Math.max(1, Math.ceil(total / size));
    const btns = [];
    btns.push(`<button data-act="page" data-page="${Math.max(1, page - 1)}">‹</button>`);
    const arr = [];
    for (let i = 1; i <= pages; i++) {
      if (i === 1 || i === pages || Math.abs(i - page) <= 1) arr.push(i);
      else if (arr[arr.length - 1] !== '...') arr.push('...');
    }
    arr.forEach(i => {
      if (i === '...') btns.push('<span class="muted tiny">…</span>');
      else btns.push(`<button class="${i === page ? 'on' : ''}" data-act="page" data-page="${i}">${i}</button>`);
    });
    btns.push(`<button data-act="page" data-page="${Math.min(pages, page + 1)}">›</button>`);
    return `<div class="pager">
      <div class="tiny muted">共 <b style="color:var(--text)">${total}</b> 条 · 每页
        <select class="select sm" data-act="size" style="margin:0 2px">
          ${[10, 20, 50].map(s => `<option value="${s}" ${s === size ? 'selected' : ''}>${s}</option>`).join('')}
        </select> 条 ${UI.spStatic('A02')}
      </div>
      <div class="pgs">${btns.join('')}</div>
    </div>`;
  };

  /* ---------------- 筛选栏 ---------------- */
  UI.filters = function (page, state) {
    const fs = page.filters || [];
    const parts = fs.map((f, i) => {
      const code = 'C' + String(i + 1).padStart(2, '0');
      const val = state.filters[f.k] || '';
      let ctrl = '';
      if (f.type === 'select') {
        const items = f.items || enumOf(f.enum).map(x => [x[0], x[1]]);
        ctrl = `<select class="select" data-filter="${f.k}" style="min-width:${f.w || 118}px">
          <option value="">全部${esc(f.label)}</option>
          ${items.map(it => `<option value="${esc(it[0])}" ${val === it[0] ? 'selected' : ''}>${esc(it[1])}</option>`).join('')}
        </select>`;
      } else if (f.type === 'project') {
        ctrl = `<select class="select" data-filter="${f.k}" style="min-width:${f.w || 170}px"><option value="">全部项目/场所</option>
          ${PROJECTS.map(p => `<option value="${p.code}" ${val === p.code ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select>`;
      } else if (f.type === 'org') {
        ctrl = `<select class="select" data-filter="${f.k}" style="min-width:${f.w || 160}px"><option value="">全部机构</option>
          ${ORGS.filter(o => o.type === '成员公司').map(o => `<option value="${o.code}" ${val === o.code ? 'selected' : ''}>${esc(o.name)}</option>`).join('')}</select>`;
      } else if (f.type === 'date') {
        ctrl = `<input class="input" type="date" data-filter="${f.k}" value="${esc(val)}" style="width:${f.w || 138}px" />`;
      } else if (f.type === 'month') {
        ctrl = `<input class="input" type="month" data-filter="${f.k}" value="${esc(val)}" style="width:${f.w || 120}px" />`;
      } else {
        ctrl = `<input class="input" data-filter="${f.k}" value="${esc(val)}" placeholder="${esc(f.ph || '')}" style="width:${f.w || 140}px" />`;
      }
      return `<div class="fld"><label>${esc(f.label)}${UI.sp(code)}</label>${ctrl}</div>`;
    }).join('');
    const kw = page.search === false ? '' : `<div class="fld"><label>关键词${UI.sp('C' + String(fs.length + 1).padStart(2, '0'))}</label>
      <div class="kw"><input class="input" data-kw value="${esc(state.keyword || '')}" placeholder="${esc(page.searchHint || '编号 / 名称 / 责任人')}" /></div></div>`;
    return `<div class="filter-bar">${parts}${kw}
      <div class="row" style="margin-left:auto">
        <button class="btn" data-act="reset">重置 ${UI.spStatic('C99')}</button>
        <button class="btn primary" data-act="refresh">查询</button>
      </div></div>`;
  };

  /* ---------------- 弹窗 ---------------- */
  UI.modal = function (opt) {
    const root = document.getElementById('modalRoot');
    const w = opt.width === 'wide' ? 'wide' : opt.width === 'narrow' ? 'narrow' : '';
    root.innerHTML = `<div class="modal-mask" data-act="closeModal"></div>
      <div class="modal ${w}" role="dialog">
        <div class="modal-head">
          <div class="modal-title">${opt.title || ''}${opt.specCode ? UI.sp(opt.specCode) : ''}</div>
          <button class="icon-btn" data-act="closeModal">✕</button>
        </div>
        <div class="modal-body" id="modalBody">${opt.body || ''}</div>
        ${opt.footer === false ? '' : `<div class="modal-foot">${opt.footer || ''}</div>`}
      </div>`;
    root.classList.add('on');
    if (opt.onMount) opt.onMount(root);
  };
  UI.closeModal = function () {
    const root = document.getElementById('modalRoot');
    root.classList.remove('on'); root.innerHTML = '';
    if (UI._onClose) { const f = UI._onClose; UI._onClose = null; f(); }
  };

  /* ---------------- 表单（自动按字段模型生成 + 校验） ---------------- */
  function formControl(f, value, page) {
    const v = value == null ? '' : value;
    const code = f.code;
    let ctl = '';
    switch (f.type) {
      case 'textarea':
        ctl = `<textarea class="textarea" data-field="${f.key}" rows="3" placeholder="${esc(f.opt.ph || '')}">${esc(v)}</textarea>`;
        break;
      case 'select': {
        const items = enumOf(f.opt.enum);
        ctl = `<select class="select" data-field="${f.key}"><option value="">请选择</option>
          ${items.map(it => `<option value="${esc(it[0])}" ${String(v) === String(it[0]) ? 'selected' : ''}>${esc(it[1])}</option>`).join('')}</select>`;
        break;
      }
      case 'org':
        ctl = `<select class="select" data-field="${f.key}"><option value="">请选择</option>
          ${ORGS.filter(o => o.type !== '集团').map(o => `<option value="${o.code}" ${v === o.code ? 'selected' : ''}>${esc(o.name)}</option>`).join('')}</select>`;
        break;
      case 'project':
        ctl = `<select class="select" data-field="${f.key}"><option value="">请选择</option>
          ${PROJECTS.map(p => `<option value="${p.code}" ${v === p.code ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select>`;
        break;
      case 'projectmulti':
        ctl = `<select class="select" data-field="${f.key}" multiple size="3">
          ${PROJECTS.map(p => `<option value="${p.code}" ${(Array.isArray(v) ? v : [v]).includes(p.code) ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select>`;
        break;
      case 'tags':
        ctl = `<input class="input" data-field="${f.key}" value="${esc(Array.isArray(v) ? v.join('，') : v)}" placeholder="多个标签用逗号分隔" />`;
        break;
      case 'file':
        ctl = `<div class="upload-box" data-act="upload">＋ 点击上传（原型演示：以文件名字符串记录）</div>
          <input class="input" data-field="${f.key}" value="${esc(v)}" placeholder="已上传文件" style="margin-top:6px" />`;
        break;
      case 'geo':
        ctl = `<input class="input" data-field="${f.key}" value="${esc(v)}" placeholder="经度,纬度（小程序定位不可修改）" />`;
        break;
      case 'number': case 'money':
        ctl = `<input class="input" type="number" data-field="${f.key}" value="${esc(v)}" ${f.opt.min != null ? `min="${f.opt.min}"` : ''} ${f.opt.max != null ? `max="${f.opt.max}"` : ''} placeholder="${f.opt.min != null ? f.opt.min + ' ~ ' + f.opt.max : ''}" />`;
        break;
      case 'date':
        ctl = `<input class="input" type="date" data-field="${f.key}" value="${esc(v)}" />`;
        break;
      case 'datetime':
        ctl = `<input class="input" type="datetime-local" data-field="${f.key}" value="${esc(String(v).replace(' ', 'T'))}" />`;
        break;
      case 'phone':
        ctl = `<input class="input" data-field="${f.key}" value="${esc(v)}" maxlength="11" placeholder="11 位手机号" />`;
        break;
      case 'idcard':
        ctl = `<input class="input" data-field="${f.key}" value="${esc(v)}" maxlength="18" placeholder="18 位身份证号" />`;
        break;
      default:
        ctl = `<input class="input" data-field="${f.key}" value="${esc(v)}" placeholder="${esc(f.opt.ph || '')}" ${f.opt.len ? `maxlength="${f.opt.len}"` : ''} />`;
    }
    return `<div class="form-item" data-item="${f.key}">
      <label>${esc(f.label)}${f.opt.req ? '<span class="req">*</span>' : ''}${UI.sp(code, f.label + '：' + ruleText(f))}</label>
      ${ctl}
      <div class="hint">${esc(f.opt.note || ('类型：' + UI.typeOf(f.type) + (f.opt.req ? ' · 必填' : '')))}</div>
      <div class="err-msg" data-err="${f.key}" style="display:none"></div>
    </div>`;
  }

  UI.formModal = function (opt) {
    const page = opt.page, entity = opt.entity || page.entity, row = opt.row || null;
    const meta = fieldsOf(entity);
    let use = meta.filter(f => !f.opt.ro && f.opt.form !== 0);
    if (opt.fields) use = opt.fields.map(k => meta.find(m => m.key === k)).filter(Boolean);
    const sections = opt.sections;
    let body = '';
    if (sections) {
      body = sections.map(s => `<div class="form-grid">${s.title ? `<div class="form-sec">${esc(s.title)}</div>` : ''}
        ${use.filter(f => s.fields.includes(f.key)).map(f => formControl(f, row ? row[f.key] : (f.opt.def || ''), page)).join('')}</div>`).join('<div style="height:10px"></div>');
      const rest = use.filter(f => !sections.some(s => s.fields.includes(f.key)));
      if (rest.length) body += `<div class="form-grid">${rest.map(f => formControl(f, row ? row[f.key] : '', page)).join('')}</div>`;
    } else {
      body = `<div class="form-grid">${use.map(f => formControl(f, row ? row[f.key] : (opt.defaults && opt.defaults[f.key] != null ? opt.defaults[f.key] : ''), page)).join('')}</div>`;
    }
    if (opt.extraHtml) body += opt.extraHtml;
    UI.modal({
      title: (row ? '编辑' : '新建') + (page.itemName || ENTITIES[entity].label) + UI.spStatic('A03'),
      width: opt.width || 'wide',
      body: `<div class="notice">${esc(opt.tip || '带 * 为必填；提交前按字段规则校验，校验不通过时定位到首个错误项。所有改动写入数据变更日志。')}</div>${body}`,
      footer: `<button class="btn" data-act="closeModal">取消</button>
        <button class="btn primary" data-act="submitForm">提交</button>`,
      onMount(root) {
        root.querySelector('[data-act="submitForm"]').onclick = () => {
          const patch = {};
          let firstErr = null;
          root.querySelectorAll('[data-err]').forEach(e => { e.style.display = 'none'; e.textContent = ''; });
          root.querySelectorAll('.err').forEach(e => e.classList.remove('err'));
          use.forEach(f => {
            const el = root.querySelector(`[data-field="${f.key}"]`);
            if (!el) return;
            let v = el.value;
            if (f.type === 'projectmulti') v = Array.from(el.selectedOptions).map(o => o.value);
            if (f.type === 'tags') v = v ? v.split(/[，,]/).map(s => s.trim()).filter(Boolean) : [];
            if (f.type === 'number' || f.type === 'money') v = v === '' ? '' : Number(v);
            const err = UI.validate(f, v, patch, row);
            if (err) {
              const box = root.querySelector(`[data-err="${f.key}"]`);
              if (box) { box.textContent = err; box.style.display = 'block'; el.classList.add('err'); }
              if (!firstErr) firstErr = el;
            }
            patch[f.key] = v;
          });
          if (firstErr) { firstErr.scrollIntoView({ block: 'center', behavior: 'smooth' }); UI.toast('存在校验未通过项，请修正后提交', 'err'); return; }
          if (opt.onSubmit) { opt.onSubmit(patch); return; }
          const key = ENTITIES[entity].key;
          if (row) {
            STORE.update(entity, row[key], patch);
            UI.toast('已保存（已写入数据变更日志）', 'ok');
          } else {
            const prefix = page.codePrefix || 'NEW';
            patch[key] = STORE.nextCode(entity, prefix, 4);
            if (meta.some(f => f.key === 'orgCode') && !patch.orgCode) patch.orgCode = ORGS[1].code;
            STORE.insert(entity, patch);
            UI.toast('已创建：' + patch[key], 'ok');
          }
          UI.closeModal();
          if (opt.onDone) opt.onDone();
        };
      }
    });
  };

  UI.validate = function (f, v, all, row) {
    const o = f.opt;
    const empty = v === '' || v == null || (Array.isArray(v) && !v.length);
    if (o.req && empty) return '必填项，不能为空';
    if (empty) return '';
    if (f.type === 'phone' && !/^1[3-9]\d{9}$/.test(String(v))) return '手机号格式不正确（11 位，1 开头）';
    if (f.type === 'idcard') {
      if (!/^\d{17}[\dXx]$/.test(String(v))) return '身份证须为 18 位（末位可为 X）';
      const w = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];
      const c = ['1', '0', 'X', '9', '8', '7', '6', '5', '4', '3', '2'];
      let s = 0; for (let i = 0; i < 17; i++) s += Number(String(v)[i]) * w[i];
      if (c[s % 11] !== String(v)[17].toUpperCase()) return '身份证校验位不通过，请核对';
    }
    if ((f.type === 'number' || f.type === 'money')) {
      const n = Number(v);
      if (isNaN(n)) return '须为数字';
      if (o.min != null && n < o.min) return `不得小于 ${o.min}`;
      if (o.max != null && n > o.max) return `不得大于 ${o.max}`;
    }
    if (o.len && String(v).length > o.len) return `长度不得超过 ${o.len}`;
    if (f.type === 'date' || f.type === 'datetime') {
      if (!/^\d{4}-\d{2}-\d{2}/.test(String(v))) return '日期格式应为 yyyy-MM-dd';
    }
    if (o.enum && !enumOf(o.enum).some(x => x[0] === v)) return '取值不在枚举范围';
    return '';
  };

  /* ---------------- 提示 ---------------- */
  UI.toast = function (msg, type) {
    const root = document.getElementById('toastRoot');
    const el = document.createElement('div');
    el.className = 'toast ' + (type || '');
    el.innerHTML = `${type === 'ok' ? '✓' : type === 'err' ? '✕' : type === 'warn' ? '!' : 'i'} <span>${esc(msg)}</span>`;
    root.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity .3s'; setTimeout(() => el.remove(), 320); }, 2200);
  };

  UI.confirm = function (title, html, onOk, okText) {
    UI.modal({
      title, width: 'narrow', body: `<div style="font-size:12.5px;color:var(--sub);line-height:1.8">${html}</div>`,
      footer: `<button class="btn" data-act="closeModal">取消</button><button class="btn primary" data-act="ok">${esc(okText || '确认')}</button>`,
      onMount(root) { root.querySelector('[data-act="ok"]').onclick = () => { UI.closeModal(); onOk && onOk(); }; }
    });
  };

  /* ---------------- 规格标注抽屉 ---------------- */
  const SPEC_STATE = { page: null, tab: 'overview' };

  UI.specTabs = [
    { k: 'overview', t: '页面说明' },
    { k: 'fields', t: '字段清单' },
    { k: 'rules', t: '校验与交互' },
    { k: 'states', t: '状态机' },
    { k: 'perm', t: '角色与数据权限' },
    { k: 'list', t: '列表口径' },
    { k: 'edges', t: '边界与异常' },
    { k: 'apis', t: '接口与外部系统' }
  ];

  UI.openSpec = function (page, tab, focusCode) {
    SPEC_STATE.page = page; SPEC_STATE.tab = tab || 'overview'; SPEC_STATE.focus = focusCode;
    const drawer = document.getElementById('specDrawer');
    const mask = document.getElementById('specMask');
    document.getElementById('specDrawerPage').textContent = page.name;
    renderSpec();
    drawer.classList.add('on'); mask.classList.add('on');
    drawer.setAttribute('aria-hidden', 'false');
  };
  UI.closeSpec = function () {
    document.getElementById('specDrawer').classList.remove('on');
    document.getElementById('specMask').classList.remove('on');
  };

  function renderSpec() {
    const page = SPEC_STATE.page;
    if (!page) return;
    const tabs = document.getElementById('specTabs');
    tabs.innerHTML = UI.specTabs.map(t => `<div class="tab ${SPEC_STATE.tab === t.k ? 'on' : ''}" data-spectab="${t.k}">${t.t}</div>`).join('');
    tabs.querySelectorAll('[data-spectab]').forEach(el => el.onclick = () => { SPEC_STATE.tab = el.dataset.spectab; renderSpec(); });
    const body = document.getElementById('specBody');
    body.innerHTML = specHtml(page, SPEC_STATE.tab, SPEC_STATE.focus);
    if (SPEC_STATE.focus) {
      const target = body.querySelector(`[data-code="${SPEC_STATE.focus}"]`);
      if (target) { target.scrollIntoView({ block: 'center' }); target.style.background = '#FFF8E1'; }
      SPEC_STATE.focus = null;
    }
  }

  function specHtml(page, tab, focus) {
    const s = page.spec || {};
    const out = [];
    const T = (t) => `<h4>${t}</h4>`;

    if (tab === 'overview') {
      out.push(`<div class="spec-sec"><h4>页面定位</h4><div class="sub">${esc(page.desc || '')}</div></div>`);
      if (s.overview) out.push(`<div class="spec-sec"><h4>业务规则要点</h4><ul class="spec-list">${s.overview.map(x => `<li>${x}</li>`).join('')}</ul></div>`);
      out.push(`<div class="spec-sec"><h4>标注约定</h4><ul class="spec-list">
        <li><b>F编号</b>：字段编号，与「字段清单」一一对应，页面控件右上角同号标记</li>
        <li><b>C编号</b>：筛选/查询类控件；<b>A编号</b>：操作与表头动作</li>
        <li>点击任意编号徽标可直接定位到对应规则；可在顶栏「标注」开关整体显隐</li></ul></div>`);
    }

    if (tab === 'fields') {
      const meta = fieldsOf(page.entity);
      if (!meta.length) out.push('<div class="muted">本页为组合页，无独立实体字段；字段见「字段字典」页与各业务页面。</div>');
      else out.push(`<div class="spec-sec"><h4>字段清单（实体 ${page.entity}，共 ${meta.length} 项）</h4>
        <table class="spec-tb"><thead><tr><th>编号</th><th>字段</th><th>字段键</th><th>类型</th><th>必填</th><th>取值范围 / 校验</th></tr></thead><tbody>
        ${meta.map(f => `<tr data-code="${f.code}"><td class="code">${f.code}</td><td>${esc(f.label)}</td><td class="code">${esc(f.key)}</td>
          <td>${esc(UI.typeOf(f.type))}</td><td>${f.opt.req ? '是' : '否'}</td><td>${esc(ruleText(f))}</td></tr>`).join('')}
        </tbody></table></div>`);
      const controls = s.controls || [];
      if (controls.length) out.push(`<div class="spec-sec"><h4>页面控件（非字段类）</h4>
        <table class="spec-tb"><thead><tr><th>编号</th><th>控件</th><th>规则</th></tr></thead><tbody>
        ${controls.map(c => `<tr data-code="${c.code}"><td class="code">${c.code}</td><td>${esc(c.name)}</td><td>${c.rule}</td></tr>`).join('')}
        </tbody></table></div>`);
    }

    if (tab === 'rules') {
      const meta = fieldsOf(page.entity).filter(f => f.opt.note || f.opt.req || f.type === 'phone' || f.type === 'idcard');
      out.push(`<div class="spec-sec"><h4>字段级规则</h4>
        <table class="spec-tb"><thead><tr><th>编号</th><th>字段</th><th>规则说明</th></tr></thead><tbody>
        ${meta.map(f => `<tr data-code="${f.code}"><td class="code">${f.code}</td><td>${esc(f.label)}</td><td>${esc(f.opt.note || ruleText(f))}</td></tr>`).join('') || '<tr><td colspan="3" class="muted">见字段字典</td></tr>'}
        </tbody></table></div>`);
      if (s.rules && s.rules.length) out.push(`<div class="spec-sec"><h4>交互与业务规则</h4><ul class="spec-list">${s.rules.map(x => `<li>${x}</li>`).join('')}</ul></div>`);
    }

    if (tab === 'states') {
      if (s.states && s.states.length) {
        out.push(`<div class="spec-sec"><h4>状态流转（含触发动作、角色与条件）</h4>
          <table class="spec-tb"><thead><tr><th>当前状态</th><th>动作</th><th>目标状态</th><th>可办理角色</th><th>条件 / 校验</th></tr></thead><tbody>
          ${s.states.map(x => `<tr><td>${esc(x[0])}</td><td>${esc(x[1])}</td><td>${esc(x[2])}</td><td>${esc(x[3])}</td><td>${esc(x[4] || '—')}</td></tr>`).join('')}
          </tbody></table></div>`);
      } else out.push('<div class="muted">本页单据无独立状态机（台账类，维护即生效）。</div>');
    }

    if (tab === 'perm') {
      const roles = s.roles || defaultRoles(page);
      out.push(`<div class="spec-sec"><h4>可见角色与数据权限</h4>
        <table class="spec-tb"><thead><tr><th>角色</th><th>数据范围</th><th>操作权限</th></tr></thead><tbody>
        ${roles.map(r => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}
        </tbody></table></div>`);
      out.push(`<div class="spec-sec"><h4>权限实现口径</h4><ul class="spec-list">
        <li>功能权限：菜单与按钮级（<b>menu/action</b> 编码），复用一体化权限中心，无权限不渲染入口</li>
        <li>数据权限：<b>集团级 → 公司级 → 片区级 → 项目级</b>四级，查询统一拼接数据范围条件（org_code / area / project_code）</li>
        <li>成员公司之间数据互不可见；跨机构查询需「集团安办管理员」角色</li>
        <li>导出、批量导入、删除等管理类操作单独授权，操作留痕（操作日志 + 导出记录）</li>
        <li>敏感字段（身份证、手机号）列表与导出脱敏，详情页按权限解密展示</li></ul></div>`);
    }

    if (tab === 'list') {
      const fs = page.filters || [];
      out.push(`<div class="spec-sec"><h4>筛选条件与口径</h4>
        <table class="spec-tb"><thead><tr><th>编号</th><th>筛选条件</th><th>字段</th><th>口径</th></tr></thead><tbody>
        ${fs.map((f, i) => `<tr><td class="code">C${String(i + 1).padStart(2, '0')}</td><td>${esc(f.label)}</td><td class="code">${esc(f.k)}</td><td>${esc(f.tip || (f.type === 'date' ? '按自然日闭区间过滤' : '下拉枚举精确匹配；为空=不限'))}</td></tr>`).join('') || '<tr><td colspan="4" class="muted">无筛选条件</td></tr>'}
        </tbody></table></div>`);
      out.push(`<div class="spec-sec"><h4>默认排序与分页</h4><ul class="spec-list">
        <li>默认排序：<b>${page.defaultSort ? page.defaultSort.k + ' ' + (page.defaultSort.dir === 'desc' ? '倒序' : '正序') : '按创建时间倒序'}</b>，可点击表头切换升降序</li>
        <li>分页：默认每页 <b>${page.size || 10}</b> 条，可选 10 / 20 / 50；超出 5 万行的导出需缩小筛选范围</li>
        <li>统计口径：表头统计与列表同源，均受数据权限与筛选条件约束</li>
        <li>空态：显示空态占位与主操作按钮，不显示空白页</li></ul></div>`);
    }

    if (tab === 'edges') {
      const edges = s.edges || [
        ['空态', '无数据时展示空态插画 + 主操作按钮，不出现空白页'],
        ['异常态', '接口异常展示“加载失败，请重试”，保留已加载数据'],
        ['超时', '请求超时 10s 自动重试 1 次，仍失败给出行内提示'],
        ['并发', '提交时校验版本号，被他人修改时提示刷新后重试']
      ];
      out.push(`<div class="spec-sec"><h4>边界与异常处理</h4>
        <table class="spec-tb"><thead><tr><th>场景</th><th>处理规则</th></tr></thead><tbody>
        ${edges.map(e => `<tr><td>${esc(e[0])}</td><td>${esc(e[1])}</td></tr>`).join('')}
        </tbody></table></div>`);
    }

    if (tab === 'apis') {
      const apis = s.apis || defaultApis(page);
      out.push(`<div class="spec-sec"><h4>需对接的接口 / 外部系统</h4>
        <table class="spec-tb"><thead><tr><th>接口 / 系统</th><th>说明与数据口径</th></tr></thead><tbody>
        ${apis.map(a => `<tr><td class="code">${esc(a[0])}</td><td>${esc(a[1])}</td></tr>`).join('')}
        </tbody></table></div>`);
      out.push(`<div class="spec-sec"><h4>通用约定</h4><ul class="spec-list">
        <li>传输：HTTPS + RESTful + JSON；鉴权：OAuth 2.0，接口级权限 + 调用方白名单</li>
        <li>增量同步携带 <b>opType（新增/修改/删除）</b> 与 <b>timestamp</b>，同字段多次变更只输出最新值</li>
        <li>失败重试与熔断可配置，全部调用留日志，支持按批次对账</li>
        <li>数据入库前先入暂存区（staging），经业务核对后写主表并记数据变更日志</li></ul></div>`);
    }
    return out.join('');
  }

  function defaultRoles(page) {
    return [
      ['集团安办管理员', '集团级（全部机构/项目）', '查询 · 新增 · 编辑 · 删除 · 导出 · 督办 · 审批'],
      ['成员公司安全管理员', '公司级（本机构及下级）', '查询 · 新增 · 编辑 · 导出 · 审核'],
      ['片区安全负责人', '片区级（所辖片区项目）', '查询 · 抽查 · 督办'],
      ['项目安全员', '项目级（本人项目）', '查询 · 新增 · 提交 · 办理本人待办'],
      ['集团领导', '集团级', '查询 · 驾驶舱只读 · 督办'],
      ['系统管理员', '集团级（不含业务数据编辑）', '组织/用户/权限/字典/流程/日志配置']
    ];
  }
  function defaultApis(page) {
    const e = page.entity;
    const map = {
      personnel: [['GET /api/personnel/page', '分页查询人员档案，支持机构、项目、身份、在岗状态筛选'],
        ['POST /api/personnel', '新增/修改人员，身份证唯一校验'],
        ['SYNC 永地项管→本平台', '项目与人员主数据全量初始化 + 增量更新（唯一键：身份证号）']],
      inspection: [['GET /api/inspection/page', '检查单分页查询，按数据权限过滤'],
        ['POST /api/inspection', '新建检查单（含隐患明细批量提交）'],
        ['WF 一体化审批流', '审批/审核节点由流程引擎驱动，回写状态与审批记录'],
        ['AI 整改建议', '按隐患描述返回整改建议（AI建议，人工确认后写入，不入考核）']],
      hazardSource: [['GET /api/hazard-source/page', '危险源分页查询（三类）'],
        ['AI 危险源OCR', '上传台账/扫描件→返回结构化初稿+风险等级初判，人工确认后入库']]
    };
    return map[e] || [[`GET /api/${e}/page`, '分页查询（受数据权限与筛选条件约束）'],
      [`POST /api/${e}`, '新增/修改；提交前按字段规则校验'],
      ['SMS / MSG 一体化通道', '关键节点提醒（短信 + 系统消息），发送结果回写消息中心']];
  }

  /* ---------------- 图表（轻量 SVG / CSS） ---------------- */
  UI.barList = function (data, opt) {
    opt = opt || {};
    const max = Math.max(1, ...data.map(d => d.value));
    const tone = opt.tone || '';
    return data.map(d => `<div class="bar-line">
      <div class="bl-name" title="${esc(d.label)}">${esc(d.label)}</div>
      <div class="bl-track"><div class="bl-fill ${d.tone || tone}" style="width:${Math.round(d.value / max * 100)}%"></div></div>
      <div class="bl-val">${UI.money(d.value)}${opt.unit || ''}</div></div>`).join('');
  };

  UI.lineChart = function (series, opt) {
    opt = opt || {};
    const w = opt.w || 560, h = opt.h || 170, pad = 26;
    const labels = opt.labels || [];
    const max = Math.max(1, ...series.flatMap(s => s.data));
    const colors = ['var(--brand-blue)', 'var(--brand-green)', 'var(--brand-gold)'];
    const innerW = w - pad * 2, innerH = h - pad - 14;
    const px = (i, len) => pad + (len <= 1 ? 0 : innerW * i / (len - 1));
    const py = (v) => pad + innerH - innerH * v / max;
    let grid = '';
    for (let g = 0; g <= 4; g++) {
      const y = pad + innerH * g / 4;
      grid += `<line x1="${pad}" y1="${y}" x2="${w - pad}" y2="${y}" stroke="#EFF3F7" stroke-width="1"/>`;
    }
    const lines = series.map((s, si) => {
      const pts = s.data.map((v, i) => `${px(i, s.data.length)},${py(v)}`).join(' ');
      const area = `${pad},${pad + innerH} ${pts} ${px(s.data.length - 1, s.data.length)},${pad + innerH}`;
      return `<polyline points="${pts}" fill="none" stroke="${colors[si % 3]}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
        <polygon points="${area}" fill="${colors[si % 3]}" opacity=".07"/>`;
    }).join('');
    const xl = labels.map((l, i) => `<text x="${px(i, labels.length)}" y="${h - 4}" font-size="10" fill="#8B95A3" text-anchor="middle">${esc(l)}</text>`).join('');
    const legend = series.map((s, i) => `<span><i style="background:${colors[i % 3]}"></i>${esc(s.name)}</span>`).join('');
    return `<svg class="chart" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" style="height:${h}px">${grid}${lines}${xl}</svg>
      <div class="legend">${legend}</div>`;
  };

  UI.donut = function (data, opt) {
    opt = opt || {};
    const total = data.reduce((s, d) => s + d.value, 0) || 1;
    const colors = opt.colors || ['var(--brand-blue)', 'var(--brand-green)', 'var(--brand-gold)', 'var(--brand-blue-light)', '#CBD5E1'];
    const r = 54, cx = 70, cy = 70, sw = 18;
    let acc = 0;
    const arcs = data.map((d, i) => {
      const frac = d.value / total;
      const a0 = acc * Math.PI * 2 - Math.PI / 2;
      acc += frac;
      const a1 = acc * Math.PI * 2 - Math.PI / 2;
      const large = frac > 0.5 ? 1 : 0;
      const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
      const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
      if (frac === 0) return '';
      return `<path d="M ${x0} ${y0} A ${r} ${r} 0 ${large} 1 ${x1} ${y1}" fill="none" stroke="${colors[i % colors.length]}" stroke-width="${sw}" stroke-linecap="butt"/>`;
    }).join('');
    const legend = data.map((d, i) => `<div class="row tiny" style="justify-content:space-between;margin:4px 0">
      <span><i style="display:inline-block;width:8px;height:8px;border-radius:2px;background:${colors[i % colors.length]};margin-right:5px"></i>${esc(d.label)}</span>
      <b>${d.value}</b></div>`).join('');
    return `<div class="row" style="gap:14px;align-items:center">
      <svg width="140" height="140" viewBox="0 0 140 140">${arcs}
        <text x="70" y="66" text-anchor="middle" font-size="18" font-weight="600" fill="#242A31">${total}</text>
        <text x="70" y="84" text-anchor="middle" font-size="10" fill="#8B95A3">${esc(opt.centerLabel || '合计')}</text></svg>
      <div style="flex:1;min-width:120px">${legend}</div></div>`;
  };

  UI.steps = function (nodes, current) {
    return `<div class="steps">${nodes.map((n, i) => {
      const cls = i < current ? 'done' : i === current ? 'cur' : '';
      return `<div class="step ${cls}"><div class="s-dot">${i + 1}</div><div>${esc(n)}</div></div>`;
    }).join('')}</div>`;
  };

  UI.kv = function (pairs) {
    return `<div class="kv">${pairs.map(p => `<div class="kv-i"><div class="kv-k">${esc(p[0])}</div><div class="kv-v">${p[1]}</div></div>`).join('')}</div>`;
  };

  UI.detailModal = function (page, row) {
    const meta = fieldsOf(page.entity);
    const key = (ENTITIES[page.entity] || {}).key;
    const body = (page.detailRender ? page.detailRender(row, page) : '') +
      `<div class="form-sec" style="margin-top:6px">字段明细（编号对应「实现规则 → 字段清单」）</div>
      <div class="kv" style="margin-top:8px">${meta.map(f => `<div class="kv-i"><div class="kv-k">${esc(f.label)}${UI.spStatic(f.code)}</div><div class="kv-v">${UI.cell(row, f, page) === '—' ? '—' : UI.cell(row, f, page)}</div></div>`).join('')}</div>`;
    UI.modal({
      title: page.itemName ? page.itemName + '详情' : '详情',
      width: 'wide', body,
      footer: `<button class="btn" data-act="closeModal">关闭</button>
        ${page.rowActions && page.rowActions.some(a => a.key === 'edit') ? `<button class="btn primary" data-act="edit" data-key="${esc(row[key])}">编辑</button>` : ''}`,
      onMount(root) {
        const b = root.querySelector('[data-act="edit"]');
        if (b) b.onclick = () => { UI.closeModal(); UI.formModal({ page, row, onDone: UI._refresh }); };
      }
    });
  };

  global.UI = UI;
})(window);
