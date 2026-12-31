/* =========================================================================
 * app.js —— 应用外壳：侧边导航、路由、角色切换、标注开关、全局事件
 * ========================================================================= */
(function (global) {
  'use strict';

  const APP = {};
  const LS_ROLE = 'gsp_role_v1';

  function currentRoleCode() {
    try { return localStorage.getItem(LS_ROLE) || 'group_admin'; } catch (e) { return 'group_admin'; }
  }
  APP.role = function () { return ROLES.find(r => r.code === currentRoleCode()) || ROLES[0]; };

  /* ---------------- 导航 ---------------- */
  function buildNav() {
    const nav = document.getElementById('nav');
    const html = GROUPS.filter(g => !g.hidden).map(g => {
      const pages = PAGES.filter(p => p.group === g.id);
      if (!pages.length) return '';
      const open = pages.some(p => p.id === (APP.pageId || 'workbench'));
      return `<div class="nav-group ${open ? 'open' : ''}" data-group="${g.id}">
        <div class="nav-group-title"><span class="ico">${g.icon}</span><span>${g.name}</span>
          <span class="arrow">▸</span></div>
        <div class="nav-children">
          ${pages.map(p => `<div class="nav-item ${p.id === APP.pageId ? 'active' : ''}" data-nav="${p.id}" title="${p.name}">
            <span>${p.name}</span>${p.id === 'workbench' ? '<span class="dot" data-badge="todo"></span>' : ''}</div>`).join('')}
        </div></div>`;
    }).join('');
    nav.innerHTML = html;
    nav.querySelectorAll('.nav-group-title').forEach(t => t.onclick = () => t.parentElement.classList.toggle('open'));
    nav.querySelectorAll('[data-nav]').forEach(i => i.onclick = () => { location.hash = '#/' + i.dataset.nav; });
    // 待办角标
    const badge = nav.querySelector('[data-badge="todo"]');
    if (badge) {
      const n = STORE.count('inspection', r => ['待审批', '待整改', '待整改审核', '待复核'].includes(r.status)) + STORE.count('deployTask', r => r.status === '进行中');
      badge.textContent = Math.min(99, n);
    }
    const active = nav.querySelector('.nav-item.active');
    if (active) active.scrollIntoView({ block: 'nearest' });
  }

  function buildRoleSelect() {
    const sel = document.getElementById('roleSelect');
    sel.innerHTML = ROLES.map(r => `<option value="${r.code}" ${r.code === currentRoleCode() ? 'selected' : ''}>${r.name}</option>`).join('');
    sel.onchange = () => {
      try { localStorage.setItem(LS_ROLE, sel.value); } catch (e) { }
      const r = APP.role();
      document.getElementById('userAvatar').textContent = r.user.slice(0, 1);
      document.getElementById('userMeta').innerHTML = `<b>${r.user}</b>${r.scope} · ${orgName(r.org)}`;
      UI.toast('已切换为「' + r.name + '」，列表数据范围随之收敛', 'ok');
      render();
    };
    const r = APP.role();
    document.getElementById('userAvatar').textContent = r.user.slice(0, 1);
    document.getElementById('userMeta').innerHTML = `<b>${r.user}</b>${r.scope} · ${orgName(r.org)}`;
  }

  function buildFoot() {
    document.getElementById('sidebarFoot').innerHTML = `
      <div>原型即规格 · V1.0</div>
      <div style="margin-top:4px;display:flex;gap:8px">
        <a data-act="resetDemo" style="color:#1D7ABF;cursor:pointer">重置演示数据</a>
        <a data-act="coverage" style="color:#1D7ABF;cursor:pointer">覆盖对照表</a>
      </div>`;
    document.getElementById('sidebarFoot').querySelector('[data-act="resetDemo"]').onclick = () => {
      UI.confirm('重置演示数据', '将清空本机 localStorage 中保存的演示改动，恢复到初始种子数据（不影响交付文件）。', () => {
        STORE.reset(); buildNav(); render(); UI.toast('演示数据已重置', 'ok');
      }, '确认重置');
    };
    document.getElementById('sidebarFoot').querySelector('[data-act="coverage"]').onclick = () => { location.hash = '#/coverage'; };
  }

  /* ---------------- 路由 ---------------- */
  function parseHash() {
    const h = (location.hash || '').replace(/^#\/?/, '');
    if (!h) return { id: 'workbench', params: {} };
    const parts = h.split('/');
    return { id: parts[0] || 'workbench', params: { sub: parts[1] || '' } };
  }

  function render() {
    const { id, params } = parseHash();
    let page = PAGES.find(p => p.id === id);
    if (!page) {
      const el = document.getElementById('view');
      el.innerHTML = `<div class="page-head"><div><div class="page-title">页面未找到</div>
        <div class="page-desc">路由 <code>#/${UI.esc(id)}</code> 不存在。本原型所有页面均可从左侧导航进入，不存在死链。</div></div></div>
        <div class="card"><div class="empty"><div class="e-ico">◌</div><div class="e-txt">请从左侧导航选择页面</div>
        <button class="btn primary" onclick="location.hash='#/workbench'">返回工作台</button></div></div>`;
      return;
    }
    APP.pageId = page.id;
    document.getElementById('crumb').innerHTML =
      `<span>${(GROUPS.find(g => g.id === page.group) || {}).name || ''}</span><span>/</span><b>${page.name}</b>
       <span class="tag blue" style="margin-left:6px">${APP.role().scope}数据范围</span>`;
    document.title = page.name + ' · 集团安全生产管理平台原型';
    document.querySelectorAll('.nav-item').forEach(i => i.classList.toggle('active', i.dataset.nav === page.id));
    document.querySelectorAll('.nav-group').forEach(g => {
      if (g.querySelector('.nav-item.active')) g.classList.add('open');
    });
    document.getElementById('view').scrollTop = 0;
    window.scrollTo(0, 0);
    VIEWS.render(page, params);
  }

  /* ---------------- 全局事件 ---------------- */
  function bindGlobal() {
    document.getElementById('collapseBtn').onclick = () => document.getElementById('appShell').classList.toggle('collapsed');
    document.getElementById('mobileEntry').onclick = () => { location.hash = '#/mobile'; };

    const sw = document.getElementById('specSwitch');
    if (localStorage.getItem('gsp_spec_on') === '1') { document.body.classList.add('spec-on'); sw.classList.add('on'); }
    sw.onclick = () => {
      const on = !document.body.classList.contains('spec-on');
      document.body.classList.toggle('spec-on', on);
      sw.classList.toggle('on', on);
      try { localStorage.setItem('gsp_spec_on', on ? '1' : '0'); } catch (e) { }
      UI.toast(on ? '标注已开启：点击控件旁编号查看实现规则' : '标注已关闭', on ? 'ok' : '');
    };

    document.getElementById('specClose').onclick = UI.closeSpec;
    document.getElementById('specMask').onclick = UI.closeSpec;
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { UI.closeSpec(); UI.closeModal(); } });

    // 点击标注徽标 → 定位规则
    document.addEventListener('click', (e) => {
      const sp = e.target.closest('.sp');
      if (sp) {
        e.stopPropagation(); e.preventDefault();
        const page = PAGES.find(p => p.id === APP.pageId);
        const code = sp.dataset.spec;
        if (!page) return;
        const isField = /^F\d+$/.test(code);
        const isCtrl = /^C\d+$/.test(code) || /^A\d+$/.test(code);
        UI.openSpec(page, isField ? 'fields' : isCtrl ? 'fields' : 'overview', code);
        return;
      }
      const maskClick = e.target.closest('[data-act="closeModal"]');
      if (maskClick) UI.closeModal();
    });

    document.getElementById('navSearch').addEventListener('input', (e) => {
      const kw = e.target.value.trim();
      document.querySelectorAll('.nav-item').forEach(i => {
        const hit = !kw || i.textContent.indexOf(kw) >= 0;
        i.style.display = hit ? '' : 'none';
      });
      if (kw) document.querySelectorAll('.nav-group').forEach(g => {
        if ([...g.querySelectorAll('.nav-item')].some(i => i.style.display !== 'none')) g.classList.add('open');
      });
    });

    window.addEventListener('hashchange', render);
  }

  /* ---------------- 启动 ---------------- */
  function boot() {
    STORE.init();
    buildRoleSelect();
    buildFoot();
    if (!location.hash) location.hash = '#/workbench';
    buildNav();
    bindGlobal();
    render();
    STORE.on(() => { buildNav(); });
  }

  global.APP = APP;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(window);
