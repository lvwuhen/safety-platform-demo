/* =========================================================================
 * pages-a.js —— 页面配置（业务域：工作台 / 人员履职 / 危险源隐患 / 巡更部署 / 现场台账）
 * 每个页面同时是「规格」：columns/filters 决定列表，spec 决定实现规则标注。
 * ========================================================================= */
const PAGES = [];

function addPage(cfg) { PAGES.push(cfg); return cfg; }

/* ============================ 工作台 ============================ */
addPage({
  id: 'workbench', name: '我的待办', group: 'g-workbench', type: 'custom', view: 'workbench', entity: 'inspection',
  itemName: '待办事项',
  desc: '统一待办入口：按待办、已办、办结、抄送与个人工作情况分类呈现，按事项类别、时限与延期状态排序；点“去执行”进入对应检查单/履职单/审批单办理。',
  spec: {
    overview: [
      '待办来源：隐患检查单（审批/整改反馈/整改审核/复核）、工作部署任务、巡更任务、有限空间作业审批、履职提醒，全部归集到一人一入口。',
      '排序口径：<b>超期优先 → 距到期时间升序 → 创建时间倒序</b>；超期与今日到期用红/橙标识。',
      '“去执行”按事项类型跳转到对应办理页，办理意见在原处填写提交，不另开表单。',
      '个人履职分析：按月展示应履职、实际履职、有效天数、达标情况，数据来自履职配置 + 履职记录。',
      '<b>页签与列名按现网实测对齐（2026-12-31 登录后核准）</b>：一级 Tab「个人工作管理」，子标签 待办 / 已办 / 办结 / 抄送 / 个人工作情况 共 5 个；列表列 序号、标题、事项类别、创建人、创建时间、处理状态、延期状态、操作；筛选项 事项类别、创建时间、标题、延期状态（多选）；分页 10 条/页，空态文案「暂无数据 / 共 0 条」。',
      '延期状态：由「延期申请记录」派生，已批准且在有效期内的延期显示「已延期」并顺延到期时间；驳回或过期不显示。',
      '页签口径（徽标与表格同源，实时统计）：待办 = 隐患检查单（待审批/待整改/待整改审核/待复核）+ 工作部署（进行中/已逾期）+ 有限空间作业（待审核/待审批/待准入）+ 巡更（待执行）；已办 = 检查单（已整改/审批驳回/审核驳回）；办结 = 检查单（已归档/正常）；抄送 = 抄送给本人的检查单；个人工作情况 = 本人履职记录。
    ],
    states: [
      ['待办', '办理完成', '已办', '当前处理人', '必填办理意见；附件按事项类型校验'],
      ['待办', '超期未办', '待办（超期）', '系统', '超过整改期限/任务到期时间自动标记并推送催办（现网无审批节点时限）'],
      ['待办', '转办/抄送', '抄送', '当前处理人', '抄送人只读，可加批注不改变状态']
    ],
    controls: [
      { code: 'C01', name: '页签切换（待办/已办/办结/抄送）', rule: '页签切换不重置筛选条件；各页签数量为实时统计' },
      { code: 'C02', name: '事项类型筛选', rule: '按业务类型过滤；与关键词为“且”关系' },
      { code: 'C03', name: '去执行', rule: '按 bizType 路由到对应办理页；无权限时不展示该按钮' }
    ],
    edges: [
      ['空态', '“太棒了，暂无待办”文案 + 快捷入口（新建检查单/履职登记）'],
      ['超时', '待办数量接口超时，展示上次缓存数据并提示“数据可能不是最新”'],
      ['并发', '他人已办结时提示“该事项已被处理”，自动从待办移除']
    ]
  }
});

addPage({
  id: 'duty-analysis', name: '个人履职分析', group: 'g-workbench', type: 'custom', view: 'dutyAnalysis', entity: 'dutyRecord',
  desc: '按月度查看本人应履职、实际履职、有效天数与达标情况，定位未达标的具体履职类型。',
  spec: {
    overview: ['应履职次数 = Σ 履职配置中适用本人身份/分类的规则 requireCount；实际履职 = 当月履职记录去重后的有效次数；有效天数 = Σ 每条记录 validDays（同日多次只计一次）。',
      '达标判定：实际履职 ≥ 应履职 且 有效天数 ≥ 规则要求，二者同时满足才判定“达标”。'],
    controls: [{ code: 'C01', name: '月份切换', rule: '默认当前月；切换后所有指标与明细同步刷新，不跨月累计' }]
  }
});

/* ============================ 人员管理 ============================ */
addPage({
  id: 'personnel-four', name: '四类人员管理', group: 'g-person', entity: 'personnel', itemName: '人员', codePrefix: 'RYJT',
  desc: '四类人员（A/B/C/D）“一人一档”：统一维护身份、职务、所在项目与履职达标情况，账号与手机号、身份证绑定，一人多项目、多身份共用一套账号。',
  columns: ['personCode', 'name', 'gcType', 'personLevel', 'orgCode', 'post', 'projects', 'phone', 'dutyStatus', 'status'],
  filters: [{ k: 'personLevel', label: '人员分类', enum: 'personLevel', type: 'select' }, { k: 'orgCode', label: '机构', type: 'org' }, { k: 'status', label: '在岗状态', enum: 'personStatus', type: 'select' }, { k: 'dutyStatus', label: '履职达标', enum: 'dutyStatus', type: 'select' }],
  predicate: (r) => r.personType === '四类人员',
  defaultSort: { k: 'createdAt', dir: 'desc' },
  actions: [{ key: 'create', label: '新建人员', primary: true }, { key: 'import', label: '批量导入' }, { key: 'export', label: '导出' }],
  rowActions: [{ key: 'detail', label: '详情' }, { key: 'edit', label: '编辑' }, { key: 'duty', label: '履职记录' }],
  spec: {
    overview: ['一人一档：身份证为唯一键，重复建档时提示“该身份证已存在账号”并跳转原档案。',
      '一人多项目：projects 为项目编码数组，列表展示前 2 个 + “+N”；多身份通过 personLevel 与身份字段区分。',
      '履职达标状态由履职配置按月自动判定，页面只读。'],
    rules: ['手机号与登录账号绑定，修改手机号需短信验证（复用一体化认证）。',
      '删除为逻辑删除（保留履职、检查、巡更历史关联），仅集团安办管理员可操作。',
      '批量导入模板字段与本页字段一致，导入失败行导出错误清单。'],
    controls: [
      { code: 'C05', name: '批量导入', rule: '模板校验：身份证唯一、必填完整、枚举合法；单次 ≤2000 行；失败行生成错误清单下载' },
      { code: 'C06', name: '导出', rule: '按当前筛选条件导出；身份证/手机号脱敏；导出行为记操作日志' }
    ],
    edges: [['重复建档', '身份证已存在 → 阻断并提示跳转原档案'], ['空态', '无人员时引导“新建人员/批量导入”'], ['导入异常', '逐行返回错误原因，成功行入库、失败行不入库']],
    apis: [['GET /api/personnel/page', '分页查询，数据权限：机构+项目+身份'], ['POST /api/personnel', '新增/修改人员'], ['SYNC 永地项管', '人员主数据增量同步（唯一键：身份证号）'], ['IMPORT /api/personnel/import', 'Excel 批量导入']]
  }
});

addPage({
  id: 'personnel-prod', name: '生产经营一线人员', group: 'g-person', entity: 'personnel', itemName: '一线人员', codePrefix: 'RYSC',
  desc: '生产经营一线人员台账：工种岗位、进场离场时间、超龄提醒；与项目、检查单、履职单、巡更任务自动关联。',
  columns: ['personCode', 'name', 'orgCode', 'projects', 'post', 'jobType', 'entryDate', 'age', 'phone', 'status'],
  filters: [{ k: 'orgCode', label: '机构', type: 'org' }, { k: 'projectCode', label: '项目', type: 'project' }, { k: 'status', label: '在岗状态', enum: 'personStatus', type: 'select' }],
  predicate: (r) => r.personType === '一线人员' && r.personLevel === '生产一线',
  defaultSort: { k: 'createdAt', dir: 'desc' }, warnField: 'age', warnVal: 65,
  actions: [{ key: 'create', label: '新建人员', primary: true }, { key: 'export', label: '导出' }],
  rowActions: [{ key: 'detail', label: '详情' }, { key: 'edit', label: '编辑' }],
  spec: {
    overview: ['一线人员与四类人员同表不同类（person_type=一线人员），避免两套档案。',
      '超龄提醒：男 > 60 岁、女 > 55 岁在列表标红，并按提醒规则每月 1 日推送机构安全管理员。',
      '离场日期不为空即视为离岗，离岗人员不可被指派巡更/履职任务。'],
    rules: ['年龄由身份证生日自动计算，不手工维护。', '进/离场时间必填其一：在岗必填进场日期。'],
    controls: [{ code: 'C04', name: '超龄筛选', rule: '支持按“是否超龄”快速筛选，口径：男>60 或 女>55' }]
  }
});

addPage({
  id: 'personnel-build', name: '建筑工程一线人员', group: 'g-person', entity: 'personnel', itemName: '建筑一线人员', codePrefix: 'RYJZ',
  desc: '建筑工程一线人员台账：工种岗位、是否特种作业人员、证书有效期、进出场时间与超龄提醒。',
  columns: ['personCode', 'name', 'orgCode', 'projects', 'jobType', 'isSpecial', 'certNo', 'certExpire', 'entryDate', 'leaveDate', 'status'],
  filters: [{ k: 'orgCode', label: '机构', type: 'org' }, { k: 'isSpecial', label: '是否特种作业', enum: 'specialWork', type: 'select' }, { k: 'status', label: '在岗状态', enum: 'personStatus', type: 'select' }],
  predicate: (r) => r.personType === '一线人员' && r.personLevel === '建筑一线',
  defaultSort: { k: 'certExpire', dir: 'asc' },
  actions: [{ key: 'create', label: '新建人员', primary: true }, { key: 'export', label: '导出' }],
  rowActions: [{ key: 'detail', label: '详情' }, { key: 'edit', label: '编辑' }],
  spec: {
    overview: ['特种作业人员必须登记证书号与有效期，证书到期前 30 天推送提醒本人与安全管理员。',
      '证书过期仍在岗时，列表标红并在驾驶舱“人员合规”指标中计入风险项。'],
    rules: ['isSpecial=是 → certNo、certExpire 必填（条件必填）。', '工种取系统管理—工种类型字典，特种作业工种自动带出 isSpecial=是。']
  }
});

addPage({
  id: 'personnel-category', name: '人员分类配置', group: 'g-person', entity: 'personCategory', itemName: '人员分类', codePrefix: 'LB',
  desc: '维护四类人员与一线人员下的分类/身份，作为履职配置、统计口径、驾驶舱人员指标的统一字典。',
  columns: ['catCode', 'catName', 'parentType', 'dutyRequire', 'sort', 'status'],
  filters: [{ k: 'parentType', label: '所属大类', enum: 'personType', type: 'select' }, { k: 'status', label: '状态', enum: 'enabled', type: 'select' }],
  defaultSort: { k: 'sort', dir: 'asc' },
  actions: [{ key: 'create', label: '新增分类', primary: true }],
  rowActions: [{ key: 'edit', label: '编辑' }, { key: 'remove', label: '停用' }],
  spec: {
    overview: ['分类为全局字典：新增分类后，人员建档、履职配置、报表口径自动出现该分类。',
      '已有人事数据引用的分类不可删除，只能停用；停用后不再出现在新建表单中，历史数据保留。'],
    rules: ['是否要求履职=是 时，必须在履职配置中为该分类配置履职类型与频次，否则新建人员时提示“该分类未配置履职规则”。']
  }
});

/* ============================ 安全履职 ============================ */
addPage({
  id: 'duty-overview', name: '总体履职情况', group: 'g-person', type: 'custom', view: 'dutyOverview', entity: 'dutyRecord',
  desc: '按机构、人员身份、职务多维度查看总体履职情况：应履职、实际履职、有效天数与达标率，识别短板。',
  spec: {
    overview: ['统计口径：应履职 = Σ 适用规则的应履职次数；实际 = 有效履职记录数；达标率 = 达标人数 / 应履职人数。',
      '支持机构维度下钻到人员明细；数据受数据权限约束（公司级仅本公司）。'],
    controls: [
      { code: 'C01', name: '机构筛选', rule: '默认取当前登录人数据范围；集团安办可切换全部机构' },
      { code: 'C02', name: '统计周期', rule: '按月/季/年；周期切换后所有指标重算，不跨期累计' }
    ]
  }
});

addPage({
  id: 'duty-stat', name: '安全履职统计', group: 'g-person', entity: 'dutyRecord', itemName: '履职记录', codePrefix: 'LZ',
  desc: '按机构、人员、事项类别统计履职记录数量与有效天数，支持导出履职报表。',
  columns: ['dutyCode', 'personName', 'orgCode', 'matterType', 'dutyDate', 'location', 'validDays', 'status', 'source'],
  filters: [{ k: 'matterType', label: '事项类别', enum: 'matterType', type: 'select' }, { k: 'orgCode', label: '机构', type: 'org' }, { k: 'status', label: '达标状态', enum: 'dutyStatus', type: 'select' }, { k: 'dutyDate', label: '履职日期', type: 'date' }],
  defaultSort: { k: 'dutyDate', dir: 'desc' },
  actions: [{ key: 'create', label: '履职登记', primary: true }, { key: 'export', label: '导出履职报表' }],
  rowActions: [{ key: 'detail', label: '详情' }],
  kpis: () => [
    { label: '本月履职记录', value: STORE.count('dutyRecord'), foot: '含 PC 端与小程序' },
    { label: '有效天数合计', value: STORE.sum('dutyRecord', 'validDays'), foot: '同日多次只计一次', tone: 'gold' },
    { label: '未达标记录', value: STORE.count('dutyRecord', r => r.status === '未达标'), foot: '触发自动提醒', tone: 'danger' },
    { label: '小程序填报占比', value: Math.round(STORE.count('dutyRecord', r => r.source === '小程序') / Math.max(1, STORE.count('dutyRecord')) * 100) + '%', foot: '反映一线使用情况' }
  ],
  spec: {
    overview: ['一条履职记录 = 一次履职行为；同一天同一人同一事项多次填报，有效天数只计一次。',
      '履职记录可关联检查单（relatedCheck），避免同一工作重复填两遍。'],
    rules: ['履职日期不得晚于当天；补录超过 7 天需机构安全管理员审核（标注“补录”）。', '小程序定位不可修改；PC 端录入定位标注来源为“PC 补录”。']
  }
});

addPage({
  id: 'duty-effective', name: '履职有效天数统计', group: 'g-person', type: 'custom', view: 'dutyEffective', entity: 'dutyRecord',
  desc: '按人员统计应履职天数、实际有效天数与差距，直接定位“谁没做到位”。',
  spec: { overview: ['有效天数 = Σ 记录 validDays，按人按月去重计算。', '差额 = 应履职有效天数 - 实际有效天数，差额 > 0 即不达标。'] }
});

addPage({
  id: 'duty-sample', name: '履职抽查情况一览表', group: 'g-person', type: 'custom', view: 'dutySample', entity: 'dutyRecord',
  desc: '抽查一览表把抽查对象与各类履职记录一次列全，供集团安办与片区负责人开展抽查。',
  spec: {
    overview: ['行=抽查对象（人员），列=各履职类型，单元格=该类型有效次数；末列给出达标状态与差额。',
      '支持按机构、人员身份、抽查状态过滤；导出即“安全履职抽查情况一览表”。'],
    controls: [{ code: 'C01', name: '生成抽查名单', rule: '按“未达标 + 随机 10%”生成抽查名单，可人工增删后下发' }]
  }
});

addPage({
  id: 'duty-personal', name: '个人履职管理', group: 'g-person', entity: 'dutyRecord', itemName: '履职记录', codePrefix: 'LZ',
  desc: '个人履职新增与查询：按事项类别填报履职记录，自动带出日期，可关联检查单、上传照片、添加共同履职人。',
  columns: ['dutyCode', 'personName', 'matterType', 'dutyDate', 'projectCode', 'content', 'relatedCheck', 'validDays', 'status'],
  filters: [{ k: 'matterType', label: '事项类别', enum: 'matterType', type: 'select' }, { k: 'dutyDate', label: '履职日期', type: 'date' }, { k: 'status', label: '达标状态', enum: 'dutyStatus', type: 'select' }],
  defaultSort: { k: 'createdAt', dir: 'desc' },
  actions: [{ key: 'create', label: '履职登记', primary: true }],
  rowActions: [{ key: 'detail', label: '详情' }, { key: 'edit', label: '编辑' }],
  formSections: [
    { title: '基本信息', fields: ['personName', 'orgCode', 'projectCode', 'matterType', 'dutyDate', 'location'] },
    { title: '履职内容', fields: ['content', 'relatedCheck', 'coWorkers', 'photos'] }
  ],
  spec: {
    overview: ['新增后立即参与当月履职达标计算，不可直接修改历史月份的已判定结果。',
      '共同履职人：同一事项多人参与时，每人各生成一条记录，避免重复填报（共填一次）。'],
    rules: ['关联检查单后，检查单详情页同步显示“已履职”标记。', '照片 0-9 张，jpg/png，单张 ≤10MB。'],
    edges: [['定位失败', '小程序定位失败时允许提交但标注“定位缺失”，并在统计中单列'], ['重复提交', '同日同事项 3 分钟内重复提交自动合并提示']]
  }
});

addPage({
  id: 'duty-query', name: '人员履职查询', group: 'g-person', entity: 'dutyRecord', itemName: '履职记录',
  desc: '按机构、人员、时间查询各人员履职情况，查看应履职、实际履职与有效天数。',
  columns: ['personName', 'orgCode', 'matterType', 'dutyDate', 'projectCode', 'validDays', 'status', 'source'],
  filters: [{ k: 'personName', label: '人员姓名', type: 'text', ph: '输入姓名' }, { k: 'orgCode', label: '机构', type: 'org' }, { k: 'dutyDate', label: '履职日期', type: 'date' }],
  defaultSort: { k: 'dutyDate', dir: 'desc' },
  actions: [{ key: 'export', label: '导出', primary: true }],
  rowActions: [{ key: 'detail', label: '详情' }],
  spec: {
    overview: ['查询类页面只读，数据范围按角色收敛：项目级角色只能查本项目人员。'],
    controls: [{ code: 'C04', name: '导出', rule: '字段口径与列表一致；含脱敏手机号；导出留痕' }]
  }
});

addPage({
  id: 'duty-warning', name: '履职预警', group: 'g-person', type: 'custom', view: 'dutyWarning', entity: 'personnel',
  desc: '系统按履职配置自动判定未达标人员并推送提醒，无需人工筛核名单、逐一点发短信。',
  spec: {
    overview: ['判定时点：每月 20 日、月末各判定一次；未达标 → 生成预警记录并推送本人 + 直接上级 + 机构安全管理员。',
      '推送渠道复用一体化消息与短信；发送对象、内容、结果全程留痕（消息中心可查）。',
      '人工“立即提醒”为补充手段，操作留痕，同一人同一周期最多 3 次。'],
    states: [
      ['未达标', '系统自动判定', '已预警', '系统', '按履职配置：实际 < 应履职 或 有效天数 < 要求'],
      ['已预警', '本人补履职', '已达标', '本人', '补履职记录达到要求后自动关闭预警'],
      ['已预警', '月末未补', '升级督办', '系统', '升级至成员公司负责人，纳入月度通报']
    ],
    controls: [{ code: 'C01', name: '立即提醒', rule: '调用一体化短信+消息；同一人同一周期 ≤3 次，超出提示“已达提醒上限”' }]
  }
});

/* ============================ 危险源 ============================ */
function hazardPage(id, name, cls, desc, extraFilters) {
  return addPage({
    id, name, group: 'g-hazard', entity: 'hazardSource', itemName: '危险源', codePrefix: 'WXY',
    desc,
    columns: ['sourceCode', 'name', 'projectCode', 'hazardCategory', 'accidentType', 'riskLevel', 'controlLevel', 'responsible', 'checkFreq', 'status'],
    filters: [{ k: 'riskLevel', label: '风险等级', enum: 'riskLevel', type: 'select' }, { k: 'orgCode', label: '机构', type: 'org' }, { k: 'hazardCategory', label: '细类', type: 'text', ph: '设备设施类…' }, ...(extraFilters || [])],
    predicate: (r) => r.hazardClass === cls,
    defaultSort: { k: 'riskLevel', dir: 'asc' },
    actions: [{ key: 'create', label: '新建危险源', primary: true }, { key: 'import', label: '模板导入' }, { key: 'export', label: '导出' }],
    rowActions: [{ key: 'detail', label: '详情' }, { key: 'edit', label: '编辑' }, { key: 'link', label: '关联检查/履职' }],
    spec: {
      overview: [
        `本页为${cls}危险源台账，与另外两类共用表结构，通过 hazard_class 区分，表单按类别差异化（个性化字段）。`,
        '“一源一档、一源一检查、一源一履职”：危险源挂接检查单模板与检查频次，检查单新建时自动带出检查项，履职记录可关联该危险源。',
        '风险等级变化（如三级升二级）必须留痕，写入数据变更日志，并在驾驶舱风险等级分布中同步。'
      ],
      rules: ['风险等级=一级 时，必须填写管控层级=公司级，并在 3 日内完成一次专项检查。',
        '停用危险源前校验是否存在未闭环隐患，存在则阻断并提示。'],
      controls: [
        { code: 'C05', name: '模板导入', rule: '下载模板→上传→预校验（类别、等级枚举、项目编码存在性）→确认导入；失败行给错误清单' },
        { code: 'C06', name: 'AI OCR 初稿', rule: '上传台账扫描件→返回结构化初稿与风险等级初判，人工核对后入库；未确认不写主表' }
      ],
      edges: [['重复建档', '同项目 + 同名 + 同细类提示疑似重复，可强制继续'], ['空态', '无数据引导模板导入'], ['导入部分失败', '成功行入库并给出失败行清单']],
      apis: [['GET /api/hazard-source/page', '分页查询（按类别过滤）'], ['POST /api/hazard-source', '新增/修改危险源'],
        ['AI /api/ai/hazard-ocr', 'OCR 识别生成初稿（人工确认后入库）'], ['SYNC 集众储备地APP', '储备地危险源与巡查记录推送接收']]
    }
  });
}
hazardPage('hazard-prod', '生产经营危险源', '生产经营', '生产经营类（设备/设施/场所）危险源“一源一档”：风险等级、事故类型、控制措施、责任人与检查单、履职单挂接。');
hazardPage('hazard-build', '工程建设危险源', '工程建设', '工程建设类（分部分项工程）危险源台账，与危大工程、专项方案联动，风险等级随施工阶段动态调整。');
hazardPage('hazard-reserve', '储备地危险源', '储备地', '储备地类别为本平台新增：单独配置表单字段（看护方式、权属单位、巡查周期），PC 端与小程序同步支持查询、编辑与新增。',
  [{ k: 'responsible', label: '看护责任人', type: 'text', ph: '姓名' }]);

addPage({
  id: 'hazard-ocr', name: 'OCR 初稿与导入', group: 'g-hazard', type: 'custom', view: 'hazardOcr', entity: 'aiTask',
  desc: '上传线下台账/评价表扫描件，AI 识别生成危险源结构化初稿与风险等级初判，人工校核后入库；也支持模板批量导入。',
  spec: {
    overview: ['OCR 结果为“初稿”，在确认前不写入危险源主表，不参与统计与考核。',
      '识别字段：名称、类别、事故类型、可能后果、控制措施、责任人；缺失字段高亮由人工补齐。',
      '确认入库时按类别校验必填项，风险等级取值必须为一级~四级。'],
    states: [
      ['未上传', '上传文件', '识别中', '操作人', '文件 ≤20MB，支持 jpg/png/pdf'],
      ['识别中', '识别成功', '初稿待确认', '系统', '返回结构化字段与置信度'],
      ['初稿待确认', '人工确认', '已入库', '操作人', '必填补齐 + 类别枚举校验通过'],
      ['初稿待确认', '废弃', '已废弃', '操作人', '记 AI 调用日志，不入主表']
    ],
    edges: [['识别失败', '提示“识别失败，请更换清晰图片或改用手工录入”，保留原文件'], ['超时', '识别超过 30s 转后台任务，完成后消息中心通知'], ['低置信度', '字段标黄，需人工确认后才可提交']],
    apis: [['POST /api/ai/hazard-ocr', '文件→结构化初稿（异步任务 + 回调）'], ['POST /api/hazard-source/import', '模板导入（预校验→确认）']]
  }
});

/* ============================ 隐患排查治理 ============================ */
addPage({
  id: 'inspection-mine', name: '隐患排查治理', group: 'g-hazard', entity: 'inspection', itemName: '检查单', codePrefix: 'JC',
  desc: '以检查单为主线，把“发现—审批—整改—整改审核—复核—归档”闭环固化；现场填报或小程序快捷新增，按配置的审批人、审核人自动流转。',
  columns: ['title', 'location', 'hazardCount', 'checker', 'inspectedOrg', 'unitLeader', 'hazardSourceCode', 'checkStatus', 'checkDate', 'status', 'overdue', 'delayStatus', 'tags'],
  filters: [{ k: 'title', label: '标题', type: 'text', ph: '请输入标题' }, { k: 'status', label: '处理状态', enum: 'inspectionStatus', type: 'select' }, { k: 'checkStatus', label: '检查情况', enum: 'checkStatus', type: 'select' }, { k: 'checker', label: '检查人员', type: 'text', ph: '请输入姓名' }, { k: 'maxLevel', label: '隐患等级', enum: 'hazardLevel', type: 'select' }, { k: 'checkDate', label: '创建日期', type: 'date' }, { k: 'delayStatus', label: '延期状态', enum: 'delayStatus', type: 'select' }, { k: 'punish', label: '是否处罚', enum: 'yesNo', type: 'select' }, { k: 'inspectedOrg', label: '受检单位', type: 'text', ph: '请输入受检单位' }],
  tabs: [
    { k: 'all', label: '全部' },
    { k: 'todo', label: '待办', filter: { status: ['待审批', '待整改', '待整改审核', '待复核'] } },
    { k: 'done', label: '已办', filter: { status: ['已整改', '审核驳回', '审批驳回'] } },
    { k: 'closed', label: '办结', filter: { status: ['已归档', '正常'] } },
    { k: 'overdue', label: '逾期', filter: { overdue: '是' } }
  ],
  defaultSort: { k: 'createdAt', dir: 'desc' },
  actions: [{ key: 'create', label: '新建检查单', primary: true }, { key: 'export', label: '导出检查单' }],
  rowActions: [{ key: 'detail', label: '详情/办理' }, { key: 'edit', label: '编辑' }],
  formSections: [
    { title: '检查信息', fields: ['title', 'orgCode', 'projectCode', 'inspectedOrg', 'checkType', 'hazardSourceCode', 'checkDate', 'checker', 'participants'] },
    { title: '隐患与整改', fields: ['hazardCount', 'maxLevel', 'punish', 'deadline', 'tags'] }
  ],
  detailView: 'inspection',
  spec: {
    overview: [
      '闭环主链（与现网一致）：正常（未发现隐患，直接归档）/ 草稿 → 待审批（提交）→ 待整改（审批通过）→ 待整改审核（整改反馈提交）→ 待复核（审核通过）→ 已归档（复核通过）；任一审核/复核驳回退回上一环节并重新计时。',
      '驳回分两级：审核人驳回 = 审核驳回，审批人驳回 = 审批驳回；现网另存在“已整改”取值，作为整改反馈已提交、等待审核的受检单位视角状态。',
      '计时口径：整改期限 = 检查日期 + 7 天（重大安全隐患 +3 天）；驳回退回后按剩余天数重新计时；延期申请通过后期限顺延并留痕。',
      '闭环率 = 已归档数 / 应办结数；整改率 = 已整改隐患数 / 隐患总数，均由状态机自动计算，不手工填。',
      '整改环节可调用 AI 整改建议（标注“AI建议”，人工可修改后采用，不进入考核数据）。'
    ],
    states: [
      ['草稿', '提交', '待审批', '检查人', '必填项完整；至少 1 条隐患明细；照片 ≥1 张'],
      ['检查状态=正常', '直接归档', '正常', '系统', '无隐患明细时不进入审批与整改环节'],
      ['待审批', '审批通过', '待整改', '审批人（流程人员配置）', '按最高隐患等级路由：重大→集团审批'],
      ['待审批', '驳回', '审批驳回', '审批人', '必填驳回意见；可修改后重新提交'],
      ['待整改', '提交整改反馈', '待整改审核', '受检单位负责人', '必填整改措施 + 整改后照片 ≥1 张'],
      ['待整改审核', '审核通过', '待复核', '发起人/审核人', '逐条隐患核对，需全部有反馈'],
      ['待整改审核', '驳回', '审核驳回', '发起人', '退回并重新计时'],
      ['待复核', '复核通过', '已归档', '复核人', '归档后不可再编辑，只能发起变更留痕'],
      ['待整改/待整改审核/待复核', '申请延期', '原状态（延期后）', '整改责任人 → 审批人', '延期次数 ≤2，单次 ≤7 天；超期不可申请'],
      ['任一状态', '超期未办', '原状态（超期标记）', '系统', '超过整改期限自动标红并推送预警']
    ],
    rules: ['检查单与隐患明细一对多；hazard_count、max_level 由明细汇总，列表不可手改。',
      '处罚=是 时必须填写处罚依据与金额（扩展字段），导出时单列。',
      '同一危险源 30 天内重复发现同类隐患，系统在提交时提示“重复隐患”。'],
    controls: [
      { code: 'C05', name: '新建检查单', rule: '草稿可暂存；提交触发校验与审批路由；PC 与小程序字段一致' },
      { code: 'C06', name: '导出检查单', rule: '导出检查单 + 隐患明细 + 整改反馈单三个工作表；字段口径与页面一致；留痕' },
      { code: 'C07', name: 'Tabs（全部/待办/已办/办结）', rule: '页签为状态集合聚合，切换不重置其他筛选条件' }
    ],
    edges: [['空态', '无数据展示空态 + 新建入口'], ['超期', '超过 deadline 未闭环：列表标红、驾驶舱计入超期隐患、按提醒规则推送'],
      ['并发办理', '两名审核人同时操作，后提交者提示“已被 XXX 处理”并刷新'], ['附件过大', '单张 >10MB 提示压缩后重传'],
      ['无审批人', '流程人员未配置时阻止提交，提示“请联系管理员配置审批人”']],
    apis: [['GET /api/inspection/page', '检查单分页（按数据权限）'], ['POST /api/inspection', '新建/修改检查单（含隐患明细）'],
      ['POST /api/inspection/{id}/action', '流转动作：submit/approve/reject/rectify/review/archive/delay'],
      ['WF 一体化审批流引擎', '审批与审核节点、审批人由流程配置下发（现网无节点时限），结果回写业务状态'],
      ['AI /api/ai/rectify-suggestion', '按隐患描述返回整改建议（建议性）'], ['SYNC 人居四格 / 地丰公寓', '接收成员公司系统推送的隐患与检查单，入暂存区核对后入库']]
  }
});

addPage({
  id: 'inspection-query', name: '隐患排查治理查询', group: 'g-hazard', entity: 'inspection', itemName: '检查单',
  desc: '按机构、人员、时间、等级、是否处罚等条件查询并导出检查单、隐患明细与整改反馈单。',
  columns: ['checkCode', 'title', 'orgCode', 'projectCode', 'checker', 'checkDate', 'hazardCount', 'maxLevel', 'punish', 'status'],
  filters: [{ k: 'orgCode', label: '机构', type: 'org' }, { k: 'projectCode', label: '项目', type: 'project' }, { k: 'maxLevel', label: '隐患等级', enum: 'hazardLevel', type: 'select' }, { k: 'punish', label: '是否处罚', enum: 'yesNo', type: 'select' }, { k: 'status', label: '状态', enum: 'inspectionStatus', type: 'select' }],
  defaultSort: { k: 'checkDate', dir: 'desc' },
  actions: [{ key: 'export', label: '导出', primary: true }, { key: 'exportHz', label: '导出隐患明细' }],
  rowActions: [{ key: 'detail', label: '详情' }], detailView: 'inspection',
  spec: {
    overview: ['查询页只读，不能发起流转；需要办理请进入“隐患排查治理”。', '导出支持三种口径：检查单、隐患明细、整改反馈单。'],
    controls: [{ code: 'C06', name: '导出隐患明细', rule: '一行一条隐患，含所属检查单、等级、整改责任人、期限、闭环状态' }]
  }
});

addPage({
  id: 'inspection-tags', name: '个人标签管理', group: 'g-hazard', entity: 'tag', itemName: '标签', codePrefix: 'TAG',
  desc: '个人维护检查单标签，便于按个人工作习惯归类检索（标签仅本人可见，不参与集团统计）。',
  columns: ['tagCode', 'tagName', 'color', 'owner', 'useCount'],
  filters: [], actions: [{ key: 'create', label: '新建标签', primary: true }],
  rowActions: [{ key: 'edit', label: '编辑' }, { key: 'remove', label: '删除' }],
  spec: { overview: ['标签是个人维度数据，机构间不共享；删除标签仅解除关联，不删除检查单。', '单用户标签上限 50 个。'] }
});

/* ============================ 安全巡更 ============================ */
addPage({
  id: 'patrol-deploy', name: '巡更部署', group: 'g-patrol', entity: 'patrolDeploy', itemName: '巡更部署', codePrefix: 'XB',
  desc: '新建巡更部署：指定项目、执行人、周期、频次、时长与巡更危险源，经审核审批后自动生成周期任务。',
  columns: ['name', 'projectCode', 'period', 'freq', 'executor', 'createdAt', 'status', 'targetRate', 'durationMin', 'flowRole'],
  filters: [{ k: 'flowRole', label: '流程角色', enum: 'flowRole', type: 'select' }, { k: 'name', label: '标题', type: 'text', ph: '请输入标题' }, { k: 'orgCode', label: '机构', type: 'org' }, { k: 'freq', label: '频次', enum: 'freq', type: 'select' }, { k: 'targetRate', label: '达标率', type: 'text', ph: '如 80~90 或 自定义' }, { k: 'status', label: '状态', enum: 'patrolDeployStatus', type: 'select' }],
  defaultSort: { k: 'createdAt', dir: 'desc' },
  actions: [{ key: 'create', label: '新建巡更部署', primary: true }],
  rowActions: [{ key: 'detail', label: '详情' }, { key: 'edit', label: '编辑' }, { key: 'toggle', label: '禁用/启用' }],
  spec: {
    overview: ['部署审核审批通过后，按周期与每日次数自动生成巡更任务（任务生成器每日 00:10 运行）。',
      '时长达标才算有效任务：实际时长 ≥ durationMin 且部位全部填写且定位在项目范围内。',
      '部署禁用后不再生成新任务，已生成任务保留；部署到期自动置为“已结束”。'],
    states: [
      ['草稿', '提交', '待审核', '发起人', '项目、执行人、周期、时长、部位必填'],
      ['待审核', '审核通过', '待审批', '安全管理员', ''],
      ['待审批', '审批通过', '进行中', '项目负责人', '通过后次日 00:10 开始生成任务'],
      ['待审核/待审批', '驳回', '草稿（退回修改）', '审核/审批人', '必填意见'],
      ['进行中', '到达结束日期', '已结束', '系统', ''],
      ['进行中', '禁用', '已禁用', '发布人/管理员', '停止生成新任务']
    ],
    rules: ['执行人必须是在岗人员，且具备该项目数据权限。', '巡更部位必须来自该项目的危险源清单（一源一巡）。'],
    controls: [{ code: 'C04', name: '禁用/启用', rule: '禁用需二次确认；启用仅在周期未结束时可用' }],
    edges: [['无危险源', '项目下无危险源时阻止提交并提示先建危险源档案'], ['长时间未处理', '按消息提醒规则推送催办（现网无节点时限，不做超时升级）']]
  }
});

addPage({
  id: 'patrol-task', name: '巡更任务', group: 'g-patrol', entity: 'patrolTask', itemName: '巡更任务',
  desc: '执行人按周期在指定时段到现场巡更，系统计时并轨迹留痕，逐部位填写结果、拍照提交；时长达标方可提交。',
  columns: ['taskCode', 'projectCode', 'executor', 'planTime', 'durationMin', 'partCount', 'abnormalCount', 'trajectory', 'valid', 'status'],
  filters: [{ k: 'status', label: '任务状态', enum: 'patrolTaskStatus', type: 'select' }, { k: 'valid', label: '是否有效', enum: 'validFlag', type: 'select' }, { k: 'projectCode', label: '项目', type: 'project' }],
  defaultSort: { k: 'planTime', dir: 'desc' },
  actions: [{ key: 'export', label: '导出巡更记录', primary: true }],
  rowActions: [{ key: 'detail', label: '详情/轨迹' }, { key: 'handle', label: '开始/继续' }],
  spec: {
    overview: ['任务计时：点“开始巡更”起算，中断后计时暂停、可继续；中断超过 2 小时任务置为“已超时”。',
      '轨迹：小程序每 30 秒采集一次定位点，定位不可修改；位置偏离项目范围超过 200 米提示“疑似未到现场”。',
      '巡更中发现异常可直接转隐患：带出项目、危险源、照片，生成检查单草稿。'],
    states: [
      ['待执行', '到达时段开始', '进行中', '执行人', '须在计划时段内开始，提前/延后超 30 分钟不允许开始'],
      ['进行中', '时长达标且部位填完', '已完成', '执行人', '时长不足时提交按钮置灰并提示剩余分钟数'],
      ['进行中', '中断', '已中断', '执行人', '中断可继续，累计计时'],
      ['进行中/已中断', '超时未完成', '已超时', '系统', '超过计划时段结束 +2 小时'],
      ['已中断', '继续', '进行中', '执行人', '接续原任务，不新建']
    ],
    rules: ['时长未达标不可提交（前端置灰 + 后端校验）。', '异常部位必须填写异常描述并转隐患，否则任务不可提交完成。'],
    edges: [['弱网', '定位点本地暂存，恢复网络后补传；提交失败可重试'], ['定位关闭', '提示开启定位权限，否则不允许开始巡更'], ['空态', '无任务时提示“近期无巡更安排”']]
  }
});

addPage({
  id: 'patrol-query', name: '巡更查询', group: 'g-patrol', entity: 'patrolDeploy', itemName: '巡更部署',
  desc: '按达标率与执行进度衡量各项目、各执行人的巡更落实情况；可按项目、执行人、时间查询部署与任务。',
  columns: ['deployCode', 'name', 'projectCode', 'executor', 'period', 'freq', 'durationMin', 'status'],
  filters: [{ k: 'projectCode', label: '项目', type: 'project' }, { k: 'status', label: '状态', enum: 'patrolDeployStatus', type: 'select' }, { k: 'executor', label: '执行人', type: 'text', ph: '姓名' }],
  actions: [{ key: 'export', label: '导出巡更统计', primary: true }],
  rowActions: [{ key: 'detail', label: '详情' }],
  kpis: () => {
    const tasks = STORE.all('patrolTask');
    const valid = tasks.filter(t => t.valid === '有效').length;
    return [
      { label: '巡更部署', value: STORE.count('patrolDeploy'), foot: '进行中 ' + STORE.count('patrolDeploy', r => r.status === '进行中') },
      { label: '任务总数', value: tasks.length, foot: '本月生成' },
      { label: '有效任务率', value: Math.round(valid / Math.max(1, tasks.length) * 100) + '%', foot: '时长达标且部位齐全', tone: 'gold' },
      { label: '异常部位', value: STORE.sum('patrolTask', 'abnormalCount'), foot: '已转隐患 ' + STORE.count('inspection', r => r.checkType === '专项检查') }
    ];
  },
  spec: { overview: ['达标率 = 有效任务数 / 应执行任务数；执行进度 = 已完成任务数 / 应执行任务数。', '统计维度：项目、执行人、周期；异常部位自动关联隐患检查单。'] }
});

/* ============================ 工作部署 ============================ */
addPage({
  id: 'deploy-received', name: '我接收的任务', group: 'g-patrol', entity: 'deployTask', itemName: '部署任务',
  desc: '接收集团安办下发的部署任务，查看任务内容、周期与时限，点“去执行”进入对应检查单或履职单，办完即反馈。',
  columns: ['taskCode', 'title', 'taskType', 'publisher', 'dateRange', 'progress', 'status'],
  filters: [{ k: 'taskType', label: '任务类型', enum: 'deployType', type: 'select' }, { k: 'status', label: '状态', enum: 'deployStatus', type: 'select' }],
  defaultSort: { k: 'createdAt', dir: 'desc' },
  actions: [{ key: 'feedback', label: '提交反馈', primary: true }],
  rowActions: [{ key: 'detail', label: '详情' }, { key: 'handle', label: '去执行' }],
  spec: {
    overview: ['任务按“执行角色 + 机构/项目范围”推送；“去执行”跳转对应业务办理页，办完回写任务进度。',
      '反馈内容：完成情况、佐证材料（检查单/照片），无需另报材料。'],
    states: [
      ['进行中', '提交反馈', '已完成', '执行人', '必须关联至少 1 条检查单或履职记录'],
      ['进行中', '到达截止时间未完成', '已逾期', '系统', '自动升级督办'],
      ['已逾期', '补交反馈', '已完成（逾期办结）', '执行人', '记录逾期天数']
    ],
    controls: [{ code: 'C03', name: '去执行', rule: '按任务类型路由：检查任务→检查单新建；履职任务→履职登记' }]
  }
});

addPage({
  id: 'deploy-published', name: '我发布的任务', group: 'g-patrol', entity: 'deployTask', itemName: '部署任务', codePrefix: 'BS',
  desc: '发布部署任务并跟踪执行进度：可随时查看执行进度、催办、禁用或启用。',
  columns: ['taskCode', 'title', 'taskType', 'execRole', 'projectScope', 'cycleType', 'dateRange', 'progress', 'status'],
  filters: [{ k: 'taskType', label: '任务类型', enum: 'deployType', type: 'select' }, { k: 'status', label: '状态', enum: 'deployStatus', type: 'select' }, { k: 'cycleType', label: '周期', enum: 'freq', type: 'select' }],
  defaultSort: { k: 'createdAt', dir: 'desc' },
  actions: [{ key: 'create', label: '新建工作部署', primary: true }],
  rowActions: [{ key: 'detail', label: '进度详情' }, { key: 'urge', label: '催办' }, { key: 'toggle', label: '禁用/启用' }],
  formSections: [
    { title: '任务定义', fields: ['title', 'taskType', 'execRole', 'projectScope', 'cycleType', 'dateRange'] },
    { title: '任务内容', fields: ['content', 'escalate'] }
  ],
  spec: {
    overview: ['发布即生效，按角色与范围推送到执行人“我接收的任务”，同时发系统消息（可选短信）。',
      '逾期升级：逾期 1 天推执行人与直接上级，逾期 3 天升级至成员公司负责人，逾期 7 天进集团月报。'],
    states: [
      ['草稿', '发布', '进行中', '发布人', '必填任务内容、起止时间、执行角色'],
      ['进行中', '全部执行人完成', '已完成', '系统', ''],
      ['进行中', '超过截止时间', '已逾期', '系统', '触发升级督办'],
      ['进行中', '禁用', '已禁用', '发布人', '禁用后执行人不可再提交反馈']
    ],
    controls: [
      { code: 'C04', name: '催办', rule: '按未完成名单发送短信+系统消息；同一任务每日最多 1 次' },
      { code: 'C05', name: '禁用/启用', rule: '禁用需填写原因；启用仅对未逾期任务可用' }
    ],
    edges: [['无执行人', '按执行角色匹配不到人时提示“该范围无对应角色人员”，阻止发布'], ['时间倒挂', '结束时间早于开始时间 → 校验失败']]
  }
});

addPage({
  id: 'deploy-query', name: '工作部署查询', group: 'g-patrol', entity: 'deployTask', itemName: '部署任务',
  desc: '按机构、类型、周期、状态汇总查询部署任务执行情况，支持导出。',
  columns: ['taskCode', 'title', 'taskType', 'execRole', 'projectScope', 'dateRange', 'progress', 'status', 'escalate'],
  filters: [{ k: 'taskType', label: '任务类型', enum: 'deployType', type: 'select' }, { k: 'status', label: '状态', enum: 'deployStatus', type: 'select' }, { k: 'dateRange', label: '起止', type: 'text', ph: '2026-12' }],
  actions: [{ key: 'export', label: '导出', primary: true }],
  rowActions: [{ key: 'detail', label: '详情' }],
  spec: { overview: ['查询口径与“我发布的任务”一致，范围按数据权限收敛。', '逾期任务单独标注升级层级，便于督办跟踪。'] }
});

/* ============================ 现场业务台账 ============================ */
addPage({
  id: 'party-list', name: '相关方管理', group: 'g-site', entity: 'party', itemName: '相关方', codePrefix: 'XGF',
  desc: '集中登记进入集团各项目、经营场所的相关方及其作业内容、作业时间、作业人数与负责人，经审核审批后生效并留痕。',
  columns: ['partyCode', 'name', 'partyType', 'serviceTarget', 'workContent', 'workRange', 'workerCount', 'leader', 'leaderPhone', 'status'],
  filters: [{ k: 'status', label: '状态', enum: 'partyStatus', type: 'select' }, { k: 'partyType', label: '相关方类型', enum: 'partyType', type: 'select' }],
  defaultSort: { k: 'createdAt', dir: 'desc' },
  actions: [{ key: 'create', label: '新增相关方', primary: true }, { key: 'export', label: '导出台账' }],
  rowActions: [{ key: 'detail', label: '详情' }, { key: 'edit', label: '编辑' }, { key: 'audit', label: '审核' }],
  spec: {
    overview: ['相关方登记后进入待审核，审核通过方可进场作业；作业结束自动置为“已到期”。',
      '附件支持 PDF、Word、图片，可批量多选上传。'],
    states: [
      ['待审核', '审核通过', '已生效', '安全管理员/项目负责人', '附件至少 1 个（协议或资质）'],
      ['待审核', '驳回', '已驳回', '审核人', '必填驳回原因'],
      ['已生效', '作业期结束', '已到期', '系统', '到期前 3 天提醒负责人'],
      ['已生效', '违规作业', '已驳回（终止）', '安全管理员', '记录终止原因，留痕']
    ],
    rules: ['作业人数 > 20 人时，必须上传安全协议。', '已生效相关方在项目门禁核验时可查（与门禁系统对接待确认）。'],
    controls: [{ code: 'C03', name: '批量上传附件', rule: '支持多选、拖拽；单文件 ≤50MB；失败文件单独提示' }],
    edges: [['附件超限', '>50MB 拒绝并提示压缩'], ['空态', '无台账数据引导新增']]
  }
});

function emergencyPage(id, name, entity, cols, filters, desc, specOverview) {
  return addPage({
    id, name, group: 'g-site', entity, itemName: name, codePrefix: 'YJ',
    desc, columns: cols, filters,
    defaultSort: { k: entity === 'emergencySite' ? 'level' : (entity === 'emergencyGoods' ? 'expireDate' : 'name'), dir: 'asc' },
    actions: [{ key: 'create', label: '新增' + name, primary: true }, { key: 'import', label: '批量导入' }, { key: 'export', label: '导出' }],
    rowActions: [{ key: 'detail', label: '详情' }, { key: 'edit', label: '编辑' }],
    spec: {
      overview: specOverview || ['应急资源一本账：逐项明确位置、责任人、联系方式、风险与防范措施、数量与存放部位。', '经审核审批后维护更新，支持批量导入导出与按区域、类型、重点等级筛选。'],
      rules: ['责任人手机号必填且校验格式，确保汛期可联系到人。', '物资有效期到期前 30 天提醒责任人。']
    }
  });
}
emergencyPage('emergency-site', '重点关注部位', 'emergencySite',
  ['siteCode', 'name', 'orgCode', 'projectCode', 'area', 'level', 'riskDesc', 'responsible', 'phone', 'status'],
  [{ k: 'level', label: '关注等级', enum: 'emergencyLevel', type: 'select' }, { k: 'orgCode', label: '机构', type: 'org' }, { k: 'area', label: '片区', type: 'text', ph: '思明片区…' }],
  '防台防汛重点关注部位清单：位置、风险、防范措施、责任人一表看清，汛前汛中可直接调用。',
  ['重点关注部位必须在汛前（4 月 30 日）前完成一次核查，未核查的在驾驶舱标注。', '部位坐标用于驾驶舱地图打点与就近救援调用（与地图服务对接待确认）。']);
emergencyPage('emergency-force', '应急救援力量', 'emergencyForce',
  ['forceCode', 'name', 'orgCode', 'forceType', 'personCount', 'leader', 'phone', 'area', 'equipSummary', 'status'],
  [{ k: 'forceType', label: '队伍类型', enum: 'forceType', type: 'select' }, { k: 'orgCode', label: '机构', type: 'org' }, { k: 'area', label: '片区', type: 'text' }],
  '应急救援力量台账：队伍类型、人数、队长与联系电话、覆盖片区与主要装备。');
emergencyPage('emergency-device', '应急救援设备', 'emergencyDevice',
  ['deviceCode', 'name', 'deviceType', 'model', 'count', 'orgCode', 'projectCode', 'storeLocation', 'status', 'responsible'],
  [{ k: 'deviceStatus', label: '设备状态', type: 'select', items: [['完好', '完好'], ['待维修', '待维修'], ['已报废', '已报废']] }, { k: 'orgCode', label: '机构', type: 'org' }],
  '应急救援设备台账：设备名称、型号、数量、存放部位、状态与责任人，按区域可调用。');
emergencyPage('emergency-goods', '应急救援物资', 'emergencyGoods',
  ['goodsCode', 'name', 'spec', 'unit', 'quantity', 'orgCode', 'projectCode', 'storeLocation', 'expireDate', 'responsible'],
  [{ k: 'orgCode', label: '机构', type: 'org' }, { k: 'projectCode', label: '项目', type: 'project' }],
  '应急救援物资台账：物资名称、规格、数量、存放部位、有效期与责任人，汛前按标准核对储备量。',
  ['储备量低于标准（沙袋 ≥200 只/项目）时在驾驶舱预警。', '有效期到期前 30 天推送责任人，过期物资不可用于抢险。']);

addPage({
  id: 'small-project', name: '小散工程管理', group: 'g-site', entity: 'smallProject', itemName: '小散工程', codePrefix: 'XS',
  desc: '集团自用小散工程、零星作业作业前登记与过程查询：地点、内容、规模、是否涉及危险作业、安全措施、责任人与作业时间。',
  columns: ['spCode', 'name', 'projectCode', 'workLocation', 'scale', 'involveDanger', 'dangerTypes', 'responsible', 'dateRange', 'status'],
  filters: [{ k: 'status', label: '状态', enum: 'smallProjectStatus', type: 'select' }, { k: 'involveDanger', label: '涉及危险作业', enum: 'yesNo', type: 'select' }, { k: 'orgCode', label: '机构', type: 'org' }],
  defaultSort: { k: 'dateRange', dir: 'desc' },
  actions: [{ key: 'create', label: '登记小散工程', primary: true }, { key: 'export', label: '导出' }],
  rowActions: [{ key: 'detail', label: '详情' }, { key: 'edit', label: '编辑' }],
  spec: {
    overview: ['作业前登记，PC 端与小程序同步；涉及危险作业（动火、高处、有限空间等）时提示走专项审批。',
      '未登记即作业视为违规，驾驶舱“违规作业”指标中计数（依据现场检查发现）。'],
    rules: ['involveDanger=是 → 危险作业类型必填，并提示“有限空间作业须走作业审批流程”。', '作业时间结束自动置为“已完工”。'],
    states: [['已登记', '作业开始', '作业中', '责任人', '作业时间到达起始日自动置为作业中'], ['作业中', '作业结束', '已完工', '责任人', ''], ['已登记/作业中', '撤销', '已撤销', '登记人', '填写撤销原因']]
  }
});

addPage({
  id: 'equipment', name: '特种设备管理', group: 'g-site', entity: 'equipment', itemName: '特种设备', codePrefix: 'TZ',
  desc: '特种设备“一设备一档案”：基本信息、所在项目、检验检测与状态变更；检验到期前按配置的提前天数自动推送短信与系统消息。',
  columns: ['eqCode', 'name', 'eqType', 'eqNo', 'projectCode', 'lastCheck', 'nextCheck', 'remindDays', 'status', 'responsible'],
  filters: [{ k: 'eqType', label: '设备类型', enum: 'eqType', type: 'select' }, { k: 'status', label: '状态', enum: 'eqStatus', type: 'select' }, { k: 'orgCode', label: '机构', type: 'org' }],
  defaultSort: { k: 'nextCheck', dir: 'asc' },
  actions: [{ key: 'create', label: '登记设备', primary: true }, { key: 'export', label: '导出设备台账' }],
  rowActions: [{ key: 'detail', label: '详情' }, { key: 'edit', label: '编辑' }, { key: 'check', label: '登记检验' }],
  spec: {
    overview: ['到期提醒：nextCheck - 今天 ≤ remindDays（默认 30 天）触发提醒，推送责任人 + 机构安全管理员；逾期在列表标红。',
      '状态机：在用 ⇄ 停用；nextCheck 到期未检自动置“待检”，检验合格后回“在用”。'],
    states: [['在用', '登记检验合格', '在用（更新下次检验日期）', '设备责任人', '必填检验结论与报告附件'], ['在用', '到期未检', '待检', '系统', 'nextCheck < 今天'], ['待检', '检验合格', '在用', '责任人', ''], ['在用/待检', '停用', '停用', '安全管理员', '填写停用原因'], ['任意', '注销', '已注销', '集团安办', '设备报废或退场']],
    rules: ['同一出厂/使用登记号唯一，重复登记阻断。', '检验报告附件必填（登记检验时）。'],
    edges: [['提醒重复', '同一设备同一检验周期只提醒 1 次/日，不重复轰炸'], ['空态', '无设备时引导登记']]
  }
});

addPage({
  id: 'equipment-rule', name: '特种设备提醒规则', group: 'g-site', entity: 'remindRule', itemName: '提醒规则', codePrefix: 'TX',
  desc: '按设备类型与项目配置检验到期提醒的提前天数、发送时刻、接收人与渠道；与一体化短信、消息通道打通。',
  columns: ['ruleCode', 'ruleName', 'bizScene', 'advanceDays', 'cycle', 'sendTime', 'receivers', 'channel', 'status'],
  filters: [{ k: 'bizScene', label: '业务场景', type: 'text', ph: '特种设备检验到期…' }, { k: 'status', label: '状态', enum: 'enabled', type: 'select' }],
  actions: [{ key: 'create', label: '新增提醒规则', primary: true }],
  rowActions: [{ key: 'edit', label: '编辑' }, { key: 'toggle', label: '停用/启用' }],
  spec: {
    overview: ['规则定时器每分钟扫描一次，命中条件即发送；发送结果回写消息中心（可查送达与失败原因）。',
      '同一对象同一周期内不重复发送；失败按 5/15/60 分钟重试 3 次。'],
    rules: ['提前天数为 0 表示到期当天提醒。', '短信通道复用集团一体化短信平台，模板需在消息模板中登记且审核通过。']
  }
});

addPage({
  id: 'incident', name: '事故事件登记管理', group: 'g-site', entity: 'incident', itemName: '事故事件', codePrefix: 'SG',
  desc: '对工伤、着火等突发事件做一件事一登记：单位、项目、类型、发生时间、经过、处置与附件，支持按单位、类型、时间查询统计与导出。',
  columns: ['incCode', 'orgCode', 'projectCode', 'incType', 'occurTime', 'location', 'casualty', 'loss', 'reporter', 'status'],
  filters: [{ k: 'incType', label: '事件类型', enum: 'incType', type: 'select' }, { k: 'orgCode', label: '机构', type: 'org' }, { k: 'status', label: '状态', enum: 'incStatus', type: 'select' }],
  defaultSort: { k: 'occurTime', dir: 'desc' },
  actions: [{ key: 'create', label: '登记事件', primary: true }, { key: 'export', label: '导出' }],
  rowActions: [{ key: 'detail', label: '详情' }, { key: 'edit', label: '编辑' }],
  spec: {
    overview: ['一件事一登记，第一时间上报；发生时间超 2 小时未上报在驾驶舱标注“迟报”。', '伤亡与直接经济损失是上报口径，须与后续调查结论一致，修改留痕。'],
    states: [['已上报', '启动调查', '调查中', '安全管理员', '必填调查负责人'], ['调查中', '形成结论', '已结案', '集团安办', '必填原因分析与整改措施、结案报告']],
    rules: ['casualty > 0 时必须在 1 小时内上报（触发短信提醒至集团安办）。', '已结案事件不可再编辑，更正须走变更流程并留痕。'],
    edges: [['重复上报', '同项目同日同类型提示疑似重复'], ['空态', '无事件时展示空态（正向提示）']]
  }
});
