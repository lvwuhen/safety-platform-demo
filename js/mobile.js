/* =========================================================================
 * mobile.js —— 小程序端原型（在 PC 原型内以手机容器呈现）
 * 覆盖：登录、首页驾驶舱、安全管理、我的待办、我的、快捷新增、各业务列表与现场表单
 * ========================================================================= */
(function (global) {
  'use strict';
  const CUSTOM = global.CUSTOM;
  const t = (x) => UI.esc(x);

  /* 宫格入口与现网小程序「首页/安全管理」一一对齐（2026-12-31 核对，共 25 个入口，分 10 组） */
  const MINI_MODULES = [
    { k: 'orgSurvey', g: '', n: '机构安全概况', i: '况', entity: 'project', view: 'orgSurvey' },
    { k: 'person', g: '人员管理', n: '四类人员', i: '人', entity: 'personnel', view: 'personnel' },
    { k: 'frontline', g: '人员管理', n: '一线人员', i: '工', entity: 'personnel', filter: { personType: '一线人员' } },
    { k: 'credit', g: '人员管理', n: '人员信用', i: '信', entity: 'creditRecord' },
    { k: 'hazard', g: '风险分级管控及隐患排查治理', n: '危险源管理', i: '⚠', entity: 'hazardSource' },
    { k: 'inspection', g: '风险分级管控及隐患排查治理', n: '隐患排查治理', i: '✓', entity: 'inspection', create: 'inspectionNew' },
    { k: 'patrol', g: '风险分级管控及隐患排查治理', n: '安全巡更', i: '◎', entity: 'patrolTask', create: 'patrolRun' },
    { k: 'dutyquery', g: '安全履职管理', n: '安全履职查询', i: '☰', entity: 'dutyRecord' },
    { k: 'dutymine', g: '安全履职管理', n: '个人履职查询', i: '己', entity: 'dutyRecord', filter: { mine: 1 } },
    { k: 'm1', g: '安全工作部署', n: '危险源监督管控', i: '控', entity: 'dutyRecord', create: 'dutyNew', matter: '危险源监督管控' },
    { k: 'm2', g: '安全工作部署', n: '安全教育交底', i: '教', entity: 'dutyRecord', create: 'dutyNew', matter: '安全教育交底' },
    { k: 'm3', g: '安全工作部署', n: '安全巡查调研', i: '巡', entity: 'dutyRecord', create: 'dutyNew', matter: '安全巡查调研' },
    { k: 'm4', g: '安全工作部署', n: '安全传达部署', i: '达', entity: 'dutyRecord', create: 'dutyNew', matter: '安全传达部署' },
    { k: 'm5', g: '安全工作部署', n: '安全标准建设', i: '标', entity: 'dutyRecord', create: 'dutyNew', matter: '安全标准建设' },
    { k: 'm6', g: '安全工作部署', n: '安全检测验收', i: '验', entity: 'dutyRecord', create: 'dutyNew', matter: '安全检测验收' },
    { k: 'm7', g: '安全工作部署', n: '安全审批', i: '批', entity: 'dutyRecord', create: 'dutyNew', matter: '安全审批' },
    { k: 'equipment', g: '', n: '设备安全管理', i: '设', entity: 'equipment' },
    { k: 'emergency', g: '', n: '应急管理', i: '盾', entity: 'emergencySite' },
    { k: 'riskwork', g: '其他工作', n: '风险作业管理', i: '险', entity: 'approvalOrder' },
    { k: 'limited', g: '其他工作', n: '有限空间作业', i: '⊘', entity: 'approvalOrder', filter: { orderType: '有限空间作业' } },
    { k: 'party', g: '', n: '相关方管理', i: '联', entity: 'party' },
    { k: 'site', g: '应急管理', n: '重点部位', i: '位', entity: 'emergencySite', filter: {} },
    { k: 'force', g: '应急管理', n: '救援力量', i: '力', entity: 'emergencyForce' },
    { k: 'edevice', g: '应急管理', n: '救援设备', i: '备', entity: 'emergencyDevice' },
    { k: 'goods', g: '应急管理', n: '救援物资', i: '资', entity: 'emergencyGoods' }
  ];

  const M = { screen: 'home', stack: [], param: {}, tab: '待办', listTab: 0 };

  function push(screen, param) { M.stack.push({ s: M.screen, p: M.param }); M.screen = screen; M.param = param || {}; }
  function back() { const last = M.stack.pop(); if (last) { M.screen = last.s; M.param = last.p; } }
  function go(screen) { M.screen = screen; M.param = {}; M.stack = M.stack.length ? [M.stack[0]] : []; }

  /* --------- 首页：安全生产决策驾驶舱 --------- */
  function home() {
    const role = APP.role();
    const per = STORE.all('personnel').filter(p => VIEWS.inScope(p, VIEWS.scopeOf(role)));
    const hz = STORE.all('hazardSource').filter(p => VIEWS.inScope(p, VIEWS.scopeOf(role)));
    const ins = STORE.all('inspection');
    const closed = ins.filter(i => i.status === '已归档').length;
    const hzByLevel = STORE.groupCount('hazardSource', 'riskLevel');
    const news = STORE.all('news').filter(n => n.status === '已发布').slice(0, 3);
    const four = STORE.groupCount('personnel', 'personLevel');
    return `
      <div class="mini-hero">
        <h3>安全生产决策驾驶舱</h3>
        <div class="sub2">${t(orgName(role.org))} · ${t(role.name)}</div>
        <div class="org-switch">本机构 <span>▾</span></div>
      </div>
      <div class="mini-sec">
        <h4>机构概况 <span class="more" data-mgo="safety">全部 ›</span></h4>
        <div class="mini-kpis">
          <div class="k"><div class="v">${per.length}</div><div class="l">人员</div></div>
          <div class="k"><div class="v">${hz.length}</div><div class="l">危险源</div></div>
          <div class="k"><div class="v">${ins.length}</div><div class="l">检查单</div></div>
          <div class="k"><div class="v">${Math.round(closed / Math.max(1, ins.length) * 100)}%</div><div class="l">闭环率</div></div>
        </div>
      </div>
      <div class="mini-sec">
        <h4>危险源分级 <span class="more">一级至四级</span></h4>
        ${UI.barList(['一级', '二级', '三级', '四级'].map(l => ({ label: l, value: hzByLevel[l] || 0, tone: l === '一级' ? 'au' : '' })))}
      </div>
      <div class="mini-sec">
        <h4>安全检查情况 <span class="more">本月</span></h4>
        <div class="mini-kpis">
          <div class="k"><div class="v">${ins.reduce((s, i) => s + i.hazardCount, 0)}</div><div class="l">发现隐患</div></div>
          <div class="k"><div class="v gold">${closed}</div><div class="l">已闭环</div></div>
          <div class="k"><div class="v">${ins.reduce((s, i) => s + (i.participants || 0), 0)}</div><div class="l">参与人次</div></div>
          <div class="k"><div class="v">${Math.round(closed / Math.max(1, ins.length) * 100)}%</div><div class="l">整改率</div></div>
        </div>
      </div>
      <div class="mini-sec">
        <h4>四类人员与一线人员</h4>
        <div class="mini-kpis">
          ${['A类', 'B类', 'C类', 'D类'].map(l => `<div class="k"><div class="v">${four[l] || 0}</div><div class="l">${l}</div></div>`).join('')}
        </div>
        <div class="mini-kpis" style="margin-top:8px">
          <div class="k"><div class="v">${four['建筑一线'] || 0}</div><div class="l">建筑一线</div></div>
          <div class="k"><div class="v">${four['生产一线'] || 0}</div><div class="l">生产一线</div></div>
          <div class="k"><div class="v">${STORE.count('emergencySite')}</div><div class="l">重点部位</div></div>
          <div class="k"><div class="v">${STORE.sum('emergencyGoods', 'quantity')}</div><div class="l">救援物资</div></div>
        </div>
      </div>
      <div class="mini-list">
        <div class="mini-cell" style="background:#fff"><div class="ci">闻</div><div class="ct"><b>新闻中心</b><span>安全动态与工作通报</span></div><div class="cr">更多 ›</div></div>
        ${news.map(n => `<div class="mini-cell" data-mnews="${t(n.newsCode)}"><div class="ci">／</div>
          <div class="ct"><b>${t(n.title)}</b><span>${t(n.publishDate)} · 浏览 ${n.viewCount}</span></div><div class="cr">›</div></div>`).join('')}
      </div>
      <div class="mini-note">数据口径与 PC 端驾驶舱一致；范围按账号绑定的机构与身份加载，成员公司之间数据互不可见。</div>`;
  }

  /* --------- 安全管理 --------- */
  function safety() {
    const groups = [];
    MINI_MODULES.forEach(m => {
      const g = m.g || '常用';
      let o = groups.find(x => x.g === g); if (!o) { o = { g, list: [] }; groups.push(o); }
      o.list.push(m);
    });
    return `<div class="mini-sec" style="margin-top:12px"><h4>安全管理 <span class="more">执行中的任务 ${STORE.count('deployTask', r => r.status === '进行中')} 个</span></h4>
        ${groups.map(gr => `<div class="mini-group-t">${t(gr.g)}</div>
          <div class="mini-grid">${gr.list.map(m => `<div class="g" data-mmod="${m.k}"><div class="gi">${m.i}</div><div class="gt">${m.n}</div></div>`).join('')}</div>`).join('')}
      </div>
      <div class="mini-list">
        <div class="mini-cell" data-mgo="dutynew"><div class="ci">✎</div><div class="ct"><b>履职事项登记</b><span>按事项类别登记日常履职</span></div><div class="cr">›</div></div>
        <div class="mini-cell" data-mgo="knowledge"><div class="ci">书</div><div class="ct"><b>安全知识库（学习中心）</b><span>制度、预案与培训资料</span></div><div class="cr">›</div></div>
      </div>`;
  }

  /* --------- 我的待办 --------- */
  function todo() {
    const tabs = ['待办', '已办', '办结', '抄送'];
    const items = [];
    STORE.all('inspection').filter(r => ['待审批', '待整改', '待整改审核', '待复核'].includes(r.status)).slice(0, 5).forEach(r =>
      items.push({ tt: r.title, meta: r.checkCode + ' · ' + projectName(r.projectCode), st: r.status, en: 'inspectionStatus', go: 'inspection' }));
    STORE.all('deployTask').filter(r => r.status === '进行中').slice(0, 3).forEach(r =>
      items.push({ tt: r.title, meta: '工作部署 · ' + r.publisher, st: r.status, en: 'deployStatus', go: 'deploy' }));
    STORE.all('approvalOrder').filter(r => ['待审核', '待审批', '待准入'].includes(r.status)).slice(0, 2).forEach(r =>
      items.push({ tt: '有限空间作业：' + r.part, meta: r.orderCode, st: r.status, en: 'orderStatus', go: 'limited' }));
    return `<div class="mini-tabs">${tabs.map(x => `<div class="t ${M.tab === x ? 'on' : ''}" data-mtab="${x}">${x}</div>`).join('')}</div>
      <div class="mini-toolbar"><span class="chip on">全部类型</span><span class="chip">隐患排查</span><span class="chip">工作部署</span><span class="chip">审批</span></div>
      ${items.length ? items.map(i => `<div class="mini-card"><div class="top"><div class="tt">${t(i.tt)}</div>${UI.enumTag(i.en, i.st)}</div>
        <div class="meta">${t(i.meta)}</div>
        <div class="foot"><span class="tiny muted">${M.tab === '待办' ? '点击卡片进入办理' : '已办结事项只读'}</span>
        <button class="mini-btn primary" data-mgo="${i.go}">去办理</button></div></div>`).join('')
        : '<div class="mini-empty">太棒了，暂无待办事项</div>'}`;
  }

  /* --------- 我的 --------- */
  function mine() {
    const role = APP.role();
    return `<div class="mini-hero" style="padding-bottom:34px">
        <h3>${t(role.user)}</h3><div class="sub2">${t(role.name)} · ${t(orgName(role.org))}</div>
        <div class="org-switch" data-mgo="switchRole">切换身份 <span>▾</span></div>
      </div>
      <div class="mini-list" style="margin-top:-24px">
        <div class="mini-cell" data-mgo="msg"><div class="ci">信</div><div class="ct"><b>消息中心</b><span>${STORE.count('message', r => r.readStatus === '未读')} 条未读</span></div><div class="cr">›</div></div>
        <div class="mini-cell" data-mgo="todo"><div class="ci">待</div><div class="ct"><b>我的任务</b><span>待办、已办与抄送</span></div><div class="cr">›</div></div>
        <div class="mini-cell" data-mgo="tags"><div class="ci">签</div><div class="ct"><b>标签管理</b><span>个人检查单标签</span></div><div class="cr">›</div></div>
        <div class="mini-cell" data-mgo="pwd"><div class="ci">锁</div><div class="ct"><b>修改密码</b><span>复用一体化统一认证</span></div><div class="cr">›</div></div>
        <div class="mini-cell" data-mgo="logout"><div class="ci">出</div><div class="ct"><b>退出登录</b><span>返回登录页</span></div><div class="cr">›</div></div>
      </div>
      <div class="mini-note">一人多身份、多项目不用记多套账号：登录后仅加载与本机构、身份相关的菜单与数据。</div>`;
  }

  /* --------- 机构安全概况（现网首页首个入口） --------- */
  function orgSurveyView() {
    const role = APP.role();
    const scope = VIEWS.scopeOf(role);
    const projs = PROJECTS.filter(p => VIEWS.inScope({ orgCode: p.org, projectCode: p.code, area: p.area }, scope));
    const rows = projs.map(p => {
      const hz = STORE.all('hazardSource').filter(h => h.projectCode === p.code).length;
      const ins = STORE.all('inspection').filter(h => h.projectCode === p.code);
      const closed = ins.filter(h => h.status === '已归档' || h.status === '正常').length;
      return { p, hz, ins: ins.length, rate: ins.length ? Math.round(closed / ins.length * 100) : 100 };
    });
    return `<div class="mini-toolbar"><span class="chip on">本机构</span><span class="chip">按风险</span><span class="chip">按闭环率</span></div>
      ${rows.map(r => `<div class="mini-card"><div class="top"><div class="tt">${t(r.p.name)}</div>
        <span class="tag ${r.rate >= 80 ? 'green' : r.rate >= 50 ? 'gold' : 'red'}">闭环 ${r.rate}%</span></div>
        <div class="meta">危险源 ${r.hz} 处 · 检查单 ${r.ins} 张 · ${t(r.p.type)}</div>
        <div class="foot"><span class="tiny muted">${t(r.p.area)} · 负责人 ${t(r.p.manager)}</span></div></div>`).join('')}
      <div class="mini-note">口径与 PC 驾驶舱一致：闭环率 =（已归档 + 正常）/ 检查单总数，按数据权限过滤。</div>`;
  }

  /* --------- 通用业务列表（小程序） --------- */
  function listView(mod) {
    const entity = mod.entity;
    if (mod.view === 'orgSurvey') return orgSurveyView();
    let rows = STORE.all(entity).slice();
    if (mod.filter) {
      if (mod.filter.mine) { const role = APP.role(); rows = rows.filter(r => r.personName === role.user); }
      Object.keys(mod.filter).forEach(k => { if (k !== 'mine') rows = rows.filter(r => r[k] === mod.filter[k]); });
    }
    rows = rows.slice(0, 20);
    if (M.param.stFilter) rows = rows.filter(r => M.param.stFilter.includes(r.status));
    const meta = ENTITIES[entity];
    const f = meta.fields;
    const title = (r) => r.title || r.name || r.personName || r.part || r.checkCode || r.taskCode || r.projectName || r.eqCode || r.sourceCode || r.partyCode || r.spCode || r.incCode || r.dutyCode || r.goodsCode || r.siteCode || r.forceCode || r.deviceCode || r.orderCode || r.kbCode || r.newsCode || '—';
    const sub = (r) => [r.projectCode ? projectName(r.projectCode) : '', r.checkDate || r.dutyDate || r.occurTime || r.planTime || r.nextCheck || r.dateRange || r.period || '', r.status || r.eqStatus || ''].filter(Boolean).join(' · ');
    const statusField = f.find(x => ['status', 'eqStatus', 'incStatus', 'partyStatus', 'orderStatus', 'smallProjectStatus'].includes(x[0]));
    return `<div class="mini-toolbar"><span class="chip on">全部</span><span class="chip">本月</span><span class="chip">按项目</span>
      ${mod.k === 'inspection' ? `${['待办', '已办', '办结'].map(x => `<span class="chip" data-mst="${x}">${x}</span>`).join('')}
        <span class="chip">隐患等级</span><span class="chip">是否处罚</span><span class="chip">标签</span>
        <span class="chip" data-mst="草稿箱">草稿箱</span>` : ''}
      <span class="chip" style="margin-left:auto;color:var(--primary);border-color:var(--primary-line)" data-mcreate="${mod.k}">＋ 新增</span></div>
      ${rows.map(r => `<div class="mini-card"><div class="top"><div class="tt">${t(title(r))}</div>
        ${statusField ? UI.enumTag(statusField[3] && statusField[3].enum || 'enabled', r[statusField[0]]) : ''}</div>
        <div class="meta">${t(sub(r))}</div>
        <div class="foot"><span class="tiny muted">${t(r[meta.key])}</span>
        <div class="row" style="gap:6px">${r.photos !== undefined ? '<button class="mini-btn">照片</button>' : ''}
          <button class="mini-btn primary" data-mdetail="${t(r[meta.key])}|${entity}">详情</button></div></div></div>`).join('')}
      <div class="mini-note">列表口径与 PC 端一致：按数据权限过滤，默认按时间倒序；支持下拉刷新与上拉加载更多。</div>`;
  }

  /* --------- 小程序端隐患新增 --------- */
  function inspectionNew() {
    return `<div class="mini-form">
      <div class="mini-fld"><label>检查主题 <span style="color:var(--danger)">*</span></label><input data-mf="title" placeholder="如：现场安全检查" value="现场安全检查" /></div>
      <div class="mini-fld"><label>所在项目 <span style="color:var(--danger)">*</span></label>
        <select data-mf="projectCode">${PROJECTS.map(p => `<option value="${p.code}">${t(p.name)}</option>`).join('')}</select></div>
      <div class="mini-fld"><label>受检单位 <span style="color:var(--danger)">*</span></label><input data-mf="inspectedOrg" value="项目部" /></div>
      <div class="mini-fld"><label>检查类型</label><select data-mf="checkType">${enumOf('inspectionType').map(x => `<option>${t(x[0])}</option>`).join('')}</select></div>
      <div class="mini-fld"><label>隐患等级</label><select data-mf="maxLevel">${enumOf('hazardLevel').map(x => `<option>${t(x[0])}</option>`).join('')}</select></div>
      <div class="mini-fld"><label>隐患描述 <span style="color:var(--danger)">*</span></label><textarea data-mf="desc" rows="3" placeholder="发现什么问题、在哪个部位">三层临边防护栏杆缺失 3 处</textarea></div>
      <div class="mini-fld"><label>整改要求</label><textarea data-mf="req" rows="2">3 日内补齐防护并报监理验收</textarea></div>
      <div class="mini-fld"><label>定位（小程序自动采集，不可修改）</label><div class="v tiny" style="color:var(--primary)">118.1032, 24.4821 · 集美区·杏林湾</div></div>
      <div class="mini-fld"><label>现场照片（0-9 张，≤10MB/张）</label><div class="v"><span class="mini-btn">＋ 拍照/相册</span> <span class="tiny muted">已选 2 张</span></div></div>
      <div class="mini-note">提交后进入“待审批”，按配置的审批人自动流转（现网无审批节点时限）；整改期限与 PC 端一致（检查日期 +7 天，重大隐患 +3 天）。可先存草稿。</div>
    </div>
    <div class="mini-submit" data-msubmit="inspection">提交</div>
    <div class="mini-submit ghost" data-msubmit="draft">存草稿</div>`;
  }

  function dutyNew() {
    return `<div class="mini-form">
      <div class="mini-fld"><label>事项类别 <span style="color:var(--danger)">*</span></label>
        <select data-mf="matterType">${enumOf('matterType').map(x => `<option ${M.param.matter === x[0] ? 'selected' : ''}>${t(x[0])}</option>`).join('')}</select></div>
      <div class="mini-fld"><label>履职日期</label><div class="v">2026-12-31（自动带出）</div></div>
      <div class="mini-fld"><label>履职定位</label><div class="v tiny" style="color:var(--primary)">118.1032, 24.4821 · 已定位（不可修改）</div></div>
      <div class="mini-fld"><label>履职情况 <span style="color:var(--danger)">*</span></label><textarea data-mf="content" rows="3" placeholder="填写本次履职的具体内容">巡查危险源管控措施落实情况，防护完好。</textarea></div>
      <div class="mini-fld"><label>关联检查单</label><select data-mf="relatedCheck"><option value="">不关联</option>
        ${STORE.all('inspection').slice(0, 6).map(r => `<option>${t(r.checkCode)}</option>`).join('')}</select></div>
      <div class="mini-fld"><label>共同履职人</label><input data-mf="coWorkers" placeholder="可多人，一并计入" /></div>
      <div class="mini-fld"><label>现场照片</label><div class="v"><span class="mini-btn">＋ 拍照</span></div></div>
      <div class="mini-note">提交后立即计入当月履职达标计算；同一天同一事项多次填报，有效天数只计一次。</div>
    </div>
    <div class="mini-submit" data-msubmit="duty">提交履职记录</div>`;
  }

  function patrolRun() {
    return `<div class="mini-form">
      <div class="mini-fld"><label>巡更任务</label><div class="v">RW0021 · 杏林湾商务营运中心夜间巡更</div></div>
      <div class="mini-fld"><label>要求时长 / 已计时</label><div class="v"><b style="color:var(--primary)">18:42</b> / 30:00 分钟</div></div>
      <div class="mini-fld"><label>轨迹点</label><div class="v tiny">已采集 46 个定位点（每 30 秒 1 个，不可修改）</div></div>
      <div class="mini-fld"><label>部位结果</label>
        <div class="v">
          <div class="row tiny" style="justify-content:space-between;padding:4px 0">配电房 <span class="tag green">正常</span></div>
          <div class="row tiny" style="justify-content:space-between;padding:4px 0">有限空间（污水井） <span class="tag orange">异常</span></div>
          <div class="row tiny" style="justify-content:space-between;padding:4px 0">材料堆场 <span class="tag gray">未填写</span></div>
        </div></div>
      <div class="mini-note">时长达标且部位全部填写才可提交；异常部位须转隐患（带出项目、危险源与照片），否则不可完成。</div>
    </div>
    <div class="mini-submit" data-msubmit="patrol">提交巡更结果</div>
    <div class="mini-submit ghost" data-msubmit="interrupt">中断（可继续）</div>`;
  }

  function knowledge() {
    const rows = STORE.all('knowledge').slice(0, 10);
    return `<div class="mini-toolbar"><span class="chip on">全部</span><span class="chip">制度</span><span class="chip">预案</span><span class="chip">培训</span>
      <span class="chip" style="margin-left:auto">关键词检索</span></div>
      ${rows.map(k => `<div class="mini-card"><div class="top"><div class="tt">${t(k.title)}</div><span class="tag blue">${t(k.kbType)}</span></div>
        <div class="meta">${t(k.fileName)} · ${t(k.version)} · 浏览 ${k.viewCount}</div>
        <div class="foot"><span class="tiny muted">学习进度 ${Math.min(100, 20 + k.viewCount % 80)}%</span><button class="mini-btn primary">学习</button></div></div>`).join('')}
      <div class="mini-note">知识内容由 PC 端统一维护，小程序只读；学习进度自动记录，支持关键词与 AI 语义检索。</div>`;
  }

  function newsList() {
    const rows = STORE.all('news').filter(n => n.status === '已发布').slice(0, 12);
    return `${rows.map(n => `<div class="mini-card"><div class="top"><div class="tt">${t(n.title)}</div></div>
      <div class="meta">${t((n.tags || []).join(' / '))} · ${t(n.publishDate)} · 浏览 ${n.viewCount}</div>
      <div class="foot"><span class="tiny muted">${t(n.summary || '')}</span><button class="mini-btn">查看</button></div></div>`).join('')}
      <div class="mini-note">按发布日期与浏览量排序，重点内容置顶（sort=999）；PC 端发布后两端同步。</div>`;
  }

  function detailSheet(entity, key) {
    const row = STORE.find(entity, key);
    if (!row) return;
    const meta = ENTITIES[entity];
    const kv = meta.fields.filter(f => f[3] && f[3].list !== 0).slice(0, 10)
      .map(f => `<div class="row tiny" style="justify-content:space-between;padding:4px 0;border-bottom:1px dashed var(--line-2)">
        <span class="muted">${t(f[1])}</span><span style="text-align:right;max-width:62%">${UI.cell(row, UI.fieldMeta(entity, f[0]), { entity })}</span></div>`).join('');
    const sheet = document.querySelector('.mini-sheet');
    sheet.innerHTML = `<h4>${t(row.name || row.title || row.checkCode || row.taskCode || key)}</h4>
      <div style="max-height:300px;overflow:auto">${kv}</div>
      <div class="mini-submit" style="margin:10px 0 0" data-msheet-close>关闭</div>`;
    document.querySelector('.mini-sheet-mask').classList.add('on');
    sheet.classList.add('on');
    sheet.querySelector('[data-msheet-close]').onclick = closeSheet;
    document.querySelector('.mini-sheet-mask').onclick = closeSheet;
  }
  function closeSheet() {
    document.querySelector('.mini-sheet').classList.remove('on');
    document.querySelector('.mini-sheet-mask').classList.remove('on');
  }

  function plusSheet() {
    const items = ['隐患排查治理', '安全审批', '安全检测验收', '安全教育交底', '设备安全管理', '危险源监督管控', '安全标准化建设', '会议传达部署', '应急管理', '巡查调研', '其他工作'];
    const sheet = document.querySelector('.mini-sheet');
    sheet.innerHTML = `<h4>快捷新增（11 类）</h4><div class="grid3">
      ${items.map(i => `<div class="it" data-mquick="${t(i)}">${t(i)}</div>`).join('')}</div>
      <div class="mini-note">现场要记什么直接点，不用层层翻菜单；隐患排查治理进入检查单登记，其余 10 类进入履职事项登记并预置事项类别。</div>`;
    document.querySelector('.mini-sheet-mask').classList.add('on');
    sheet.classList.add('on');
    sheet.querySelectorAll('[data-mquick]').forEach(b => b.onclick = () => {
      closeSheet();
      if (b.dataset.mquick === '隐患排查治理') push('form', { kind: 'inspectionNew' });
      else { push('form', { kind: 'dutyNew' }); }
    });
    document.querySelector('.mini-sheet-mask').onclick = closeSheet;
  }

  /* --------- 渲染入口 --------- */
  CUSTOM.mobile = function (el, ctx) {
    const page = ctx.page;
    const role = APP.role();

    function body() {
      switch (M.screen) {
        case 'home': return home();
        case 'safety': return safety();
        case 'todo': return todo();
        case 'mine': return mine();
        case 'list': { const mod = MINI_MODULES.find(m => m.k === M.param.k) || MINI_MODULES[0]; return listView(mod); }
        case 'knowledge': return knowledge();
        case 'news': return newsList();
        case 'form': return M.param.kind === 'inspectionNew' ? inspectionNew() : M.param.kind === 'dutyNew' ? dutyNew() : patrolRun();
        case 'login': return `<div class="mini-login">
            <img class="logo" src="img/logo-full.png" alt="厦门资源集团" />
            <h2>集团安全生产管理平台</h2><p>手机号 + 密码登录，首次登录需勾选用户协议与隐私政策</p>
            <div class="field"><span>账号</span><input value="13805921001" /></div>
            <div class="field"><span>密码</span><input type="password" value="********" /></div>
            <div class="agree">☑ 我已阅读并同意《用户协议》《隐私政策》</div>
            <div class="mini-submit" data-mlogin>登 录</div>
            <div class="mini-note" style="text-align:center;margin-top:14px">登录后按账号绑定的机构与身份加载可见菜单与数据</div>
          </div>`;
        default: return home();
      }
    }

    const titles = { home: '首页', safety: '安全管理', todo: '我的待办', mine: '我的', knowledge: '安全知识库', news: '新闻中心', login: '登录' };
    let title = titles[M.screen] || '';
    if (M.screen === 'list') { const m = MINI_MODULES.find(x => x.k === M.param.k); title = m ? m.n : '列表'; }
    if (M.screen === 'form') title = M.param.kind === 'inspectionNew' ? '隐患上报' : M.param.kind === 'dutyNew' ? '履职事项登记' : '巡更执行';

    const tabbar = ['login'].includes(M.screen) ? '' : `<div class="mini-tabbar">
        <div class="tb ${M.screen === 'home' ? 'on' : ''}" data-mnav="home"><div class="i">⌂</div>首页</div>
        <div class="tb ${M.screen === 'safety' ? 'on' : ''}" data-mnav="safety"><div class="i">▦</div>安全管理</div>
        <div class="tb plus" data-mplus><div class="i">＋</div></div>
        <div class="tb ${M.screen === 'todo' ? 'on' : ''}" data-mnav="todo"><div class="i">☰</div>我的待办</div>
        <div class="tb ${M.screen === 'mine' ? 'on' : ''}" data-mnav="mine"><div class="i">◍</div>我的</div>
      </div>`;

    el.innerHTML = `
      <div class="page-head"><div><div class="page-title">小程序端原型${UI.sp('mobile-P')}</div>
        <div class="page-desc">同一套数据与口径的移动端：现场采集、待办处理与查询。左侧为手机容器内的可点原型，右侧为页面清单与实现规则要点。</div></div>
        <div class="page-actions"><button class="btn" data-act="openSpec">实现规则</button>
          <button class="btn primary" data-mnav="home">回到首页</button></div></div>
      <div class="mobile-stage">
        <div class="phone"><div class="phone-notch"></div><div class="phone-screen">
          <div class="mini">
            <div class="mini-status"><span>9:41</span><span class="r">▮▮▮ ⌁ ▰</span></div>
            <div class="mini-nav">${M.stack.length && M.screen !== 'home' ? '<span class="back" data-mback>‹</span>' : ''}
              ${t(title)}<span class="caps"><i></i><i></i><i></i></span></div>
            <div class="mini-body">${body()}</div>
            ${tabbar}
            <div class="mini-sheet-mask"></div>
            <div class="mini-sheet"></div>
          </div>
        </div></div>
        <div class="mobile-side">
          <div class="card"><div class="card-head"><div class="card-title">小程序端页面（21 项）</div></div>
            <div class="card-pad">
              <ul class="spec-list">
                <li>登录与身份切换 · 首页（驾驶舱）· 安全管理 · 我的待办 · 我的 · 快捷新增</li>
                <li>人员 / 危险源（三类）/ 隐患 / 巡更 / 履职 / 部署 / 有限空间 / 相关方 / 应急 / 小散工程 / 特种设备 / 事故事件</li>
                <li>安全知识库（学习中心）· 新闻中心</li>
              </ul>
            </div></div>
          <div class="card"><div class="card-head"><div class="card-title">与 PC 端的关系</div></div>
            <div class="card-pad tiny sub">
              同一套接口与字段；小程序只做现场采集与办理，不另建资料（知识库、新闻为只读）。
              定位不可修改、时长不达标不可提交、异常部位必须转隐患，是本端三条硬规则。
            </div></div>
          <div class="card"><div class="card-head"><div class="card-title">移动端规则要点</div></div>
            <div class="card-pad tiny sub">
              <div>· 定位：进入表单即采集，展示经纬度与地址，不可手工修改</div>
              <div>· 弱网：提交失败本地暂存，恢复网络自动补传</div>
              <div>· 权限：按账号绑定机构与身份加载菜单，无权限入口不渲染</div>
              <div>· 与 PC 差异：小程序不支持批量导入导出与系统配置</div>
            </div></div>
        </div>
      </div>`;

    if (el.querySelector('[data-act="openSpec"]')) el.querySelector('[data-act="openSpec"]').onclick = () => UI.openSpec(page);

    const rerender = () => CUSTOM.mobile(el, ctx);
    el.querySelectorAll('[data-mnav]').forEach(b => b.onclick = () => { go(b.dataset.mnav); rerender(); });
    el.querySelectorAll('[data-mback]').forEach(b => b.onclick = () => { back(); rerender(); });
    el.querySelectorAll('[data-mtab]').forEach(b => b.onclick = () => { M.tab = b.dataset.mtab; rerender(); });
    el.querySelectorAll('[data-mmod]').forEach(b => b.onclick = () => { M.param.stFilter = null; push('list', { k: b.dataset.mmod }); rerender(); });
    el.querySelectorAll('[data-mst]').forEach(b => b.onclick = () => {
      const map = { '待办': ['待审批', '待整改', '待整改审核', '待复核'], '已办': ['已整改', '审核驳回', '审批驳回'], '办结': ['已归档', '正常'], '草稿箱': ['草稿'] };
      M.param.stFilter = map[b.dataset.mst] || null;
      rerender();
      UI.toast('已按「' + b.dataset.mst + '」筛选');
    });
    el.querySelectorAll('[data-mgo]').forEach(b => b.onclick = () => {
      const k = b.dataset.mgo;
      if (k === 'todo') { go('todo'); rerender(); return; }
      if (k === 'switchRole') { UI.toast('小程序端演示：切换身份后按新身份加载菜单与数据'); return; }
      if (k === 'msg') { UI.toast('小程序端演示：消息中心'); return; }
      if (k === 'logout') { go('login'); rerender(); return; }
      if (k === 'safety') { go('safety'); rerender(); return; }
      if (k === 'dutyquery' || k === 'deploy' || k === 'limited' || k === 'inspection') { push('list', { k: k === 'dutyquery' ? 'duty' : k }); rerender(); return; }
      if (k === 'dutynew') { push('form', { kind: 'dutyNew' }); rerender(); return; }
      if (k === 'knowledge') { push('knowledge'); rerender(); return; }
      UI.toast('演示：进入 ' + k);
    });
    el.querySelectorAll('[data-mnews]').forEach(b => b.onclick = () => UI.toast('演示：新闻详情（PC 端发布内容两端同步）'));
    el.querySelectorAll('[data-mdetail]').forEach(b => b.onclick = () => {
      const [key, entity] = b.dataset.mdetail.split('|');
      detailSheet(entity, key);
    });
    el.querySelectorAll('[data-mcreate]').forEach(b => b.onclick = () => {
      const mod = MINI_MODULES.find(m => m.k === b.dataset.mcreate);
      push('form', { kind: mod.create || 'inspectionNew', matter: mod.matter });
      rerender();
    });
    const plus = el.querySelector('[data-mplus]'); if (plus) plus.onclick = plusSheet;
    const login = el.querySelector('[data-mlogin]'); if (login) login.onclick = () => { go('home'); rerender(); UI.toast('登录成功（原型演示）', 'ok'); };
    el.querySelectorAll('[data-msubmit]').forEach(b => b.onclick = () => {
      const k = b.dataset.msubmit;
      if (k === 'duty') {
        const mt = el.querySelector('[data-mf="matterType"]').value;
        STORE.insert('dutyRecord', {
          dutyCode: STORE.nextCode('dutyRecord', 'LZ', 4), personName: role.user, orgCode: role.org,
          projectCode: 'XM-001', matterType: mt, dutyDate: '2026-12-31',
          location: '杏林湾商务营运中心·东门（小程序定位）', content: el.querySelector('[data-mf="content"]').value,
          relatedCheck: el.querySelector('[data-mf="relatedCheck"]').value, coWorkers: el.querySelector('[data-mf="coWorkers"]').value,
          photos: '1 张', validDays: 1, status: '达标', source: '小程序', createdAt: '2026-12-31 10:30'
        });
        UI.toast('履职记录已提交，已计入本月有效天数', 'ok'); back(); rerender(); return;
      }
      if (k === 'inspection') {
        STORE.insert('inspection', {
          checkCode: STORE.nextCode('inspection', 'JCXM', 4), title: el.querySelector('[data-mf="title"]').value,
          orgCode: role.org, projectCode: el.querySelector('[data-mf="projectCode"]').value,
          inspectedOrg: el.querySelector('[data-mf="inspectedOrg"]').value,
          checkType: el.querySelector('[data-mf="checkType"]').value, hazardSourceCode: '',
          checkDate: '2026-12-31', checker: role.user, participants: 1, hazardCount: 1,
          maxLevel: el.querySelector('[data-mf="maxLevel"]').value, punish: '否', deadline: '2027-01-07',
          status: '待审批', aiSuggestion: '建议：对临边防护缺失处加装定型化护栏并在 3 日内完成二次验收（AI建议）。', tags: [],
          createdAt: '2026-12-31 10:32'
        });
        UI.toast('检查单已提交，已推送审批人（待审批）', 'ok'); back(); rerender(); return;
      }
      if (k === 'draft') { UI.toast('已存草稿，可在“我的待办—草稿”继续编辑'); return; }
      if (k === 'patrol') { UI.toast('时长未达标（18:42 / 30:00），提交按钮已按规则置灰提示补足时长', 'warn'); return; }
      if (k === 'interrupt') { UI.toast('任务已中断，可在有效时段内继续（计时暂停）'); return; }
    });
  };

  global.MINI = M;
})(window);
