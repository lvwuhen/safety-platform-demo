/* =========================================================================
 * pages-c.js —— 现网核对后补充的页面（PC-71 … PC-86）
 * 口径来源：厦门资源集团智慧安全管理平台现网菜单与页面字段（2026-12-31 核对）
 * 与 pages-a/pages-b 相同的「页面即规格」写法：columns/filters 决定列表，spec 决定实现规则标注。
 * ========================================================================= */
(function (global) {
  'use strict';

  /* ===================== 一、重大危险源监测（现网：危险源管理 下 4 个二级菜单） ===================== */
  addPage({
    id: 'monitor-device', name: '重大危险源监测设备', group: 'g-monitor', entity: 'monitorDevice', itemName: '监测设备', codePrefix: 'JK',
    desc: '现网“危险源管理—重大危险源监测设备”：登记监测设备与推送规则，设备是告警数据与实时监测看板的来源。',
    columns: ['monitorCode', 'monitorName', 'projectCode', 'hazardName', 'monitorType', 'pitType', 'deviceNo', 'pushUsers', 'pushMode', 'alarmInterval', 'enabled'],
    filters: [{ k: 'monitorType', label: '监测类型', enum: 'monitorType', type: 'select' }, { k: 'projectCode', label: '项目/经营所', type: 'project' }, { k: 'enabled', label: '启用状态', enum: 'enabled', type: 'select' }],
    actions: [{ key: 'create', label: '新增监测设备', primary: true }, { key: 'export', label: '导出' }],
    rowActions: [{ key: 'edit', label: '编辑' }, { key: 'toggle', label: '启用/停用' }],
    defaultSort: { k: 'monitorCode', dir: 'asc' },
    spec: {
      overview: ['一台设备对应一条监测记录；设备与“危险源”绑定，同一危险源可挂多类监测（基坑、高支模、塔机、有限空间等）。', '推送人员在告警发生时接收站内消息（可选短信），未配置时默认推送给所属机构安全管理员。'],
      states: [['启用', '停用', '停用', '系统管理员/集团安办', '停用后不再采集与推送，历史告警保留'], ['停用', '启用', '启用', '同上', '启用后下一个采集周期生效']],
      controls: [
        { code: 'C01', name: '监测类型筛选', rule: '与项目、启用状态为“且”关系；基坑类型列仅在监测类型=基坑监测时有值' },
        { code: 'C02', name: '告警间隔', rule: '单位分钟，1–1440；同一测点同级别告警在该间隔内不重复推送' }
      ],
      edges: [['空态', '未配置设备时列表展示空态并提供“新增监测设备”引导'], ['接口异常', '监测平台数据超时，列表保留上次同步值并标注“数据延迟”']],
      apis: [['监测设备台账', 'GET /api/monitor/device/page', '按当前筛选条件；返回设备、危险源、推送配置'], ['启停', 'POST /api/monitor/device/{id}/status', '记录操作日志']]
    }
  });

  addPage({
    id: 'monitor-param', name: '监测设备参数配置', group: 'g-monitor', entity: 'monitorParam', itemName: '监测参数', codePrefix: 'CS',
    desc: '现网“危险源管理—重大危险源监测设备参数配置”：为每台设备配置参数项、阈值与告警级别，是告警判定的唯一依据。',
    columns: ['paramCode', 'monitorName', 'paramName', 'unit', 'warnUp', 'alarmUp', 'alarmLevel', 'freqMin', 'enabled'],
    filters: [{ k: 'monitorName', label: '监测设备', type: 'text', ph: '输入监测名称' }, { k: 'alarmLevel', label: '告警级别', enum: 'alarmLevel', type: 'select' }, { k: 'enabled', label: '启用状态', enum: 'enabled', type: 'select' }],
    actions: [{ key: 'create', label: '新增参数', primary: true }],
    rowActions: [{ key: 'edit', label: '编辑' }, { key: 'toggle', label: '启用/停用' }],
    spec: {
      overview: ['判定顺序：采集值 ≥ 报警上限 → 该参数配置的告警级别；≥ 预警上限 → 降一级推送；两者都不满足不推送。', '同一设备下参数名称不可重复；阈值必须满足 预警上限 < 报警上限。'],
      rules: ['采集频率 ≥1 分钟，且不得小于设备侧上报频率。', '参数停用后该测点不再产生新告警，历史告警不受影响。'],
      controls: [{ code: 'C01', name: '阈值校验', rule: '预警上限 < 报警上限；否则保存拦截并定位到具体字段' }],
      edges: [['配置缺失', '设备未配置参数时不产生告警，实时监测页标注“未配置阈值”']]
    }
  });

  addPage({
    id: 'monitor-alarm', name: '重大危险源异常告警', group: 'g-monitor', entity: 'monitorAlarm', itemName: '告警', codePrefix: 'AL',
    desc: '现网“危险源管理—重大危险源异常告警”：按级别与处理状态跟踪告警，一级告警须限时响应并留处理意见。',
    columns: ['alarmCode', 'monitorName', 'projectCode', 'monitorType', 'level', 'alarmValue', 'threshold', 'alarmTime', 'status', 'handler', 'handleTime'],
    filters: [{ k: 'level', label: '告警级别', enum: 'alarmLevel', type: 'select' }, { k: 'status', label: '告警状态', enum: 'alarmStatus', type: 'select' }, { k: 'monitorType', label: '监测类型', enum: 'monitorType', type: 'select' }],
    actions: [{ key: 'export', label: '导出告警记录', primary: true }],
    rowActions: [{ key: 'detail', label: '详情' }, { key: 'edit', label: '处理' }],
    defaultSort: { k: 'alarmTime', dir: 'desc' },
    spec: {
      overview: ['告警按“设备 → 参数阈值”自动生成，人工不可新增，只可处理。', '一级（红色）告警要求 1 小时内响应，超时升级至集团安办并短信提醒；二级 4 小时、三级 24 小时。'],
      states: [['未处理', '填写处理意见', '已处理', '项目安全员/项目负责人', '必填处理意见与处置措施'], ['未处理', '转他人处理', '处理中', '机构安全管理员', '记录转办人'], ['未处理', '忽略', '已忽略', '机构安全管理员', '必填忽略原因；一级告警不可忽略']],
      controls: [{ code: 'C01', name: '级别筛选', rule: '默认按告警时间倒序；未处理告警置顶并用级别色标识' }],
      edges: [['重复告警', '同测点同级别在告警间隔内合并为一条并累加次数'], ['超时未处理', '超过响应时限自动升级并推送上级']],
      apis: [['告警列表', 'GET /api/monitor/alarm/page', '返回告警值与阈值，支持级别/状态筛选'], ['处理', 'POST /api/monitor/alarm/{id}/handle', '写处理人、处理时间、处理意见']]
    }
  });

  addPage({
    id: 'monitor-board', name: '重大危险源实时监测', group: 'g-monitor', type: 'custom', view: 'monitorBoard', entity: 'monitorDevice', itemName: '监测点',
    desc: '现网“危险源管理—重大危险源实时监测”：按项目汇总监测点实时值、阈值与近 6 次趋势，异常点直接跳转告警记录。',
    spec: {
      overview: ['数据口径：每 5 分钟拉取一次监测平台数据；页面展示最近一次采集值与采集时间。', '卡片状态色：正常（绿）/ 预警（金棕）/ 报警（红）/ 离线（灰），与状态色定义一致，不使用品牌色表达异常。'],
      controls: [{ code: 'C01', name: '项目筛选', rule: '按数据权限收敛可选项目；切换后所有卡片与趋势同步刷新' }, { code: 'C02', name: '查看告警', rule: '跳转异常告警页并按当前监测名称预置筛选' }],
      edges: [['数据延迟', '采集超过 15 分钟未更新，卡片标注“数据延迟”并置灰'], ['未配置阈值', '标注“未配置阈值”，不参与告警判定'], ['空态', '当前范围无监测点时提示去“重大危险源监测设备”新增']],
      apis: [['实时数据', 'GET /api/monitor/realtime?projectCode=', '返回测点、当前值、阈值、采集时间'], ['趋势', 'GET /api/monitor/trend?monitorCode=&limit=6', '按时间倒序返回最近 6 个点']]
    }
  });

  /* ===================== 二、施工安全日志（现网独立一级菜单） ===================== */
  addPage({
    id: 'safety-log-mine', name: '个人施工安全日志管理', group: 'g-log', entity: 'safetyLog', itemName: '施工安全日志', codePrefix: 'RZ',
    desc: '现网“施工安全日志—个人施工安全日志管理”：按日记录施工内容、危险源管控与存在问题，提交后由项目负责人审阅。',
    columns: ['logCode', 'logTitle', 'orgCode', 'projectCode', 'personName', 'logDate', 'workContent', 'problems', 'status'],
    filters: [{ k: 'projectCode', label: '项目/经营所', type: 'project' }, { k: 'logDate', label: '施工日期', type: 'date' }, { k: 'status', label: '日志状态', enum: 'logStatus', type: 'select' }],
    tabs: [
      { k: 'mine', label: '我的日志', filter: {} },
      { k: 'todo', label: '待审阅', filter: { status: ['已提交'] } },
      { k: 'done', label: '已审阅', filter: { status: ['已审阅'] } }
    ],
    actions: [{ key: 'create', label: '新增日志', primary: true }, { key: 'export', label: '导出' }],
    rowActions: [{ key: 'edit', label: '编辑' }, { key: 'detail', label: '详情' }],
    defaultSort: { k: 'logDate', dir: 'desc' },
    spec: {
      overview: ['一人一日一条：同人同施工日期重复保存拦截，提示“今日日志已存在，请编辑原记录”。', '“存在问题”不为空时，页面给出“转为隐患排查治理检查单”入口，转单后回填检查单编号。'],
      states: [['草稿', '提交', '已提交', '记录人', '施工内容、施工日期必填'], ['已提交', '审阅通过', '已审阅', '项目负责人', '可填审阅意见'], ['已提交', '退回', '已退回', '项目负责人', '必填退回原因；退回后可修改重提']],
      controls: [{ code: 'C01', name: '页签切换', rule: '我的/待审阅/已审阅三页签，切换不重置筛选' }, { code: 'C02', name: '转检查单', rule: '存在问题非空才展示；生成检查单后日志只读' }],
      edges: [['空态', '当日未填写时首页与待办提醒；列表空态给出“新增日志”'], ['超时', '日志提交接口超时，保留草稿并提示重试']],
      apis: [['日志列表', 'GET /api/safety-log/page', '按当前筛选与数据范围'], ['提交', 'POST /api/safety-log/submit', '校验同人同日唯一']]
    }
  });

  addPage({
    id: 'safety-log-query', name: '施工安全日志查询', group: 'g-log', entity: 'safetyLog', itemName: '施工安全日志',
    desc: '现网“施工安全日志—施工安全日志查询”：按机构、项目、日期、人员组合查询并导出，只读不可编辑。',
    columns: ['logCode', 'logTitle', 'orgCode', 'projectCode', 'personName', 'personPost', 'logDate', 'problems', 'status', 'createdAt'],
    filters: [{ k: 'orgCode', label: '机构', type: 'org' }, { k: 'projectCode', label: '项目/经营所', type: 'project' }, { k: 'personName', label: '记录人', type: 'text', ph: '输入姓名' }, { k: 'status', label: '日志状态', enum: 'logStatus', type: 'select' }, { k: 'logDate', label: '施工日期', type: 'date' }],
    actions: [{ key: 'export', label: '导出日志清单', primary: true }],
    rowActions: [{ key: 'detail', label: '详情' }],
    defaultSort: { k: 'logDate', dir: 'desc' },
    spec: {
      overview: ['只读查询页：不提供新增与编辑入口，避免绕过“一人一日一条”约束。', '导出口径与列表一致，按当前筛选条件导出，最多 5000 行，超出转异步任务。'],
      controls: [{ code: 'C01', name: '导出', rule: '导出记录写操作日志；项目级角色仅能导出本项目' }],
      edges: [['无数据', '展示空态并提示放宽日期范围'], ['无权限', '数据范围为空时列表为空并提示联系管理员']]
    }
  });

  /* ===================== 三、创文明城市检查（现网独立一级菜单） ===================== */
  addPage({
    id: 'civ-check', name: '创文明城市检查', group: 'g-civ', entity: 'civCheck', itemName: '创城检查单', codePrefix: 'CC',
    desc: '现网“创文明城市检查”：沿用隐患排查治理的闭环状态机，另设创城审核人与逾期状态，专门跟踪创城点位问题整改。',
    columns: ['civCode', 'title', 'orgCode', 'projectCode', 'unit', 'unitLeader', 'checkDate', 'checkStatus', 'problemCount', 'flowStatus', 'overdue', 'deadline'],
    filters: [{ k: 'flowStatus', label: '处理状态', enum: 'inspectionStatus', type: 'select' }, { k: 'checkStatus', label: '检查状态', enum: 'checkStatus', type: 'select' }, { k: 'overdue', label: '逾期状态', enum: 'yesNo', type: 'select' }, { k: 'orgCode', label: '机构', type: 'org' }],
    tabs: [
      { k: 'todo', label: '待办', filter: { flowStatus: ['待审批', '待整改', '待整改审核', '待复核'] } },
      { k: 'done', label: '已办', filter: { flowStatus: ['已整改'] } },
      { k: 'closed', label: '办结', filter: { flowStatus: ['已归档', '正常'] } }
    ],
    actions: [{ key: 'create', label: '新建创城检查', primary: true }, { key: 'export', label: '导出' }],
    rowActions: [{ key: 'detail', label: '详情/办理' }, { key: 'edit', label: '编辑' }],
    defaultSort: { k: 'checkDate', dir: 'desc' },
    spec: {
      overview: ['与隐患排查治理共用状态机与整改期限算法（检查日期 + 7 天），差别在于审核人为“创城审核人”并单独统计逾期。', '检查状态=正常 时不产生隐患明细，单据直接归档为“正常”，不计入隐患数。'],
      states: [['草稿', '提交', '待审批', '检查人', '受检单位、负责人、检查情况必填'], ['待审批', '审批通过', '待整改', '创城审核人', '存在隐患时必填整改要求'], ['待整改', '提交整改反馈', '待整改审核', '受检单位负责人', '整改照片 ≥1 张'], ['待整改审核', '审核通过', '待复核', '检查人', '逐条核对'], ['待复核', '复核通过', '已归档', '创城审核人', '归档后不可编辑'], ['待审批/待整改审核', '驳回', '审批驳回/审核驳回', '对应审批人', '必填驳回意见']],
      controls: [{ code: 'C01', name: '状态页签', rule: '待办/已办/办结三页签；与筛选条件为“且”关系' }, { code: 'C02', name: '逾期状态', rule: '当前日期 > 整改期限且未归档自动置“是”，每日 09:00 推送' }],
      edges: [['检查状态=正常', '不生成隐患明细，隐藏整改相关按钮与页面区块'], ['逾期未整改', '逾期状态置是并升级至创城审核人'], ['空态', '本机构无创城检查单时提示新建或按上级部署发起']]
    }
  });

  addPage({
    id: 'civ-query', name: '创文明城市情况查询', group: 'g-civ', entity: 'civCheck', itemName: '创城检查单',
    desc: '现网“创文明城市检查—创文明城市情况查询”：跨机构统计创城检查量、问题数与整改闭环情况，支持导出。',
    columns: ['civCode', 'title', 'orgCode', 'projectCode', 'unit', 'checker', 'checkDate', 'problemCount', 'flowStatus', 'overdue', 'advice'],
    filters: [{ k: 'orgCode', label: '机构', type: 'org' }, { k: 'projectCode', label: '项目/经营所', type: 'project' }, { k: 'flowStatus', label: '处理状态', enum: 'inspectionStatus', type: 'select' }, { k: 'checkDate', label: '检查日期', type: 'date' }],
    actions: [{ key: 'export', label: '导出创城情况表', primary: true }],
    rowActions: [{ key: 'detail', label: '详情' }],
    defaultSort: { k: 'checkDate', dir: 'desc' },
    spec: {
      overview: ['只读统计入口：列表即统计明细，导出即统计表，保证“看到的=导出的”。'],
      controls: [{ code: 'C01', name: '机构树筛选', rule: '集团安办可选全部机构；成员公司默认锁定本公司' }],
      edges: [['无数据', '展示空态并保留筛选条件便于调整'], ['导出超限', '超过 5000 行转异步任务并在消息中心通知']]
    }
  });

  /* ===================== 四、人员信用（现网：人员管理—人员信用管理） ===================== */
  addPage({
    id: 'credit-list', name: '人员信用', group: 'g-credit', entity: 'creditRecord', itemName: '信用记录', codePrefix: 'XY',
    desc: '按建设方案附件对比清单第 5 条「人员信用管理：取消」，本模块不进入目标态、不在导航呈现；此页仅保留现网对照（现网菜单名为「人员信用」），供比对与追溯。',
    columns: ['creditCode', 'personName', 'orgCode', 'projectCode', 'scene', 'level', 'score', 'occurDate', 'status', 'approveTime'],
    filters: [{ k: 'orgCode', label: '所属机构', type: 'org' }, { k: 'level', label: '扣分等级', enum: 'creditLevel', type: 'select' }, { k: 'status', label: '流程状态', enum: 'creditStatus', type: 'select' }, { k: 'occurDate', label: '发生日期', type: 'date' }],
    actions: [{ key: 'create', label: '登记违规扣分', primary: true }, { key: 'export', label: '导出信用台账' }],
    rowActions: [{ key: 'detail', label: '详情' }, { key: 'edit', label: '编辑' }],
    defaultSort: { k: 'occurDate', dir: 'desc' },
    spec: {
      overview: ['扣分等级与分值联动：轻微 1–3、一般 4–6、严重 7–12；分值超出区间保存拦截。', '同一人累计扣分 ≥12 分时，页面提示转“离场/清退”流程，并在人员档案标注信用风险。'],
      states: [['待审核', '审核通过', '待审批', '机构安全管理员', '必填违规情形与证据附件'], ['待审核', '驳回', '审核驳回', '机构安全管理员', '必填驳回原因'], ['待审批', '审批通过', '审批通过', '集团安办/公司负责人', '通过后计入信用分'], ['待审批', '驳回', '审批驳回', '审批人', '必填意见'], ['审批通过', '归档', '已归档', '系统', '归档后不可改分，只能撤销留痕']],
      controls: [{ code: 'C01', name: '分值校验', rule: '分值 1–12 且必须落在所选等级区间；等级与分值不一致时提示并阻止提交' }, { code: 'C02', name: '累计提示', rule: '按身份证汇总累计分，≥12 分标红并给出转办入口' }],
      edges: [['空态', '无记录时提示“近 12 个月无违规扣分”'], ['重复登记', '同人同日同情形重复提交时提示并阻断'], ['无权限', '项目级角色只能登记本项目人员']],
      apis: [['信用台账', 'GET /api/credit/page', '按机构与数据范围过滤'], ['累计分', 'GET /api/credit/score?idcard=', '返回近 12 个月累计扣分']]
    }
  });

  /* ===================== 五、安全教育与一线人员培训 ===================== */
  addPage({
    id: 'edu-list', name: '安全教育', group: 'g-train', entity: 'eduMaterial', itemName: '教育资料', codePrefix: 'JY',
    desc: '现网“安全教育管理—安全教育”：维护安全教育图文与课件，与“新闻管理”共用一张内容表，按类别分流到 PC 与小程序。',
    columns: ['eduCode', 'title', 'category', 'tags', 'views', 'sort', 'status', 'author', 'createdAt'],
    filters: [{ k: 'category', label: '类别', enum: 'eduCategory', type: 'select' }, { k: 'status', label: '发布状态', enum: 'publishStatus', type: 'select' }],
    actions: [{ key: 'create', label: '新增内容', primary: true }],
    rowActions: [{ key: 'edit', label: '编辑' }, { key: 'detail', label: '预览' }],
    defaultSort: { k: 'sort', dir: 'asc' },
    spec: {
      overview: ['类别=新闻 的内容进入“新闻管理”列表，类别=安全教育 的进入本页；两页数据同源、互不重复维护。', '排序数字越小越靠前，999 视为置顶；发布后小程序端同步可见。'],
      states: [['草稿', '发布', '已发布', '集团安办', '标题、内容、封面必填'], ['已发布', '下架', '已下架', '集团安办', '下架后小程序不可见，学习进度保留']],
      controls: [{ code: 'C01', name: '浏览量', rule: '按打开详情去重计数，同一用户同一天只计 1 次' }],
      edges: [['空态', '无内容时展示空态并引导新增'], ['附件超限', '封面 ≤2MB，超出提示压缩后重传']]
    }
  });

  addPage({
    id: 'train-list', name: '一线人员培训', group: 'g-train', entity: 'trainRecord', itemName: '培训记录', codePrefix: 'PX',
    desc: '现网“一线人员培训”：登记培训主题、类型、学时、参训人数与考核成绩，作为一线人员安全教育留痕。',
    columns: ['trainCode', 'topic', 'trainType', 'orgCode', 'projectCode', 'trainer', 'trainDate', 'hours', 'trainees', 'score', 'status'],
    filters: [{ k: 'trainType', label: '培训类型', enum: 'trainType', type: 'select' }, { k: 'orgCode', label: '所属机构', type: 'org' }, { k: 'status', label: '培训状态', enum: 'trainStatus', type: 'select' }, { k: 'trainDate', label: '培训日期', type: 'date' }],
    actions: [{ key: 'create', label: '登记培训', primary: true }, { key: 'export', label: '导出培训台账' }],
    rowActions: [{ key: 'edit', label: '编辑' }, { key: 'detail', label: '详情' }],
    defaultSort: { k: 'trainDate', dir: 'desc' },
    spec: {
      overview: ['学时 0.5–24，考核成绩 0–100；成绩 <60 标记“需补训”并在列表中置红。', '参训人数需与签到表附件一致，导出时带附件数量校验。'],
      states: [['待开始', '开始培训', '进行中', '项目安全员', '培训日期不得晚于当前日期'], ['进行中', '提交记录', '已完成', '项目安全员', '必填学时、参训人数、考核成绩'], ['进行中', '标记缺席', '缺席', '项目安全员', '缺席人员需补训']],
      controls: [{ code: 'C01', name: '补训提示', rule: '成绩 <60 或状态=缺席时，在人员档案生成补训待办' }],
      edges: [['空态', '本机构无培训记录时提示按季度计划发起'], ['重复登记', '同项目同日同主题重复登记提示确认']]
    }
  });

  /* ===================== 六、有限空间作业查询（现网：有限空间作业准入及过程管理—查询） ===================== */
  addPage({
    id: 'order-query', name: '有限空间作业查询', group: 'g-flow', entity: 'approvalOrder', itemName: '作业申请单',
    desc: '现网“有限空间作业准入及过程管理—有限空间作业查询”：按作业单位、等级、时间与流程状态查询全部作业单，只读并可导出。',
    columns: ['orderCode', 'orderType', 'orgCode', 'projectCode', 'workUnit', 'part', 'workLevel', 'planRange', 'fieldLeader', 'currentNode', 'status', 'createdAt'],
    filters: [{ k: 'orgCode', label: '机构', type: 'org' }, { k: 'projectCode', label: '项目/经营所', type: 'project' }, { k: 'workLevel', label: '作业等级', enum: 'workLevel', type: 'select' }, { k: 'status', label: '流程状态', enum: 'orderStatus', type: 'select' }, { k: 'orderType', label: '作业类型', enum: 'orderType', type: 'select' }],
    actions: [{ key: 'export', label: '导出作业单', primary: true }],
    rowActions: [{ key: 'detail', label: '详情' }],
    defaultSort: { k: 'createdAt', dir: 'desc' },
    spec: {
      overview: ['只读查询：办理入口统一在“流程单列表—有限空间作业办理”，避免多入口并发修改同一单据。', '作业等级一级须集团审批，二级公司审批，三级项目审批；查询页展示当前节点与流程状态（现网无节点时限）。'],
      controls: [{ code: 'C01', name: '时间范围', rule: '按申请时间起止过滤；默认近 90 天' }, { code: 'C02', name: '导出', rule: '导出口径与列表一致，含流程节点与审批人' }],
      edges: [['无数据', '空态提示调整筛选或前往“流程单列表”发起申请'], ['权限', '项目级仅可见本项目作业单']]
    }
  });

  /* ===================== 七、系统设置补充（现网：系统设置 下 可见菜单） ===================== */
  addPage({
    id: 'sys-identity', name: '身份管理', group: 'g-system', entity: 'identityDef', itemName: '身份', codePrefix: 'SF',
    desc: '现网“系统设置—身份管理”：维护四类人员与一线人员下的身份（主要负责人、安全管理人员等），是履职配置的维度之一。',
    columns: ['identityCode', 'identityName', 'personType', 'needDuty', 'sort', 'status', 'remark'],
    filters: [{ k: 'personType', label: '身份类别', enum: 'personType', type: 'select' }, { k: 'status', label: '状态', enum: 'enabled', type: 'select' }],
    actions: [{ key: 'create', label: '新增身份', primary: true }],
    rowActions: [{ key: 'edit', label: '编辑' }, { key: 'toggle', label: '启用/停用' }],
    defaultSort: { k: 'sort', dir: 'asc' },
    spec: {
      overview: ['身份与人员分类（A/B/C/D 类、建筑/生产一线）是两个维度：身份用于履职配置与统计，分类用于人员台账。', '已被人员档案或履职配置引用的身份不可删除，只能停用。'],
      rules: ['“是否要求履职=是”的身份，必须在履职配置中存在对应规则，否则保存时提示补配。'],
      edges: [['引用冲突', '删除被引用身份时提示引用数量并阻止'], ['空态', '未配置时提示新增或使用系统预置身份']]
    }
  });

  addPage({
    id: 'sys-pda', name: 'PDA 版本管理', group: 'g-system', entity: 'pdaVersion', itemName: '版本', codePrefix: 'PDA',
    desc: '现网“系统设置—PDA版本管理”：管理 PDA 与小程序端安装包版本、更新内容与下载地址，终端据此检查升级。',
    columns: ['versionCode', 'versionNo', 'versionName', 'terminal', 'size', 'publishTime', 'downloads', 'status'],
    filters: [{ k: 'status', label: '版本状态', enum: 'publishStatus', type: 'select' }],
    actions: [{ key: 'create', label: '上传新版本', primary: true }],
    rowActions: [{ key: 'edit', label: '编辑' }, { key: 'detail', label: '更新内容' }],
    defaultSort: { k: 'publishTime', dir: 'desc' },
    spec: {
      overview: ['同一终端同一版本号唯一；发布后终端下次启动检查更新并提示。', '下架版本不可再下载，但已安装用户不受影响。'],
      states: [['草稿', '发布', '已发布', '系统管理员', '版本号、安装包、更新内容必填'], ['已发布', '下架', '已下架', '系统管理员', '至少保留 1 个可用版本']],
      controls: [{ code: 'C01', name: '版本号唯一', rule: '语义化版本（x.y.z），同终端重复时保存拦截' }],
      edges: [['安装包超限', '安装包 >200MB 时提示压缩或改用外部存储链接'], ['空态', '无版本时提示上传首个版本']]
    }
  });

  addPage({
    id: 'sys-kb-category', name: '知识类别管理', group: 'g-system', entity: 'kbCategory', itemName: '知识类别', codePrefix: 'KC',
    desc: '现网“系统设置—知识类别管理”：维护知识库与安全教育内容的类别树，供知识库管理与学习中心筛选使用。',
    columns: ['catCode', 'catName', 'parentName', 'kbType', 'sort', 'kbCount', 'status'],
    filters: [{ k: 'kbType', label: '适用知识类型', enum: 'kbType', type: 'select' }, { k: 'status', label: '状态', enum: 'enabled', type: 'select' }],
    actions: [{ key: 'create', label: '新增类别', primary: true }],
    rowActions: [{ key: 'edit', label: '编辑' }, { key: 'toggle', label: '启用/停用' }],
    defaultSort: { k: 'sort', dir: 'asc' },
    spec: {
      overview: ['类别最多三级，不允许成环；已被知识引用的类别只能停用。', '停用类别后，学习中心筛选不再展示，但已归档知识仍按原类别可查。'],
      controls: [{ code: 'C01', name: '层级校验', rule: '上级类别层级 ≥3 时禁止再建下级' }],
      edges: [['重复名称', '同级同名类别保存拦截'], ['空态', '无类别时提示新增或恢复默认类别']]
    }
  });

  /* ===================== 八、视频播放（现网：安全履职管理 / 知识库 下“视频播放”） ===================== */
  addPage({
    id: 'video-player', name: '视频播放', group: 'g-info', type: 'custom', view: 'videoPlayer', entity: 'knowledge', itemName: '视频',
    desc: '现网“安全履职管理—视频播放”“知识库—视频播放”：在线播放履职视频与培训视频，记录学习进度与观看时长。',
    spec: {
      overview: ['视频来源：履职记录附件、知识库视频文件；播放器统一记录观看时长与进度。', '学习进度 ≥90% 记为“学完”，学时计入培训统计。'],
      controls: [{ code: 'C01', name: '视频切换', rule: '左侧列表按类型/关键词筛选，点击切换播放源并从上次进度继续' }, { code: 'C02', name: '进度保存', rule: '每 15 秒上报一次进度；网络异常保留本地进度，恢复后补传' }],
      edges: [['视频不可用', '转码失败或文件缺失时展示占位与“重新转码”说明'], ['空态', '无可播放视频时提示去知识库上传'], ['弱网', '码率自适应降级；连续 3 次失败提示检查网络']],
      apis: [['视频列表', 'GET /api/video/page?type=', '返回可播视频与时长'], ['进度上报', 'POST /api/video/progress', '记录用户、视频、秒数与百分比']]
    }
  });

  global.PAGES_C_READY = true;
})(window);
