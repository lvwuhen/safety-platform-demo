/* =========================================================================
 * custom-b.js —— 自定义视图（驾驶舱 / 报表 / 检查单闭环 / 有限空间办理 / 学习中心 / 字典 / 约定 / 覆盖表）
 * ========================================================================= */
(function (global) {
  'use strict';
  const CUSTOM = global.CUSTOM;
  const t = (x) => UI.esc(x);
  const P = (id) => PAGES.find(p => p.id === id);

  function head(page, actions) {
    return `<div class="page-head"><div><div class="page-title">${t(page.name)}${UI.sp(page.id + '-P')}</div>
      <div class="page-desc">${t(page.desc || '')}</div></div>
      <div class="page-actions">${actions || ''}<button class="btn" data-act="openSpec">实现规则</button></div></div>`;
  }
  function bindSpec(el, page) {
    const b = el.querySelector('[data-act="openSpec"]'); if (b) b.onclick = () => UI.openSpec(page);
  }
  function table(headers, rows, opt) {
    opt = opt || {};
    return `<div class="table-wrap"><table class="tb"><thead><tr>${headers.map(h => `<th class="${h.w ? 'nowrap' : ''}">${t(h.t)}${h.sp ? UI.spStatic(h.sp) : ''}</th>`).join('')}</tr></thead>
      <tbody>${rows.length ? rows.map(r => `<tr>${r.map((c, i) => `<td class="${headers[i] && headers[i].w ? 'nowrap' : ''}">${c}</td>`).join('')}</tr>`).join('')
        : `<tr><td colspan="${headers.length}"><div class="empty"><div class="e-ico">◌</div><div class="e-txt">${t(opt.empty || '暂无数据')}</div></div></td></tr>`}</tbody></table></div>`;
  }

  /* ==================== 领导驾驶舱 ==================== */
  CUSTOM.dashboard = function (el, ctx) {
    const page = ctx.page;
    const role = APP.role();
    const scope = VIEWS.scopeOf(role);
    const scopeRow = (r) => VIEWS.inScope(r, scope);
    const ins = STORE.all('inspection').filter(scopeRow);
    const hz = STORE.all('hazardSource').filter(scopeRow);
    const per = STORE.all('personnel').filter(scopeRow);
    const closed = ins.filter(i => i.status === '已归档').length;
    const overdue = ins.filter(i => i.status !== '已归档' && i.deadline < '2026-12-31').length;
    const risk = {};
    hz.forEach(h => { risk[h.riskLevel] = (risk[h.riskLevel] || 0) + 1; });
    const months = ['7月', '8月', '9月', '10月', '11月', '12月'];
    const checkSeries = months.map((m, i) => 40 + ((i * 17) % 30) + ins.length % 12);
    const rectSeries = months.map((m, i) => 26 + ((i * 13) % 24));
    const orgBars = Object.keys(STORE.groupCount('inspection', 'orgCode')).map(k => ({ label: orgName(k), value: STORE.count('inspection', r => r.orgCode === k) }));
    const four = STORE.groupCount('personnel', 'personLevel');
    const hot = ins.filter(i => i.status !== '已归档' && (i.maxLevel === '重大安全隐患' || i.maxLevel === '较大安全隐患')).slice(0, 6);

    /* ---- 16.1 风险地图：区域 → 项目 → 风险点 三级下钻 + 就近调用救援资源 ---- */
    const st = ctx.state; st.mp = st.mp || { area: '', proj: '' };
    const AREA_C = { '思明片区': [118.10, 24.46], '湖里片区': [118.17, 24.52], '集美片区': [118.08, 24.60], '海沧片区': [118.00, 24.50] };
    const areAll = Object.keys(AREA_C);
    const toXY = (ll) => [((ll[0] - 117.94) / 0.28) * 92 + 4, ((24.64 - ll[1]) / 0.24) * 62 + 6];
    const distKm = (a, b) => {
      const R = 6371, dLat = (b[1] - a[1]) * Math.PI / 180, dLng = (b[0] - a[0]) * Math.PI / 180;
      const s = Math.pow(Math.sin(dLat / 2), 2) + Math.cos(a[1] * Math.PI / 180) * Math.cos(b[1] * Math.PI / 180) * Math.pow(Math.sin(dLng / 2), 2);
      return 2 * R * Math.asin(Math.sqrt(s));
    };
    const coordOf = (code) => { const p = PROJECTS.find(x => x.code === code); return p ? [p.lng, p.lat] : [118.08, 24.50]; };
    const RANK = { '一级': 4, '二级': 3, '三级': 2, '四级': 1 };
    const hzOf = (code) => hz.filter(h => h.projectCode === code);
    const openOf = (code) => ins.filter(i => i.projectCode === code && i.status !== '已归档').length;
    const siteOf = (code) => STORE.count('emergencySite', r => r.projectCode === code);
    const projRank = (code) => hzOf(code).reduce((m, h) => Math.max(m, RANK[h.riskLevel] || 0), 0);
    const colorOf = (rk) => rk >= 4 ? '#D64545' : rk === 3 ? '#D98A00' : rk === 2 ? '#3596D2' : '#8B95A3';
    const rankTag = (rk) => `<span class="tag ${rk >= 4 ? 'red' : rk === 3 ? 'orange' : 'blue'}">${rk >= 4 ? '一级' : rk === 3 ? '二级' : rk === 2 ? '三级' : '四级及以下'}</span>`;
    const areaRank = (a) => PROJECTS.filter(p => p.area === a).reduce((m, p) => Math.max(m, projRank(p.code)), 0);
    const nearestRes = (p) => {
      const base = [p.lng, p.lat]; const out = [];
      STORE.all('emergencyForce').filter(f => f.status !== '停用').forEach(f => {
        const ll = AREA_C[f.area] || [118.08, 24.50];
        out.push({ type: '救援力量', name: f.name, code: f.forceCode, ll, km: distKm(base, ll), extra: f.personCount + ' 人 · ' + f.leader });
      });
      STORE.all('emergencyDevice').forEach(d => {
        const ll = coordOf(d.projectCode);
        out.push({ type: '救援设备', name: d.name + ' ' + d.model, code: d.deviceCode, ll, km: distKm(base, ll), extra: d.count + ' 台 · ' + d.status });
      });
      STORE.all('emergencyGoods').forEach(g => {
        const ll = coordOf(g.projectCode);
        out.push({ type: '救援物资', name: g.name, code: g.goodsCode, ll, km: distKm(base, ll), extra: g.quantity + g.unit + ' · 到 ' + g.expireDate });
      });
      return out.sort((a, b) => a.km - b.km);
    };

    const mapBlock = () => {
      const lv = st.mp.proj ? 2 : (st.mp.area ? 1 : 0);
      const selArea = st.mp.area;
      const selProj = st.mp.proj ? PROJECTS.find(p => p.code === st.mp.proj) : null;
      let marks = '';
      if (lv === 0) {
        areAll.forEach(a => {
          const [x, y] = toXY(AREA_C[a]);
          const cnt = PROJECTS.filter(p => p.area === a).length;
          marks += `<g data-maparea="${t(a)}" style="cursor:pointer">
            <circle cx="${x}" cy="${y}" r="11" fill="${colorOf(areaRank(a))}" opacity="0.14"></circle>
            <circle cx="${x}" cy="${y}" r="5.2" fill="${colorOf(areaRank(a))}"></circle>
            <text x="${x}" y="${y + 12.6}" text-anchor="middle" font-size="3.4" fill="#242A31">${t(a)}</text>
            <text x="${x}" y="${y + 17}" text-anchor="middle" font-size="2.9" fill="#5A6673">${cnt} 个项目</text></g>`;
        });
      } else if (lv === 1) {
        const [cx, cy] = toXY(AREA_C[selArea]);
        marks += `<ellipse cx="${cx}" cy="${cy}" rx="21" ry="15" fill="${colorOf(areaRank(selArea))}" opacity="0.10" stroke="${colorOf(areaRank(selArea))}" stroke-dasharray="2 2" stroke-width="0.4"></ellipse>`;
        PROJECTS.filter(p => p.area === selArea).forEach(p => {
          const [x, y] = toXY([p.lng, p.lat]);
          const r = 2.4 + Math.min(3.4, openOf(p.code) * 0.2);
          marks += `<g data-mapproj="${p.code}" style="cursor:pointer">
            <circle cx="${x}" cy="${y}" r="${(r + 2.4).toFixed(1)}" fill="${colorOf(projRank(p.code))}" opacity="0.18"></circle>
            <circle cx="${x}" cy="${y}" r="${r.toFixed(1)}" fill="${colorOf(projRank(p.code))}"></circle>
            <text x="${x}" y="${(y - r - 1.6).toFixed(1)}" text-anchor="middle" font-size="2.8" fill="#242A31">${t(p.name.slice(0, 9))}</text></g>`;
        });
      } else {
        const p = selProj; const [x, y] = toXY([p.lng, p.lat]);
        const spots = hzOf(p.code).slice(0, 6);
        marks += `<circle cx="${x}" cy="${y}" r="4.2" fill="#1F6FB2"></circle>`;
        spots.forEach((h, i) => {
          const ang = (Math.PI * 2 / Math.max(1, spots.length)) * i;
          const sx = x + Math.cos(ang) * 10, sy = y + Math.sin(ang) * 8;
          marks += `<line x1="${x}" y1="${y}" x2="${sx.toFixed(1)}" y2="${sy.toFixed(1)}" stroke="#B9C4CF" stroke-width="0.3"></line>
            <circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="2.1" fill="${colorOf(RANK[h.riskLevel] || 0)}"><title>${t(h.name)} · ${t(h.riskLevel)}</title></circle>`;
        });
        nearestRes(p).slice(0, 3).forEach(n => {
          const [rx, ry] = toXY(n.ll);
          marks += `<line x1="${x}" y1="${y}" x2="${rx.toFixed(1)}" y2="${ry.toFixed(1)}" stroke="#D98A00" stroke-width="0.35" stroke-dasharray="1.4 1.4"></line>
            <circle cx="${rx.toFixed(1)}" cy="${ry.toFixed(1)}" r="1.9" fill="#D98A00"><title>${t(n.name)} · ${n.km.toFixed(1)} km</title></circle>`;
        });
        marks += `<text x="${x}" y="${(y - 6.2).toFixed(1)}" text-anchor="middle" font-size="3" fill="#1F6FB2">${t(p.name.slice(0, 10))}</text>`;
      }
      const svg = `<svg viewBox="0 0 100 74" style="width:100%;height:300px;background:#F5F7F9;border:1px solid #E5EAF0;border-radius:8px">
        ${[16, 32, 48, 64].map(yy => `<line x1="2" y1="${yy}" x2="98" y2="${yy}" stroke="#E9EEF3" stroke-width="0.3"></line>`).join('')}
        ${[20, 40, 60, 80].map(xx => `<line x1="${xx}" y1="2" x2="${xx}" y2="72" stroke="#E9EEF3" stroke-width="0.3"></line>`).join('')}
        <text x="3.5" y="8" font-size="2.8" fill="#8B95A3">厦门市 · 示意坐标（118.0°E–118.2°E / 24.4°N–24.6°N）</text>
        ${marks}</svg>`;

      const crumb = `<div class="tiny" style="margin:0 0 8px">
        <a class="cell-link" data-mapback="0">厦门市</a>
        ${selArea ? ` / <a class="cell-link" data-mapback="1">${t(selArea)}</a>` : ''}
        ${selProj ? ` / <span class="cell-strong">${t(selProj.name)}</span>` : ''}
        <span class="muted"> · 色阶按最高风险等级（红=一级 / 橙=二级 / 蓝=三级 / 灰=四级）</span></div>`;

      let sideHead, sideRows;
      if (lv === 0) {
        sideHead = [{ t: '片区' }, { t: '项目' }, { t: '危险源' }, { t: '未闭环' }, { t: '最高风险' }, { t: '操作', w: 1 }];
        sideRows = areAll.map(a => {
          const ps = PROJECTS.filter(p => p.area === a);
          return [t(a), ps.length + ' 个', ps.reduce((s, p) => s + hzOf(p.code).length, 0),
            ps.reduce((s, p) => s + openOf(p.code), 0), rankTag(areaRank(a)),
          `<a class="btn sm" data-maparea="${t(a)}">下钻</a>`];
        });
      } else if (lv === 1) {
        sideHead = [{ t: '项目' }, { t: '类型' }, { t: '危险源' }, { t: '未闭环' }, { t: '重点部位' }, { t: '操作', w: 1 }];
        sideRows = PROJECTS.filter(p => p.area === selArea).map(p => [t(p.name), t(p.type), hzOf(p.code).length, openOf(p.code), siteOf(p.code),
          `<a class="btn sm primary" data-mapproj="${p.code}">下钻</a>`]);
      } else {
        const near = nearestRes(selProj).slice(0, 5);
        sideHead = [{ t: '就近救援资源' }, { t: '类别' }, { t: '详情' }, { t: '距离' }, { t: '操作', w: 1 }];
        sideRows = near.map(n => [`<span class="cell-strong">${t(n.name)}</span>`, `<span class="tag gold">${t(n.type)}</span>`, t(n.extra),
          `<b>${n.km.toFixed(1)}</b> km`, `<a class="btn sm" data-call="${t(n.code)}" data-callname="${t(n.name)}" data-callkm="${n.km.toFixed(1)}">调用</a>`]);
      }

      return `<div class="card" style="margin-bottom:14px">
        <div class="card-head"><div class="card-title">风险地图 <small>区域 → 项目 → 风险点 三级下钻</small></div>
          <span class="tiny muted">点片区下钻到项目，点项目查看风险点与就近可调用资源</span></div>
        <div class="card-pad">
          ${crumb}
          <div style="display:grid;grid-template-columns:1.15fr 1fr;gap:14px;align-items:start">
            <div>${svg}</div>
            <div>${table(sideHead, sideRows, { empty: '当前层级暂无数据' })}</div>
          </div>
        </div></div>`;
    };

    el.innerHTML = `
      ${head(page, `<select class="select" data-org><option value="">全部机构（集团）</option>
          ${ORGS.filter(o => o.type === '成员公司').map(o => `<option value="${o.code}" ${role.org === o.code ? 'selected' : ''}>${t(o.name)}</option>`).join('')}</select>
        <div class="seg" data-period><button class="on">本月</button><button>本季</button><button>本年</button></div>
        <button class="btn primary" data-act="supervise">发起督办</button>`)}
      <div class="notice">数据时间：<b>2026-12-31 06:00</b>（T+1 汇总）· 当前数据范围：<b>${t(role.scope)}</b> · 点击任意指标卡或图表可下钻：机构 → 项目 → 风险点</div>
      <div class="grid g-5" style="margin-bottom:14px">
        <div class="kpi clickable" data-drill="person"><div class="k-label">在册人员</div><div class="k-val">${per.length}<small>人</small></div><div class="k-foot">四类 ${per.filter(p => p.personType === '四类人员').length} · 一线 ${per.filter(p => p.personType === '一线人员').length}</div></div>
        <div class="kpi clickable" data-drill="hazard"><div class="k-label">危险源</div><div class="k-val">${hz.length}<small>处</small></div><div class="k-foot">一级 ${risk['一级'] || 0} · 二级 ${risk['二级'] || 0}</div></div>
        <div class="kpi clickable" data-drill="inspection"><div class="k-label">检查单</div><div class="k-val">${ins.length}<small>张</small></div><div class="k-foot">发现隐患 ${ins.reduce((s, i) => s + i.hazardCount, 0)} 条</div></div>
        <div class="kpi clickable" data-drill="closed"><div class="k-label">整改闭环率</div><div class="k-val">${Math.round(closed / Math.max(1, ins.length) * 100)}<small>%</small></div><div class="k-foot">已归档 ${closed} 张</div></div>
        <div class="kpi gold clickable" data-drill="overdue"><div class="k-label">超期未闭环</div><div class="k-val" style="color:var(--danger)">${overdue}<small>项</small></div><div class="k-foot">已自动推送预警</div></div>
      </div>
      <div class="grid g-3" style="margin-bottom:14px">
        <div class="card"><div class="card-head"><div class="card-title">危险源风险分级</div><span class="tiny muted">点击扇区下钻</span></div>
          <div class="card-pad">${UI.donut(['一级', '二级', '三级', '四级'].map(l => ({ label: l, value: risk[l] || 0 })),
      { centerLabel: '危险源', colors: ['#D64545', '#D98A00', '#3596D2', '#8B95A3'] })}</div></div>
        <div class="card"><div class="card-head"><div class="card-title">检查与整改趋势 <small>近 6 个月</small></div></div>
          <div class="card-pad">${UI.lineChart([{ name: '检查单', data: checkSeries }, { name: '整改完成', data: rectSeries }], { labels: months })}</div></div>
        <div class="card"><div class="card-head"><div class="card-title">四类人员与一线人员</div></div>
          <div class="card-pad">
            ${UI.barList(['A类', 'B类', 'C类', 'D类', '建筑一线', '生产一线'].map(l => ({ label: l, value: four[l] || 0, tone: l.indexOf('一线') >= 0 ? 'au' : '' })), { unit: ' 人' })}
          </div></div>
      </div>
      <div class="grid g-2" style="margin-bottom:14px">
        <div class="card"><div class="card-head"><div class="card-title">各机构检查单量 <small>可下钻到项目</small></div></div>
          <div class="card-pad">${UI.barList(orgBars)}</div></div>
        <div class="card"><div class="card-head"><div class="card-title">应急资源一本账</div><span class="tag gold">汛期重点</span></div>
          <div class="card-pad">
            <div class="grid g-2">
              <div class="kpi"><div class="k-label">重点关注部位</div><div class="k-val">${STORE.count('emergencySite')}<small>处</small></div><div class="k-foot">汛前核查率 82%</div></div>
              <div class="kpi"><div class="k-label">救援力量</div><div class="k-val">${STORE.sum('emergencyForce', 'personCount')}<small>人</small></div><div class="k-foot">${STORE.count('emergencyForce')} 支队伍</div></div>
              <div class="kpi"><div class="k-label">救援设备</div><div class="k-val">${STORE.sum('emergencyDevice', 'count')}<small>台</small></div><div class="k-foot">待维修 ${STORE.count('emergencyDevice', r => r.status === '待维修')}</div></div>
              <div class="kpi gold"><div class="k-label">救援物资</div><div class="k-val">${STORE.sum('emergencyGoods', 'quantity')}<small>件</small></div><div class="k-foot">临期 30 天内提醒</div></div>
            </div>
          </div></div>
      </div>
      ${mapBlock()}
      <div class="card">
        <div class="card-head"><div class="card-title">重点风险点与督办 <small>重大/较大隐患未闭环</small></div>
          <span class="tiny muted">可从风险点直接发起督办，跟踪到办结</span></div>
        ${table([{ t: '检查单' }, { t: '项目' }, { t: '最高等级' }, { t: '整改期限' }, { t: '状态' }, { t: '操作', w: 1 }],
      hot.map(r => [`<span class="cell-link" data-go="inspection-mine">${t(r.checkCode)}</span>`, t(projectName(r.projectCode)),
        UI.enumTag('hazardLevel', r.maxLevel), r.deadline, UI.enumTag('inspectionStatus', r.status),
        `<a class="btn sm primary" data-sup="${t(r.checkCode)}">督办</a>`]), { empty: '本机构暂无未闭环的重大隐患，状态良好' })}
      </div>`;
    bindSpec(el, page);
    el.querySelectorAll('[data-maparea]').forEach(b => b.onclick = () => { st.mp = { area: b.dataset.maparea, proj: '' }; CUSTOM.dashboard(el, ctx); });
    el.querySelectorAll('[data-mapproj]').forEach(b => b.onclick = () => { st.mp = { area: st.mp.area, proj: b.dataset.mapproj }; CUSTOM.dashboard(el, ctx); });
    el.querySelectorAll('[data-mapback]').forEach(b => b.onclick = () => {
      st.mp = (+b.dataset.mapback) === 0 ? { area: '', proj: '' } : { area: st.mp.area, proj: '' };
      CUSTOM.dashboard(el, ctx);
    });
    el.querySelectorAll('[data-call]').forEach(b => b.onclick = () => {
      const nm = b.dataset.callname, km = b.dataset.callkm;
      UI.modal({
        title: '就近调用救援资源', width: 'narrow',
        body: `<div class="form-grid" style="grid-template-columns:1fr">
          <div class="form-item"><label>调用对象</label><div class="readonly-val">${t(nm)}（距「${t(((PROJECTS.find(p => p.code === st.mp.proj) || {}).name) || '所选项目')}」约 ${t(km)} km）</div></div>
          <div class="form-item"><label>调用事由<span class="req">*</span></label><textarea class="textarea" id="callWhy">汛期现场应急处置，需立即支援排水与照明。</textarea></div>
          <div class="form-item"><label>到位时限<span class="req">*</span></label><input class="input" type="datetime-local" id="callTime" value="2026-12-31T14:00" /></div>
          <div class="form-item"><label>通知方式</label><div class="readonly-val">短信 + 系统消息（队长与机构安全管理员）</div></div></div>`,
        footer: `<button class="btn" data-act="closeModal">取消</button><button class="btn primary" data-act="ok">确认调用</button>`,
        onMount(root) {
          root.querySelector('[data-act="ok"]').onclick = () => {
            UI.closeModal();
            UI.toast('调用指令已下发：' + nm + '，已按到位时限推送队长与机构安全管理员', 'ok');
          };
        }
      });
    });
    el.querySelectorAll('[data-drill]').forEach(b => b.onclick = () => {
      const k = b.dataset.drill;
      const map = { person: 'personnel-four', hazard: 'hazard-prod', inspection: 'inspection-query', closed: 'inspection-query', overdue: 'inspection-query' };
      UI.toast('下钻：' + b.querySelector('.k-label').textContent + '（面包屑已回显，可逐级返回）');
      location.hash = '#/' + map[k];
    });
    el.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { location.hash = '#/' + b.dataset.go; });
    el.querySelectorAll('[data-sup]').forEach(b => b.onclick = () => {
      const code = b.dataset.sup;
      UI.modal({
        title: '发起督办', width: 'narrow',
        body: `<div class="form-grid" style="grid-template-columns:1fr">
          <div class="form-item"><label>督办对象</label><div class="readonly-val">${t(code)} 整改责任单位</div></div>
          <div class="form-item"><label>督办要求<span class="req">*</span>${UI.spStatic('C04')}</label><textarea class="textarea" id="supReq">3 日内完成整改并上传佐证材料，逾期升级至成员公司负责人。</textarea></div>
          <div class="form-item"><label>办结时限<span class="req">*</span></label><input class="input" type="date" id="supDate" value="2027-01-03" /></div>
          <div class="form-item"><label>接收人</label><div class="readonly-val">整改责任人 + 机构安全管理员（短信 + 系统消息）</div></div></div>`,
        footer: `<button class="btn" data-act="closeModal">取消</button><button class="btn primary" data-act="ok">发起督办</button>`,
        onMount(root) {
          root.querySelector('[data-act="ok"]').onclick = () => {
            STORE.insert('deployTask', {
              taskCode: STORE.nextCode('deployTask', 'BS', 3), title: '督办：' + code + ' 隐患整改',
              taskType: '整改任务', execRole: '项目负责人', projectScope: '全部项目', cycleType: '每日',
              dateRange: '2026-12-31 ~ ' + root.querySelector('#supDate').value,
              content: root.querySelector('#supReq').value, progress: 0, status: '进行中',
              publisher: APP.role().user, escalate: '正常', createdAt: '2026-12-31 10:40'
            });
            UI.closeModal(); UI.toast('督办已发起，已推送责任人并进入“我接收的任务”', 'ok');
          };
        }
      });
    });
  };

  /* ==================== 报表与导出 ==================== */
  CUSTOM.reports = function (el, ctx) {
    const page = ctx.page;
    const list = [
      ['隐患排查治理检查单', 'inspection-mine', '检查单号、检查主题、机构、项目、检查类型、检查日期、隐患数、最高等级、状态'],
      ['隐患明细', 'inspection-query', '检查单号、隐患编号、等级、描述、整改责任人、整改期限、闭环状态'],
      ['整改反馈单', 'inspection-query', '检查单号、隐患编号、整改措施、反馈时间、审核人、审核意见'],
      ['履职报表', 'duty-stat', '履职人、机构、事项类别、日期、定位、有效天数、达标状态'],
      ['抽查一览表', 'duty-sample', '抽查对象、身份、各履职类型次数、合计、达标状态'],
      ['四类人员花名册', 'personnel-four', '人员编号、姓名、身份、分类、机构、项目、手机（脱敏）、履职达标'],
      ['一线人员花名册', 'personnel-prod', '人员编号、姓名、工种、进/离场、是否特种作业、证书有效期、超龄标记'],
      ['危险源清单', 'hazard-prod', '危险源编号、名称、类别、等级、事故类型、责任人、检查频次'],
      ['储备地危险源清单', 'hazard-reserve', '编号、名称、看护方式、权属单位、巡查周期、责任人'],
      ['相关方台账', 'party-list', '相关方名称、类型、服务对象、作业内容、人数、负责人、状态'],
      ['防台防汛重点部位', 'emergency-site', '部位名称、项目、片区、关注等级、风险、防范措施、责任人、电话'],
      ['应急救援力量与设备', 'emergency-force', '队伍名称、类型、人数、队长、电话；设备名称、型号、数量、存放部位'],
      ['工作部署执行表', 'deploy-query', '任务编号、名称、类型、执行角色、起止、进度、状态、升级情况'],
      ['项目清单', 'system-project', '项目编码、名称、机构、类型、片区、负责人、状态']
    ];
    el.innerHTML = `${head(page, '<button class="btn primary" data-act="export">导出全部（按当前条件）</button>')}
      <div class="notice">导出为异步任务：<b>超过 5000 行</b>转后台生成，完成后在消息中心通知下载；字段口径与页面一致，敏感字段默认脱敏，导出行为留痕。</div>
      <div class="grid g-2">
        ${list.map(x => `<div class="card"><div class="card-head"><div class="card-title">${t(x[0])}</div>
          <span class="tiny muted">${t(x[1])}</span></div>
          <div class="card-pad">
            <div class="tiny sub" style="min-height:38px">字段：${t(x[2])}</div>
            <div class="row" style="margin-top:8px;justify-content:flex-end">
              <button class="btn sm" data-act="go" data-page="${t(x[1])}">查看页面</button>
              <button class="btn sm primary" data-export="${t(x[0])}">导出</button></div>
          </div></div>`).join('')}
      </div>
      <div class="card" style="margin-top:14px"><div class="card-head"><div class="card-title">导出记录</div><span class="tiny muted">最近 7 天</span></div>
        ${table([{ t: '导出人' }, { t: '报表' }, { t: '条件' }, { t: '行数' }, { t: '结果' }, { t: '时间' }],
      [['陈立群', '隐患排查治理检查单', '机构=全部，状态=待整改', '38', '<span class="tag green">成功</span>', '2026-12-30 16:20'],
      ['吴敏', '履职报表', '机构=运管公司，2026-12', '96', '<span class="tag green">成功</span>', '2026-12-29 09:12'],
      ['黄伟', '危险源清单', '机构=建设发展，等级=一级', '12', '<span class="tag green">成功</span>', '2026-12-28 15:40'],
      ['许文强', '整改反馈单', '项目=五缘湾养护标段', '0', '<span class="tag orange">无数据</span>', '2026-12-28 10:05']])}
      </div>`;
    bindSpec(el, page);
    el.querySelectorAll('[data-act="go"]').forEach(b => b.onclick = () => { location.hash = '#/' + b.dataset.page; });
    el.querySelectorAll('[data-export]').forEach(b => b.onclick = () => UI.toast('已创建导出任务：' + b.dataset.export + '（完成后消息中心通知）', 'ok'));
    el.querySelector('[data-act="export"]').onclick = () => UI.toast('已创建批量导出任务，可在“导出记录”查看进度', 'ok');
  };

  /* ==================== 检查单详情 / 闭环办理 ==================== */
  CUSTOM.inspectionDetail = function (page, row, refresh) {
    const nodes = ['检查上报', '检查审批', '整改反馈', '整改审核', '复核归档'];
    const idx = { '草稿': 0, '待审批': 1, '审核驳回': 1, '审批驳回': 1, '待整改': 2, '已整改': 3, '待整改审核': 3, '待复核': 4, '已归档': 5, '正常': 5 }[row.status] || 0;
    const hz = STORE.all('inspectionHazard').filter(h => h.checkCode === row.checkCode);
    const meta = UI.fieldsOf(page.entity);
    const kv = meta.filter(f => f.opt.list !== 0 && !['aiSuggestion'].includes(f.key))
      .map(f => `<div class="kv-i"><div class="kv-k">${t(f.label)}${UI.spStatic(f.code)}</div><div class="kv-v">${UI.cell(row, f, page)}</div></div>`).join('');
    const actions = [];
    const A = (label, act, cls) => actions.push(`<button class="btn ${cls || ''}" data-flow="${act}">${label}</button>`);
    if (row.status === '草稿') A('提交审批', 'submit', 'primary');
    if (row.status === '待审批') { A('驳回', 'reject'); A('审批通过', 'approve', 'primary'); }
    if (row.status === '待整改') { A('申请延期', 'delay'); A('提交整改反馈', 'rectify', 'primary'); }
    if (row.status === '已整改' || row.status === '待整改审核') A('审核通过', 'review', 'primary');
    if (row.status === '待复核') A('复核通过并归档', 'archive', 'primary');

    UI.modal({
      title: '检查单详情与闭环办理' + UI.spStatic('A03'), width: 'wide',
      body: `
        <div class="row" style="justify-content:space-between;margin-bottom:8px">
          <b>${t(row.checkCode)}</b>${UI.enumTag('inspectionStatus', row.status)}
          <span class="tiny muted">整改期限 ${t(row.deadline)} · 最高等级 ${t(row.maxLevel)}</span>
        </div>
        ${UI.steps(nodes, idx)}
        <div class="form-sec">基本信息</div>
        <div class="kv" style="margin-top:8px">${kv}</div>
        <div class="form-sec" style="margin-top:14px">隐患明细（${hz.length} 条）</div>
        ${table([{ t: '隐患编号' }, { t: '等级' }, { t: '描述' }, { t: '整改要求' }, { t: '责任人' }, { t: '期限' }, { t: '状态' }],
        hz.map(h => [t(h.hazardCode), UI.enumTag('hazardLevel', h.hazardLevel), `<span class="tiny">${t(h.description)}</span>`,
          `<span class="tiny">${t(h.requirement)}</span>`, t(h.rectUser), t(h.rectDeadline), UI.enumTag('inspectionStatus', h.status)]),
        { empty: '本检查单暂无隐患明细' })}
        ${row.aiSuggestion ? `<div class="notice gold" style="margin-top:12px"><b>AI 整改建议（仅供参考）</b>：${t(row.aiSuggestion)}
          <button class="btn sm" data-flow="adopt" style="margin-left:8px">采纳建议</button></div>` : ''}
        <div class="form-sec" style="margin-top:14px">办理留痕</div>
        <div class="timeline" style="margin-top:8px">
          <div class="tl-item on"><div class="tl-top">检查上报 <span class="tl-meta">${t(row.createdAt)} · ${t(row.checker)}</span></div>
            <div class="tl-body">现场检查并提交，隐患 ${row.hazardCount} 条，最高等级 ${t(row.maxLevel)}。</div></div>
          ${idx >= 1 ? `<div class="tl-item on"><div class="tl-top">检查审批 <span class="tl-meta">${t(row.createdAt)} · 流程引擎</span></div>
            <div class="tl-body">${row.status === '审批驳回' ? '审批驳回：隐患描述不完整，请补充照片后重新提交。' : row.status === '审核驳回' ? '审核驳回：整改照片与隐患不对应，请重新反馈。' : row.status === '待审批' ? '待审批人处理（按消息提醒规则催办；现网无节点时限）。' : '审批通过，转受检单位整改。'}</div></div>` : ''}
          ${idx >= 2 ? `<div class="tl-item ${idx > 2 ? 'on' : ''}"><div class="tl-top">整改反馈 <span class="tl-meta">受检单位负责人</span></div>
            <div class="tl-body">${idx > 2 ? '已提交整改措施与整改后照片（2 张）。' : '待提交：需逐条反馈并上传整改后照片。'}</div></div>` : ''}
          ${idx >= 3 ? `<div class="tl-item ${idx > 3 ? 'on' : ''}"><div class="tl-top">整改审核 <span class="tl-meta">发起人</span></div>
            <div class="tl-body">${idx > 3 ? '审核通过，转复核。' : '待审核：核对每条隐患整改是否到位。'}</div></div>` : ''}
          ${idx >= 4 ? `<div class="tl-item ${idx > 4 ? 'on' : ''}"><div class="tl-top">复核归档 <span class="tl-meta">复核人</span></div>
            <div class="tl-body">${idx > 4 ? '复核通过，已归档，闭环率已计入驾驶舱。' : '待复核：现场复核后可归档。'}</div></div>` : ''}
        </div>`,
      footer: `<button class="btn" data-act="closeModal">关闭</button>${actions.join('')}`,
      onMount(root) {
        root.querySelectorAll('[data-flow]').forEach(b => b.onclick = () => {
          const act = b.dataset.flow;
          const map = {
            submit: ['待审批', '已提交审批，按最高隐患等级自动路由审批人'],
            approve: ['待整改', '审批通过，已通知受检单位整改（期限 ' + row.deadline + '）'],
            reject: ['审批驳回', '已驳回并退回检查人，可修改后重新提交'],
            rectify: ['待整改审核', '整改反馈已提交，转发起人审核'],
            review: ['待复核', '审核通过，转复核'],
            archive: ['已归档', '复核通过并归档，闭环率已更新'],
            delay: [row.status, '延期申请已提交（单次 ≤7 天，累计 ≤2 次），审批通过后期限顺延'],
            adopt: [row.status, '已采纳 AI 整改建议并写入整改要求（记录采纳人）']
          };
          const [st, msg] = map[act] || [row.status, '操作已完成'];
          STORE.update('inspection', row.checkCode, { status: st });
          if (['rectify', 'review', 'archive', 'approve'].includes(act)) {
            STORE.all('inspectionHazard').filter(h => h.checkCode === row.checkCode).forEach(h => {
              STORE.update('inspectionHazard', h.hazardCode, { status: st });
            });
          }
          UI.closeModal(); UI.toast(msg, 'ok'); refresh && refresh();
        });
      }
    });
  };

  /* ==================== 有限空间作业办理 ==================== */
  CUSTOM.approvalLs = function (el, ctx) {
    const page = ctx.page;
    const rows = STORE.all('approvalOrder').filter(r => r.orderType === '有限空间作业').slice(0, 8);
    const cur = rows[0] || {};
    const nodes = ['提交申请', '安全管理员审核', '项目负责人审批', '现场准入确认', '作业中', '归档'];
    const idxMap = { '草稿': 0, '待审核': 1, '审核驳回': 1, '待审批': 2, '审批驳回': 2, '已通过': 3, '待准入': 3, '作业中': 4, '已中断': 4, '已归档': 5 };
    el.innerHTML = `${head(page, '<button class="btn primary" data-act="new">新建作业申请</button>')}
      <div class="notice warn"><b>没有审批不能作业。</b>准入环节须完成 6 项安全条件确认与多点气体检测（O₂ 19.5%~23.5%、CO ≤30ppm、H₂S ≤10ppm、LEL ≤10%），任一项超限禁止开始作业。</div>
      <div class="grid g-3" style="align-items:start">
        <div class="card" style="grid-column:span 1">
          <div class="card-head"><div class="card-title">流程单</div><span class="tiny muted">按状态筛选</span></div>
          <div style="max-height:560px;overflow:auto">
            ${rows.map((r, i) => `<div class="mini-cell" style="cursor:pointer;padding:10px 13px;border-bottom:1px solid var(--line-2)"
              data-pick="${t(r.orderCode)}">
              <div class="ct"><b>${t(r.part)}</b><span>${t(r.orderCode)} · ${t(r.workLevel)} · ${t(r.fieldLeader)}</span></div>
              ${UI.enumTag('orderStatus', r.status)}</div>`).join('')}
          </div>
        </div>
        <div class="card" style="grid-column:span 2">
          <div class="card-head"><div class="card-title">${t(cur.part || '请选择流程单')} <small>${t(cur.orderCode || '')}</small></div>
            ${cur.status ? UI.enumTag('orderStatus', cur.status) : ''}</div>
          <div class="card-pad">
            ${UI.steps(nodes, idxMap[cur.status] || 0)}
            <div class="kv" style="margin-top:6px">
              <div class="kv-i"><div class="kv-k">作业单位</div><div class="kv-v">${t(cur.workUnit)}</div></div>
              <div class="kv-i"><div class="kv-k">作业等级</div><div class="kv-v">${t(cur.workLevel)}（一级需集团审核+审批）</div></div>
              <div class="kv-i"><div class="kv-k">计划时间</div><div class="kv-v">${t(cur.planRange)}</div></div>
              <div class="kv-i"><div class="kv-k">现场负责人</div><div class="kv-v">${t(cur.fieldLeader)}</div></div>
            </div>
            <div class="form-sec" style="margin-top:14px">安全条件确认（6/6 项）${UI.spStatic('C01')}</div>
            <div class="check-list" style="margin-top:8px">
              ${['作业审批已完成', '气体检测已开展且合格', '通风设备已就位', '个体防护已配备', '监护人已到岗', '应急救援措施已落实']
        .map((x, i) => `<label><input type="checkbox" ${i < 5 ? 'checked' : ''}/> ${t(x)}</label>`).join('')}
            </div>
            <div class="form-sec" style="margin-top:14px">气体检测（多点）${UI.spStatic('C01')}</div>
            <div class="form-grid" style="margin-top:8px">
              <div class="form-item"><label>O₂ (%)</label><input class="input" value="20.9" /></div>
              <div class="form-item"><label>CO (ppm)</label><input class="input" value="2" /></div>
              <div class="form-item"><label>H₂S (ppm)</label><input class="input" value="0" /></div>
              <div class="form-item"><label>可燃气体 LEL (%)</label><input class="input" value="0" /></div>
            </div>
            <div class="row" style="margin-top:14px;justify-content:flex-end">
              <button class="btn" data-act="interrupt">中断作业</button>
              <button class="btn" data-act="resume">继续作业</button>
              <button class="btn primary" data-act="start">开始作业（准入通过）</button>
              <button class="btn primary" data-act="archive">归档</button>
            </div>
            <div class="form-sec" style="margin-top:16px">审批与作业留痕</div>
            <div class="timeline" style="margin-top:8px">
              ${(cur.records || []).map((r, i) => `<div class="tl-item ${i === 0 ? 'on' : ''}">
                <div class="tl-top">${t(r.node)} <span class="tl-meta">${t(r.time)} · ${t(r.user)} · ${t(r.action)}</span></div>
                <div class="tl-body">${t(r.opinion)}</div></div>`).join('')}
            </div>
          </div>
        </div>
      </div>`;
    bindSpec(el, page);
    el.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => UI.toast('演示：已切换流程单 ' + b.dataset.pick + '（真实环境整页刷新该单据）'));
    el.querySelectorAll('[data-act]').forEach(b => b.onclick = () => {
      const a = b.dataset.act;
      if (a === 'openSpec') return UI.openSpec(page);
      const map = {
        start: ['作业中', '准入通过，开始作业（时间与操作人已留痕）'],
        interrupt: ['已中断', '已中断；中断超 2 小时须重新检测气体'],
        resume: ['作业中', '已继续作业（重新检测合格）'],
        archive: ['已归档', '已归档，全过程留痕完成'],
        new: [null, '演示：新建作业申请（作业等级、单位、部位、计划时间、现场负责人必填）']
      };
      const [st, msg] = map[a] || [null, '已执行'];
      if (st && cur.orderCode) STORE.update('approvalOrder', cur.orderCode, { status: st });
      UI.toast(msg, 'ok');
    });
  };

  /* ==================== 学习中心 ==================== */
  CUSTOM.knowledgeStudy = function (el, ctx) {
    const page = ctx.page;
    const all = STORE.all('knowledge').filter(k => k.status === '启用');
    const st = { type: '', kw: '' };
    function render() {
      const rows = all.filter(k => (!st.type || k.kbType === st.type) && (!st.kw || (k.title + k.fileName + (k.tags || []).join('')).indexOf(st.kw) >= 0));
      el.innerHTML = `${head(page, `<div class="kw"><input class="input" data-kw value="${t(st.kw)}" placeholder="知识名称 / 文件名 / 标签" /></div>
          <button class="btn primary" data-act="ai">AI 语义检索</button>`)}
        <div class="notice">学习进度自动记录：进入详情即记“已学习”，培训视频按播放时长计算（≥90% 记为学完）。知识内容由 PC 端统一维护，此处只读。</div>
        <div class="card" style="margin-bottom:14px"><div class="card-pad row">
          <span class="tiny muted">类型</span>
          <div class="seg">${['', ...enumOf('kbType').map(x => x[0])].map(x => `<button class="${st.type === x ? 'on' : ''}" data-type="${t(x)}">${x || '全部'}</button>`).join('')}</div>
          <span class="spacer"></span><span class="tiny muted">共 ${rows.length} 条</span>
        </div></div>
        <div class="grid g-3">
          ${rows.slice(0, 15).map(k => `<div class="card"><div class="card-pad">
            <div class="row" style="justify-content:space-between"><span class="tag blue">${t(k.kbType)}</span>
              <span class="tiny muted">${t(k.version)} · 浏览 ${k.viewCount}</span></div>
            <div style="font-size:13px;font-weight:600;margin:7px 0 4px;line-height:1.5">${t(k.title)}</div>
            <div class="tiny muted">${t(k.fileName)}</div>
            <div class="bar-line" style="margin-top:8px"><div class="bl-track"><div class="bl-fill g" style="width:${20 + k.viewCount % 80}%"></div></div>
              <div class="bl-val tiny">${20 + k.viewCount % 80}%</div></div>
            <div class="row" style="justify-content:flex-end;margin-top:6px">
              <button class="btn sm" data-open="${t(k.kbCode)}">查看</button>
              <button class="btn sm primary" data-study="${t(k.kbCode)}">学习</button></div>
          </div></div>`).join('')}
        </div>`;
      bindSpec(el, page);
      const kw = el.querySelector('[data-kw]');
      kw.oninput = () => { st.kw = kw.value; clearTimeout(kw._t); kw._t = setTimeout(render, 260); };
      el.querySelectorAll('[data-type]').forEach(b => b.onclick = () => { st.type = b.dataset.type; render(); });
      el.querySelectorAll('[data-open]').forEach(b => b.onclick = () => {
        const k = STORE.find('knowledge', b.dataset.open);
        UI.modal({ title: k.title, body: `<div class="kv">${UI.fieldsOf('knowledge').map(f =>
          `<div class="kv-i"><div class="kv-k">${t(f.label)}${UI.spStatic(f.code)}</div><div class="kv-v">${UI.cell(k, f, page)}</div></div>`).join('')}</div>
          <div class="notice" style="margin-top:12px">附件预览：${t(k.fileName)}（原型演示不加载真实文件）</div>`,
          footer: `<button class="btn" data-act="closeModal">关闭</button><button class="btn primary" data-act="dl">下载</button>`,
          onMount(root) { root.querySelector('[data-act="dl"]').onclick = () => UI.toast('已开始下载（下载行为留痕）', 'ok'); } });
      });
      el.querySelectorAll('[data-study]').forEach(b => b.onclick = () => UI.toast('已记录学习进度：' + b.dataset.study, 'ok'));
      el.querySelector('[data-act="ai"]').onclick = () => UI.modal({
        title: 'AI 语义检索（以自建知识库为底）', width: 'narrow',
        body: `<div class="form-item"><label>提问</label><input class="input" value="有限空间作业前气体检测的时限要求？" /></div>
          <div class="notice gold" style="margin-top:12px"><b>AI 回答（仅供参考，需人工核对）</b><br>
          依据《有限空间作业安全管理规定》第 4.2 条：作业前 30 分钟内完成检测，检测结果记录留存；作业中断超过 2 小时须重新检测。<br>
          <span class="tiny">引用：有限空间作业安全管理规定 v1.3（ZS001）</span></div>`,
        footer: `<button class="btn" data-act="closeModal">关闭</button>`
      });
    }
    render();
  };

  /* ==================== 字段字典 ==================== */
  CUSTOM.dict = function (el, ctx) {
    const page = ctx.page;
    const keys = Object.keys(ENTITIES);
    const state = ctx.state.dict || (ctx.state.dict = { ent: 'personnel', kw: '' });
    const ent = ENTITIES[state.ent];
    const meta = UI.fieldsOf(state.ent).filter(f => !state.kw || (f.key + f.label).indexOf(state.kw) >= 0);
    el.innerHTML = `${head(page, `<div class="kw"><input class="input" data-dkw value="${t(state.kw)}" placeholder="搜索字段名 / 字段键" /></div>`)}
      <div class="notice">这是<b>前后端共用的字段字典</b>：页面、表单校验、列表、导出与接口 DTO 均由此生成；开发建表时按“类型”列取字段类型，按“取值范围/校验”列写约束。</div>
      <div class="grid" style="grid-template-columns:230px minmax(0,1fr);gap:14px;align-items:start">
        <div class="card"><div class="card-head"><div class="card-title">实体（${keys.length}）</div></div>
          <div style="max-height:640px;overflow:auto;padding:6px">
            ${keys.map(k => `<div class="nav-item ${state.ent === k ? 'active' : ''}" style="padding:6px 10px;color:${state.ent === k ? 'var(--primary-active)' : 'var(--sub)'};cursor:pointer" data-ent="${k}">
              <span>${t(ENTITIES[k].label)}</span><span class="tiny muted" style="margin-left:auto">${k}</span></div>`).join('')}
          </div></div>
        <div class="card"><div class="card-head"><div class="card-title">${t(ent.label)}（${state.ent}）主键 ${t(ent.key)}</div>
          <span class="tiny muted">字段 ${ent.fields.length} 项</span></div>
          <div class="table-wrap"><table class="tb"><thead><tr>
            <th>编号</th><th>字段键</th><th>字段名</th><th>类型</th><th>必填</th><th>取值范围 / 校验</th><th>规则说明</th></tr></thead>
            <tbody>${meta.map(f => `<tr><td class="mono tiny">${f.code}</td><td class="mono">${t(f.key)}</td><td>${t(f.label)}</td>
              <td class="tiny">${t(UI.typeOf(f.type))}</td><td>${f.opt.req ? '<span class="tag red">是</span>' : '<span class="muted">否</span>'}</td>
              <td class="tiny">${t(UI.ruleText(f))}</td><td class="tiny sub">${t(f.opt.note || '—')}</td></tr>`).join('')}</tbody></table></div>
        </div>
      </div>`;
    bindSpec(el, page);
    el.querySelectorAll('[data-ent]').forEach(b => b.onclick = () => { state.ent = b.dataset.ent; CUSTOM.dict(el, ctx); });
    const kw = el.querySelector('[data-dkw]');
    kw.oninput = () => { state.kw = kw.value; clearTimeout(kw._t); kw._t = setTimeout(() => CUSTOM.dict(el, ctx), 240); };
  };

  /* ==================== 标注约定 + 色板 ==================== */
  CUSTOM.convention = function (el, ctx) {
    const page = ctx.page;
    const sw = (name, v, use) => `<span class="swatch"><i style="background:${v}"></i><b>${name}</b> <span class="mono tiny">${v}</span> <span class="tiny muted">${use}</span></span>`;
    el.innerHTML = `${head(page, '')}
      <div class="card"><div class="card-pad doc" style="max-width:none">
        <h2>一、标注体系（原型即规格）</h2>
        <table class="dt"><thead><tr><th>编号</th><th>含义</th><th>所在位置</th><th>阅读方式</th></tr></thead><tbody>
          <tr><td><b>F01…</b></td><td>字段编号，与实体字段一一对应</td><td>表头、表单标签、详情键名后</td><td>点击 → 右侧「字段清单」定位该字段的类型、必填、取值范围</td></tr>
          <tr><td><b>C01…</b></td><td>筛选/查询/交互类控件</td><td>筛选标签后</td><td>点击 → 「字段清单 · 页面控件」或「列表口径」查看规则</td></tr>
          <tr><td><b>A01…</b></td><td>操作按钮与表头动作</td><td>按钮文字后、操作列表头</td><td>点击 → 查看该动作的权限、校验与留痕要求</td></tr>
          <tr><td><b>P</b></td><td>页面级规则入口</td><td>页面标题后</td><td>点击 → 打开整页实现规则（说明/校验/状态机/权限/列表口径/边界/接口）</td></tr>
        </tbody></table>
        <p>顶栏「标注」开关控制编号整体显隐：<b>演示时关闭</b>、<b>给开发评审时打开</b>。开启后任何编号都可点，规则抽屉支持八类页签，与页面控件一一对应，不存在“笼统一句话说明”。</p>

        <h2>二、每页规则抽屉的八个页签</h2>
        <table class="dt"><thead><tr><th>页签</th><th>内容</th><th>开发用途</th></tr></thead><tbody>
          <tr><td>页面说明</td><td>页面定位、业务规则要点、标注约定</td><td>理解业务意图与范围</td></tr>
          <tr><td>字段清单</td><td>编号、字段键、类型、必填、取值范围/校验、非字段类控件</td><td>建表、定义 DTO、写校验</td></tr>
          <tr><td>校验与交互</td><td>字段级规则 + 页面级交互规则（含条件必填、联动）</td><td>前后端校验一致性</td></tr>
          <tr><td>状态机</td><td>当前状态→动作→目标状态→可办理角色→条件</td><td>流程与权限实现</td></tr>
          <tr><td>角色与数据权限</td><td>可见角色、数据范围、操作权限、脱敏与留痕</td><td>权限模型落地</td></tr>
          <tr><td>列表口径</td><td>筛选条件、默认排序、分页、统计口径、空态</td><td>列表接口与索引设计</td></tr>
          <tr><td>边界与异常</td><td>空态、异常态、超时、并发、超限</td><td>异常分支与提示文案</td></tr>
          <tr><td>接口与外部系统</td><td>接口路径、数据口径、对接系统、通用约定</td><td>接口联调</td></tr>
        </tbody></table>

        <h2>三、字段字典与命名规范</h2>
        <p>字段字典在侧边栏「规格与字典 → 字段字典」，包含 ${Object.keys(ENTITIES).length} 个实体、全部字段的类型/必填/取值范围。<b>页面、表单校验、列表、导出、字段字典全部由同一份模型（js/data.js 的 ENTITIES）生成</b>，不存在两套口径。</p>
        <table class="dt"><thead><tr><th>约定</th><th>规则</th><th>示例</th></tr></thead><tbody>
          <tr><td>业务主键</td><td>统一 <code>xxCode</code>，如 personCode / checkCode / checkCode</td><td><code>checkCode = 'JC' + 机构码 + yyyyMMdd + 流水</code></td></tr>
          <tr><td>归属维度</td><td>orgCode（机构）、projectCode（项目）、area（片区）</td><td>数据权限拼接这三类条件</td></tr>
          <tr><td>状态字段</td><td>统一 <code>status</code>，取值为中文字典项，与后端字典表一致</td><td>待审批 / 待整改 / 已归档</td></tr>
          <tr><td>时间字段</td><td>xxxDate 为日期，xxxTime / createdAt 为日期时间</td><td>checkDate、occurTime、createdAt</td></tr>
          <tr><td>枚举</td><td>集中定义在 ENUMS，前端标签色与后端字典一一对应</td><td>riskLevel：一级~四级</td></tr>
        </tbody></table>

        <h2>四、最终色板（取自厦门资源集团标志）</h2>
        <p>全站仅引用 CSS 变量（<code>styles.css</code> 顶部 <code>:root</code>），无散落硬编码色值。</p>
        <h3>品牌色 · 主色（导航、主按钮、选中态、图表主序列）</h3>
        <div>${sw('品牌蓝-深', '#1D7ABF', '主按钮/链接/选中')}${sw('品牌蓝', '#3596D2', '图表主序列/图标')}${sw('品牌蓝-浅', '#4EAFE2', '图表次序列/浅色描边')}${sw('品牌蓝-淡', '#EAF3FB', '选中底色')}${sw('品牌蓝-描边', '#C6E0F3', '浅描边')}</div>
        <h3>品牌色 · 辅色（绿，用于辅助强调与图表第二序列）</h3>
        <div>${sw('品牌绿-浅', '#8AC43E', '辅助图形')}${sw('品牌绿', '#4C9A38', '图表第二序列/标签')}${sw('品牌绿-深', '#03783B', '强调文字')}${sw('品牌绿-淡', '#EFF7E8', '浅底')}</div>
        <h3>强调色 · 金棕（仅强调与装饰，不做大面积底色）</h3>
        <div>${sw('金棕-浅', '#BDAC90', '装饰线')}${sw('金棕', '#A28162', '关键指标/注意态标记')}${sw('金棕-深', '#956E4D', '强调文字')}${sw('金棕-淡', '#F8F2EA', '金色卡片底')}</div>
        <h3>状态色（独立于品牌色，不与品牌绿混淆）</h3>
        <div>${sw('成功', '#0E9F6E', '达标/已归档')}${sw('警告', '#D98A00', '待处理/临期')}${sw('危险', '#D64545', '超期/重大隐患')}${sw('信息', '#5A6E85', '中性标签')}</div>
        <h3>中性色（背景与文字，政企后台观感）</h3>
        <div>${sw('页面底色', '#F5F7F9', '低饱和浅灰白')}${sw('卡片', '#FFFFFF', '白底细描边')}${sw('描边', '#E5EAF0', '1px 细边框')}${sw('主文字', '#242A31', '正文')}${sw('次文字', '#5A6673', '说明')}${sw('弱文字', '#8B95A3', '占位/辅助')}</div>
        <p class="tiny muted">用色规则：① 品牌绿<b>不</b>用作成功色；② 金棕只用于强调（关键指标左侧装饰线、注意态标记、KPI 数字），不做大面积底色；③ 页面背景统一低饱和浅灰白，卡片白底 + 1px 描边，避免高饱和大色块；④ 表格与表单以可读性优先，文字对比度 ≥4.5:1。</p>

        <h2>五、状态机与权限的表达方式</h2>
        <p>状态机统一用四列表格表达：<b>当前状态 → 动作 → 目标状态 → 可办理角色 + 条件</b>；权限用“角色 / 数据范围 / 操作权限”三列表达，数据范围口径固定为集团级→公司级→片区级→项目级，查询层统一拼接条件。</p>

        <h2>六、待确认假设</h2>
        <ul>
          <li>审批流节点人员按现网“流程人员配置”口径（流程类型+人员类型+机构+项目+选择人员）；<b>现网无节点时限</b>，如需限期办结需另行提出需求。</li>
          <li>地图服务选型未定：原型已按<b>内置坐标示意底图</b>实现区域/项目/风险点分布、三级下钻与就近调用（项目主数据带 lng/lat），生产可替换为集团 GIS 底图，点位数据同源。</li>
          <li>相关方与门禁系统核验、短信通道计费口径，方案未明确，按“预留接口”处理。</li>
          <li>历史数据迁移的字段对照表与项目拆分口径需业务确认后固化。</li>
        </ul>
      </div></div>`;
    bindSpec(el, page);
  };

  /* ==================== 方案功能覆盖对照表 ==================== */
  const COVERAGE = [
    ['1 工作台', '1.1 我的待办（待办/已办/办结/抄送/个人工作情况）', 'workbench', '已覆盖'],
    ['1 工作台', '1.2 去执行与流程办理（转入检查单/履职单、整改审核、复核）', 'inspection-mine · inspectionDetail', '已覆盖'],
    ['1 工作台', '1.3 个人履职分析', 'duty-analysis', '已覆盖'],
    ['2 人员管理', '2.1 四类人员管理', 'personnel-four', '已覆盖'],
    ['2 人员管理', '2.2 四类人员添加通道', 'personnel-four（新建）', '已覆盖'],
    ['2 人员管理', '2.3 生产经营一线人员（含超龄提醒）', 'personnel-prod', '已覆盖'],
    ['2 人员管理', '2.4 建筑工程一线人员（工种、特种作业、进出场）', 'personnel-build', '已覆盖'],
    ['2 人员管理', '2.5 人员分类配置（四类下增设分类）', 'personnel-category · system-person-category', '已覆盖'],
    ['2 人员管理', '2.6 人员批量导入导出', 'personnel-four（导入/导出）', '已覆盖'],
    ['3 安全履职', '3.1 总体履职情况', 'duty-overview', '已覆盖'],
    ['3 安全履职', '3.2 安全履职统计', 'duty-stat', '已覆盖'],
    ['3 安全履职', '3.3 履职有效天数统计', 'duty-effective', '已覆盖'],
    ['3 安全履职', '3.4 安全履职抽查情况一览表', 'duty-sample', '已覆盖'],
    ['3 安全履职', '3.5 个人履职管理', 'duty-personal', '已覆盖'],
    ['3 安全履职', '3.6 个人履职新增通道', 'duty-personal（新建）· 小程序履职登记', '已覆盖'],
    ['3 安全履职', '3.7 人员履职查询', 'duty-query', '已覆盖'],
    ['3 安全履职', '3.8 履职预警自动判定与推送', 'duty-warning · system-duty-rule · message-rule', '已覆盖'],
    ['4 危险源', '4.1 生产经营危险源管理', 'hazard-prod', '已覆盖'],
    ['4 危险源', '4.2 生产经营危险源添加通道', 'hazard-prod（新建）· 小程序危险源', '已覆盖'],
    ['4 危险源', '4.3 工程建设危险源管理', 'hazard-build', '已覆盖'],
    ['4 危险源', '4.4 工程建设危险源添加通道', 'hazard-build（新建）· 小程序危险源', '已覆盖'],
    ['4 危险源', '4.5 储备地危险源管理及添加通道', 'hazard-reserve', '已覆盖'],
    ['4 危险源', '4.6 模板导入与 OCR 初稿生成', 'hazard-ocr', '已覆盖'],
    ['5 隐患排查治理', '5.1 个人隐患排查治理管理', 'inspection-mine', '已覆盖'],
    ['5 隐患排查治理', '5.2 隐患排查治理新建通道', 'inspection-mine（新建）· 小程序隐患上报', '已覆盖'],
    ['5 隐患排查治理', '5.3 隐患审批与整改反馈', 'inspectionDetail（审批/整改）', '已覆盖'],
    ['5 隐患排查治理', '5.4 整改审核与复核归档', 'inspectionDetail（审核/复核/归档）', '已覆盖'],
    ['5 隐患排查治理', '5.5 延期申请', 'inspectionDetail（申请延期）', '已覆盖'],
    ['5 隐患排查治理', '5.6 隐患排查治理查询', 'inspection-query', '已覆盖'],
    ['5 隐患排查治理', '5.7 检查单/隐患/整改反馈单/表单导出', 'reports · inspection-query', '已覆盖'],
    ['5 隐患排查治理', '5.8 个人标签管理（含新建通道）', 'inspection-tags', '已覆盖'],
    ['5 隐患排查治理', '5.9 AI 整改建议对接', 'inspectionDetail · ai-capability', '已覆盖'],
    ['6 安全巡更', '6.1 新建巡更部署通道', 'patrol-deploy（新建）', '已覆盖'],
    ['6 安全巡更', '6.2 个人巡更部署管理（审核审批）', 'patrol-deploy', '已覆盖'],
    ['6 安全巡更', '6.3 个人巡更任务（时长、轨迹、部位）', 'patrol-task · 小程序巡更执行', '已覆盖'],
    ['6 安全巡更', '6.4 巡更查询', 'patrol-query', '已覆盖'],
    ['6 安全巡更', '6.5 小程序巡更定位优化', 'mobile（巡更执行规则）', '已覆盖'],
    ['7 工作部署', '7.1 我接收的任务', 'deploy-received', '已覆盖'],
    ['7 工作部署', '7.2 新建工作部署通道', 'deploy-published（新建）', '已覆盖'],
    ['7 工作部署', '7.3 我发布的任务（禁用启用、催办）', 'deploy-published', '已覆盖'],
    ['7 工作部署', '7.4 工作部署查询', 'deploy-query', '已覆盖'],
    ['7 工作部署', '7.5 逾期升级督办', 'deploy-published（升级规则）· dashboard（督办）', '已覆盖'],
    ['8 相关方管理', '8.1 相关方添加通道（多格式附件、批量上传）', 'party-list（新建）', '已覆盖'],
    ['8 相关方管理', '8.2 相关方管理台账', 'party-list', '已覆盖'],
    ['9 应急管理', '9.1–9.2 防台防汛重点关注部位', 'emergency-site', '已覆盖'],
    ['9 应急管理', '9.3–9.4 应急救援力量', 'emergency-force', '已覆盖'],
    ['9 应急管理', '9.5–9.6 应急救援设备', 'emergency-device', '已覆盖'],
    ['9 应急管理', '9.7–9.8 应急救援物资', 'emergency-goods', '已覆盖'],
    ['10 小散工程', '10.1 登记通道 · 10.2 管理台账', 'small-project', '已覆盖'],
    ['11 特种设备', '11.1 登记通道 · 11.2 管理（检验与到期提醒）', 'equipment', '已覆盖'],
    ['11 特种设备', '11.3 定时提醒规则配置', 'equipment-rule · message-rule', '已覆盖'],
    ['12 事故事件', '12.1 登记通道 · 12.2 管理与查询', 'incident', '已覆盖'],
    ['13 安全知识库', '13.1 学习中心（学习进度）', 'knowledge-study · 小程序知识库', '已覆盖'],
    ['13 安全知识库', '13.2 知识库管理（增删改查、禁用）', 'knowledge-manage', '已覆盖'],
    ['13 安全知识库', '13.3 视频与压缩包上传 · 13.4 关键词检索', 'knowledge-manage · knowledge-study', '已覆盖'],
    ['14 新闻管理', '14.1 新增编辑（封面、标签、排序）· 14.2 列表（发布、删除）', 'news-list', '已覆盖'],
    ['14 新闻管理', '14.3 小程序新闻中心', 'mobile（新闻中心）', '已覆盖'],
    ['15 操作手册', '15.1 上传编辑 · 15.2 列表与下载', 'manual-list', '已覆盖'],
    ['16 领导驾驶舱', '16.1 地图交互', 'dashboard（风险地图 · 三级下钻 · 就近调用）', '已覆盖'],
    ['16 领导驾驶舱', '16.2 人员统计（四类/建筑一线/生产一线）', 'dashboard', '已覆盖'],
    ['16 领导驾驶舱', '16.3 危险源统计 · 16.4 应急统计 · 16.5 隐患整治统计 · 16.6 履职概况', 'dashboard', '已覆盖'],
    ['16 领导驾驶舱', '16.7 驾驶舱督办', 'dashboard（发起督办）', '已覆盖'],
    ['17 报表与导出', '17.1 业务模块统计报表导出 · 17.2 导出模板与权限配置', 'reports', '已覆盖'],
    ['18 消息管理', '18.1 消息中心与我的消息', 'message-center', '已覆盖'],
    ['18 消息管理', '18.2 短信与消息模板配置', 'message-template', '已覆盖'],
    ['18 消息管理', '18.3 规则化定时提醒', 'message-rule', '已覆盖'],
    ['19 审批流', '19.1 流程配置（有限空间等）', 'approval-config', '配置化'],
    ['19 审批流', '19.2 流程单列表与办理（创建/审核/审批/全部）', 'approval-order · approval-ls', '已覆盖'],
    ['19 审批流', '19.3 流程数据管理', 'approval-order', '已覆盖'],
    ['20 系统管理', '20.1 机构管理', 'system-org', '已覆盖'],
    ['20 系统管理', '20.2 项目/经营所管理（审核审批）', 'system-project', '已覆盖'],
    ['20 系统管理', '20.3 用户管理', 'system-user', '已覆盖'],
    ['20 系统管理', '20.4 角色组与菜单权限', 'system-role', '已覆盖'],
    ['20 系统管理', '20.5 人员类别/身份管理', 'system-person-category', '已覆盖'],
    ['20 系统管理', '20.6 危险源类别与主要危害类别', 'system-hazard-category', '已覆盖'],
    ['20 系统管理', '20.7 外部单位管理', 'system-external-org', '已覆盖'],
    ['20 系统管理', '20.8 项目类型/工种类型管理', 'system-job-type', '已覆盖'],
    ['20 系统管理', '20.9 流程人员配置', 'approval-config', '已覆盖'],
    ['20 系统管理', '20.10 履职配置', 'system-duty-rule', '已覆盖'],
    ['20 系统管理', '20.11 数据权限规则（项目级/片区级/公司级）', 'system-data-perm', '已覆盖'],
    ['21 日志', '21.1 登录日志 · 21.2 操作日志 · 21.3 异常日志 · 21.4 数据变更日志', 'log-login · log-operation · log-error · log-data-change', '已覆盖'],
    ['22 小程序', '22.1 登录与身份切换 · 22.2 首页驾驶舱', 'mobile', '已覆盖'],
    ['22 小程序', '22.3–22.16 安全管理各入口（人员/危险源/隐患/巡更/履职/有限空间/相关方/应急/小散/特设/事故/知识库/新闻）', 'mobile', '已覆盖'],
    ['22 小程序', '22.17 我的待办 · 22.18 我的 · 22.19 快捷新增（11 类）', 'mobile', '已覆盖'],
    ['23 AI 能力', '23.1 危险源 OCR 识别与初稿生成', 'hazard-ocr · ai-capability', '已覆盖'],
    ['23 AI 能力', '23.2 隐患整改建议 · 23.3 知识库语义检索', 'inspectionDetail · knowledge-study', '已覆盖'],
    ['23 AI 能力', '23.4 安全生产知识库建设与训练', 'ai-kb', '已覆盖'],
    ['24 数据对接', '24.1 永地项管项目与人员主数据同步', 'integration-source', '已覆盖'],
    ['24 数据对接', '24.2–24.4 人居四格/地丰公寓/集众储备地推送接收', 'integration-source · integration-staging', '已覆盖'],
    ['24 数据对接', '24.5 接口鉴权、日志与对账', 'integration-reconcile · log-operation', '已覆盖'],
    ['25 历史数据迁移', '25.1 全量导出、试导入与字段对照 · 25.2 清洗与导入 · 25.3 双轨并行与对账', 'migration-list', '已覆盖']
  ];

  CUSTOM.coverage = function (el, ctx) {
    const page = ctx.page;
    const st = ctx.state.cov || (ctx.state.cov = { mod: '' });
    const mods = [...new Set(COVERAGE.map(c => c[0]))];
    const rows = COVERAGE.filter(c => !st.mod || c[0] === st.mod);
    const done = COVERAGE.filter(c => c[3] === '已覆盖').length;
    const conf = COVERAGE.filter(c => c[3] === '配置化').length;
    const pend = COVERAGE.filter(c => c[3] === '待确认').length;
    el.innerHTML = `${head(page, '')}
      <div class="grid g-4" style="margin-bottom:14px">
        <div class="kpi"><div class="k-label">方案功能条目</div><div class="k-val">${COVERAGE.length}</div><div class="k-foot">来自建设方案 表5（25 个模块）</div></div>
        <div class="kpi"><div class="k-label">已覆盖</div><div class="k-val">${done}</div><div class="k-foot">页面可点可走 · 含实现规则</div></div>
        <div class="kpi"><div class="k-label">配置化</div><div class="k-val">${conf}</div><div class="k-foot">复用一体化平台能力，本平台只做配置</div></div>
        <div class="kpi gold"><div class="k-label">待确认</div><div class="k-val">${pend}</div><div class="k-foot">方案描述不足，按行业通行做法补齐</div></div>
      </div>
      <div class="card" style="margin-bottom:14px"><div class="card-pad row">
        <span class="tiny muted">模块</span>
        <div class="seg"><button class="${st.mod === '' ? 'on' : ''}" data-mod="">全部</button>
          ${mods.map(m => `<button class="${st.mod === m ? 'on' : ''}" data-mod="${t(m)}">${t(m.split(' ')[1] || m)}</button>`).join('')}</div>
      </div></div>
      <div class="card">${table([{ t: '方案章节 / 模块' }, { t: '功能点' }, { t: '对应原型页面（路由 id）' }, { t: '覆盖状态', w: 1 }],
      rows.map(r => [`<b>${t(r[0])}</b>`, t(r[1]),
        r[2].split('·').map(s => `<span class="tag outline mono" style="margin-right:4px">${t(s.trim())}</span>`).join(''),
        r[3] === '已覆盖' ? '<span class="tag green">已覆盖</span>' : r[3] === '配置化' ? '<span class="tag blue">配置化</span>' : '<span class="tag orange">待确认</span>']))}</div>
      <div class="card" style="margin-top:14px"><div class="card-head"><div class="card-title">待确认假设清单</div></div>
        <div class="card-pad"><ul class="spec-list">
          <li><b>驾驶舱地图</b>：方案要求区域/项目/风险点地图分布与就近调用；原型已实现地图分布 + 三级下钻 + 就近调用（内置坐标示意底图，不依赖第三方地图服务），生产替换 GIS 底图即可。</li>
          <li><b>审批流节点与时限（已裁决）</b>：现网流程配置仅支持选择人员，无节点时限；原型已删除 24/48 小时时限与超时升级规则，如需限期办结需另行提出需求。</li>
          <li><b>相关方门禁核验</b>：方案未提及与门禁系统联动，按“预留接口、暂不实现”处理。</li>
          <li><b>短信计费与通道能力</b>：短信条数、模板审核流程依赖一体化短信平台，按 70 字/条口径预留。</li>
          <li><b>历史数据迁移字段对照</b>：旧平台表结构未知，迁移页仅表达流程与批次管理，字段对照表需迁移前确认。</li>
          <li><b>储备地危险源表单字段</b>：方案要求“单独配置表单”但未列字段，按看护方式/权属单位/巡查周期补齐。</li>
          <li><b>超龄口径</b>：方案仅要求“超龄提醒”，按男 &gt;60、女 &gt;55 实现，可按集团制度调整。</li>
        </ul></div></div>`;
    bindSpec(el, page);
    el.querySelectorAll('[data-mod]').forEach(b => b.onclick = () => { st.mod = b.dataset.mod; CUSTOM.coverage(el, ctx); });
  };

  /* ==================== 重大危险源实时监测（现网：危险源管理—实时监测） ==================== */
  CUSTOM.monitorBoard = function (el, ctx) {
    const { page } = ctx;
    const st = ctx.state;
    st.proj = st.proj || '';
    const devs = STORE.all('monitorDevice');
    const alarms = STORE.all('monitorAlarm');
    const projs = Array.from(new Set(devs.map(d => d.projectCode)));
    const list = devs.filter(d => !st.proj || d.projectCode === st.proj);
    const alarmOf = (d) => alarms.find(a => a.monitorName === d.monitorName && a.status === '未处理');
    const cards = list.map(d => {
      const a = alarmOf(d);
      const lvl = a ? a.level : '';
      const cls = d.enabled === '停用' ? 'gray' : a ? (lvl === '一级' ? 'red' : lvl === '二级' ? 'gold' : 'orange') : 'green';
      const txt = d.enabled === '停用' ? '离线' : a ? '报警' : '正常';
      const val = a ? a.alarmValue + ' / ' + a.threshold : '—';
      const trend = Array.from({ length: 6 }, (_, i) => 20 + ((d.monitorCode.charCodeAt(3) * (i + 3)) % 70));
      return `<div class="card" style="padding:14px">
        <div class="row" style="justify-content:space-between">
          <b>${t(d.monitorName)}</b>
          <span class="tag ${cls}">${txt}</span>
        </div>
        <div class="tiny muted" style="margin:6px 0 10px">${t(d.monitorType)} · ${t(d.hazardName)} · 采集间隔 ${d.alarmInterval} 分钟</div>
        <div class="row" style="justify-content:space-between;align-items:flex-end">
          <div><div class="tiny muted">当前值 / 阈值</div><div style="font-size:18px;font-weight:600">${t(val)}</div></div>
          <div class="row" style="gap:2px;align-items:flex-end;height:34px">${trend.map(v => `<i style="display:block;width:7px;height:${v}%;background:var(--${cls === 'gray' ? 'neutral-line' : 'brand-blue'});border-radius:2px"></i>`).join('')}</div>
        </div>
        <div class="row" style="margin-top:10px;gap:6px">
          <a class="btn sm" data-alarm="${t(d.monitorName)}">查看告警</a>
          <span class="tiny muted">推送：${t(d.pushMode)}</span>
        </div>
      </div>`;
    }).join('');
    el.innerHTML = `${head(page, `<span class="tiny muted">数据每 5 分钟刷新 · 最近采集 ${new Date().toLocaleString('zh-CN')}</span>`)}
      <div class="card" style="margin-bottom:14px"><div class="card-pad row">
        <span class="tiny muted">项目/经营所</span>
        <select class="input" style="width:240px" data-proj><option value="">全部</option>
          ${projs.map(p => `<option value="${t(p)}" ${st.proj === p ? 'selected' : ''}>${t(projectName ? projectName(p) : p)}</option>`).join('')}</select>
        <span class="tiny muted">监测点 ${list.length} 个 · 未处理告警 ${alarms.filter(a => a.status === '未处理').length} 条</span>
      </div></div>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px">${cards || '<div class="card"><div class="empty"><div class="e-ico">◌</div><div class="e-txt">当前范围无监测点，请先在“重大危险源监测设备”新增</div></div></div>'}</div>`;
    const sel = el.querySelector('[data-proj]');
    if (sel) sel.onchange = () => { st.proj = sel.value; CUSTOM.monitorBoard(el, ctx); };
    el.querySelectorAll('[data-alarm]').forEach(b => b.onclick = () => { location.hash = '#/monitor-alarm'; UI.toast('已跳转异常告警，可按监测名称筛选：' + b.dataset.alarm); });
    bindSpec(el, page);
  };

  /* ==================== 视频播放（现网：安全履职管理 / 知识库 下“视频播放”） ==================== */
  CUSTOM.videoPlayer = function (el, ctx) {
    const { page } = ctx;
    const st = ctx.state;
    const vids = STORE.all('knowledge').filter(k => k.kbType === '培训视频' || k.kbType === '培训资料').slice(0, 10);
    const cur = vids[st.vi || 0] || vids[0] || { name: '暂无视频', kbType: '—', duration: 0 };
    el.innerHTML = `${head(page, '')}
      <div style="display:grid;grid-template-columns:320px 1fr;gap:14px">
        <div class="card"><div class="card-head"><div class="card-title">视频列表</div></div>
          <div class="card-pad" style="padding:8px">
            ${vids.length ? vids.map((v, i) => `<div class="row" data-vi="${i}" style="padding:9px 10px;border-radius:8px;cursor:pointer;background:${i === (st.vi || 0) ? 'var(--brand-blue-50)' : 'transparent'};margin-bottom:4px">
              <div><div style="font-size:13px">${t(v.name || v.title)}</div><div class="tiny muted">${t(v.kbType)} · ${v.duration || 12} 分钟</div></div>
            </div>`).join('') : '<div class="empty"><div class="e-ico">◌</div><div class="e-txt">暂无可播放视频，请先到知识库上传</div></div>'}
          </div></div>
        <div class="card"><div class="card-head"><div class="card-title">${t(cur.name || cur.title)}</div></div>
          <div class="card-pad">
            <div style="height:300px;border-radius:10px;background:linear-gradient(135deg,#1b2430,#33465c);display:grid;place-items:center;color:#cfe0f2">
              <div style="text-align:center"><div style="font-size:34px">▶</div><div class="tiny" style="margin-top:8px">播放器占位（原型不含真实视频流）</div></div>
            </div>
            <div class="row" style="margin-top:12px;justify-content:space-between">
              <span class="tiny muted">进度 42% · 每 15 秒上报一次，≥90% 记为学完</span>
              <button class="btn sm primary" data-act="report">上报学习进度</button>
            </div>
          </div></div>
      </div>`;
    el.querySelectorAll('[data-vi]').forEach(d => d.onclick = () => { st.vi = Number(d.dataset.vi); CUSTOM.videoPlayer(el, ctx); });
    const rp = el.querySelector('[data-act="report"]');
    if (rp) rp.onclick = () => UI.toast('学习进度已上报（原型演示，真实环境写 video_progress 表）', 'ok');
    bindSpec(el, page);
  };

  global.CUSTOM = CUSTOM;
})(window);
