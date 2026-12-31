/* =========================================================================
 * data.js —— 字典、机构、角色、实体字段模型（前后端共用口径的单一来源）
 * 说明：字段命名一次定义，页面、表单、列表、字段字典页、导出全部由此生成，
 *      开发可直接按 ENTITIES[x].fields 建表与建接口 DTO。
 * ========================================================================= */

/* ---------------- 机构 / 项目（数据权限的基础维度） ---------------- */
const ORGS = [
  { code: 'JT', name: '集团本部', type: '集团', parent: '', area: '厦门' },
  { code: 'CS', name: '城服公司（人居）', type: '成员公司', parent: 'JT', area: '思明片区' },
  { code: 'ST', name: '生态发展公司（集众）', type: '成员公司', parent: 'JT', area: '湖里片区' },
  { code: 'JS', name: '建设发展公司（永地）', type: '成员公司', parent: 'JT', area: '集美片区' },
  { code: 'YG', name: '运管公司（地丰）', type: '成员公司', parent: 'JT', area: '海沧片区' }
];

const PROJECTS = [
  { code: 'XM-001', name: '杏林湾商务营运中心', org: 'YG', type: '经营场所', area: '集美片区', manager: '林建国', phone: '13805921001', lng: 118.0700, lat: 24.6100 },
  { code: 'XM-002', name: '地丰公寓·海沧店', org: 'YG', type: '经营场所', area: '海沧片区', manager: '吴敏', phone: '13805921002', lng: 118.0300, lat: 24.4900 },
  { code: 'XM-003', name: '马銮湾新城 A3 地块安置房', org: 'JS', type: '工程项目', area: '海沧片区', manager: '陈志远', phone: '13805921003', lng: 117.9900, lat: 24.5300 },
  { code: 'XM-004', name: '集美新城学村二期', org: 'JS', type: '工程项目', area: '集美片区', manager: '黄伟', phone: '13805921004', lng: 118.0900, lat: 24.6000 },
  { code: 'XM-005', name: '五缘湾湿地公园养护标段', org: 'ST', type: '工程项目', area: '湖里片区', manager: '许文强', phone: '13805921005', lng: 118.1800, lat: 24.5300 },
  { code: 'XM-006', name: '集众储备地·湖边水库北侧', org: 'ST', type: '储备地', area: '湖里片区', manager: '郑海', phone: '13805921006', lng: 118.1600, lat: 24.5100 },
  { code: 'XM-007', name: '人居四格·莲前环卫基地', org: 'CS', type: '经营场所', area: '思明片区', manager: '张丽', phone: '13805921007', lng: 118.1400, lat: 24.4800 },
  { code: 'XM-008', name: '人居四格·鼓浪屿保洁站', org: 'CS', type: '经营场所', area: '思明片区', manager: '杨帆', phone: '13805921008', lng: 118.0700, lat: 24.4400 }
];

/* ---------------- 角色与数据权限 ---------------- */
const ROLES = [
  { code: 'group_admin', name: '集团安办管理员', user: '陈立群', scope: '集团级', org: 'JT',
    desc: '全集团数据可见；可配置规则、发起督办、全量导出；可办理集团级审批' },
  { code: 'company_admin', name: '成员公司安全管理员', user: '吴敏', scope: '公司级', org: 'YG',
    desc: '本公司及下属项目数据可见；本公司台账维护、审核、导出' },
  { code: 'area_manager', name: '片区安全负责人', user: '黄伟', scope: '片区级', org: 'JS',
    desc: '所辖片区（集美、海沧）项目数据可见；跨项目查询、抽查与督办' },
  { code: 'project_safety', name: '项目安全员', user: '许文强', scope: '项目级', org: 'ST',
    desc: '本人所在项目数据；现场采集、整改反馈、巡更执行' },
  { code: 'project_leader', name: '项目负责人', user: '陈志远', scope: '项目级', org: 'JS',
    desc: '本项目数据；隐患整改反馈、作业审批、部署任务执行' },
  { code: 'leader', name: '集团领导', user: '王振华', scope: '集团级', org: 'JT',
    desc: '驾驶舱与报表只读；可从驾驶舱发起督办，不编辑业务台账' },
  { code: 'sys_admin', name: '系统管理员', user: '李静', scope: '集团级', org: 'JT',
    desc: '组织、用户、角色、字典、流程、日志配置；不参与业务审批' }
];

/* ---------------- 枚举字典（含展示色，前端标签统一由此渲染） ---------------- */
const ENUMS = {
  orgType: { label: '机构类型', items: [['集团', '集团', 'gold'], ['成员公司', '成员公司', 'blue'], ['项目部', '项目部', 'gray'], ['片区', '片区', 'gray']] },
  projectType: { label: '项目类型', items: [['工程项目', '工程项目', 'blue'], ['经营场所', '经营场所', 'gold'], ['储备地', '储备地', 'orange'], ['办公场所', '办公场所', 'gray']] },
  projectStatus: { label: '项目状态', items: [['待审核', '待审核', 'orange'], ['待审批', '待审批', 'orange'], ['在建', '在建', 'blue'], ['已生效', '已生效', 'green'], ['已禁用', '已禁用', 'gray']] },
  personType: { label: '人员大类', items: [['四类人员', '四类人员', 'blue'], ['一线人员', '一线人员', 'gold']] },
  personLevel: { label: '人员分类', items: [['A类', 'A类', 'gold'], ['B类', 'B类', 'blue'], ['C类', 'C类', 'gray'], ['D类', 'D类', 'gray'], ['建筑一线', '建筑一线', 'orange'], ['生产一线', '生产一线', 'orange']] },
  personStatus: { label: '在岗状态', items: [['在岗', '在岗', 'green'], ['离岗', '离岗', 'gray'], ['待进场', '待进场', 'orange']] },
  gcType: { label: '人员身份', items: [['主要负责人', '主要负责人', 'gold'], ['分管安全负责人', '分管安全负责人', 'gold'], ['安全管理人员', '安全管理人员', 'blue'], ['项目负责人', '项目负责人', 'blue'], ['特种作业人员', '特种作业人员', 'orange'], ['一般作业人员', '一般作业人员', 'gray']] },
  dutyStatus: { label: '履职达标', items: [['达标', '达标', 'green'], ['未达标', '未达标', 'red'], ['待判定', '待判定', 'orange']] },
  matterType: { label: '履职事项类别', items: [
    ['危险源监督管控', '危险源监督管控', 'blue'], ['安全教育交底', '安全教育交底', 'blue'], ['安全巡查调研', '安全巡查调研', 'blue'],
    ['安全传达部署', '安全传达部署', 'blue'], ['安全标准建设', '安全标准建设', 'blue'], ['安全检测验收', '安全检测验收', 'blue'],
    ['安全审批', '安全审批', 'blue'], ['设备安全管理', '设备安全管理', 'blue'], ['应急管理', '应急管理', 'blue'],
    ['隐患排查治理', '隐患排查治理', 'orange'], ['其他工作', '其他工作', 'gray']] },
  freq: { label: '频次', items: [['每日', '每日', 'blue'], ['每周', '每周', 'blue'], ['每旬', '每旬', 'blue'], ['每月', '每月', 'blue'], ['每季', '每季', 'blue'], ['每年', '每年', 'gold']] },
  delayStatus: { label: '延期状态', items: [['未延期', '未延期', 'gray'], ['已延期', '已延期', 'gold'], ['延期驳回', '延期驳回', 'red']] },
  hazardStatus: { label: '危险源流程状态', items: [['待提交', '待提交', 'gray'], ['待审核', '待审核', 'orange'], ['待审批', '待审批', 'orange'], ['已通过', '已通过', 'green'], ['审核驳回', '审核驳回', 'red'], ['审批驳回', '审批驳回', 'red']] },
  flowRole: { label: '流程角色', items: [['我的创建', '我的创建', 'blue'], ['我的审核', '我的审核', 'orange'], ['我的审批', '我的审批', 'gold']] },
  hazardClass: { label: '危险源类别', items: [['生产经营', '生产经营', 'blue'], ['工程建设', '工程建设', 'gold'], ['储备地', '储备地', 'orange']] },
  riskLevel: { label: '风险等级', items: [['一级', '一级（重大）', 'red'], ['二级', '二级（较大）', 'orange'], ['三级', '三级（一般）', 'blue'], ['四级', '四级（低）', 'gray']] },
  controlLevel: { label: '管控层级', items: [['公司级', '公司级', 'gold'], ['项目级', '项目级', 'blue'], ['班组级', '班组级', 'gray'], ['岗位级', '岗位级', 'gray']] },
  accidentType: { label: '事故类型', items: [['高处坠落', '高处坠落', 'red'], ['物体打击', '物体打击', 'orange'], ['触电', '触电', 'orange'], ['坍塌', '坍塌', 'red'], ['火灾爆炸', '火灾爆炸', 'red'], ['中毒窒息', '中毒窒息', 'red'], ['机械伤害', '机械伤害', 'orange'], ['起重伤害', '起重伤害', 'orange'], ['车辆伤害', '车辆伤害', 'orange'], ['其他', '其他', 'gray']] },
  hazardLevel: { label: '隐患等级', items: [['一般安全隐患', '一般安全隐患（1）', 'blue'], ['较大安全隐患', '较大安全隐患（2）', 'orange'], ['重大安全隐患', '重大安全隐患（3）', 'red']] },
  inspectionType: { label: '检查类型', items: [['日常检查', '日常检查', 'blue'], ['专项检查', '专项检查', 'gold'], ['节前检查', '节前检查', 'orange'], ['上级检查', '上级检查', 'gold'], ['交叉检查', '交叉检查', 'gray']] },
  inspectionStatus: { label: '检查单状态', items: [['正常', '正常（未发现隐患）', 'green'], ['草稿', '草稿', 'gray'], ['待审批', '待审批', 'orange'], ['待整改', '待整改', 'orange'], ['已整改', '已整改（待审核）', 'blue'], ['待整改审核', '待整改审核', 'blue'], ['待复核', '待复核', 'blue'], ['已归档', '已归档', 'green'], ['审核驳回', '审核驳回', 'red'], ['审批驳回', '审批驳回', 'red']] },
  patrolDeployStatus: { label: '巡更部署状态', items: [['待审核', '待审核', 'orange'], ['待审批', '待审批', 'orange'], ['进行中', '进行中', 'blue'], ['已结束', '已结束', 'green'], ['已禁用', '已禁用', 'gray']] },
  patrolTaskStatus: { label: '巡更任务状态', items: [['待执行', '待执行', 'gray'], ['进行中', '进行中', 'blue'], ['已完成', '已完成', 'green'], ['已中断', '已中断', 'orange'], ['已超时', '已超时', 'red']] },
  deployStatus: { label: '任务状态', items: [['进行中', '进行中', 'blue'], ['已完成', '已完成', 'green'], ['已逾期', '已逾期', 'red'], ['已禁用', '已禁用', 'gray']] },
  deployType: { label: '任务类型', items: [['检查任务', '检查任务', 'blue'], ['履职任务', '履职任务', 'gold'], ['整改任务', '整改任务', 'orange'], ['专项排查', '专项排查', 'gold'], ['应急值守', '应急值守', 'red']] },
  partyStatus: { label: '相关方状态', items: [['待审核', '待审核', 'orange'], ['已生效', '已生效', 'green'], ['已驳回', '已驳回', 'red'], ['已到期', '已到期', 'gray']] },
  emergencyLevel: { label: '关注等级', items: [['重点关注', '重点关注', 'red'], ['一般关注', '一般关注', 'blue']] },
  forceType: { label: '救援力量类型', items: [['专业救援队', '专业救援队', 'red'], ['兼职救援队', '兼职救援队', 'blue'], ['志愿队伍', '志愿队伍', 'gold'], ['社会力量', '社会力量', 'gray']] },
  deviceStatus: { label: '设备状态', items: [['完好', '完好', 'green'], ['待维修', '待维修', 'orange'], ['已报废', '已报废', 'gray']] },
  smallProjectStatus: { label: '小散工程状态', items: [['已登记', '已登记', 'blue'], ['作业中', '作业中', 'orange'], ['已完工', '已完工', 'green'], ['已撤销', '已撤销', 'gray']] },
  eqType: { label: '设备类型', items: [['塔式起重机', '塔式起重机', 'red'], ['施工升降机', '施工升降机', 'orange'], ['汽车起重机', '汽车起重机', 'orange'], ['压力容器', '压力容器', 'gold'], ['叉车', '叉车', 'blue'], ['锅炉', '锅炉', 'gold'], ['电梯', '电梯', 'blue']] },
  eqStatus: { label: '设备状态', items: [['在用', '在用', 'green'], ['停用', '停用', 'gray'], ['待检', '待检', 'orange'], ['已注销', '已注销', 'gray']] },
  incType: { label: '事件类型', items: [['工伤', '工伤', 'red'], ['火灾', '火灾', 'red'], ['坍塌', '坍塌', 'red'], ['触电', '触电', 'red'], ['高处坠落', '高处坠落', 'red'], ['机械伤害', '机械伤害', 'orange'], ['交通', '交通', 'orange'], ['其他', '其他', 'gray']] },
  incStatus: { label: '事件状态', items: [['已上报', '已上报', 'orange'], ['调查中', '调查中', 'blue'], ['已结案', '已结案', 'green']] },
  kbType: { label: '知识类型', items: [['制度文件', '制度文件', 'blue'], ['应急预案', '应急预案', 'red'], ['培训资料', '培训资料', 'gold'], ['培训视频', '培训视频', 'orange'], ['压缩包', '压缩包', 'gray'], ['操作指引', '操作指引', 'blue']] },
  publishStatus: { label: '发布状态', items: [['草稿', '草稿', 'gray'], ['已发布', '已发布', 'green'], ['已下架', '已下架', 'orange']] },
  manualType: { label: '手册类型', items: [['操作文档', '操作文档', 'blue'], ['演示视频', '演示视频', 'orange'], ['常见问题', '常见问题', 'gray']] },
  orderType: { label: '审批类型', items: [['有限空间作业', '有限空间作业', 'red'], ['延期申请', '延期申请', 'orange'], ['项目新增', '项目新增', 'blue'], ['机构新增', '机构新增', 'blue'], ['外部单位准入', '外部单位准入', 'gold']] },
  workLevel: { label: '作业等级', items: [['一级', '一级（最高风险）', 'red'], ['二级', '二级', 'orange'], ['三级', '三级', 'blue']] },
  orderStatus: { label: '流程状态', items: [['草稿', '草稿', 'gray'], ['待审核', '待审核', 'orange'], ['审核驳回', '审核驳回', 'red'], ['待审批', '待审批', 'orange'], ['审批驳回', '审批驳回', 'red'], ['已通过', '已通过', 'blue'], ['待准入', '待准入', 'blue'], ['作业中', '作业中', 'blue'], ['已中断', '已中断', 'orange'], ['已归档', '已归档', 'green']] },
  msgType: { label: '消息类型', items: [['待办提醒', '待办提醒', 'blue'], ['超期预警', '超期预警', 'red'], ['督办通知', '督办通知', 'gold'], ['系统公告', '系统公告', 'gray'], ['审批通知', '审批通知', 'orange']] },
  channel: { label: '发送渠道', items: [['站内消息', '站内消息', 'blue'], ['站内消息+短信', '站内消息+短信', 'orange']] },
  msgRead: { label: '阅读状态', items: [['未读', '未读', 'red'], ['已读', '已读', 'gray']] },
  dataScope: { label: '数据范围', items: [['集团级', '集团级', 'gold'], ['公司级', '公司级', 'blue'], ['片区级', '片区级', 'orange'], ['项目级', '项目级', 'gray']] },
  enabled: { label: '启用状态', items: [['启用', '启用', 'green'], ['停用', '停用', 'gray']] },
  stagingStatus: { label: '核对状态', items: [['待核对', '待核对', 'orange'], ['已入库', '已入库', 'green'], ['已驳回', '已驳回', 'red']] },
  srcStatus: { label: '接入状态', items: [['已接入', '已接入', 'green'], ['联调中', '联调中', 'orange'], ['未接入', '未接入', 'gray']] },
  syncMode: { label: '对接方式', items: [['拉取主数据', '拉取主数据', 'blue'], ['接收推送', '接收推送', 'gold']] },
  migrationStage: { label: '迁移阶段', items: [['全量导出', '全量导出', 'blue'], ['试导入', '试导入', 'gold'], ['清洗导入', '清洗导入', 'orange'], ['双轨对账', '双轨对账', 'orange'], ['已完成', '已完成', 'green']] },
  migrationStatus: { label: '批次状态', items: [['进行中', '进行中', 'blue'], ['已完成', '已完成', 'green'], ['有异常', '有异常', 'red']] },
  aiType: { label: 'AI 能力', items: [['危险源OCR识别', '危险源OCR识别', 'gold'], ['隐患整改建议', '隐患整改建议', 'blue'], ['知识库语义检索', '知识库语义检索', 'gold'], ['知识库训练', '知识库训练', 'gray']] },
  aiConfirm: { label: '确认状态', items: [['初稿待确认', '初稿待确认', 'orange'], ['已确认', '已确认', 'green'], ['已废弃', '已废弃', 'gray']] },
  logResult: { label: '结果', items: [['成功', '成功', 'green'], ['失败', '失败', 'red']] },
  errLevel: { label: '异常级别', items: [['警告', '警告', 'orange'], ['错误', '错误', 'red'], ['严重', '严重', 'red']] },
  changeChannel: { label: '变更来源', items: [['页面操作', '页面操作', 'blue'], ['批量导入', '批量导入', 'gold'], ['接口同步', '接口同步', 'orange'], ['定时任务', '定时任务', 'gray']] },
  checkResult: { label: '检查结果', items: [['符合', '符合', 'green'], ['不符合', '不符合', 'red'], ['不适用', '不适用', 'gray']] },
  partyType: { label: '相关方类型', items: [['施工单位', '施工单位', 'blue'], ['监理单位', '监理单位', 'gold'], ['劳务单位', '劳务单位', 'orange'], ['检测单位', '检测单位', 'gray'], ['设备租赁', '设备租赁', 'gray'], ['绿化养护', '绿化养护', 'blue']] },
  extOrgType: { label: '外部单位类型', items: [['施工', '施工', 'blue'], ['监理', '监理', 'gold'], ['劳务', '劳务', 'orange'], ['检测', '检测', 'gray'], ['租赁', '租赁', 'gray']] },
  jobGroup: { label: '字典分组', items: [['项目类型', '项目类型', 'blue'], ['工种类型', '工种类型', 'gold']] },
  specialWork: { label: '是否特种作业', items: [['是', '是', 'orange'], ['否', '否', 'gray']] },
  hazardBookType: { label: '类别归属', items: [['危险源类别', '危险源类别', 'blue'], ['主要危害类别', '主要危害类别', 'orange']] },
  yesNo: { label: '是否', items: [['是', '是', 'blue'], ['否', '否', 'gray']] },
  validFlag: { label: '有效性', items: [['有效', '有效', 'green'], ['无效', '无效', 'red']] },
  /* ---- 以下枚举按现网（厦门资源集团智慧安全管理平台）取值对齐 ---- */
  creditLevel: { label: '扣分等级', items: [['轻微', '轻微（1–3 分）', 'blue'], ['一般', '一般（4–6 分）', 'orange'], ['严重', '严重（7–12 分）', 'red']] },
  monitorType: { label: '监测类型', items: [['基坑监测', '基坑监测', 'blue'], ['高支模监测', '高支模监测', 'orange'], ['塔机监测', '塔机监测', 'red'], ['有限空间监测', '有限空间监测', 'gold'], ['有毒有害气体', '有毒有害气体', 'red'], ['临时用电监测', '临时用电监测', 'blue']] },
  alarmLevel: { label: '告警级别', items: [['一级', '一级（红色）', 'red'], ['二级', '二级（橙色）', 'orange'], ['三级', '三级（黄色）', 'gold']] },
  alarmStatus: { label: '告警状态', items: [['未处理', '未处理', 'red'], ['处理中', '处理中', 'orange'], ['已处理', '已处理', 'green'], ['已忽略', '已忽略', 'gray']] },
  pushMode: { label: '推送方式', items: [['站内消息', '站内消息', 'blue'], ['站内消息+短信', '站内消息+短信', 'orange']] },
  eduCategory: { label: '内容类别', items: [['安全教育', '安全教育', 'blue'], ['新闻', '新闻', 'gray']] },
  trainStatus: { label: '培训状态', items: [['待开始', '待开始', 'gray'], ['进行中', '进行中', 'blue'], ['已完成', '已完成', 'green'], ['缺席', '缺席', 'red']] },
  trainType: { label: '培训类型', items: [['进场三级教育', '进场三级教育', 'blue'], ['班前教育', '班前教育', 'blue'], ['专项培训', '专项培训', 'orange'], ['应急演练', '应急演练', 'red'], ['安全技术交底', '安全技术交底', 'gold']] },
  logStatus: { label: '日志状态', items: [['草稿', '草稿', 'gray'], ['已提交', '已提交', 'blue'], ['已审阅', '已审阅', 'green'], ['已退回', '已退回', 'red']] },
  creditStatus: { label: '流程状态', items: [['待审核', '待审核', 'orange'], ['审核驳回', '审核驳回', 'red'], ['待审批', '待审批', 'orange'], ['审批驳回', '审批驳回', 'red'], ['审批通过', '审批通过', 'green'], ['已归档', '已归档', 'green']] },
  checkStatus: { label: '检查状态', items: [['正常', '正常（未发现隐患）', 'green'], ['存在隐患', '存在隐患', 'red']] }
};
const enumOf = (k) => (ENUMS[k] ? ENUMS[k].items : []);
const enumLabel = (k, v) => { const it = enumOf(k).find(x => x[0] === v); return it ? it[1] : (v || ''); };
const enumColor = (k, v) => { const it = enumOf(k).find(x => x[0] === v); return it ? it[2] : 'gray'; };

/* ---------------- 实体字段模型 ----------------
 * 字段元组：[key, 中文名, 类型, 选项]
 * 选项：req 必填 / enum 枚举 / min,max 数值范围 / len 长度 / pattern 正则提示 /
 *       ro 只读（系统生成）/ form:0 不进表单 / list:0 不进列表 / w 列宽 /
 *       note 规则备注 / unit 单位 / ph 占位提示 / src 数据来源（接口/字典）
 */
const ENTITIES = {
  personnel: {
    label: '人员', key: 'personCode', title: '人员档案',
    fields: [
      ['personCode', '人员编号', 'text', { ro: 1, w: 100, note: '规则：RY+机构代码+4位流水，新建自动生成，不可改' }],
      ['name', '姓名', 'text', { req: 1, len: 20, w: 80 }],
      ['idcard', '身份证号', 'idcard', { req: 1, len: 18, w: 150, note: '18位校验位校验；列表与导出脱敏为 3***********1234；唯一性校验（同一身份证仅一套账号）' }],
      ['phone', '手机号', 'phone', { req: 1, w: 110, note: '11位手机号；与登录账号绑定；列表脱敏 138****0001' }],
      ['gender', '性别', 'select', { enum: 'yesNo', list: 0, form: 0 }],
      ['orgCode', '所属机构', 'org', { req: 1, w: 150 }],
      ['personType', '人员大类', 'select', { enum: 'personType', req: 1, w: 90 }],
      ['personLevel', '人员分类', 'select', { enum: 'personLevel', req: 1, w: 100, note: '四类人员=A/B/C/D；一线人员=建筑一线/生产一线；分类可在系统管理—人员分类配置中扩展' }],
      ['gcType', '人员身份', 'select', { enum: 'gcType', w: 120 }],
      ['post', '职务/岗位', 'text', { w: 110 }],
      ['projects', '所在项目', 'projectmulti', { w: 170, note: '一人多项目；一线人员须填进/离场时间' }],
      ['jobType', '工种', 'text', { w: 90, note: '建筑一线必填；取系统管理—工种类型字典' }],
      ['isSpecial', '是否特种作业', 'select', { enum: 'specialWork', w: 110, note: '选“是”时特种作业证书与有效期必填' }],
      ['certNo', '特种作业证书号', 'text', { w: 130 }],
      ['certExpire', '证书到期日', 'date', { w: 110, note: '到期前 30 天推送提醒至本人与安全管理员' }],
      ['entryDate', '进场日期', 'date', { w: 110 }],
      ['leaveDate', '离场日期', 'date', { w: 110, note: '离场日期不得早于进场日期' }],
      ['age', '年龄', 'number', { min: 16, max: 75, w: 70, note: '男>60、女>55 触发超龄提醒；由身份证生日计算，不再手工填' }],
      ['status', '在岗状态', 'select', { enum: 'personStatus', w: 90 }],
      ['dutyStatus', '履职达标', 'select', { enum: 'dutyStatus', w: 100, note: '由履职配置规则按月自动判定，只读' }],
      ['srcSystem', '数据来源', 'text', { w: 120, note: '本平台录入 / 永地项管同步（接口）；接口来源人员 PC 端不可改名与身份证' }],
      ['createdAt', '建档时间', 'datetime', { w: 140, ro: 1 }]
    ]
  },

  dutyRecord: {
    label: '履职记录', key: 'dutyCode', title: '安全履职记录',
    fields: [
      ['dutyCode', '履职编号', 'text', { ro: 1, w: 110 }],
      ['personName', '履职人', 'text', { req: 1, w: 90, note: '默认当前登录人；共同履职人另记 coWorkers' }],
      ['orgCode', '所属机构', 'org', { req: 1, w: 140 }],
      ['projectCode', '所在项目', 'project', { w: 170 }],
      ['matterType', '事项类别', 'select', { enum: 'matterType', req: 1, w: 130, note: '11 类事项，与小程序快捷新增一一对应' }],
      ['dutyDate', '履职日期', 'date', { req: 1, w: 110, note: '不得晚于当天；PC 端默认当天，小程序取定位时间' }],
      ['location', '履职定位', 'geo', { w: 190, note: '小程序定位不可修改；PC 端允许手填并标注“PC 补录”' }],
      ['content', '履职情况', 'textarea', { req: 1, len: 500, w: 220 }],
      ['relatedCheck', '关联检查单', 'text', { w: 130, note: '选择后检查单与本条履职互相关联，避免重复填报' }],
      ['coWorkers', '共同履职人', 'text', { w: 120 }],
      ['photos', '现场照片', 'file', { w: 90, note: '0-9 张；jpg/png，单张 ≤10MB' }],
      ['validDays', '有效天数', 'number', { w: 90, note: '按履职配置中的 validDaysPerTime 写入，用于达标判定' }],
      ['status', '达标状态', 'select', { enum: 'dutyStatus', w: 100 }],
      ['source', '来源', 'text', { w: 80, note: 'PC 端 / 小程序' }],
      ['createdAt', '登记时间', 'datetime', { w: 140, ro: 1 }]
    ]
  },

  dutyRule: {
    label: '履职配置', key: 'ruleCode', title: '履职规则配置',
    fields: [
      ['ruleCode', '规则编号', 'text', { ro: 1, w: 100 }],
      ['personLevel', '人员分类', 'select', { enum: 'personLevel', req: 1, w: 110 }],
      ['gcType', '人员身份', 'select', { enum: 'gcType', w: 130 }],
      ['matterType', '履职类型', 'select', { enum: 'matterType', req: 1, w: 130 }],
      ['freq', '履职频次', 'select', { enum: 'freq', req: 1, w: 90 }],
      ['requireCount', '周期内应履职次数', 'number', { req: 1, min: 1, max: 60, w: 130 }],
      ['validDays', '单次有效天数', 'number', { req: 1, min: 1, max: 31, w: 120, note: '同一天多次履职只计一次；有效天数累加用于月度达标判定' }],
      ['orgScope', '适用机构', 'text', { w: 140, note: '为空表示全集团适用；机构级配置覆盖集团级配置' }],
      ['effectDate', '生效日期', 'date', { w: 110 }],
      ['onlyCheckCount', '仅按安全检查次数统计有效履职天数', 'select', { enum: 'yesNo', w: 200, note: '现网原字段：勾“是”后巡更类履职不计入有效履职天数' }],
      ['status', '状态', 'select', { enum: 'enabled', w: 80 }]
    ]
  },

  hazardSource: {
    label: '危险源', key: 'sourceCode', title: '危险源档案',
    fields: [
      ['sourceCode', '危险源编号', 'text', { ro: 1, w: 120, note: '规则：WXY+类别码+4位流水' }],
      ['name', '危险源名称', 'text', { req: 1, w: 180 }],
      ['hazardClass', '危险源类别', 'select', { enum: 'hazardClass', req: 1, w: 110, note: '储备地类别为本平台新增，表单字段与另两类不同' }],
      ['orgCode', '所属机构', 'org', { req: 1, w: 140 }],
      ['projectCode', '所在项目/部位', 'project', { req: 1, w: 180 }],
      ['hazardCategory', '危险源细类', 'text', { w: 120, note: '取系统管理—危险源类别字典（二级）' }],
      ['accidentType', '可能导致事故类型', 'select', { enum: 'accidentType', w: 140 }],
      ['riskLevel', '风险等级', 'select', { enum: 'riskLevel', req: 1, w: 120, note: '一级最高；等级变化需留痕（见数据变更日志）' }],
      ['controlLevel', '管控层级', 'select', { enum: 'controlLevel', w: 100 }],
      ['measures', '管控措施', 'textarea', { req: 1, len: 500, w: 240 }],
      ['responsible', '责任人', 'text', { req: 1, w: 90 }],
      ['checkFreq', '检查频次', 'select', { enum: 'freq', w: 90 }],
      ['inspectTemplate', '挂接检查单模板', 'text', { w: 150, note: '一源一检查：检查单新建时自动带出该模板检查项' }],
      ['status', '状态', 'select', { enum: 'enabled', w: 80 }],
      ['srcType', '建档方式', 'text', { w: 110, note: '手工建档 / 模板导入 / OCR初稿（OCR 结果须人工确认后入库）' }],
      ['createdAt', '建档时间', 'datetime', { w: 140, ro: 1 }]
    ]
  },

  inspection: {
    label: '检查单', key: 'checkCode', title: '隐患排查治理检查单',
    fields: [
      ['checkCode', '检查单编号', 'text', { ro: 1, w: 130, note: '规则：JC+机构码+yyyyMMdd+3位流水' }],
      ['title', '检查主题', 'text', { req: 1, w: 200 }],
      ['orgCode', '所属机构', 'org', { req: 1, w: 140 }],
      ['projectCode', '检查项目/场所', 'project', { req: 1, w: 180 }],
      ['inspectedOrg', '受检单位', 'text', { req: 1, w: 160 }],
      ['checkType', '检查类型', 'select', { enum: 'inspectionType', req: 1, w: 100 }],
      ['hazardSourceCode', '关联危险源', 'text', { w: 130, note: '一源一检查：由危险源档案带出，可为空（综合检查）' }],
      ['checkDate', '检查日期', 'date', { req: 1, w: 110 }],
      ['location', '位置', 'text', { w: 160, note: '现网：PC 手填 / 小程序自动定位，必填' }],
      ['checker', '检查人', 'text', { req: 1, w: 120 }],
      ['participants', '参与人次', 'number', { min: 1, max: 50, w: 90 }],
      ['hazardCount', '隐患数', 'number', { w: 80, note: '由隐患明细汇总，只读' }],
      ['maxLevel', '最高隐患等级', 'select', { enum: 'hazardLevel', w: 120, note: '由明细最高等级汇总，决定审批路径' }],
      ['punish', '是否处罚', 'select', { enum: 'yesNo', w: 90 }],
      ['deadline', '整改期限', 'date', { w: 110, note: '默认 = 检查日期 + 7 天（重大隐患 +3 天）；延期后重新计时' }],
      ['status', '状态', 'select', { enum: 'inspectionStatus', w: 110, note: '状态机见本页“状态机”页签；不可跨节点跳转' }],
      ['checkStatus', '检查状态', 'select', { enum: 'checkStatus', req: 1, w: 110, note: '现网必填，默认“正常”：=正常 时不产生隐患明细，流程直接归档为正常' }],
      ['needAudit', '隐患审核', 'select', { enum: 'yesNo', req: 1, w: 100, note: '现网必填，默认“否”：=是 时须隐患审核人审核后才可提交整改' }],
      ['unitLeader', '受检单位负责人', 'text', { req: 1, w: 130, note: '现网必填，取自受检单位人员档案（姓名-岗位角色）' }],
      ['ccUsers', '抄送人员', 'text', { w: 140, note: '现网选填，可多人；抄送人可在“抄送”页签查看' }],
      ['delayStatus', '延期状态', 'select', { enum: 'delayStatus', w: 100, note: '由延期申请记录派生，非手工填写' }],
      ['overdue', '是否逾期', 'select', { enum: 'yesNo', w: 100, note: '当前日期 > 整改期限且未归档置“是”，每日 09:00 刷新' }],
      ['aiSuggestion', 'AI整改建议', 'textarea', { w: 0, list: 0, note: 'AI 输出仅作参考，标注“AI建议”，不进入考核数据' }],
      ['tags', '个人标签', 'tags', { w: 120 }],
      ['createdAt', '创建时间', 'datetime', { w: 140, ro: 1 }]
    ]
  },

  inspectionHazard: {
    label: '隐患明细', key: 'hazardCode', title: '隐患明细',
    fields: [
      ['hazardCode', '隐患编号', 'text', { ro: 1, w: 120 }],
      ['checkCode', '所属检查单', 'text', { ro: 1, w: 130 }],
      ['hazardLevel', '隐患等级', 'select', { enum: 'hazardLevel', req: 1, w: 110 }],
      ['description', '隐患描述', 'textarea', { req: 1, len: 300, w: 220 }],
      ['hazardSource', '关联危险源', 'text', { w: 140 }],
      ['requirement', '整改要求', 'textarea', { req: 1, len: 300, w: 200 }],
      ['rectUser', '整改责任人', 'text', { req: 1, w: 100 }],
      ['rectDeadline', '整改期限', 'date', { req: 1, w: 110 }],
      ['feedback', '整改反馈', 'textarea', { w: 180 }],
      ['finishTime', '整改完成时间', 'datetime', { w: 140 }],
      ['status', '状态', 'select', { enum: 'inspectionStatus', w: 100 }],
      ['photos', '照片', 'file', { w: 80 }]
    ]
  },

  patrolDeploy: {
    label: '巡更部署', key: 'deployCode', title: '巡更部署',
    fields: [
      ['deployCode', '部署编号', 'text', { ro: 1, w: 110 }],
      ['name', '巡更名称', 'text', { req: 1, w: 180 }],
      ['orgCode', '所属机构', 'org', { req: 1, w: 140 }],
      ['projectCode', '巡更项目', 'project', { req: 1, w: 180 }],
      ['executor', '执行人', 'text', { req: 1, w: 100, note: '可多人，按人分别生成任务' }],
      ['period', '部署周期', 'text', { w: 190, note: '起止日期；到期自动置为“已结束”' }],
      ['freq', '巡更频次', 'select', { enum: 'freq', req: 1, w: 90 }],
      ['timesPerDay', '每日次数', 'number', { min: 1, max: 8, w: 90 }],
      ['durationMin', '要求时长(分钟)', 'number', { req: 1, min: 5, max: 240, w: 130, note: '时长达标才算有效任务，未达标不可提交' }],
      ['hazardSources', '巡更部位（危险源）', 'text', { w: 200, note: '逐部位填写结果；至少 1 个部位' }],
      ['auditUser', '审核人/审批人', 'text', { w: 140 }],
      ['flowRole', '流程角色', 'select', { enum: 'flowRole', w: 130, note: '现网筛选项：我的创建 / 我的审核 / 我的审批' }],
      ['targetRate', '达标率(%)', 'number', { min: 0, max: 100, w: 110, note: '现网列可排序，筛选项按区间过滤，另有“自定义”区间' }],
      ['customTarget', '自定义达标率', 'select', { enum: 'yesNo', w: 130, note: '=是 时按自定义区间判定达标，否则按默认 80%' }],
      ['status', '状态', 'select', { enum: 'patrolDeployStatus', w: 110 }],
      ['createdAt', '创建时间', 'datetime', { w: 140, ro: 1 }]
    ]
  },
  patrolTask: {
    label: '巡更任务', key: 'taskCode', title: '巡更任务',
    fields: [
      ['taskCode', '任务编号', 'text', { ro: 1, w: 110 }],
      ['deployCode', '所属部署', 'text', { w: 110 }],
      ['projectCode', '巡更项目', 'project', { w: 170 }],
      ['executor', '执行人', 'text', { w: 90 }],
      ['planTime', '计划时段', 'text', { w: 190 }],
      ['durationMin', '实际时长(分钟)', 'number', { w: 120 }],
      ['partCount', '部位数', 'number', { w: 80 }],
      ['abnormalCount', '异常部位数', 'number', { w: 100 }],
      ['trajectory', '轨迹点数', 'number', { w: 90, note: '定位点每 30 秒采集 1 次；小程序定位不可修改' }],
      ['valid', '是否有效', 'select', { enum: 'validFlag', w: 90, note: '时长 ≥ 要求时长 且 部位全部填写 且 定位在项目范围内' }],
      ['status', '状态', 'select', { enum: 'patrolTaskStatus', w: 100 }]
    ]
  },

  deployTask: {
    label: '工作部署', key: 'taskCode', title: '工作部署任务',
    fields: [
      ['taskCode', '任务编号', 'text', { ro: 1, w: 110 }],
      ['title', '任务名称', 'text', { req: 1, w: 200 }],
      ['taskType', '任务类型', 'select', { enum: 'deployType', req: 1, w: 110 }],
      ['execRole', '执行角色', 'text', { req: 1, w: 140, note: '按角色推送“我接收的任务”；可叠加机构范围' }],
      ['projectScope', '执行范围', 'text', { req: 1, w: 180 }],
      ['cycleType', '任务周期', 'select', { enum: 'freq', w: 90 }],
      ['dateRange', '起止时间', 'text', { req: 1, w: 190 }],
      ['content', '任务内容', 'textarea', { req: 1, len: 800, w: 220 }],
      ['progress', '执行进度', 'number', { w: 90, note: '已完成人数/应完成人数，系统计算' }],
      ['status', '状态', 'select', { enum: 'deployStatus', w: 100 }],
      ['publisher', '发布人', 'text', { w: 90 }],
      ['escalate', '逾期升级', 'text', { w: 130, note: '逾期 1 天推执行人与直接上级；逾期 3 天升级至成员公司负责人' }],
      ['createdAt', '发布时间', 'datetime', { w: 140, ro: 1 }]
    ]
  },

  party: {
    label: '相关方', key: 'partyCode', title: '相关方台账',
    fields: [
      ['partyCode', '相关方编号', 'text', { ro: 1, w: 110 }],
      ['name', '相关方名称', 'text', { req: 1, w: 190 }],
      ['partyType', '相关方类型', 'select', { enum: 'partyType', req: 1, w: 110 }],
      ['serviceTarget', '服务对象', 'text', { req: 1, w: 190, note: '项目或经营场所，取项目字典' }],
      ['workContent', '作业内容', 'textarea', { req: 1, len: 300, w: 200 }],
      ['workRange', '作业时间', 'text', { req: 1, w: 190 }],
      ['workerCount', '作业人数', 'number', { req: 1, min: 1, max: 999, w: 90 }],
      ['leader', '负责人', 'text', { req: 1, w: 90 }],
      ['leaderPhone', '负责人手机', 'phone', { req: 1, w: 120 }],
      ['attachments', '附件', 'file', { w: 90, note: 'PDF/Word/图片，支持批量多选；单文件 ≤50MB' }],
      ['status', '状态', 'select', { enum: 'partyStatus', w: 90 }],
      ['approver', '审核人', 'text', { w: 90 }],
      ['createdAt', '登记时间', 'datetime', { w: 140, ro: 1 }]
    ]
  },

  emergencySite: {
    label: '重点部位', key: 'siteCode', title: '防台防汛重点关注部位',
    fields: [
      ['siteCode', '部位编号', 'text', { ro: 1, w: 110 }],
      ['name', '部位名称', 'text', { req: 1, w: 190 }],
      ['orgCode', '所属机构', 'org', { req: 1, w: 140 }],
      ['projectCode', '所在项目', 'project', { req: 1, w: 180 }],
      ['area', '所属片区', 'text', { w: 110 }],
      ['level', '关注等级', 'select', { enum: 'emergencyLevel', req: 1, w: 110 }],
      ['riskDesc', '主要风险', 'textarea', { req: 1, len: 300, w: 210 }],
      ['measures', '防范措施', 'textarea', { req: 1, len: 300, w: 210 }],
      ['responsible', '责任人', 'text', { req: 1, w: 90 }],
      ['phone', '联系电话', 'phone', { req: 1, w: 120 }],
      ['geo', '位置坐标', 'geo', { w: 170, note: '用于驾驶舱地图打点与就近调用' }],
      ['status', '状态', 'select', { enum: 'enabled', w: 80 }]
    ]
  },
  emergencyForce: {
    label: '救援力量', key: 'forceCode', title: '应急救援力量',
    fields: [
      ['forceCode', '队伍编号', 'text', { ro: 1, w: 110 }],
      ['name', '队伍名称', 'text', { req: 1, w: 190 }],
      ['orgCode', '所属机构', 'org', { req: 1, w: 140 }],
      ['forceType', '队伍类型', 'select', { enum: 'forceType', req: 1, w: 110 }],
      ['personCount', '人数', 'number', { req: 1, min: 1, max: 500, w: 80 }],
      ['leader', '队长', 'text', { req: 1, w: 90 }],
      ['phone', '联系电话', 'phone', { req: 1, w: 120 }],
      ['area', '覆盖片区', 'text', { w: 110 }],
      ['equipSummary', '主要装备', 'textarea', { len: 200, w: 200 }],
      ['status', '状态', 'select', { enum: 'enabled', w: 80 }]
    ]
  },
  emergencyDevice: {
    label: '救援设备', key: 'deviceCode', title: '应急救援设备',
    fields: [
      ['deviceCode', '设备编号', 'text', { ro: 1, w: 110 }],
      ['name', '设备名称', 'text', { req: 1, w: 170 }],
      ['deviceType', '设备类型', 'text', { req: 1, w: 120 }],
      ['model', '规格型号', 'text', { w: 120 }],
      ['count', '数量', 'number', { req: 1, min: 1, max: 999, w: 80 }],
      ['orgCode', '所属机构', 'org', { req: 1, w: 140 }],
      ['projectCode', '存放项目', 'project', { w: 170 }],
      ['storeLocation', '存放部位', 'text', { req: 1, w: 150 }],
      ['status', '状态', 'select', { enum: 'deviceStatus', w: 90 }],
      ['checkDate', '最近检查日期', 'date', { w: 120 }],
      ['responsible', '责任人', 'text', { w: 90 }]
    ]
  },
  emergencyGoods: {
    label: '救援物资', key: 'goodsCode', title: '应急救援物资',
    fields: [
      ['goodsCode', '物资编号', 'text', { ro: 1, w: 110 }],
      ['name', '物资名称', 'text', { req: 1, w: 170 }],
      ['spec', '规格', 'text', { w: 110 }],
      ['unit', '单位', 'text', { req: 1, w: 70 }],
      ['quantity', '数量', 'number', { req: 1, min: 0, max: 99999, w: 80 }],
      ['orgCode', '所属机构', 'org', { req: 1, w: 140 }],
      ['projectCode', '存放项目', 'project', { w: 170 }],
      ['storeLocation', '存放部位', 'text', { req: 1, w: 140 }],
      ['expireDate', '有效期至', 'date', { w: 110, note: '到期前 30 天提醒责任人' }],
      ['responsible', '责任人', 'text', { w: 90 }]
    ]
  },

  smallProject: {
    label: '小散工程', key: 'spCode', title: '小散工程与零星作业',
    fields: [
      ['spCode', '登记编号', 'text', { ro: 1, w: 110 }],
      ['name', '作业名称', 'text', { req: 1, w: 180 }],
      ['orgCode', '所属机构', 'org', { req: 1, w: 140 }],
      ['projectCode', '所在项目', 'project', { req: 1, w: 170 }],
      ['workLocation', '作业地点', 'text', { req: 1, w: 160 }],
      ['workContent', '作业内容', 'textarea', { req: 1, len: 300, w: 200 }],
      ['scale', '规模', 'text', { req: 1, w: 110, note: '如 3人/2天、20㎡；文本口径统一为“人数/工期”' }],
      ['involveDanger', '是否涉及危险作业', 'select', { enum: 'yesNo', req: 1, w: 130, note: '选“是”必须填写危险作业类型，并提示走有限空间等专项审批' }],
      ['dangerTypes', '危险作业类型', 'text', { w: 140 }],
      ['measures', '安全措施', 'textarea', { req: 1, len: 300, w: 200 }],
      ['responsible', '责任人', 'text', { req: 1, w: 90 }],
      ['phone', '联系电话', 'phone', { req: 1, w: 120 }],
      ['dateRange', '作业时间', 'text', { req: 1, w: 180 }],
      ['status', '状态', 'select', { enum: 'smallProjectStatus', w: 100 }]
    ]
  },

  equipment: {
    label: '特种设备', key: 'eqCode', title: '特种设备档案',
    fields: [
      ['eqCode', '设备编号', 'text', { ro: 1, w: 120 }],
      ['name', '设备名称', 'text', { req: 1, w: 160 }],
      ['eqType', '设备类型', 'select', { enum: 'eqType', req: 1, w: 120 }],
      ['eqNo', '出厂/使用登记号', 'text', { req: 1, w: 150, note: '唯一；与使用登记证一致' }],
      ['orgCode', '所属机构', 'org', { req: 1, w: 140 }],
      ['projectCode', '所在项目', 'project', { req: 1, w: 170 }],
      ['installDate', '安装日期', 'date', { w: 110 }],
      ['lastCheck', '上次检验日期', 'date', { w: 120 }],
      ['nextCheck', '下次检验日期', 'date', { req: 1, w: 120, note: '到期前 remindDays 天推送短信+系统消息；逾期在列表置红' }],
      ['remindDays', '提前提醒天数', 'number', { min: 0, max: 90, w: 120, note: '默认 30 天，可在提醒规则中按设备类型细化' }],
      ['checkResult', '检验结论', 'text', { w: 100 }],
      ['status', '状态', 'select', { enum: 'eqStatus', w: 90 }],
      ['responsible', '责任人', 'text', { req: 1, w: 90 }],
      ['certFile', '检验报告', 'file', { w: 90 }]
    ]
  },

  incident: {
    label: '事故事件', key: 'incCode', title: '事故事件登记',
    fields: [
      ['incCode', '事件编号', 'text', { ro: 1, w: 120 }],
      ['orgCode', '所属机构', 'org', { req: 1, w: 140 }],
      ['projectCode', '发生项目/场所', 'project', { req: 1, w: 170 }],
      ['incType', '事件类型', 'select', { enum: 'incType', req: 1, w: 110 }],
      ['occurTime', '发生时间', 'datetime', { req: 1, w: 140, note: '不得晚于当前时间；超 2 小时未上报在驾驶舱标注“迟报”' }],
      ['location', '发生地点', 'text', { req: 1, w: 150 }],
      ['brief', '简要经过', 'textarea', { req: 1, len: 500, w: 220 }],
      ['disposal', '处置情况', 'textarea', { req: 1, len: 500, w: 200 }],
      ['casualty', '伤亡人数', 'number', { min: 0, max: 99, w: 90 }],
      ['loss', '直接经济损失(万元)', 'number', { min: 0, max: 99999, w: 140 }],
      ['photos', '现场照片', 'file', { w: 90 }],
      ['reporter', '上报人', 'text', { w: 90 }],
      ['status', '状态', 'select', { enum: 'incStatus', w: 90 }],
      ['createdAt', '上报时间', 'datetime', { w: 140, ro: 1 }]
    ]
  },

  knowledge: {
    label: '知识', key: 'kbCode', title: '安全知识库',
    fields: [
      ['kbCode', '知识编号', 'text', { ro: 1, w: 110 }],
      ['title', '知识标题', 'text', { req: 1, w: 220 }],
      ['kbType', '知识类型', 'select', { enum: 'kbType', req: 1, w: 110 }],
      ['fileName', '文件名', 'text', { req: 1, w: 180, note: '同名文件再次上传视为动态更新，覆盖旧版本并保留版本记录' }],
      ['version', '版本', 'text', { w: 80, note: '每次覆盖自动 +0.1' }],
      ['tags', '关键词', 'tags', { w: 150 }],
      ['orgScope', '适用范围', 'text', { w: 120, note: '为空=全集团；按机构下发时其他机构不可见' }],
      ['publisher', '发布人', 'text', { w: 90 }],
      ['publishDate', '发布日期', 'date', { w: 110 }],
      ['viewCount', '浏览量', 'number', { w: 80 }],
      ['studyCount', '学习人数', 'number', { w: 90 }],
      ['status', '状态', 'select', { enum: 'enabled', w: 80 }]
    ]
  },

  news: {
    label: '新闻', key: 'newsCode', title: '安全新闻',
    fields: [
      ['newsCode', '新闻编号', 'text', { ro: 1, w: 110 }],
      ['title', '标题', 'text', { req: 1, len: 60, w: 240 }],
      ['cover', '封面图', 'file', { w: 90, note: '建议 750×420；无封面时列表用默认底图' }],
      ['tags', '标签', 'tags', { req: 1, w: 150 }],
      ['sort', '排序值', 'number', { min: 0, max: 999, w: 90, note: '越大越靠前；置顶=999' }],
      ['summary', '摘要', 'textarea', { len: 200, w: 200 }],
      ['publishDate', '发布日期', 'date', { w: 110 }],
      ['viewCount', '浏览量', 'number', { w: 80 }],
      ['status', '状态', 'select', { enum: 'publishStatus', w: 90 }],
      ['publisher', '发布人', 'text', { w: 90 }]
    ]
  },

  manual: {
    label: '操作手册', key: 'manualCode', title: '操作手册',
    fields: [
      ['manualCode', '编号', 'text', { ro: 1, w: 100 }],
      ['name', '手册名称', 'text', { req: 1, w: 220 }],
      ['manualType', '类型', 'select', { enum: 'manualType', req: 1, w: 110 }],
      ['version', '版本', 'text', { w: 90 }],
      ['updateNote', '更新备注', 'textarea', { len: 200, w: 200 }],
      ['updateDate', '版本时间', 'date', { w: 110 }],
      ['fileUrl', '文件/视频', 'file', { req: 1, w: 90, note: '文档 ≤100MB，视频 ≤500MB；下载留痕' }],
      ['sort', '排序', 'number', { min: 0, max: 999, w: 80 }],
      ['downloadCount', '下载量', 'number', { w: 80 }]
    ]
  },

  approvalOrder: {
    label: '审批单', key: 'orderCode', title: '流程单',
    fields: [
      ['orderCode', '单号', 'text', { ro: 1, w: 130 }],
      ['orderType', '审批类型', 'select', { enum: 'orderType', req: 1, w: 120 }],
      ['workLevel', '作业等级', 'select', { enum: 'workLevel', w: 110, note: '一级需集团审核+集团审批；二级公司审核+公司审批；三级项目审核+项目审批' }],
      ['orgCode', '申请机构', 'org', { req: 1, w: 140 }],
      ['projectCode', '作业项目', 'project', { req: 1, w: 170 }],
      ['workUnit', '作业单位', 'text', { req: 1, w: 160 }],
      ['part', '作业部位', 'text', { req: 1, w: 150 }],
      ['planRange', '计划时间', 'text', { req: 1, w: 190 }],
      ['fieldLeader', '现场负责人', 'text', { req: 1, w: 100 }],
      ['gasTest', '气体检测结果', 'text', { w: 170, note: 'O₂/CO/H₂S/LEL 四项，支持多点检测；任一项超限不可进入准入' }],
      ['safetyConditions', '安全条件确认', 'text', { w: 180, note: '准入环节逐项确认，未全部确认不可开始作业' }],
      ['status', '流程状态', 'select', { enum: 'orderStatus', w: 110 }],
      ['currentNode', '当前节点', 'text', { w: 140, note: '一体化审批流引擎回写；节点名称与超时可在流程配置中调整' }],
      ['applicant', '申请人', 'text', { w: 90 }],
      ['createdAt', '申请时间', 'datetime', { w: 140, ro: 1 }]
    ]
  },

  message: {
    label: '消息', key: 'msgCode', title: '消息中心',
    fields: [
      ['msgCode', '消息编号', 'text', { ro: 1, w: 110 }],
      ['title', '消息标题', 'text', { req: 1, w: 220 }],
      ['msgType', '消息类型', 'select', { enum: 'msgType', req: 1, w: 110 }],
      ['channel', '发送渠道', 'select', { enum: 'channel', req: 1, w: 130 }],
      ['receiver', '接收人', 'text', { req: 1, w: 100 }],
      ['bizType', '业务类型', 'text', { w: 100 }],
      ['bizCode', '业务单号', 'text', { w: 120, note: '点击消息跳转到对应业务详情页' }],
      ['content', '消息内容', 'textarea', { req: 1, len: 300, w: 220 }],
      ['readStatus', '阅读状态', 'select', { enum: 'msgRead', w: 90 }],
      ['sendTime', '发送时间', 'datetime', { w: 140 }]
    ]
  },
  msgTemplate: {
    label: '消息模板', key: 'tplCode', title: '消息与短信模板',
    fields: [
      ['tplCode', '模板编号', 'text', { ro: 1, w: 100 }],
      ['tplName', '模板名称', 'text', { req: 1, w: 190 }],
      ['channel', '渠道', 'select', { enum: 'channel', req: 1, w: 130 }],
      ['bizScene', '业务场景', 'text', { req: 1, w: 160 }],
      ['content', '模板内容', 'textarea', { req: 1, len: 300, w: 260, note: '变量占位 ${name} ${project} ${deadline}；短信 70 字计 1 条' }],
      ['vars', '变量', 'text', { w: 160 }],
      ['status', '状态', 'select', { enum: 'enabled', w: 80 }]
    ]
  },
  remindRule: {
    label: '提醒规则', key: 'ruleCode', title: '规则化定时提醒',
    fields: [
      ['ruleCode', '规则编号', 'text', { ro: 1, w: 100 }],
      ['ruleName', '规则名称', 'text', { req: 1, w: 190 }],
      ['bizScene', '业务场景', 'text', { req: 1, w: 160, note: '特种设备检验到期/应履职未履职/隐患超期/巡更待办/审批超时' }],
      ['advanceDays', '提前天数', 'number', { min: 0, max: 90, w: 100 }],
      ['cycle', '提醒周期', 'select', { enum: 'freq', req: 1, w: 90 }],
      ['sendTime', '发送时刻', 'text', { w: 100, note: 'HH:mm；与一体化消息队列对齐，按分钟级调度' }],
      ['receivers', '接收人规则', 'text', { req: 1, w: 190, note: '本人 / 直接上级 / 机构安全管理员，可多选' }],
      ['channel', '渠道', 'select', { enum: 'channel', req: 1, w: 130 }],
      ['status', '状态', 'select', { enum: 'enabled', w: 80 }]
    ]
  },

  org: {
    label: '机构', key: 'orgCode', title: '机构管理',
    fields: [
      ['orgCode', '机构编码', 'text', { req: 1, w: 100, note: '唯一；来自一体化组织，本平台只做映射与启用' }],
      ['orgName', '机构名称', 'text', { req: 1, w: 190 }],
      ['orgType', '机构类型', 'select', { enum: 'orgType', req: 1, w: 110 }],
      ['parentName', '上级机构', 'text', { w: 160 }],
      ['leader', '负责人', 'text', { w: 90 }],
      ['phone', '联系电话', 'phone', { w: 120 }],
      ['status', '状态', 'select', { enum: 'enabled', w: 80 }]
    ]
  },
  project: {
    label: '项目/经营所', key: 'projectCode', title: '项目与经营所',
    fields: [
      ['projectCode', '项目编号', 'text', { req: 1, w: 110 }],
      ['projectName', '项目名称', 'text', { req: 1, w: 200 }],
      ['orgCode', '所属机构', 'org', { req: 1, w: 150 }],
      ['projectType', '项目类型', 'select', { enum: 'projectType', req: 1, w: 110 }],
      ['area', '所属片区', 'text', { req: 1, w: 110, note: '片区是数据权限的二级维度' }],
      ['address', '地址', 'text', { w: 190 }],
      ['manager', '负责人', 'text', { w: 90 }],
      ['managerPhone', '负责人手机', 'phone', { w: 120 }],
      ['status', '状态', 'select', { enum: 'projectStatus', w: 90, note: '新增与禁用须走审批；禁用后不可新建业务单据，历史数据只读' }],
      ['approveStatus', '审批状态', 'select', { enum: 'partyStatus', w: 100 }]
    ]
  },
  user: {
    label: '用户', key: 'userId', title: '用户管理',
    fields: [
      ['userId', '账号', 'text', { req: 1, w: 110, note: '取一体化统一账号（手机号）；本平台不存密码' }],
      ['userName', '姓名', 'text', { req: 1, w: 90 }],
      ['phone', '手机号', 'phone', { req: 1, w: 120 }],
      ['orgCode', '所属机构', 'org', { req: 1, w: 150 }],
      ['roleNames', '角色', 'tags', { req: 1, w: 170 }],
      ['projectScope', '数据范围', 'text', { w: 190, note: '项目级/片区级/公司级；决定列表默认过滤条件' }],
      ['bindPerson', '绑定人员', 'text', { w: 110, note: '与人员档案一人一档关联' }],
      ['status', '状态', 'select', { enum: 'enabled', w: 80 }],
      ['lastLogin', '最近登录', 'datetime', { w: 140 }]
    ]
  },
  role: {
    label: '角色', key: 'roleCode', title: '角色组与菜单权限',
    fields: [
      ['roleCode', '角色编码', 'text', { req: 1, w: 110 }],
      ['roleName', '角色名称', 'text', { req: 1, w: 150 }],
      ['dataScope', '数据范围', 'select', { enum: 'dataScope', req: 1, w: 100 }],
      ['menuPerms', '菜单权限数', 'number', { w: 110, note: '按菜单勾选；无权限的菜单在导航中不渲染' }],
      ['memberCount', '成员数', 'number', { w: 90 }],
      ['desc', '职责说明', 'text', { w: 220 }],
      ['status', '状态', 'select', { enum: 'enabled', w: 80 }]
    ]
  },
  personCategory: {
    label: '人员分类', key: 'catCode', title: '人员类别与身份',
    fields: [
      ['catCode', '分类编码', 'text', { req: 1, w: 100 }],
      ['catName', '分类名称', 'text', { req: 1, w: 130 }],
      ['parentType', '所属大类', 'select', { enum: 'personType', req: 1, w: 110 }],
      ['dutyRequire', '是否要求履职', 'select', { enum: 'yesNo', req: 1, w: 120 }],
      ['sort', '排序', 'number', { min: 0, max: 99, w: 80 }],
      ['status', '状态', 'select', { enum: 'enabled', w: 80 }]
    ]
  },
  hazardCategory: {
    label: '危险源类别', key: 'hcCode', title: '危险源类别与主要危害类别',
    fields: [
      ['hcCode', '类别编码', 'text', { req: 1, w: 100 }],
      ['hcName', '类别名称', 'text', { req: 1, w: 170 }],
      ['parentCode', '上级类别', 'text', { w: 140 }],
      ['bookType', '归属', 'select', { enum: 'hazardBookType', req: 1, w: 130 }],
      ['accidentType', '对应事故类型', 'select', { enum: 'accidentType', w: 140 }],
      ['hazardClass', '适用危险源类别', 'select', { enum: 'hazardClass', w: 140 }],
      ['status', '状态', 'select', { enum: 'enabled', w: 80 }]
    ]
  },
  externalOrg: {
    label: '外部单位', key: 'extCode', title: '外部单位管理',
    fields: [
      ['extCode', '单位编码', 'text', { req: 1, w: 100 }],
      ['name', '单位名称', 'text', { req: 1, w: 200 }],
      ['extType', '单位类型', 'select', { enum: 'extOrgType', req: 1, w: 100 }],
      ['contact', '联系人', 'text', { w: 90 }],
      ['phone', '联系电话', 'phone', { w: 120 }],
      ['license', '资质等级', 'text', { w: 110 }],
      ['status', '状态', 'select', { enum: 'enabled', w: 80 }]
    ]
  },
  jobType: {
    label: '类型字典', key: 'jtCode', title: '项目类型与工种类型',
    fields: [
      ['jtCode', '编码', 'text', { req: 1, w: 100 }],
      ['jtName', '名称', 'text', { req: 1, w: 160 }],
      ['jobGroup', '字典分组', 'select', { enum: 'jobGroup', req: 1, w: 120 }],
      ['isSpecial', '是否特种作业', 'select', { enum: 'specialWork', w: 120 }],
      ['sort', '排序', 'number', { min: 0, max: 99, w: 80 }],
      ['status', '状态', 'select', { enum: 'enabled', w: 80 }]
    ]
  },
  processPerson: {
    label: '流程人员', key: 'ppCode', title: '流程人员配置',
    fields: [
      ['ppCode', '配置编号', 'text', { ro: 1, w: 100 }],
      ['flowName', '流程名称', 'text', { req: 1, w: 150 }],
      ['nodeName', '节点名称', 'text', { req: 1, w: 120 }],
      ['roleName', '处理角色', 'text', { req: 1, w: 130 }],
      ['personName', '指定人员', 'text', { w: 150, note: '为空则按角色收件；多人时按“或签/会签”配置' }],
      ['projectCode', '项目/经营所', 'project', { req: 1, w: 170, note: '现网必填' }],
      ['orgScope', '组织机构', 'org', { req: 1, w: 140, note: '现网必填' }],
      ['status', '状态', 'select', { enum: 'enabled', w: 80, note: '现网字段为“是否启用”' }]
    ]
  },
  dataPerm: {
    label: '数据权限', key: 'dpCode', title: '数据权限规则',
    fields: [
      ['dpCode', '规则编号', 'text', { ro: 1, w: 100 }],
      ['roleName', '适用角色', 'text', { req: 1, w: 150 }],
      ['dataScope', '数据范围', 'select', { enum: 'dataScope', req: 1, w: 100 }],
      ['orgScope', '机构范围', 'text', { w: 190, note: '公司级=本机构及下级；片区级=勾选片区；项目级=勾选项目' }],
      ['projectScope', '项目范围', 'text', { w: 190 }],
      ['opScope', '管理类操作', 'text', { w: 170, note: '新增/编辑/删除/导出/审批单独授权，默认只读' }],
      ['status', '状态', 'select', { enum: 'enabled', w: 80 }]
    ]
  },

  loginLog: {
    label: '登录日志', key: 'logId', title: '登录日志',
    fields: [
      ['logId', '日志号', 'text', { ro: 1, w: 110 }],
      ['userName', '登录人', 'text', { w: 90 }],
      ['orgName', '所属机构', 'text', { w: 150 }],
      ['loginTime', '登录时间', 'datetime', { w: 140 }],
      ['ip', 'IP', 'text', { w: 120 }],
      ['terminal', '终端', 'text', { w: 110, note: 'PC-浏览器 / 微信小程序；含 UA 摘要' }],
      ['result', '结果', 'select', { enum: 'logResult', w: 80 }],
      ['msg', '说明', 'text', { w: 160 }]
    ]
  },
  opLog: {
    label: '操作日志', key: 'logId', title: '操作日志',
    fields: [
      ['logId', '日志号', 'text', { ro: 1, w: 110 }],
      ['userName', '操作人', 'text', { w: 90 }],
      ['opTime', '操作时间', 'datetime', { w: 140 }],
      ['module', '模块', 'text', { w: 110 }],
      ['action', '操作', 'text', { w: 110 }],
      ['requestUrl', '请求地址', 'text', { w: 200, note: 'RESTful 路径；导出时含筛选参数' }],
      ['params', '参数摘要', 'text', { w: 200, note: '敏感字段脱敏后落库' }],
      ['result', '结果', 'select', { enum: 'logResult', w: 70 }],
      ['ip', 'IP', 'text', { w: 110 }],
      ['duration', '耗时(ms)', 'number', { w: 90 }]
    ]
  },
  errLog: {
    label: '异常日志', key: 'logId', title: '异常日志',
    fields: [
      ['logId', '日志号', 'text', { ro: 1, w: 110 }],
      ['errTime', '发生时间', 'datetime', { w: 140 }],
      ['module', '模块', 'text', { w: 120 }],
      ['errType', '异常类型', 'text', { w: 140 }],
      ['message', '异常信息', 'text', { w: 260 }],
      ['level', '级别', 'select', { enum: 'errLevel', w: 80 }],
      ['traceId', 'TraceId', 'text', { w: 170, note: '与网关 TraceId 对齐，便于全链路排查' }]
    ]
  },
  dataChangeLog: {
    label: '数据变更日志', key: 'logId', title: '数据变更日志',
    fields: [
      ['logId', '日志号', 'text', { ro: 1, w: 110 }],
      ['changeTime', '变更时间', 'datetime', { w: 140 }],
      ['userName', '操作人', 'text', { w: 90 }],
      ['table', '数据表', 'text', { w: 140 }],
      ['bizCode', '业务主键', 'text', { w: 130 }],
      ['field', '字段', 'text', { w: 120 }],
      ['oldValue', '变更前', 'text', { w: 150 }],
      ['newValue', '变更后', 'text', { w: 150 }],
      ['channel', '来源', 'select', { enum: 'changeChannel', w: 110, note: '批量导入与接口同步必须留痕' }]
    ]
  },

  integrationSource: {
    label: '对接源', key: 'srcCode', title: '数据对接源',
    fields: [
      ['srcCode', '源编号', 'text', { ro: 1, w: 100 }],
      ['srcName', '来源系统', 'text', { w: 190 }],
      ['mode', '对接方式', 'select', { enum: 'syncMode', req: 1, w: 120 }],
      ['bizScope', '对接业务', 'text', { w: 190 }],
      ['authMode', '鉴权方式', 'text', { w: 140, note: 'OAuth 2.0 + 调用方白名单 + 接口级权限' }],
      ['lastSync', '最近同步', 'datetime', { w: 140 }],
      ['todayCount', '今日接收条数', 'number', { w: 120 }],
      ['failCount', '失败条数', 'number', { w: 90 }],
      ['status', '接入状态', 'select', { enum: 'srcStatus', w: 100 }],
      ['owner', '对接责任人', 'text', { w: 110 }]
    ]
  },
  stagingRecord: {
    label: '暂存区数据', key: 'stgCode', title: '接口暂存区（接收后核对入库）',
    fields: [
      ['stgCode', '暂存编号', 'text', { ro: 1, w: 110 }],
      ['srcName', '来源系统', 'text', { w: 170 }],
      ['bizType', '业务类型', 'select', { enum: 'hazardBookType', w: 130, note: '项目/人员/隐患/检查单/特种设备等，与主数据表映射' }],
      ['bizCode', '业务单号', 'text', { w: 130 }],
      ['receivedTime', '接收时间', 'datetime', { w: 140 }],
      ['diffFields', '字段差异', 'text', { w: 200, note: '与本平台标准字段不一致的项，需人工核对' }],
      ['status', '核对状态', 'select', { enum: 'stagingStatus', w: 100, note: '待核对→已入库（写主表并记变更日志）或已驳回（回传原因）' }]
    ]
  },
  migrationBatch: {
    label: '迁移批次', key: 'batchCode', title: '历史数据迁移批次',
    fields: [
      ['batchCode', '批次号', 'text', { ro: 1, w: 120 }],
      ['dataType', '数据类型', 'text', { req: 1, w: 130 }],
      ['stage', '迁移阶段', 'select', { enum: 'migrationStage', req: 1, w: 120 }],
      ['recordCount', '记录数', 'number', { w: 90 }],
      ['successCount', '成功数', 'number', { w: 90 }],
      ['failCount', '失败数', 'number', { w: 90 }],
      ['status', '状态', 'select', { enum: 'migrationStatus', w: 100 }],
      ['operator', '操作人', 'text', { w: 90 }],
      ['createdAt', '创建时间', 'datetime', { w: 140, ro: 1 }],
      ['remark', '备注', 'text', { w: 180, note: '双轨并行期对账差异说明；未闭环事项按原状态接续' }]
    ]
  },
  aiTask: {
    label: 'AI任务', key: 'aiCode', title: 'AI 能力调用记录',
    fields: [
      ['aiCode', '编号', 'text', { ro: 1, w: 110 }],
      ['aiType', 'AI 能力', 'select', { enum: 'aiType', req: 1, w: 150 }],
      ['inputSummary', '输入摘要', 'text', { w: 220 }],
      ['output', '输出内容', 'text', { w: 260, note: '统一标注“AI初稿/AI建议”，人工确认后生效，不直接进入考核数据' }],
      ['confirmStatus', '确认状态', 'select', { enum: 'aiConfirm', w: 110 }],
      ['userName', '使用人', 'text', { w: 90 }],
      ['createdAt', '调用时间', 'datetime', { w: 140, ro: 1 }]
    ]
  },
  tag: {
    label: '个人标签', key: 'tagCode', title: '个人标签',
    fields: [
      ['tagCode', '标签编号', 'text', { ro: 1, w: 100 }],
      ['tagName', '标签名称', 'text', { req: 1, w: 140 }],
      ['color', '标签色', 'select', { enum: 'validFlag', w: 90 }],
      ['owner', '创建人', 'text', { w: 90 }],
      ['useCount', '使用次数', 'number', { w: 90 }]
    ]
  },

  /* ==================== 现网核对后补充的实体（字段口径取自现网页面） ==================== */
  safetyLog: {
    label: '施工安全日志', key: 'logCode', title: '施工安全日志',
    fields: [
      ['logCode', '日志编号', 'text', { ro: 1, w: 120, note: '规则：RZ+项目编码+4位流水' }],
      ['logTitle', '日志名称', 'text', { req: 1, len: 40, w: 200, note: '现网字段“日志名称”；默认“项目名+施工安全日志+日期”' }],
      ['orgCode', '机构', 'org', { req: 1, w: 140 }],
      ['projectCode', '项目/经营所', 'project', { req: 1, w: 170 }],
      ['personName', '记录人', 'text', { req: 1, w: 90, note: '默认当前登录人，不可改为他人' }],
      ['personPost', '职务', 'text', { w: 100 }],
      ['logDate', '施工日期', 'date', { req: 1, w: 110, note: '不得晚于当前日期；同人同日仅允许 1 条' }],
      ['workContent', '施工内容', 'textarea', { req: 1, w: 220, note: '当日作业部位与工序；≤500 字' }],
      ['riskControl', '危险源管控情况', 'textarea', { w: 220, note: '按当日危险源清单逐项记录管控是否落实' }],
      ['problems', '存在问题', 'textarea', { w: 200, note: '有隐患时须转“隐患排查治理”检查单并回填单号' }],
      ['measures', '处理措施', 'textarea', { w: 200 }],
      ['photos', '附件', 'text', { w: 100, note: '照片 0–9 张；单张 ≤10MB' }],
      ['status', '日志状态', 'select', { enum: 'logStatus', w: 100, note: '草稿→已提交→已审阅/已退回（项目负责人审阅）' }],
      ['createdAt', '创建时间', 'datetime', { w: 140, ro: 1 }]
    ]
  },
  civCheck: {
    label: '创城检查单', key: 'civCode', title: '创文明城市检查',
    fields: [
      ['civCode', '检查单编号', 'text', { ro: 1, w: 130, note: '规则：CC+机构代码+4位流水' }],
      ['title', '标题', 'text', { req: 1, len: 50, w: 200 }],
      ['orgCode', '机构', 'org', { req: 1, w: 140 }],
      ['projectCode', '项目/经营所', 'project', { req: 1, w: 170 }],
      ['unit', '受检单位', 'text', { req: 1, w: 160 }],
      ['unitLeader', '受检单位负责人', 'text', { req: 1, w: 130, note: '现网为必选人员；取该单位人员档案' }],
      ['matterType', '安全事项类别', 'select', { enum: 'matterType', req: 1, w: 140, note: '创城检查固定为“隐患排查治理”' }],
      ['checkDate', '日期', 'datetime', { req: 1, w: 150, note: '默认当前时间，只读' }],
      ['location', '位置', 'text', { req: 1, w: 160, note: '小程序取定位，PC 端手填' }],
      ['checker', '检查人员', 'text', { req: 1, w: 110, note: '默认当前登录人' }],
      ['checkStatus', '检查状态', 'select', { enum: 'checkStatus', req: 1, w: 110, note: '正常 / 存在隐患；=正常 时流程直接归档为“正常”' }],
      ['problemCount', '排查问题数', 'number', { w: 110, note: '由隐患明细条数自动汇总' }],
      ['problems', '存在问题', 'textarea', { w: 200 }],
      ['flowStatus', '处理状态', 'select', { enum: 'inspectionStatus', w: 120, note: '与隐患排查治理同一套状态机' }],
      ['overdue', '逾期状态', 'select', { enum: 'yesNo', w: 100, note: '超整改期限未闭环自动置“是”并推送' }],
      ['advice', '处理意见', 'textarea', { w: 180 }],
      ['reviewer', '创城审核人', 'text', { w: 120, note: '取流程人员配置—创城检查节点' }],
      ['ccUsers', '抄送人员', 'text', { w: 140 }],
      ['deadline', '整改期限', 'date', { w: 110 }]
    ]
  },
  creditRecord: {
    label: '人员信用', key: 'creditCode', title: '人员信用管理',
    fields: [
      ['creditCode', '信用记录编号', 'text', { ro: 1, w: 130 }],
      ['personName', '违规人员', 'text', { req: 1, w: 110, note: '从人员档案选择；一人可多条记录' }],
      ['personIdcard', '身份证号', 'idcard', { w: 160, note: '与人员档案唯一绑定，脱敏展示' }],
      ['orgCode', '所属机构', 'org', { req: 1, w: 140 }],
      ['projectCode', '项目/经营所', 'project', { w: 170 }],
      ['scene', '违规情形', 'textarea', { req: 1, w: 220, note: '从“违规情形字典”选择或补充描述，≤200 字' }],
      ['score', '扣分分值', 'number', { req: 1, min: 1, max: 12, w: 100, note: '1–12 分；由扣分等级决定区间' }],
      ['level', '扣分等级', 'select', { enum: 'creditLevel', req: 1, w: 120, note: '轻微 1–3 / 一般 4–6 / 严重 7–12' }],
      ['occurDate', '发生日期', 'date', { req: 1, w: 110 }],
      ['status', '流程状态', 'select', { enum: 'creditStatus', w: 120, note: '待审核→待审批→审批通过→已归档；驳回可修改重提' }],
      ['approveTime', '审批时间', 'datetime', { w: 150, ro: 1 }],
      ['remark', '备注', 'text', { w: 180 }]
    ]
  },
  monitorDevice: {
    label: '监测设备', key: 'monitorCode', title: '重大危险源监测设备',
    fields: [
      ['monitorCode', '监测编号', 'text', { ro: 1, w: 120 }],
      ['monitorName', '监测名称', 'text', { req: 1, len: 40, w: 200 }],
      ['projectCode', '项目/经营所', 'project', { req: 1, w: 170 }],
      ['hazardName', '危险源', 'text', { req: 1, w: 180, note: '关联危险源台账（同一项目下）' }],
      ['monitorType', '监测类型', 'select', { enum: 'monitorType', req: 1, w: 130 }],
      ['pitType', '基坑类型', 'text', { w: 120, note: '仅监测类型=基坑监测时必填' }],
      ['deviceNo', '设备编号', 'text', { w: 130 }],
      ['installSite', '安装部位', 'text', { w: 160 }],
      ['pushUsers', '推送人员', 'text', { w: 160, note: '告警接收人，可多人；为空时推送机构安全管理员' }],
      ['pushMode', '推送方式', 'select', { enum: 'pushMode', req: 1, w: 130 }],
      ['alarmInterval', '告警间隔', 'number', { min: 1, max: 1440, w: 110, note: '分钟；同一测点同级别告警在该间隔内不重复推送' }],
      ['enabled', '是否启用', 'select', { enum: 'enabled', w: 110 }],
      ['remark', '说明', 'text', { w: 200 }]
    ]
  },
  monitorParam: {
    label: '监测参数', key: 'paramCode', title: '重大危险源监测设备参数配置',
    fields: [
      ['paramCode', '参数编号', 'text', { ro: 1, w: 120 }],
      ['monitorName', '监测设备', 'text', { req: 1, w: 180, note: '取监测设备列表' }],
      ['paramName', '参数名称', 'text', { req: 1, w: 150, note: '如：水平位移、支撑轴力、气体浓度' }],
      ['unit', '单位', 'text', { w: 90 }],
      ['warnUp', '预警上限', 'number', { w: 110, note: '达到即推送三级（黄色）告警' }],
      ['warnDown', '预警下限', 'number', { w: 110 }],
      ['alarmUp', '报警上限', 'number', { w: 110, note: '达到即推送二级（橙色）告警' }],
      ['alarmLevel', '告警级别', 'select', { enum: 'alarmLevel', req: 1, w: 120 }],
      ['freqMin', '采集频率', 'number', { min: 1, max: 1440, w: 110, note: '分钟；≥1' }],
      ['enabled', '是否启用', 'select', { enum: 'enabled', w: 100 }]
    ]
  },
  monitorAlarm: {
    label: '异常告警', key: 'alarmCode', title: '重大危险源异常告警',
    fields: [
      ['alarmCode', '告警编号', 'text', { ro: 1, w: 120 }],
      ['monitorName', '监测名称', 'text', { req: 1, w: 180 }],
      ['projectCode', '项目/经营所', 'project', { w: 170 }],
      ['monitorType', '监测类型', 'select', { enum: 'monitorType', w: 130 }],
      ['level', '告警级别', 'select', { enum: 'alarmLevel', req: 1, w: 120 }],
      ['alarmValue', '告警值', 'number', { w: 110 }],
      ['threshold', '阈值', 'number', { w: 110 }],
      ['alarmTime', '告警时间', 'datetime', { req: 1, w: 150 }],
      ['status', '告警状态', 'select', { enum: 'alarmStatus', w: 110 }],
      ['handler', '处理人', 'text', { w: 100 }],
      ['handleTime', '处理时间', 'datetime', { w: 150 }],
      ['handleOpinion', '处理意见', 'textarea', { w: 200, note: '一级告警须 1 小时内响应，超时升级至集团安办' }]
    ]
  },
  eduMaterial: {
    label: '安全教育资料', key: 'eduCode', title: '安全教育',
    fields: [
      ['eduCode', '编号', 'text', { ro: 1, w: 110 }],
      ['title', '标题', 'text', { req: 1, len: 60, w: 240 }],
      ['category', '类别', 'select', { enum: 'eduCategory', req: 1, w: 110, note: '新闻 / 安全教育；同一张表按类别分流到“新闻管理”“安全教育”' }],
      ['tags', '标签', 'text', { w: 140 }],
      ['cover', '封面图', 'text', { w: 100, note: '建议 16:9，≤2MB' }],
      ['content', '内容详情', 'textarea', { req: 1, w: 260 }],
      ['views', '浏览量', 'number', { w: 90, ro: 1 }],
      ['sort', '排序', 'number', { w: 90, note: '数字越小越靠前；999=置顶' }],
      ['status', '发布状态', 'select', { enum: 'publishStatus', w: 110 }],
      ['author', '创建人', 'text', { w: 100, ro: 1 }],
      ['createdAt', '创建时间', 'datetime', { w: 150, ro: 1 }]
    ]
  },
  trainRecord: {
    label: '培训记录', key: 'trainCode', title: '一线人员培训',
    fields: [
      ['trainCode', '培训编号', 'text', { ro: 1, w: 120 }],
      ['topic', '培训主题', 'text', { req: 1, len: 50, w: 200 }],
      ['trainType', '培训类型', 'select', { enum: 'trainType', req: 1, w: 140 }],
      ['orgCode', '所属机构', 'org', { req: 1, w: 140 }],
      ['projectCode', '项目/经营所', 'project', { w: 170 }],
      ['trainer', '讲师', 'text', { w: 100 }],
      ['trainDate', '培训日期', 'date', { req: 1, w: 110, note: '不得晚于当前日期' }],
      ['hours', '学时', 'number', { min: 0.5, max: 24, w: 90, note: '0.5–24 学时' }],
      ['trainees', '参训人员', 'number', { min: 1, w: 100, note: '人数 1–500；需与签到表一致' }],
      ['score', '考核成绩', 'number', { min: 0, max: 100, w: 110, note: '0–100；<60 需补训' }],
      ['status', '培训状态', 'select', { enum: 'trainStatus', w: 110 }],
      ['photos', '附件', 'text', { w: 100 }]
    ]
  },
  identityDef: {
    label: '身份', key: 'identityCode', title: '身份管理',
    fields: [
      ['identityCode', '身份编码', 'text', { ro: 1, w: 110 }],
      ['identityName', '身份名称', 'text', { req: 1, len: 20, w: 160, note: '如：主要负责人、安全管理人员、项目负责人' }],
      ['personType', '身份类别', 'select', { enum: 'personType', req: 1, w: 130 }],
      ['needDuty', '是否要求履职', 'select', { enum: 'yesNo', req: 1, w: 130, note: '=是 时须在履职配置中配规则，否则人员无法自动判定' }],
      ['sort', '排序', 'number', { w: 90 }],
      ['status', '状态', 'select', { enum: 'enabled', w: 100 }],
      ['remark', '说明', 'text', { w: 200 }]
    ]
  },
  pdaVersion: {
    label: 'PDA 版本', key: 'versionCode', title: 'PDA 版本管理',
    fields: [
      ['versionCode', '版本编码', 'text', { ro: 1, w: 110 }],
      ['versionNo', '版本号', 'text', { req: 1, w: 110, note: '语义化版本，如 2.3.1；同终端版本号唯一' }],
      ['versionName', '版本名称', 'text', { w: 160 }],
      ['terminal', '适用终端', 'select', { enum: 'yesNo', w: 120, note: 'PDA / 小程序（原型以是否类字段占位）' }],
      ['size', '安装包大小', 'text', { w: 110 }],
      ['changelog', '更新内容', 'textarea', { w: 220 }],
      ['publishTime', '发布时间', 'datetime', { w: 150 }],
      ['downloads', '下载次数', 'number', { w: 100, ro: 1 }],
      ['status', '版本状态', 'select', { enum: 'publishStatus', w: 110, note: '草稿→已发布→已下架；下架后终端不可再下载' }],
      ['url', '下载地址', 'text', { w: 200 }]
    ]
  },
  kbCategory: {
    label: '知识类别', key: 'catCode', title: '知识类别管理',
    fields: [
      ['catCode', '类别编码', 'text', { ro: 1, w: 110 }],
      ['catName', '类别名称', 'text', { req: 1, len: 20, w: 160 }],
      ['parentName', '上级类别', 'text', { w: 140, note: '三级为上限；不允许成环' }],
      ['kbType', '适用知识类型', 'select', { enum: 'kbType', w: 140 }],
      ['sort', '排序', 'number', { w: 90 }],
      ['kbCount', '知识数量', 'number', { w: 100, ro: 1 }],
      ['status', '状态', 'select', { enum: 'enabled', w: 100 }],
      ['remark', '说明', 'text', { w: 200 }]
    ]
  }
};

/* ---------------- 侧边导航分组（与页面一一对应，无死链） ---------------- */
const GROUPS = [
  { id: 'g-workbench', name: '工作台', icon: '▤' },
  { id: 'g-person', name: '人员与履职', icon: '☰' },
  { id: 'g-credit', name: '人员信用（方案取消）', icon: '◈', hidden: 1 },
  { id: 'g-hazard', name: '危险源与隐患', icon: '⚠' },
  { id: 'g-monitor', name: '重大危险源监测', icon: '◉' },
  { id: 'g-patrol', name: '巡更与部署', icon: '◎' },
  { id: 'g-log', name: '施工安全日志', icon: '✍' },
  { id: 'g-site', name: '现场业务台账', icon: '▦' },
  { id: 'g-civ', name: '创城检查', icon: '✔' },
  { id: 'g-info', name: '知识与信息', icon: '✎' },
  { id: 'g-train', name: '安全教育培训', icon: '✤' },
  { id: 'g-cockpit', name: '驾驶舱与报表', icon: '◧' },
  { id: 'g-flow', name: '审批与消息', icon: '⇄' },
  { id: 'g-system', name: '系统与治理', icon: '⚙' },
  { id: 'g-mobile', name: '小程序端', icon: '▢' },
  { id: 'g-spec', name: '规格与字典', icon: '✱' }
];
