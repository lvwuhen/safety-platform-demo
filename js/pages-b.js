/* =========================================================================
 * pages-b.js —— 页面配置（知识与信息 / 驾驶舱与报表 / 审批与消息 / 系统治理 / 规格字典 / 小程序）
 * ========================================================================= */

/* ============================ 知识与信息 ============================ */
addPage({
  id: 'knowledge-study', name: '安全知识库（学习中心）', group: 'g-info', type: 'custom', view: 'knowledgeStudy', entity: 'knowledge',
  desc: '面向一线的学习入口：按知识、文件名、类型查找，支持关键词与 AI 语义检索；查看制度、预案与培训资料，在线播放视频或下载附件，个人学习进度自动记录。',
  spec: {
    overview: ['知识内容由 PC 端统一维护，学习中心只读；同名文件再次上传视为动态更新，覆盖旧版并保留版本记录。',
      '学习进度：进入详情即记录“已学习”，视频按播放时长计算（≥90% 记为学完）。',
      'AI 语义检索以自建安全生产知识库为底，答案标注引用出处，仅供参考。'],
    controls: [{ code: 'C01', name: '关键词 / 语义检索', rule: '关键词为标题+文件名+标签全文匹配；语义检索走 AI 能力，返回答案 + 引用条文' }],
    apis: [['GET /api/knowledge/page', '学习中心列表（仅已上架）'], ['GET /api/knowledge/{id}/file', '附件下载（留痕）'],
      ['POST /api/knowledge/{id}/study', '记录学习进度'], ['AI /api/ai/kb-search', '语义检索问答']]
  }
});

addPage({
  id: 'knowledge-manage', name: '知识库管理', group: 'g-info', entity: 'knowledge', itemName: '知识', codePrefix: 'ZS',
  desc: '统一维护知识的上下架、更新与浏览量；支持培训视频与压缩包上传、关键词与语义检索底库维护。',
  columns: ['kbCode', 'title', 'kbType', 'fileName', 'version', 'tags', 'publisher', 'publishDate', 'viewCount', 'status'],
  filters: [{ k: 'kbType', label: '知识类型', enum: 'kbType', type: 'select' }, { k: 'status', label: '状态', enum: 'enabled', type: 'select' }],
  defaultSort: { k: 'publishDate', dir: 'desc' },
  actions: [{ key: 'create', label: '上传知识', primary: true }, { key: 'export', label: '导出清单' }],
  rowActions: [{ key: 'detail', label: '详情' }, { key: 'edit', label: '编辑' }, { key: 'toggle', label: '上架/下架' }],
  spec: {
    overview: ['同名文件再次上传即“动态更新”：旧版本自动下架并保留版本记录，学习进度按人保留。', '下架后学习中心不可见，已在学习中的记录保留。'],
    rules: ['视频 ≤500MB，文档 ≤100MB，压缩包 ≤200MB。', '适用范围为空=全集团；指定机构时其他机构不可见。']
  }
});

addPage({
  id: 'news-list', name: '新闻管理', group: 'g-info', entity: 'news', itemName: '新闻', codePrefix: 'XW',
  desc: '面向全员发布安全动态与工作通报：维护封面、标题、标签、排序，提交后即在 PC 端与小程序首页“新闻中心”同步展示。',
  columns: ['newsCode', 'title', 'tags', 'sort', 'publishDate', 'viewCount', 'status', 'publisher'],
  filters: [{ k: 'status', label: '状态', enum: 'publishStatus', type: 'select' }, { k: 'publishDate', label: '发布日期', type: 'date' }],
  defaultSort: { k: 'sort', dir: 'desc' },
  actions: [{ key: 'create', label: '新建新闻', primary: true }],
  rowActions: [{ key: 'detail', label: '预览' }, { key: 'edit', label: '编辑' }, { key: 'publish', label: '提交发布' }],
  spec: {
    overview: ['一个出口发布、两端同步：发布后 PC 端新闻列表与小程序首页新闻中心同时可见。', '排序值 999 = 置顶；列表按 排序值 → 发布日期 倒序。'],
    states: [['草稿', '提交发布', '已发布', '发布人', '标题、标签、封面必填'], ['已发布', '下架', '已下架', '发布人', '小程序同步不可见']],
    rules: ['标题 ≤60 字；封面建议 750×420，未上传使用默认底图。', '浏览量按小程序与 PC 端访问累加，同一会话去重。']
  }
});

addPage({
  id: 'manual-list', name: '操作手册', group: 'g-info', entity: 'manual', itemName: '手册', codePrefix: 'SC',
  desc: '把系统操作说明、常见问题与演示视频集中到一处；用户可按手册名称下载文件或播放视频，管理端维护排序、更新备注与版本时间。',
  columns: ['manualCode', 'name', 'manualType', 'version', 'updateDate', 'downloadCount', 'sort'],
  filters: [{ k: 'manualType', label: '类型', enum: 'manualType', type: 'select' }],
  defaultSort: { k: 'sort', dir: 'asc' },
  actions: [{ key: 'create', label: '上传手册', primary: true }],
  rowActions: [{ key: 'detail', label: '查看/下载' }, { key: 'edit', label: '编辑' }],
  spec: { overview: ['手册与版本时间同步更新，减少反复培训与答疑。', '下载行为记操作日志，便于统计使用情况。'] }
});

/* ============================ 驾驶舱与报表 ============================ */
addPage({
  id: 'dashboard', name: '领导驾驶舱', group: 'g-cockpit', type: 'custom', view: 'dashboard', entity: 'inspection',
  desc: '把人员、危险源、隐患排查整治、安全履职、应急管理等数据按机构与统计周期汇聚成一张屏；支持机构切换、三级下钻，并可从风险点直接发起督办、跟踪到办结。',
  spec: {
    overview: [
      '统计周期：默认本月；可切本季/本年。机构默认取登录人数据范围，领导可切换全部机构。',
      '三级下钻：机构 → 项目 → 风险点/隐患单据；任意指标卡与图表均可下钻，下钻条件回显在顶部面包屑。',
      '风险地图：按「区域 → 项目 → 风险点」三级下钻（面包屑可逐级返回）；点位色阶 = 该项目/片区最高风险等级（红=一级、橙=二级、蓝=三级、灰=四级），点位半径 = 未闭环隐患数；进入项目后展示风险点放射分布与就近救援资源连线，可按距离排序一键调用（短信 + 系统消息通知队长与机构安全管理员）。地图底图采用内置坐标示意（项目坐标见主数据 lng/lat），不依赖第三方地图服务。',
      '督办：从风险点直接发起督办（生成工作部署任务或督办单），跟踪到办结，督办记录留痕。'
    ],
    states: [
      ['风险点', '发起督办', '督办中', '集团领导 / 集团安办', '必填督办要求与办结时限'],
      ['督办中', '责任单位反馈', '待审核', '责任单位', '需关联整改材料'],
      ['待审核', '确认办结', '已办结', '发起人', '未通过则退回继续办理']
    ],
    controls: [
      { code: 'C01', name: '机构切换', rule: '切换后全部指标、图表与地图同步刷新；不改变统计周期' },
      { code: 'C02', name: '周期切换', rule: '本月/本季/本年；周期口径见各指标说明，不跨期累计' },
      { code: 'C03', name: '图表下钻', rule: '点击任意柱子/扇区进入下一级，面包屑可逐级返回' },
      { code: 'C05', name: '风险地图下钻', rule: '区域 → 项目 → 风险点三级；点空白处不改变层级，面包屑可回跳任意上级' },
      { code: 'C06', name: '就近调用', rule: '按项目坐标与资源坐标计算直线距离（km）升序，前 3 名在地图上连线；调用须填事由与到位时限' },
      { code: 'C04', name: '发起督办', rule: '生成督办单并推送责任人，办结后回写驾驶舱状态' }
    ],
    edges: [['数据延迟', '指标为 T+1 汇总（当日数据 00:30 起可用），页面标注数据时间'],
      ['无数据', '该机构无业务数据时显示“暂无数据”，不显示 0 值误导'],
      ['空权限', '无驾驶舱权限的角色不显示入口（角色组菜单权限控制）']],
    apis: [['GET /api/dashboard/summary', '按机构+周期返回全部指标（一次聚合，避免多请求）'],
      ['GET /api/dashboard/drill', '下钻数据：机构→项目→单据'],
      ['POST /api/supervise', '发起督办（写入工作部署或督办单）'],
      ['MAP 地图服务', '原型内置坐标示意底图（无外部依赖）；生产可替换为集团 GIS 底图，点位数据同源']]
  }
});

addPage({
  id: 'reports', name: '报表与导出', group: 'g-cockpit', type: 'custom', view: 'reports',
  desc: '把各业务模块的列表与统计按当前筛选条件一键导出为规范报表，字段口径与页面一致；导出行为留痕、按权限控制。',
  spec: {
    overview: ['覆盖 14 类报表：检查单、隐患明细、整改反馈单、履职报表、抽查一览表、四类人员、危险源、相关方、防台防汛部位、应急力量与设备、工作部署、项目清单、储备地危险源、小散工程、特种设备、事故事件。',
      '导出为异步任务：超过 5000 行转后台任务，完成后消息中心通知下载；导出记录可在本页查看。',
      '导出字段口径与页面一致，敏感字段（身份证、手机号）默认脱敏，可按权限申请明文导出并留痕。'],
    controls: [
      { code: 'C01', name: '按条件导出', rule: '沿用各页面筛选条件；模板与字段在“导出模板与权限配置”中维护' },
      { code: 'C02', name: '导出记录', rule: '记录导出人、时间、条件、行数、结果；可按人/时间查询' }
    ],
    edges: [['数据量过大', '>5 万行阻断并提示缩小范围'], ['导出失败', '失败原因回写记录并可重试'], ['无权限', '未授权导出按钮不渲染']],
    apis: [['POST /api/export', '创建导出任务（模板+条件）'], ['GET /api/export/{id}', '任务状态与下载地址'], ['OSS', '文件存储与下载（有效期 7 天）']]
  }
});

/* ============================ 审批与消息 ============================ */
addPage({
  id: 'message-center', name: '消息中心', group: 'g-flow', entity: 'message', itemName: '消息',
  desc: '统一消息中心与我的消息：待办提醒、超期预警、督办通知、系统公告、审批通知集中呈现，点击直达业务详情。',
  columns: ['msgCode', 'title', 'msgType', 'channel', 'receiver', 'bizType', 'content', 'readStatus', 'sendTime'],
  filters: [{ k: 'msgType', label: '消息类型', enum: 'msgType', type: 'select' }, { k: 'readStatus', label: '阅读状态', enum: 'msgRead', type: 'select' }, { k: 'channel', label: '渠道', enum: 'channel', type: 'select' }],
  tabs: [{ k: 'unread', label: '未读', filter: { readStatus: ['未读'] } }, { k: 'all', label: '全部' }],
  defaultSort: { k: 'sendTime', dir: 'desc' },
  actions: [{ key: 'readAll', label: '全部标记已读', primary: true }],
  rowActions: [{ key: 'detail', label: '查看' }, { key: 'jump', label: '去处理' }],
  spec: {
    overview: ['消息统一由业务事件产生（提醒规则、审批流转、督办），复用一体化消息与短信通道发送。', '点击消息按 bizType + bizCode 跳转对应业务详情，已读状态回写。'],
    rules: ['短信发送失败按 5/15/60 分钟重试 3 次，最终失败在消息详情标注原因。'],
    controls: [{ code: 'C04', name: '全部标记已读', rule: '仅影响本人消息；操作记日志' }]
  }
});

addPage({
  id: 'message-template', name: '消息与短信模板', group: 'g-flow', entity: 'msgTemplate', itemName: '模板', codePrefix: 'MB',
  desc: '维护系统消息与短信模板：业务场景、内容与变量占位；短信模板需审批通过方可使用（复用一体化短信通道）。',
  columns: ['tplCode', 'tplName', 'channel', 'bizScene', 'content', 'vars', 'status'],
  filters: [{ k: 'channel', label: '渠道', enum: 'channel', type: 'select' }, { k: 'status', label: '状态', enum: 'enabled', type: 'select' }],
  actions: [{ key: 'create', label: '新增模板', primary: true }],
  rowActions: [{ key: 'edit', label: '编辑' }, { key: 'toggle', label: '停用/启用' }],
  spec: {
    overview: ['模板变量用 ${name} 形式，发送时用实际值替换；变量缺失时阻断发送并提示。', '短信 70 字计 1 条，超出按多条计费（复用集团短信通道）。'],
    rules: ['同一业务场景同一渠道只允许 1 个启用模板。', '模板变更不影响已发送消息。']
  }
});

addPage({
  id: 'message-rule', name: '规则化定时提醒', group: 'g-flow', entity: 'remindRule', itemName: '提醒规则', codePrefix: 'TX',
  desc: '把需要人记住的事变成系统到点提醒：特种设备检验到期、应履职未履职、隐患超期未整改、巡更与审批待办，按配置周期与提前天数自动推送短信+系统消息。',
  columns: ['ruleCode', 'ruleName', 'bizScene', 'advanceDays', 'cycle', 'sendTime', 'receivers', 'channel', 'status'],
  filters: [{ k: 'bizScene', label: '业务场景', type: 'text', ph: '隐患超期…' }, { k: 'status', label: '状态', enum: 'enabled', type: 'select' }],
  actions: [{ key: 'create', label: '新增提醒规则', primary: true }],
  rowActions: [{ key: 'edit', label: '编辑' }, { key: 'toggle', label: '停用/启用' }, { key: 'test', label: '试发' }],
  spec: {
    overview: ['调度：每分钟扫描一次，命中规则即入发送队列；同一对象同一周期不重复发送。', '接收人规则支持“本人 / 直接上级 / 机构安全管理员”组合，按岗位动态解析。'],
    rules: ['提前天数=0 表示到期当天；负数不允许。', '试发仅发本人，用于模板与文案验证，不进入正式发送记录。'],
    edges: [['接收人为空', '规则配置校验：接收人规则必填；运行时解析为空则记异常日志'], ['短信欠费', '通道失败记异常日志并在消息中心标注“短信失败，已发系统消息”']]
  }
});

addPage({
  id: 'approval-order', name: '流程单列表', group: 'g-flow', entity: 'approvalOrder', itemName: '流程单',
  desc: '按我的创建、我的审核、我的审批与全部归集查看流程单；支持按作业等级与状态筛选，进入办理。',
  columns: ['orderCode', 'orderType', 'workLevel', 'projectCode', 'workUnit', 'part', 'planRange', 'fieldLeader', 'status'],
  filters: [{ k: 'status', label: '流程状态', enum: 'orderStatus', type: 'select' }, { k: 'workUnit', label: '作业单位', type: 'text', ph: '请输入作业单位' }, { k: 'fieldLeader', label: '现场作业负责人', type: 'text', ph: '请输入姓名' }, { k: 'workLevel', label: '作业等级', enum: 'workLevel', type: 'select' }],
  tabs: [
    { k: 'mine', label: '我的创建', filter: {} },
    { k: 'audit', label: '我的审核', filter: { status: ['待审核'] } },
    { k: 'approve', label: '我的审批', filter: { status: ['待审批'] } },
    { k: 'all', label: '全部' }
  ],
  defaultSort: { k: 'createdAt', dir: 'desc' },
  actions: [{ key: 'create', label: '新建作业申请', primary: true }],
  rowActions: [{ key: 'detail', label: '办理' }, { key: 'edit', label: '编辑' }],
  detailView: 'approval',
  spec: {
    overview: ['流程在集团一体化审批流引擎上配置，节点与审核人可调；现网流程人员配置仅支持“选择人员”，不含节点时限；如需限期办结需另行提出需求。本平台只做单据与业务校验。',
      '有限空间作业：申请 → 审核 → 审批 → 准入（安全条件确认 + 气体检测）→ 作业中（中断/继续）→ 归档。',
      '没有审批不能作业：未审批通过的单据无法进入准入环节。'],
    states: [
      ['草稿', '提交', '待审核', '申请人', '作业等级、单位、部位、计划时间、现场负责人必填'],
      ['待审核', '审核通过', '待审批', '安全管理员', '一级作业需集团审核'],
      ['待审核', '审核驳回', '审核驳回', '安全管理员', '必填驳回意见；可修改后重新提交'],
      ['待审批', '审批通过', '已通过', '项目/公司/集团负责人（按等级）', '通过后进入准入环节'],
      ['待审批', '审批驳回', '审批驳回', '审批人', '必填驳回意见；可修改后重新提交'],
      ['已通过', '安全条件确认 + 气体检测合格', '待准入', '现场负责人', '6/6 项条件确认；气体四项均达标'],
      ['待准入', '开始作业', '作业中', '现场负责人', '准入确认完成后置作业中'],
      ['作业中', '中断', '已中断', '现场负责人', '填写中断原因与时间'],
      ['已中断', '继续作业', '作业中', '现场负责人', '重新检测气体合格'],
      ['作业中', '作业结束', '已归档', '现场负责人', '上传收工确认与照片']
    ],
    rules: ['气体检测支持多点检测，任一点超限不可进入准入。', '作业中断超过 2 小时须重新检测气体方可继续。'],
    edges: [['审批人未配置', '阻断提交并提示联系管理员'], ['长时间未处理', '按消息提醒规则推送催办；现网无节点时限配置，不做超时升级']]
  }
});

addPage({
  id: 'approval-ls', name: '有限空间作业办理', group: 'g-flow', type: 'custom', view: 'approvalLs', entity: 'approvalOrder',
  desc: '有限空间等作业审批：作业申请、准入与过程管理（安全条件确认、气体检测、开始作业、中断与继续、归档）全流程留痕。',
  spec: {
    overview: ['准入环节逐项确认 6 项安全条件，并完成多点气体检测（O₂/CO/H₂S/LEL），任一项不合格禁止开始作业。',
      '作业中支持中断与继续，中断超 2 小时需重新检测；全过程时间、操作人、照片留痕。',
      '审批记录按我的创建、我的审核、我的审批与全部归集，待办统一进入个人工作台。'],
    states: [
      ['待准入', '条件确认 + 检测合格', '作业中', '现场负责人', '6/6 项 + 四项气体达标'],
      ['作业中', '中断', '已中断', '现场负责人', '必填原因'],
      ['已中断', '继续', '作业中', '现场负责人', '重新检测'],
      ['作业中', '归档', '已归档', '现场负责人', '上传收工照片']
    ],
    controls: [{ code: 'C01', name: '气体检测录入', rule: '四项数值范围校验：O₂ 19.5%~23.5%，CO ≤30ppm，H₂S ≤10ppm，LEL ≤10%' },
      { code: 'C02', name: '开始作业', rule: '未全部确认或检测超限时置灰并提示原因' }]
  }
});

addPage({
  id: 'approval-config', name: '流程配置', group: 'g-flow', entity: 'processPerson', itemName: '流程节点', codePrefix: 'LC',
  desc: '配置安全域审批流程的流程类型、人员类型、组织机构、项目/经营所与选择人员（复用一体化审批流引擎的流程定义），并作为流程人员配置的唯一入口。',
  columns: ['ppCode', 'flowName', 'nodeName', 'roleName', 'personName', 'projectCode', 'orgScope', 'status'],
  filters: [{ k: 'flowName', label: '流程', type: 'text', ph: '有限空间作业审批…' },
    { k: 'orgScope', label: '组织机构', type: 'org' },
    { k: 'projectCode', label: '项目/经营所', type: 'project' },
    { k: 'status', label: '状态', enum: 'enabled', type: 'select' }],
  actions: [{ key: 'create', label: '新增节点配置', primary: true }],
  rowActions: [{ key: 'edit', label: '编辑' }, { key: 'toggle', label: '停用/启用' }],
  spec: {
    overview: ['流程节点、处理角色、选择人员在引擎侧为“配置数据”，业务页只读使用；修改后新发起单据生效，在办单据沿用旧配置。现网流程配置仅支持选择人员，无节点时限。',
      '指定人员为空表示按角色收件（角色内任一人可办）；多人按“或签”处理（会签需在引擎侧另行配置）。'],
    rules: ['配置维度 = 流程类型 + 人员类型 + 组织机构 + 项目/经营所 + 选择人员（现网口径）；**不含节点时限**——现网流程配置仅支持选择人员，如需限期办结需另行提出需求。', '同一流程节点不可重复配置同一角色。'],
    edges: [['无处理人', '运行时不匹配到人则阻断流转并记异常日志，同时通知系统管理员']],
    apis: [['WF 一体化审批流引擎', '流程定义、审核人配置与实例流转；本平台只存映射与业务单据']]
  }
});

/* ============================ 系统与治理 ============================ */
function sysPage(id, name, entity, cols, filters, desc, extraSpec) {
  return addPage({
    id, name, group: 'g-system', entity, itemName: name.replace('管理', ''), codePrefix: 'SYS',
    desc, columns: cols, filters,
    actions: [{ key: 'create', label: '新增', primary: true }],
    rowActions: [{ key: 'edit', label: '编辑' }, { key: 'toggle', label: '启用/停用' }],
    spec: Object.assign({
      overview: ['配置类数据：全局生效，改动即影响各业务模块的下拉、校验与统计口径；变更记数据变更日志。'],
      rules: ['已被业务引用的数据不允许删除，只能停用。']
    }, extraSpec || {})
  });
}

sysPage('system-org', '机构管理', 'org', ['orgCode', 'orgName', 'orgType', 'parentName', 'leader', 'phone', 'status'],
  [{ k: 'orgType', label: '机构类型', enum: 'orgType', type: 'select' }, { k: 'status', label: '状态', enum: 'enabled', type: 'select' }],
  '维护机构层级：复用集团一体化组织，本平台只做映射、启用与负责人维护；机构是数据权限的一级维度。',
  { overview: ['机构主数据来自一体化平台，本平台不可新增删除（保持单一来源），只可维护联系方式、负责人与启用状态。', '机构停用后：不可新建业务单据，历史数据只读；其下项目须先迁移或停用。'] });

sysPage('system-project', '项目/经营所管理', 'project', ['projectCode', 'projectName', 'orgCode', 'projectType', 'area', 'manager', 'managerPhone', 'status', 'approveStatus'],
  [{ k: 'orgCode', label: '机构', type: 'org' }, { k: 'projectType', label: '项目类型', enum: 'projectType', type: 'select' }, { k: 'status', label: '状态', enum: 'projectStatus', type: 'select' }],
  '维护项目/经营所：新增与禁用走审核审批；项目是数据权限的二级维度，也是绝大多数业务单据的归属对象。',
  { overview: ['项目编码唯一，人员主数据与业务单据均以此关联；禁用后不可新建单据，历史数据只读。', '项目新增/禁用需走审批：申请 → 安全管理员审核 → 集团安办审批。'],
    states: [['待审批', '审批通过', '已生效', '集团安办', '编码唯一、机构与片区必填'], ['已生效', '申请禁用', '已禁用', '集团安办', '存在未闭环隐患时阻断'], ['待审批', '驳回', '待审批（退回）', '审批人', '填写意见']] });

sysPage('system-user', '用户管理', 'user', ['userId', 'userName', 'phone', 'orgCode', 'roleNames', 'projectScope', 'bindPerson', 'status', 'lastLogin'],
  [{ k: 'orgCode', label: '机构', type: 'org' }, { k: 'status', label: '状态', enum: 'enabled', type: 'select' }],
  '复用一体化用户体系：本平台只维护角色与数据范围绑定、人员档案关联，不存密码。',
  { overview: ['账号来自一体化统一认证（手机号），禁用后单点登录一并失效。', '一人多身份通过角色 + 数据范围表达，不建多套账号。'] });

sysPage('system-role', '角色组与菜单权限', 'role', ['roleCode', 'roleName', 'dataScope', 'menuPerms', 'memberCount', 'desc', 'status'],
  [{ k: 'dataScope', label: '数据范围', enum: 'dataScope', type: 'select' }, { k: 'status', label: '状态', enum: 'enabled', type: 'select' }],
  '维护角色组、菜单与按钮权限、数据范围；无权限的菜单在导航与页面中不渲染。',
  { overview: ['权限模型：角色 → 菜单/按钮（功能权限） + 数据范围（集团级/公司级/片区级/项目级）。', '成员公司之间数据互不可见；跨机构查询需集团安办管理员或集团领导角色。'] });

sysPage('system-person-category', '人员类别与身份', 'personCategory', ['catCode', 'catName', 'parentType', 'dutyRequire', 'sort', 'status'],
  [{ k: 'parentType', label: '所属大类', enum: 'personType', type: 'select' }, { k: 'status', label: '状态', enum: 'enabled', type: 'select' }],
  '维护四类人员（A/B/C/D）与一线人员下的分类/身份，作为履职配置与统计口径的统一字典。');

sysPage('system-hazard-category', '危险源类别与主要危害类别', 'hazardCategory', ['hcCode', 'hcName', 'parentCode', 'bookType', 'accidentType', 'hazardClass', 'status'],
  [{ k: 'bookType', label: '归属', enum: 'hazardBookType', type: 'select' }, { k: 'hazardClass', label: '适用类别', enum: 'hazardClass', type: 'select' }],
  '维护危险源类别（二级树）与主要危害类别，含本次新增的“储备地”类别；危险源建档与检查项模板按此归类。');

sysPage('system-external-org', '外部单位管理', 'externalOrg', ['extCode', 'name', 'extType', 'contact', 'phone', 'license', 'status'],
  [{ k: 'extType', label: '单位类型', enum: 'extOrgType', type: 'select' }, { k: 'status', label: '状态', enum: 'enabled', type: 'select' }],
  '维护施工单位、监理、劳务、检测、租赁等外部单位名录，供相关方登记、作业单位选择使用。');

sysPage('system-job-type', '项目类型与工种类型', 'jobType', ['jtCode', 'jtName', 'jobGroup', 'isSpecial', 'sort', 'status'],
  [{ k: 'jobGroup', label: '字典分组', enum: 'jobGroup', type: 'select' }, { k: 'isSpecial', label: '是否特种作业', enum: 'specialWork', type: 'select' }],
  '维护项目类型与工种类型字典；工种标记为特种作业时，人员建档自动要求填写证书与有效期。');

addPage({
  id: 'system-duty-rule', name: '履职配置', group: 'g-system', entity: 'dutyRule', itemName: '履职规则', codePrefix: 'GZ',
  desc: '配置履职规则（人员身份、履职类型、频次、周期内应履职次数与单次有效天数），作为履职自动判定与提醒的唯一依据。',
  columns: ['ruleCode', 'personLevel', 'gcType', 'matterType', 'freq', 'requireCount', 'validDays', 'orgScope', 'effectDate', 'status'],
  filters: [{ k: 'personLevel', label: '人员分类', enum: 'personLevel', type: 'select' }, { k: 'matterType', label: '履职类型', enum: 'matterType', type: 'select' }, { k: 'status', label: '状态', enum: 'enabled', type: 'select' }],
  actions: [{ key: 'create', label: '新增履职规则', primary: true }],
  rowActions: [{ key: 'edit', label: '编辑' }, { key: 'toggle', label: '停用/启用' }],
  spec: {
    overview: ['规则按“人员分类 + 身份 + 履职类型”定义，机构级配置覆盖集团级配置。',
      '判定：月度内实际有效次数 ≥ requireCount 且 有效天数 ≥ validDays×requireCount 判为达标。',
      '规则变更自生效日期起适用，不追溯历史月份。'],
    rules: ['同一分类+身份+类型只允许一条启用规则。', '删除规则前校验是否已有判定结果引用，存在则只能停用。'],
    edges: [['规则缺失', '人员分类未配置规则时，个人履职分析展示“未配置规则”，不判定未达标'], ['生效日期重叠', '校验新规则生效日期区间不得与启用规则重叠']]
  }
});

addPage({
  id: 'system-data-perm', name: '数据权限规则', group: 'g-system', entity: 'dataPerm', itemName: '数据权限规则', codePrefix: 'QX',
  desc: '按角色配置数据范围（项目级、片区级、公司级、集团级）与管理类操作授权，成员公司之间数据互不可见。',
  columns: ['dpCode', 'roleName', 'dataScope', 'orgScope', 'projectScope', 'opScope', 'status'],
  filters: [{ k: 'dataScope', label: '数据范围', enum: 'dataScope', type: 'select' }],
  actions: [{ key: 'create', label: '新增规则', primary: true }],
  rowActions: [{ key: 'edit', label: '编辑' }, { key: 'toggle', label: '停用/启用' }],
  spec: {
    overview: ['数据范围在查询层统一拼接条件：集团级=不过滤；公司级=org_code 及其下级；片区级=area in (...)；项目级=project_code in (...)。',
      '管理类操作（新增/编辑/删除/导出/审批）单独授权，默认只读；导出与批量导入必须留痕。'],
    rules: ['一个角色只能有一条启用规则（多角色取并集）。', '数据权限与菜单权限叠加生效，二者取交集。'],
    edges: [['空范围', '项目级角色未绑定项目时，列表为空并提示“未分配项目范围”'], ['跨机构', '非集团级角色越权访问返回 403 并记异常日志']],
    apis: [['PERM 一体化权限中心', '功能权限与数据权限下发；本平台保存数据范围规则并注入查询条件']]
  }
});

/* ---- 日志 ---- */
function logPage(id, name, entity, cols, filters, desc, spec) {
  return addPage({
    id, name, group: 'g-system', entity, itemName: name, desc, columns: cols, filters,
    defaultSort: { k: entity === 'loginLog' ? 'loginTime' : entity === 'dataChangeLog' ? 'changeTime' : entity === 'errLog' ? 'errTime' : 'opTime', dir: 'desc' },
    actions: [{ key: 'export', label: '导出日志', primary: true }],
    rowActions: [{ key: 'detail', label: '详情' }],
    spec: spec || { overview: ['日志只读、不可编辑删除；保留期按等保要求 ≥6 个月，超期归档。'], rules: ['敏感字段（密码、身份证）在日志中脱敏存储。'] }
  });
}
logPage('log-login', '登录日志', 'loginLog', ['logId', 'userName', 'orgName', 'loginTime', 'ip', 'terminal', 'result', 'msg'],
  [{ k: 'result', label: '结果', enum: 'logResult', type: 'select' }, { k: 'loginTime', label: '登录日期', type: 'date' }],
  '记录谁在什么时间、用什么终端、从哪个 IP 登录，以及登录结果。',
  { overview: ['登录日志复用一体化统一认证记录并保留在安全域；失败原因（密码错误、验证码错误、账号锁定）单独记录。', '多端登录与异地登录在日志中标红提示。'] });
logPage('log-operation', '操作日志', 'opLog', ['logId', 'userName', 'opTime', 'module', 'action', 'requestUrl', 'result', 'ip', 'duration'],
  [{ k: 'module', label: '模块', type: 'text', ph: '隐患排查治理…' }, { k: 'result', label: '结果', enum: 'logResult', type: 'select' }],
  '记录谁做了什么操作（含请求地址、参数摘要、结果与 IP、耗时），每笔关键操作可追溯到人。',
  { overview: ['操作日志覆盖新增、编辑、删除、提交、审批、导出、批量导入等高敏动作。', '参数摘要脱敏后落库，避免日志泄露敏感信息；导出行为单列统计。'] });
logPage('log-error', '异常日志', 'errLog', ['logId', 'errTime', 'module', 'errType', 'message', 'level', 'traceId'],
  [{ k: 'level', label: '级别', enum: 'errLevel', type: 'select' }, { k: 'module', label: '模块', type: 'text' }],
  '记录系统异常（接口超时、文件异常、导出失败、审批回调失败等），用于定位与合规审计。',
  { overview: ['异常按级别（警告/错误/严重）分级；严重异常自动通知系统管理员。', '每条异常带 TraceId，与网关链路追踪对齐。'] });
logPage('log-data-change', '数据变更日志', 'dataChangeLog', ['logId', 'changeTime', 'userName', 'table', 'bizCode', 'field', 'oldValue', 'newValue', 'channel'],
  [{ k: 'channel', label: '来源', enum: 'changeChannel', type: 'select' }, { k: 'table', label: '数据表', type: 'text' }],
  '记录关键字段的变更前后值，覆盖页面操作、批量导入、接口同步与定时任务，满足审计与追溯要求。',
  { overview: ['数据库层通过触发器/审计表记录，业务层补充操作人与来源渠道。', '驾驶舱指标变化可回溯到具体变更记录。'] });

/* ---- 数据对接与迁移 ---- */
addPage({
  id: 'integration-source', name: '数据对接源', group: 'g-system', entity: 'integrationSource', itemName: '对接源',
  desc: '管理四类采集源的对接方式、鉴权、同步状态与失败条数：永地项管（拉取主数据）、人居四格 / 地丰公寓 / 集众储备地 APP（接收推送）。',
  columns: ['srcCode', 'srcName', 'mode', 'bizScope', 'authMode', 'lastSync', 'todayCount', 'failCount', 'status', 'owner'],
  filters: [{ k: 'status', label: '接入状态', enum: 'srcStatus', type: 'select' }, { k: 'mode', label: '对接方式', enum: 'syncMode', type: 'select' }],
  actions: [{ key: 'create', label: '新增对接源', primary: true }, { key: 'sync', label: '立即同步' }],
  rowActions: [{ key: 'detail', label: '详情' }, { key: 'edit', label: '编辑' }],
  spec: {
    overview: ['对接原则：成员公司已有系统继续采集，数据推送到本平台汇聚，只做对接、不推翻其采集方式。',
      '永地项管：项目与人员主数据全量初始化 + 增量更新（唯一键：项目编码 / 身份证号）。',
      '人居四格、地丰公寓、集众储备地 APP：在各自系统内采集后推送至本平台，统一字段映射与口径。'],
    rules: ['所有接口 HTTPS + RESTful + JSON，OAuth 2.0 鉴权 + 调用方白名单 + 接口级权限。', '增量携带 opType（新增/修改/删除）与 timestamp，同字段多次变更只输出最新值。'],
    edges: [['接口不通', '失败条数累积并告警；接口暂不通的先用导入模板过渡'], ['重复推送', '按唯一键幂等覆盖，记录变更日志'], ['对账差异', '按批次对账，差异进暂存区人工核对']],
    apis: [['SYNC /openapi/project/sync', '永地项管项目主数据'], ['SYNC /openapi/person/sync', '永地项管人员主数据'],
      ['PUSH /openapi/inspection', '人居四格 / 地丰公寓推送检查单与隐患'], ['PUSH /openapi/hazard-source', '集众储备地 APP 推送储备地危险源']]
  }
});

addPage({
  id: 'integration-staging', name: '接口暂存区', group: 'g-system', entity: 'stagingRecord', itemName: '暂存记录',
  desc: '推送数据先入暂存区，经业务核对确认后入库；字段差异单独列出，驳回时回传原因。',
  columns: ['stgCode', 'srcName', 'bizType', 'bizCode', 'receivedTime', 'diffFields', 'status'],
  filters: [{ k: 'status', label: '核对状态', enum: 'stagingStatus', type: 'select' }, { k: 'srcName', label: '来源系统', type: 'text' }],
  defaultSort: { k: 'receivedTime', dir: 'desc' },
  actions: [{ key: 'batchIn', label: '批量确认入库', primary: true }],
  rowActions: [{ key: 'detail', label: '查看差异' }, { key: 'pass', label: '确认入库' }, { key: 'reject', label: '驳回' }],
  spec: {
    overview: ['暂存区是数据对接的“缓冲与核对”环节：不直接写业务表，避免多源脏数据污染主数据。', '确认入库时写主表并记数据变更日志（channel=接口同步）；驳回回传原因给来源系统。'],
    states: [['待核对', '确认入库', '已入库', '业务核对人', '必填字段映射通过；写入主表'], ['待核对', '驳回', '已驳回', '业务核对人', '必填驳回原因，回传来源系统']],
    edges: [['映射缺失', '必填字段缺失/枚举越界时阻断入库并列出原因'], ['并发', '同一业务单号重复推送以最新时间为准，旧记录标记“已覆盖”']]
  }
});

addPage({
  id: 'integration-reconcile', name: '接口对账', group: 'g-system', entity: 'integrationSource', itemName: '对账',
  desc: '按批次对账：核对接收条数、入库条数、失败条数与差异明细，支持导出对账结果。',
  columns: ['srcCode', 'srcName', 'lastSync', 'todayCount', 'failCount', 'status', 'owner'],
  filters: [{ k: 'srcName', label: '来源系统', type: 'text' }, { k: 'status', label: '状态', enum: 'srcStatus', type: 'select' }],
  actions: [{ key: 'export', label: '导出对账结果', primary: true }],
  rowActions: [{ key: 'detail', label: '批次明细' }],
  kpis: () => [
    { label: '今日接收', value: STORE.sum('integrationSource', 'todayCount'), foot: '全部对接源合计' },
    { label: '入库成功', value: STORE.count('stagingRecord', r => r.status === '已入库'), foot: '暂存区已核对' },
    { label: '待核对', value: STORE.count('stagingRecord', r => r.status === '待核对'), foot: '需业务核对', tone: 'gold' },
    { label: '失败/驳回', value: STORE.sum('integrationSource', 'failCount') + STORE.count('stagingRecord', r => r.status === '已驳回'), foot: '需对接人处理' }
  ],
  spec: { overview: ['对账维度：批次（日期+来源系统）、业务类型、单号；差异须在暂存区逐条处理。'], rules: ['对账结果保留 6 个月，可导出给对接方确认。'] }
});

addPage({
  id: 'migration-list', name: '历史数据迁移', group: 'g-system', entity: 'migrationBatch', itemName: '迁移批次',
  desc: '对既有隐患、履职、巡更、检查单、人员、危险源、应急台账等历史数据做全量导出、字段对照、清洗与导入，先试导入校验再正式迁移，迁移期间双轨并行并对账。',
  columns: ['batchCode', 'dataType', 'stage', 'recordCount', 'successCount', 'failCount', 'status', 'operator', 'createdAt', 'remark'],
  filters: [{ k: 'stage', label: '迁移阶段', enum: 'migrationStage', type: 'select' }, { k: 'status', label: '批次状态', enum: 'migrationStatus', type: 'select' }],
  actions: [{ key: 'create', label: '新建迁移批次', primary: true }, { key: 'export', label: '导出对账表' }],
  rowActions: [{ key: 'detail', label: '详情' }, { key: 'edit', label: '编辑' }],
  spec: {
    overview: ['五步走：全量导出 → 字段对照 → 试导入校验 → 清洗导入 → 双轨并行对账。',
      '未闭环隐患、未办结事项按原状态接续办理，不重置状态与时限。',
      '项目拆分口径与数据更新规则须在迁移前确认（待确认假设）。'],
    rules: ['每个批次记录失败行清单；失败原因分类（字段缺失/枚举越界/外键不存在/重复）。', '正式迁移前必须完成一次全量试导入并通过对账。'],
    edges: [['租约到期早于验收', '提前三个月启动迁移与双轨，导出范围与格式写入协议'], ['字段错配', '先形成字段对照表再定清洗规则，避免反复返工']]
  }
});

addPage({
  id: 'ai-capability', name: 'AI 能力与调用记录', group: 'g-system', entity: 'aiTask', itemName: 'AI 调用',
  desc: '统一管理三处 AI 应用：危险源登记 OCR 初稿、隐患整改建议、知识库语义检索；全部输出标注为建议或初稿，人工确认后生效。',
  columns: ['aiCode', 'aiType', 'inputSummary', 'output', 'confirmStatus', 'userName', 'createdAt'],
  filters: [{ k: 'aiType', label: 'AI 能力', enum: 'aiType', type: 'select' }, { k: 'confirmStatus', label: '确认状态', enum: 'aiConfirm', type: 'select' }],
  actions: [{ key: 'export', label: '导出调用记录', primary: true }],
  rowActions: [{ key: 'detail', label: '查看' }],
  spec: {
    overview: ['AI 输出统一标注“AI初稿 / AI建议”，人工确认后生效，不直接进入考核数据。',
      '以自建安全生产知识库为底；调用记录用于评估准确率与采纳率。'],
    rules: ['OCR 初稿未确认不入主表；整改建议可一键采纳并留痕（记录采纳人）。', '涉及个人敏感信息的文本不送入模型（脱敏后调用）。'],
    edges: [['模型超时', '30s 未返回转后台任务并通知'], ['输出不合规', '内容安全校验不通过则丢弃并记异常日志']]
  }
});

addPage({
  id: 'ai-kb', name: '知识库训练语料', group: 'g-system', entity: 'knowledge', itemName: '语料',
  desc: '维护 AI 语义检索的知识底库：语料来源、切分状态、索引更新时间与命中率，保障检索答案有据可引。',
  columns: ['kbCode', 'title', 'kbType', 'fileName', 'version', 'publishDate', 'viewCount', 'status'],
  filters: [{ k: 'kbType', label: '知识类型', enum: 'kbType', type: 'select' }, { k: 'status', label: '状态', enum: 'enabled', type: 'select' }],
  actions: [{ key: 'rebuild', label: '重建索引', primary: true }],
  rowActions: [{ key: 'detail', label: '查看' }],
  spec: {
    overview: ['语料来源：制度、预案、培训资料与操作手册；切分与索引在后台异步执行，页内展示状态。',
      '检索答案必须给出引用出处（文件名 + 条款），无出处不给结论。'],
    rules: ['下架知识同步从索引移除；同名文件更新后自动重建该条索引。'],
    edges: [['索引重建中', '语义检索降级为关键词检索并提示'], ['无命中', '返回“知识库中未找到依据”，不建议编造']]
  }
});

/* ============================ 规格与字典 ============================ */
addPage({
  id: 'dict', name: '字段字典', group: 'g-spec', type: 'custom', view: 'dict', entity: 'personnel',
  desc: '全部实体的字段字典：字段键、中文名、类型、必填、取值范围与规则说明。开发按此建表与定义接口 DTO，前端页面与导出同源。',
  spec: {
    overview: ['字段命名统一：业务主键 xxCode / 人员 personCode / 组织 orgCode / 项目 projectCode；状态字段统一 status + 枚举。',
      '全部枚举集中定义在 ENUMS，前端标签样式与后端字典表一一对应。'],
    controls: [{ code: 'C01', name: '实体切换', rule: '左侧选择实体，右侧展示该实体全部字段与规则' }]
  }
});

addPage({
  id: 'convention', name: '标注约定与阅读方式', group: 'g-spec', type: 'custom', view: 'convention', entity: 'personnel',
  desc: '说明“原型即规格”的标注体系：编号规则、如何阅读、字段字典位置、状态机与权限口径的表达方式。',
  spec: {
    overview: ['原型上每个控件都带编号：F 字段、C 筛选/查询控件、A 操作动作、P 页面。点击编号即可查看该控件对应的实现规则。',
      '左侧「标注」开关可整体显隐编号，演示时关闭、交付时打开。'],
    controls: [{ code: 'C01', name: '标注开关（顶栏）', rule: '开启后页面控件显示编号徽标，点击打开右侧规则抽屉' }]
  }
});

addPage({
  id: 'coverage', name: '方案功能覆盖对照表', group: 'g-spec', type: 'custom', view: 'coverage', entity: 'personnel',
  desc: '建设方案功能清单（表5，25 个模块 / 132 个二级功能）与原型页面的逐条对照，标注覆盖状态与待确认假设。',
  spec: {
    overview: ['覆盖状态：<b>已覆盖</b>=页面可点可走；<b>配置化</b>=复用一体化平台能力，本平台只做配置页；<b>待确认</b>=方案描述不足，按行业通行做法补齐并标注。'],
    controls: [{ code: 'C01', name: '按模块筛选', rule: '按方案模块编号过滤，便于逐条验收' }]
  }
});

/* ============================ 小程序端 ============================ */
addPage({
  id: 'mobile', name: '小程序端原型', group: 'g-mobile', type: 'custom', view: 'mobile', entity: 'inspection',
  desc: '手机容器内的可点原型：登录与身份切换、首页驾驶舱、安全管理、我的待办、我的、快捷新增与各业务现场表单。',
  spec: {
    overview: ['同一套数据与口径：小程序只做现场采集与办理，知识库与新闻为只读。',
      '三条硬规则：定位不可修改、巡更时长不达标不可提交、异常部位必须转隐患。'],
    states: [
      ['未登录', '手机号+密码+协议勾选', '已登录', '本人', '首次登录须勾选用户协议与隐私政策'],
      ['隐患草稿', '提交', '待审批', '本人', '定位、照片、危险源、受检单位必填'],
      ['巡更进行中', '时长达标+部位填完', '已完成', '执行人', '时长不足提交置灰']
    ],
    edges: [['弱网', '本地暂存，恢复网络补传；提交失败可重试'], ['定位关闭', '提示开启定位权限，否则不允许开始巡更'], ['无权限', '按账号绑定的机构与身份加载菜单，无权限入口不渲染']],
    apis: [['POST /api/app/login', '手机号+密码登录（复用一体化认证）'], ['POST /api/app/inspection', '隐患快捷上报'],
      ['POST /api/app/patrol/task/{id}', '开始/中断/提交巡更'], ['POST /api/app/duty', '履职事项登记']]
  }
});
