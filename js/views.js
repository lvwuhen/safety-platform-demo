/* =========================================================================
 * views.js —— 页面渲染与交互（通用列表页 + 自定义视图分发）
 * 统一在此处处理：筛选/排序/分页/新建/编辑/详情/导出/规格标注点击/角色数据范围
 * ========================================================================= */
(function (global) {
  'use strict';

  const VIEWS = {};
  const STATE = {};              // 每个页面的列表状态（筛选、排序、分页、页签）

  const scopeOf = (role) => {
    if (!role) return null;
    if (role.scope === '集团级') return null;
    if (role.scope === '公司级') return { org: role.org };
    if (role.scope === '片区级') return { area: role.org === 'JS' ? ['集美片区', '海沧片区'] : ['湖里片区'] };
    if (role.scope === '项目级') {
      const p = role.org === 'ST' ? ['XM-005'] : role.org === 'JS' ? ['XM-003', 'XM-004'] : ['XM-002'];
      return { projects: p };
    }
    return null;
  };

  function inScope(row, scope) {
    if (!scope) return true;
    if (scope.org) return row.orgCode === scope.org;
    if (scope.projects) return scope.projects.includes(row.projectCode);
    if (scope.area) {
      const proj = PROJECTS.find(p => p.code === row.projectCode);
      if (proj) return scope.area.includes(proj.area);
      return true;
    }
    return true;
  }

  function stateOf(page) {
    if (!STATE[page.id]) {
      STATE[page.id] = {
        filters: {}, keyword: '', sort: page.defaultSort || { k: 'createdAt', dir: 'desc' },
        page: 1, size: page.size || 10, tab: (page.tabs && page.tabs[0]) ? page.tabs[0].k : ''
      };
    }
    return STATE[page.id];
  }

  function queryPage(page, st) {
    const tab = (page.tabs || []).find(t => t.k === st.tab);
    const filters = Object.assign({}, st.filters, tab && tab.filter ? tab.filter : {});
    const role = APP.role();
    const scope = scopeOf(role);
    const base = {
      filters, keyword: st.keyword, sort: st.sort, page: st.page, size: st.size,
      predicate: (r) => (!page.predicate || page.predicate(r)) && inScope(r, scope)
    };
    return STORE.query(page.entity, base);
  }

  /* ---------------- 通用列表页 ---------------- */
  function renderList(page) {
    const st = stateOf(page);
    const res = queryPage(page, st);
    const el = document.getElementById('view');
    const acts = (page.actions || []).map((a, i) =>
      `<button class="btn ${a.primary ? 'primary' : ''}" data-act="${a.key}">${UI.esc(a.label)}${UI.spStatic('A' + String(i + 4).padStart(2, '0'))}</button>`).join('');
    const tabs = page.tabs ? `<div class="tabs">${page.tabs.map(t => {
      const c = STORE.count(page.entity, r => {
        if (page.predicate && !page.predicate(r)) return false;
        if (!t.filter) return true;
        return Object.keys(t.filter).every(k => {
          const v = t.filter[k];
          if (v === '' || v == null || v === '全部') return true;
          if (Array.isArray(v)) return !v.length || v.includes(r[k]);
          return String(r[k] == null ? '' : r[k]).indexOf(v) >= 0;
        });
      });
      return `<div class="tab ${st.tab === t.k ? 'on' : ''}" data-tab="${t.k}">${UI.esc(t.label)}<span class="cnt">${c}</span></div>`;
    }).join('')}</div>` : '';
    const kpis = page.kpis ? `<div class="grid g-4" style="margin-bottom:14px">${page.kpis().map(k =>
      `<div class="kpi ${k.tone === 'gold' ? 'gold' : ''}"><div class="k-label">${UI.esc(k.label)}</div>
        <div class="k-val">${UI.money(k.value)}${k.unit || ''}</div><div class="k-foot">${k.foot || ''}</div></div>`).join('')}</div>` : '';
    const notice = page.notice ? `<div class="notice">${page.notice}</div>` : '';
    el.innerHTML = `
      <div class="page-head">
        <div>
          <div class="page-title">${UI.esc(page.name)}${UI.sp(page.id + '-P', '查看本页实现规则')}</div>
          <div class="page-desc">${UI.esc(page.desc || '')}</div>
        </div>
        <div class="page-actions">${acts}<button class="btn" data-act="openSpec">实现规则</button></div>
      </div>
      ${notice}
      ${kpis}
      <div class="card">
        ${tabs}
        ${UI.filters(page, st)}
        ${UI.table(page, res.rows, st, res.total)}
        ${UI.pager(st, res.total)}
      </div>`;
    bind(page);
  }

  function bind(page) {
    const el = document.getElementById('view');
    const st = stateOf(page);
    const refresh = () => renderList(page);

    el.querySelectorAll('[data-tab]').forEach(t => t.onclick = () => { st.tab = t.dataset.tab; st.page = 1; refresh(); });
    el.querySelectorAll('[data-filter]').forEach(i => {
      const ev = i.tagName === 'SELECT' || i.type === 'date' || i.type === 'month' ? 'change' : 'input';
      i.addEventListener(ev, () => { st.filters[i.dataset.filter] = i.value; st.page = 1; if (ev === 'change') refresh(); });
    });
    const kw = el.querySelector('[data-kw]');
    if (kw) {
      let timer = null;
      kw.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => { st.keyword = kw.value; st.page = 1; refresh(); }, 260); });
    }
    const sizeSel = el.querySelector('[data-act="size"]');
    if (sizeSel) sizeSel.onchange = () => { st.size = Number(sizeSel.value); st.page = 1; refresh(); };

    el.querySelectorAll('[data-act]').forEach(b => {
      b.onclick = (e) => {
        const act = b.dataset.act, key = b.dataset.key;
        if (act === 'openSpec') { UI.openSpec(page); return; }
        if (act === 'sort') {
          st.sort = { k: key, dir: st.sort.k === key && st.sort.dir === 'desc' ? 'asc' : 'desc' };
          refresh(); return;
        }
        if (act === 'page') { st.page = Number(b.dataset.page); refresh(); return; }
        if (act === 'reset') { st.filters = {}; st.keyword = ''; st.page = 1; st.tab = (page.tabs && page.tabs[0]) ? page.tabs[0].k : ''; refresh(); UI.toast('筛选条件已重置'); return; }
        if (act === 'refresh') { refresh(); UI.toast('已按当前条件查询，共 ' + queryPage(page, st).total + ' 条'); return; }
        if (act === 'create') { openCreate(page, refresh); return; }
        if (act === 'detail') { const row = STORE.find(page.entity, key); if (row) detail(page, row, refresh); return; }
        if (act === 'edit') { const row = STORE.find(page.entity, key); if (row) UI.formModal({ page, row, onDone: refresh }); return; }
        if (act === 'remove' || act === 'toggle') {
          const row = STORE.find(page.entity, key);
          if (!row) return;
          UI.confirm(act === 'remove' ? '确认停用/删除' : '确认切换状态',
            '该操作会记入操作日志与数据变更日志；被业务引用的数据只能停用不能删除。',
            () => { UI.toast('操作已提交（原型演示）', 'ok'); }, '确认执行');
          return;
        }
        if (page.onAction) { page.onAction(act, key, refresh, page); return; }
        UI.toast('演示动作：' + b.textContent.trim() + '（导出/批量操作在真实环境中走异步任务并留痕）', 'ok');
      };
    });
  }

  function openCreate(page, refresh) {
    if (page.createView && CUSTOM[page.createView]) { CUSTOM[page.createView](page, refresh); return; }
    UI.formModal({ page, sections: page.formSections, onDone: refresh });
  }

  function detail(page, row, refresh) {
    if (page.detailView === 'inspection' && CUSTOM.inspectionDetail) { CUSTOM.inspectionDetail(page, row, refresh); return; }
    UI._refresh = refresh;
    UI.detailModal(page, row);
  }

  /* ---------------- 入口 ---------------- */
  VIEWS.render = function (page, params) {
    document.body.dataset.page = page.id;
    const st = stateOf(page);
    st.page = 1;
    if (page.type === 'custom') {
      const fn = CUSTOM[page.view];
      const el = document.getElementById('view');
      if (!fn) {
        el.innerHTML = `<div class="page-head"><div><div class="page-title">${UI.esc(page.name)}</div>
          <div class="page-desc">${UI.esc(page.desc || '')}</div></div>
          <div class="page-actions"><button class="btn" data-act="openSpec">实现规则</button></div></div>
          <div class="card"><div class="empty"><div class="e-ico">◌</div><div class="e-txt">该页面视图正在构建</div></div></div>`;
        el.querySelector('[data-act="openSpec"]').onclick = () => UI.openSpec(page);
        return;
      }
      fn(el, { page, state: st, params: params || {}, refresh: () => VIEWS.render(page, params) });
      return;
    }
    renderList(page);
  };

  VIEWS.state = stateOf;
  VIEWS.scopeOf = scopeOf;
  VIEWS.inScope = inScope;
  global.VIEWS = VIEWS;
  global.CUSTOM = global.CUSTOM || {};
})(window);
