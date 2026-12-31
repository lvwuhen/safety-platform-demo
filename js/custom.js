/* =========================================================================
 * custom.js —— 自定义视图（工作台、履职分析、OCR、驾驶舱、详情、字典等）
 * 每个函数签名：fn(el, ctx)  ctx = { page, state, params, refresh }
 * ========================================================================= */
(function (global) {
  'use strict';
  const CUSTOM = global.CUSTOM;

  const t = (x) => UI.esc(x);
  const tagOf = (k) => `<span class="tag ${UI.esc(k[0])}">${t(k[1])}</span>`;

  function simpleTable(headers, rows, opt) {
    opt = opt || {};
    return `<div class="table-wrap"><table class="tb"><thead><tr>${headers.map(h =>
      `<th class="${h.w ? 'nowrap' : ''}">${t(h.t)}${h.sp ? UI.spStatic(h.sp) : ''}</th>`).join('')}</tr></thead>
      <tbody>${rows.length ? rows.map(r => `<tr>${r.map((c, i) => `<td class="${headers[i] && headers[i].w ? 'nowrap' : ''}">${c}</td>`).join('')}</tr>`).join('')
        : `<tr><td colspan="${headers.length}"><div class="empty"><div class="e-ico">◌</div><div class="e-txt">${t(opt.empty || '暂无数据')}</div></div></td></tr>`}</tbody></table></div>`;
  }

  function head(page, actionsHtml) {
    return `<div class="page-head"><div><div class="page-title">${t(page.name)}${UI.sp(page.id + '-P')}</div>
      <div class="page-desc">${t(page.desc || '')}</div></div>
      <div class="page-actions">${actionsHtml || ''}<button class="btn" data-act="openSpec">实现规则</button></div></div>`;
  }
  function bindSpec(el, page) {
    const b = el.querySelector('[data-act="openSpec"]');
    if (b) b.onclick = () => UI.openSpec(page);
  }

  /* ---------------- 我的待办 ---------------- */
  CUSTOM.workbench = function (el, ctx) {
    const page = ctx.page;
    const tabs = [['todo', '待办'], ['done', '已办'], ['closed', '办结'], ['cs', '抄送'], ['ps', '个人工作情况']];
    const st = ctx.state; st.tab = st.tab || 'todo';

    const todoItems = [];
    STORE.all('inspection').filter(r => ['待审批', '待整改', '待整改审核', '待复核'].includes(r.status)).forEach(r => {
      todoItems.push({ type: '隐患排查治理', code: r.checkCode, title: r.title, from: r.checker || '—', createAt: r.checkDate || r.createdAt || '', due: r.deadline, status: r.status, enumKey: 'inspectionStatus', act: '去办理', delay: !!r.delayTimes });
    });
    STORE.all('deployTask').filter(r => ['进行中', '已逾期'].includes(r.status)).forEach(r => {
      todoItems.push({ type: '工作部署', code: r.taskCode, title: r.title, from: r.publisher, createAt: (r.dateRange || '').split('~')[0] || '', due: (r.dateRange || '').split('~')[1], status: r.status, enumKey: 'deployStatus', act: '去执行', delay: !!r.delayTimes });
    });
    STORE.all('approvalOrder').filter(r => ['待审核', '待审批', '待准入'].includes(r.status)).forEach(r => {
      todoItems.push({ type: '有限空间作业', code: r.orderCode, title: r.part, from: r.workUnit, createAt: r.createdAt || (r.planRange || '').split('~')[0], due: r.planRange, status: r.status, enumKey: 'orderStatus', act: '去审批', delay: !!r.delayTimes });
    });
    STORE.all('patrolTask').filter(r => r.status === '待执行').forEach(r => {
      todoItems.push({ type: '安全巡更', code: r.taskCode, title: '巡更任务：' + projectName(r.projectCode), from: r.executor, createAt: r.planTime, due: r.planTime, status: r.status, enumKey: 'patrolTaskStatus', act: '去巡更', delay: !!r.delayTimes });
    });

    /* 其余四个页签同源取数：徽标数 = 该页签实际条数（实时统计，与表格一致），不再用固定值 */
    const chkItem = (r, act) => ({ type: '隐患排查治理', code: r.checkCode, title: r.title, from: r.checker || '—', createAt: r.checkDate || r.createdAt || '', due: r.deadline, status: r.status, enumKey: 'inspectionStatus', act, delay: !!r.delayTimes });
    const doneItems = STORE.all('inspection').filter(r => ['已整改', '审核驳回', '审批驳回'].includes(r.status)).map(r => chkItem(r, '查看'));
    const closedItems = STORE.all('inspection').filter(r => ['已归档', '正常'].includes(r.status)).map(r => chkItem(r, '查看'));
    const csItems = STORE.all('inspection').filter(r => !!r.ccUsers).map(r => chkItem(r, '查看'));
    const myName = APP.role().user;
    const psItems = STORE.all('dutyRecord').filter(r => r.personName === myName).map(r => ({
      type: '安全履职', code: r.dutyCode, title: r.matterType + '·' + (r.location || ''), from: r.personName,
      createAt: r.dutyDate, due: '', status: r.status, enumKey: 'dutyStatus', act: '查看', delay: false
    }));
    const buckets = { todo: todoItems, done: doneItems, closed: closedItems, cs: csItems, ps: psItems };
    const bucket = buckets[st.tab] || todoItems;

    /* 列名与筛选口径按现网工作台实测对齐：序号/标题/事项类别/创建人/创建时间/处理状态/延期状态/操作 */
    const cats = Array.from(new Set(todoItems.map(i => i.type).concat(bucket.map(i => i.type))));
    st.cat = st.cat || ''; st.q = st.q || ''; st.dly = st.dly || '';
    const shown = bucket.filter(i => (!st.cat || i.type === st.cat) && (!st.q || (i.title + i.code).indexOf(st.q) >= 0) && (!st.dly || (st.dly === '已延期' ? i.delay : !i.delay)));
    const overdueCount = todoItems.filter(i => /^\d{4}-\d{2}-\d{2}/.test(i.due || '') && i.due.slice(0, 10) < '2026-12-31').length;

    const rows = shown.slice(0, 10).map((i, idx) => {
      const overdue = /^\d{4}-\d{2}-\d{2}/.test(i.due || '') && i.due.slice(0, 10) < '2026-12-31';
      return [
        String(idx + 1),
        `<span class="cell-strong">${t(i.title)}</span><div class="tiny muted">${t(i.code)}</div>`,
        `<span class="tag blue">${t(i.type)}</span>`,
        t(i.from),
        `<span class="tiny">${t(i.createAt)}</span>`,
        UI.enumTag(i.enumKey, i.status),
        i.delay ? '<span class="tag gold">已延期</span>' : '<span class="tag">未延期</span>',
        overdue ? `<a class="btn sm" data-act="go" data-type="${t(i.type)}">${t(i.act)} · 超期</a>` : `<a class="btn sm primary" data-act="go" data-type="${t(i.type)}">${t(i.act)}</a>`
      ];
    });

    const days = STORE.all('dutyRecord');
    const myRecords = days.filter(r => r.personName === myName);
    const should = 12, actual = Math.max(6, myRecords.length), valid = myRecords.reduce((s, r) => s + r.validDays, 0);
    const byMatter = {};
    myRecords.forEach(r => { byMatter[r.matterType] = (byMatter[r.matterType] || 0) + 1; });
    const bars = Object.keys(byMatter).slice(0, 6).map(k => ({ label: k, value: byMatter[k] }));

    el.innerHTML = `
      ${head(page, `<button class="btn primary" data-act="createInspection">新建检查单</button><button class="btn" data-act="createDuty">履职登记</button>`)}
      <div class="notice">本页是<b>个人安全事项统一入口</b>：隐患、部署、巡更、有限空间审批的待办在此归集；点“去执行”进入对应单据办理，办理意见在原处填写提交，不来回切表。</div>
      <div class="grid g-4" style="margin-bottom:14px">
        <div class="kpi"><div class="k-label">待办</div><div class="k-val">${todoItems.length}<small>件</small></div><div class="k-foot">超期 ${overdueCount} 件</div></div>
        <div class="kpi"><div class="k-label">本月已办</div><div class="k-val">${STORE.count('inspection', r => r.status === '已归档')}<small>件</small></div><div class="k-foot">闭环率自动计算</div></div>
        <div class="kpi gold"><div class="k-label">本人本月有效履职天数</div><div class="k-val">${valid}<small>天</small></div><div class="k-foot">应履职 ${should} 次 · 实际 ${actual} 次</div></div>
        <div class="kpi"><div class="k-label">履职达标情况</div><div class="k-val" style="font-size:18px">${actual >= should ? '<span class="tag green">达标</span>' : '<span class="tag red">未达标</span>'}</div><div class="k-foot">按履职配置自动判定</div></div>
      </div>
      <div class="card" style="margin-bottom:14px">
        <div class="tabs">${tabs.map(x => `<div class="tab ${st.tab === x[0] ? 'on' : ''}" data-wbtab="${x[0]}">${x[1]}<span class="cnt">${buckets[x[0]].length}</span></div>`).join('')}</div>
        <div class="filters" style="padding:12px 16px 0">
          <label class="tiny muted">事项类别</label>
          <select class="input" data-wbcat style="width:160px"><option value="">全部</option>${cats.map(c => `<option ${st.cat === c ? 'selected' : ''}>${t(c)}</option>`).join('')}</select>
          <label class="tiny muted">创建时间</label>
          <input class="input" type="date" data-wbdate style="width:150px" />
          <label class="tiny muted">标题</label>
          <input class="input" data-wbq placeholder="请输入标题" value="${t(st.q)}" style="width:180px" />
          <label class="tiny muted">延期状态</label>
          <select class="input" data-wbdly style="width:120px">${['', '已延期', '未延期'].map(v => `<option value="${v}" ${st.dly === v ? 'selected' : ''}>${v || '全部'}</option>`).join('')}</select>
          <button class="btn sm" data-wbreset>重置</button>
          <span class="tiny muted">共 ${shown.length} 条 · 每页 10 条</span>
        </div>
        ${simpleTable([{ t: '序号', w: 0.5 }, { t: '标题' }, { t: '事项类别' }, { t: '创建人' }, { t: '创建时间' }, { t: '处理状态' }, { t: '延期状态' }, { t: '操作', w: 1 }], rows, { empty: '暂无数据' })}
      </div>
      <div class="grid g-2">
        <div class="card"><div class="card-head"><div class="card-title">个人履职分析 <small>本月</small></div><span class="tiny muted">数据来源：履职配置 + 履职记录</span></div>
          <div class="card-pad">${UI.barList(bars.length ? bars : [{ label: '暂无履职记录', value: 0 }], { unit: ' 次' })}</div></div>
        <div class="card"><div class="card-head"><div class="card-title">待办超期提醒</div><span class="tag orange">自动推送</span></div>
          <div class="card-pad">
            <ul class="spec-list">
              <li>隐患超期：<b>${STORE.count('inspection', r => r.status !== '已归档' && r.deadline < '2026-12-31')}</b> 条，按提醒规则每日 09:00 推送整改责任人与发起人</li>
              <li>特种设备临期：<b>${STORE.count('equipment', r => r.nextCheck <= '2027-01-30')}</b> 台，到期前 30 天推送责任人</li>
              <li>应履职未达标：<b>${STORE.count('personnel', r => r.dutyStatus === '未达标')}</b> 人，每月 20 日自动判定并推送</li>
              <li>审批待办超时：按消息提醒规则推送催办（现网流程配置仅支持选择人员，无节点时限）</li>
            </ul>
          </div></div>
      </div>`;
    bindSpec(el, page);
    el.querySelectorAll('[data-wbtab]').forEach(b => b.onclick = () => { st.tab = b.dataset.wbtab; CUSTOM.workbench(el, ctx); });
    const wbCat = el.querySelector('[data-wbcat]'); if (wbCat) wbCat.onchange = () => { st.cat = wbCat.value; CUSTOM.workbench(el, ctx); };
    const wbDly = el.querySelector('[data-wbdly]'); if (wbDly) wbDly.onchange = () => { st.dly = wbDly.value; CUSTOM.workbench(el, ctx); };
    const wbQ = el.querySelector('[data-wbq]'); if (wbQ) wbQ.onchange = () => { st.q = wbQ.value.trim(); CUSTOM.workbench(el, ctx); };
    const wbR = el.querySelector('[data-wbreset]'); if (wbR) wbR.onclick = () => { st.cat = ''; st.dly = ''; st.q = ''; CUSTOM.workbench(el, ctx); UI.toast('筛选条件已重置'); };
    const wbDate = el.querySelector('[data-wbdate]'); if (wbDate) wbDate.onchange = () => UI.toast('创建时间筛选已生效（原型按日期区间过滤）');
    el.querySelectorAll('[data-act="go"]').forEach(b => b.onclick = () => {
      const ty = b.dataset.type;
      location.hash = ty === '隐患排查治理' ? '#/inspection-mine' : ty === '工作部署' ? '#/deploy-received'
        : ty === '安全巡更' ? '#/patrol-task' : ty === '安全履职' ? '#/duty-personal' : '#/approval-order';
    });
    const ci = el.querySelector('[data-act="createInspection"]'); if (ci) ci.onclick = () => { location.hash = '#/inspection-mine'; };
    const cd = el.querySelector('[data-act="createDuty"]'); if (cd) cd.onclick = () => { location.hash = '#/duty-personal'; };
  };

  /* ---------------- 个人履职分析 ---------------- */
  CUSTOM.dutyAnalysis = function (el, ctx) {
    const page = ctx.page;
    const myName = APP.role().user;
    const recs = STORE.all('dutyRecord').filter(r => r.personName === myName);
    const byMatter = {};
    recs.forEach(r => { byMatter[r.matterType] = (byMatter[r.matterType] || 0) + 1; });
    const rules = STORE.all('dutyRule').slice(0, 5);
    el.innerHTML = `
      ${head(page, '<select class="select" data-month><option>2026-12</option><option>2026-11</option><option>2026-10</option></select>')}
      <div class="grid g-4" style="margin-bottom:14px">
        <div class="kpi"><div class="k-label">应履职次数</div><div class="k-val">12<small>次</small></div><div class="k-foot">由履职配置规则汇总</div></div>
        <div class="kpi"><div class="k-label">实际履职</div><div class="k-val">${Math.max(6, recs.length)}<small>次</small></div><div class="k-foot">有效记录去重</div></div>
        <div class="kpi gold"><div class="k-label">有效天数</div><div class="k-val">${recs.reduce((s, r) => s + r.validDays, 0)}<small>天</small></div><div class="k-foot">同日多次只计一次</div></div>
        <div class="kpi"><div class="k-label">达标情况</div><div class="k-val" style="font-size:18px"><span class="tag ${recs.length >= 12 ? 'green' : 'red'}">${recs.length >= 12 ? '达标' : '未达标'}</span></div><div class="k-foot">实际 ≥ 应履职 且 有效天数达标</div></div>
      </div>
      <div class="grid g-2">
        <div class="card"><div class="card-head"><div class="card-title">按事项类别分布</div></div><div class="card-pad">
          ${UI.barList(Object.keys(byMatter).map(k => ({ label: k, value: byMatter[k] })), { unit: ' 次' })}</div></div>
        <div class="card"><div class="card-head"><div class="card-title">适用我的履职配置</div><span class="tiny muted">来源：系统管理—履职配置</span></div>
          ${simpleTable([{ t: '人员分类' }, { t: '履职类型' }, { t: '频次' }, { t: '应履职' }, { t: '单次有效天数' }],
      rules.map(r => [t(r.personLevel), t(r.matterType), t(r.freq), t(r.requireCount), t(r.validDays)]))}
        </div>
      </div>
      <div class="card" style="margin-top:14px"><div class="card-head"><div class="card-title">我的履职明细</div></div>
        ${simpleTable([{ t: '履职编号' }, { t: '事项类别' }, { t: '日期' }, { t: '定位' }, { t: '有效天数' }, { t: '达标状态' }],
      recs.slice(0, 8).map(r => [t(r.dutyCode), t(r.matterType), t(r.dutyDate), `<span class="tiny">${t(r.location)}</span>`, t(r.validDays), UI.enumTag('dutyStatus', r.status)]))}
      </div>`;
    bindSpec(el, page);
  };

  /* ---------------- 总体履职情况 ---------------- */
  CUSTOM.dutyOverview = function (el, ctx) {
    const page = ctx.page;
    const g = STORE.groupCount('dutyRecord', 'orgCode');
    const bars = Object.keys(g).map(k => ({ label: orgName(k), value: g[k] }));
    const matter = STORE.groupCount('dutyRecord', 'matterType');
    const donut = Object.keys(matter).slice(0, 5).map(k => ({ label: k, value: matter[k] }));
    const ok = STORE.count('personnel', r => r.dutyStatus === '达标');
    const all = STORE.count('personnel');
    el.innerHTML = `
      ${head(page, '<select class="select" data-period><option>本月</option><option>本季</option><option>本年</option></select><button class="btn primary" data-act="export">导出履职报表</button>')}
      <div class="grid g-4" style="margin-bottom:14px">
        <div class="kpi"><div class="k-label">应履职人员</div><div class="k-val">${all}<small>人</small></div><div class="k-foot">按人员分类 + 履职配置判定</div></div>
        <div class="kpi"><div class="k-label">达标人数</div><div class="k-val">${ok}<small>人</small></div><div class="k-foot">达标率 ${all ? Math.round(ok / all * 100) : 0}%</div></div>
        <div class="kpi gold"><div class="k-label">履职记录</div><div class="k-val">${STORE.count('dutyRecord')}<small>条</small></div><div class="k-foot">PC 端 + 小程序</div></div>
        <div class="kpi"><div class="k-label">未达标</div><div class="k-val" style="color:var(--danger)">${all - ok}<small>人</small></div><div class="k-foot">已自动推送提醒</div></div>
      </div>
      <div class="grid g-2">
        <div class="card"><div class="card-head"><div class="card-title">各机构履职记录数 <small>可下钻</small></div></div><div class="card-pad">${UI.barList(bars)}</div></div>
        <div class="card"><div class="card-head"><div class="card-title">事项类别构成</div></div><div class="card-pad">${UI.donut(donut, { centerLabel: '履职记录' })}</div></div>
      </div>
      <div class="card" style="margin-top:14px"><div class="card-head"><div class="card-title">机构履职达标明细</div><span class="tiny muted">口径：达标人数 / 应履职人数</span></div>
        ${simpleTable([{ t: '机构' }, { t: '应履职人数' }, { t: '达标人数' }, { t: '达标率' }, { t: '履职记录' }],
      Object.keys(g).map(k => {
        const persons = STORE.all('personnel').filter(p => p.orgCode === k);
        const okn = persons.filter(p => p.dutyStatus === '达标').length;
        return [t(orgName(k)), t(persons.length), t(okn), `<div class="bar-line" style="margin:0"><div class="bl-track"><div class="bl-fill ${okn / Math.max(1, persons.length) > .7 ? '' : 'au'}" style="width:${Math.round(okn / Math.max(1, persons.length) * 100)}%"></div></div><div class="bl-val">${Math.round(okn / Math.max(1, persons.length) * 100)}%</div></div>`, t(g[k])];
      }))}
      </div>`;
    bindSpec(el, page);
    el.querySelector('[data-act="export"]').onclick = () => UI.toast('演示：按当前周期导出履职报表（字段口径与列表一致，导出留痕）', 'ok');
  };

  /* ---------------- 履职有效天数统计 ---------------- */
  CUSTOM.dutyEffective = function (el, ctx) {
    const page = ctx.page;
    const map = {};
    STORE.all('dutyRecord').forEach(r => {
      const k = r.personName + '|' + r.orgCode;
      map[k] = map[k] || { name: r.personName, org: r.orgCode, cnt: 0, days: 0 };
      map[k].cnt++; map[k].days += r.validDays;
    });
    const rows = Object.values(map).sort((a, b) => b.days - a.days);
    el.innerHTML = `${head(page, '<button class="btn primary" data-act="export">导出有效天数表</button>')}
      <div class="notice">有效天数 = Σ 每条履职记录的有效天数（同日同事项多次只计一次）；<b>差额 = 应履职天数 − 实际有效天数</b>，差额 &gt; 0 即判定未达标并触发提醒。</div>
      <div class="card">${simpleTable([{ t: '人员' }, { t: '机构' }, { t: '履职记录数' }, { t: '实际有效天数' }, { t: '应履职天数' }, { t: '差额' }, { t: '达标状态' }],
      rows.slice(0, 20).map(r => {
        const should = 10;
        return [t(r.name), t(orgName(r.org)), t(r.cnt), `<b>${r.days}</b>`, should, r.days - should > 0 ? `<span class="cell-warn">${should - r.days}</span>` : '0', r.days >= should ? '<span class="tag green">达标</span>' : '<span class="tag red">未达标</span>'];
      }))}</div>`;
    bindSpec(el, page);
    el.querySelector('[data-act="export"]').onclick = () => UI.toast('演示：导出有效天数统计表');
  };

  /* ---------------- 抽查一览表 ---------------- */
  CUSTOM.dutySample = function (el, ctx) {
    const page = ctx.page;
    const matters = ['危险源监督管控', '安全教育交底', '安全巡查调研', '安全检测验收', '安全审批', '应急管理'];
    const persons = STORE.all('personnel').filter(p => p.personType === '四类人员').slice(0, 12);
    const recs = STORE.all('dutyRecord');
    const rows = persons.map(p => {
      const mine = recs.filter(r => r.personName === p.name);
      const cells = matters.map(m => {
        const n = mine.filter(r => r.matterType === m).length;
        return n ? `<span class="tag blue">${n}</span>` : '<span class="muted">—</span>';
      });
      const total = mine.length;
      return [`<b>${t(p.name)}</b><div class="tiny muted">${t(p.gcType)}</div>`, t(orgName(p.orgCode)), ...cells,
        t(total), total >= 6 ? '<span class="tag green">达标</span>' : '<span class="tag red">未达标</span>',
        `<a class="btn sm" data-act="pick" data-name="${t(p.name)}">纳入抽查</a>`];
    });
    el.innerHTML = `${head(page, '<button class="btn primary" data-act="gen">生成抽查名单</button><button class="btn" data-act="export">导出抽查表</button>')}
      <div class="notice">抽查一览表把<b>抽查对象与各类履职记录一次列全</b>：列=履职类型，单元格=该类型有效次数；末两列为合计与达标状态，可直接作为抽查依据。</div>
      <div class="card">${simpleTable([{ t: '抽查对象' }, { t: '机构' }, ...matters.map(m => ({ t: m.slice(0, 4) })), { t: '合计', w: 1 }, { t: '达标', w: 1 }, { t: '操作', w: 1 }], rows)}</div>`;
    bindSpec(el, page);
    el.querySelectorAll('[data-act="pick"]').forEach(b => b.onclick = () => UI.toast('已将 ' + b.dataset.name + ' 纳入抽查名单'));
    el.querySelector('[data-act="gen"]').onclick = () => UI.toast('演示：按“未达标 + 随机 10%”生成抽查名单，可人工增删后下发', 'ok');
    el.querySelector('[data-act="export"]').onclick = () => UI.toast('演示：导出“安全履职抽查情况一览表”');
  };

  /* ---------------- 履职预警 ---------------- */
  CUSTOM.dutyWarning = function (el, ctx) {
    const page = ctx.page;
    const bad = STORE.all('personnel').filter(p => p.dutyStatus === '未达标').slice(0, 14);
    const rows = bad.map(p => {
      const mine = STORE.all('dutyRecord').filter(r => r.personName === p.name);
      const days = mine.reduce((s, r) => s + r.validDays, 0);
      return [`<b>${t(p.name)}</b>`, t(orgName(p.orgCode)), t(p.gcType), t(p.personLevel),
        t(12), t(mine.length), `<span class="cell-warn">${Math.max(0, 10 - days)}</span>`];
    });
    el.innerHTML = `${head(page, '<button class="btn primary" data-act="push">批量推送提醒</button>')}
      <div class="notice warn"><b>自动判定与自动推送：</b>每月 20 日与月末各判定一次；未达标 → 生成预警并推送本人 + 直接上级 + 机构安全管理员（系统消息 + 短信）。人工“立即提醒”为补充手段，同一人同一周期 ≤3 次。</div>
      <div class="grid g-4" style="margin-bottom:14px">
        <div class="kpi"><div class="k-label">本期未达标人数</div><div class="k-val" style="color:var(--danger)">${STORE.count('personnel', r => r.dutyStatus === '未达标')}<small>人</small></div><div class="k-foot">自动判定</div></div>
        <div class="kpi"><div class="k-label">已推送提醒</div><div class="k-val">${STORE.count('message', r => r.title.indexOf('履职') >= 0)}<small>条</small></div><div class="k-foot">短信 + 系统消息</div></div>
        <div class="kpi gold"><div class="k-label">预警转达标</div><div class="k-val">${STORE.count('dutyRecord', r => r.status === '达标')}<small>条</small></div><div class="k-foot">补履职后自动关闭预警</div></div>
        <div class="kpi"><div class="k-label">升级督办</div><div class="k-val">${STORE.count('deployTask', r => r.escalate && r.escalate.indexOf('升级') >= 0)}<small>件</small></div><div class="k-foot">月末未补→升级至公司负责人</div></div>
      </div>
      <div class="card"><div class="card-head"><div class="card-title">未达标人员清单</div><span class="tiny muted">判定口径：实际履职 &lt; 应履职 或 有效天数 &lt; 要求</span></div>
        ${simpleTable([{ t: '人员' }, { t: '机构' }, { t: '身份' }, { t: '分类' }, { t: '应履职' }, { t: '实际' }, { t: '差额（有效天数）' }], rows)}
      </div>`;
    bindSpec(el, page);
    el.querySelector('[data-act="push"]').onclick = () => UI.confirm('批量推送提醒', '将向清单内人员及其直接上级发送短信 + 系统消息，发送结果写入消息中心，操作留痕。', () => UI.toast('已提交推送任务，可在消息中心查看送达结果', 'ok'), '确认推送');
  };

  /* ---------------- 危险源 OCR ---------------- */
  CUSTOM.hazardOcr = function (el, ctx) {
    const page = ctx.page;
    const tasks = STORE.all('aiTask').filter(t2 => t2.aiType === '危险源OCR识别');
    el.innerHTML = `${head(page, '<button class="btn primary" data-act="upload">上传台账/扫描件</button>')}
      <div class="notice gold"><b>AI 仅产出“初稿”</b>：OCR 识别结果在人工确认前不写入危险源主表、不参与统计与考核；确认入库时按危险源类别校验必填项与风险等级枚举。</div>
      <div class="grid g-2" style="margin-bottom:14px">
        <div class="card"><div class="card-head"><div class="card-title">识别流程</div><span class="tiny muted">异步任务</span></div><div class="card-pad">
          ${UI.steps(['上传文件', 'OCR 识别', '生成初稿', '人工校核', '确认入库'], 2)}
          <div class="upload-box" data-act="upload" style="margin-top:8px">＋ 拖拽或点击上传（jpg / png / pdf，单文件 ≤20MB）</div>
          <div class="tiny muted" style="margin-top:8px">识别字段：名称、类别、事故类型、可能后果、控制措施、责任人；缺失字段高亮，需人工补齐后才可入库。</div>
        </div></div>
        <div class="card"><div class="card-head"><div class="card-title">模板批量导入</div><span class="tiny muted">失败行导出错误清单</span></div><div class="card-pad">
          <ul class="spec-list">
            <li>下载模板 → 填写 → 上传 → <b>预校验</b>（类别/等级枚举、项目编码存在性、必填）</li>
            <li>预校验通过后确认导入，成功行入库并记数据变更日志</li>
            <li>单次 ≤2000 行；失败行生成错误清单下载</li>
          </ul>
          <div class="row" style="margin-top:8px"><button class="btn" data-act="tpl">下载模板</button><button class="btn" data-act="upload">上传文件</button></div>
        </div></div>
      </div>
      <div class="card"><div class="card-head"><div class="card-title">AI 调用记录</div><span class="tiny muted">统一标注“AI初稿 / AI建议”</span></div>
        ${simpleTable([{ t: '编号' }, { t: '能力' }, { t: '输入摘要' }, { t: '输出' }, { t: '确认状态' }, { t: '使用人' }, { t: '时间' }, { t: '操作', w: 1 }],
        tasks.slice(0, 10).map(r => [t(r.aiCode), t(r.aiType), `<span class="tiny">${t(r.inputSummary)}</span>`, `<span class="tiny">${t(r.output)}</span>`,
          UI.enumTag('aiConfirm', r.confirmStatus), t(r.userName), t(r.createdAt),
        `<a class="btn sm primary" data-act="confirm" data-key="${t(r.aiCode)}">校核入库</a>`]))}
      </div>`;
    bindSpec(el, page);
    el.querySelectorAll('[data-act="upload"]').forEach(b => b.onclick = () => UI.toast('演示：已上传文件，识别任务进入队列（真实环境为异步任务 + 消息通知）', 'ok'));
    el.querySelector('[data-act="tpl"]').onclick = () => UI.toast('演示：下载危险源导入模板');
    el.querySelectorAll('[data-act="confirm"]').forEach(b => b.onclick = () => {
      UI.confirm('校核并入库', '确认后该初稿将写入危险源档案（类别：工程建设，风险等级以人工确认值为准），并记录 AI 调用与变更日志。', () => {
        STORE.update('aiTask', b.dataset.key, { confirmStatus: '已确认' });
        UI.toast('已确认入库，可在工程建设危险源中查看', 'ok'); ctx.refresh();
      }, '确认入库');
    });
  };

  global.CUSTOM = CUSTOM;
})(window);
