/* =========================================================================
 * store.js —— mock 数据生成、持久化与通用查询
 * 说明：所有页面共用同一份数据；改动写入 localStorage（key: gsp_proto_v1），
 *      刷新后保留演示状态；“重置演示数据”可回到初始种子数据。
 * ========================================================================= */
(function (global) {
  'use strict';

  /* ---------- 伪随机（固定种子，保证每次刷新数据一致） ---------- */
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  let rnd = mulberry32(20261230);
  const ri = (n) => Math.floor(rnd() * n);
  const pick = (arr) => arr[ri(arr.length)];
  const pickNoRepeat = (arr, n) => {
    const c = arr.slice(); const out = [];
    while (out.length < n && c.length) out.push(c.splice(ri(c.length), 1)[0]);
    return out;
  };
  const pad = (n, l) => String(n).padStart(l, '0');

  const NOW = new Date('2026-12-31T10:20:00');
  const dayOffset = (d) => { const t = new Date(NOW); t.setDate(t.getDate() + d); return t; };
  const dstr = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1, 2)}-${pad(d.getDate(), 2)}`;
  const dtstr = (d) => `${dstr(d)} ${pad(d.getHours(), 2)}:${pad(d.getMinutes(), 2)}`;
  const dateOf = (off) => dstr(dayOffset(off));
  const dtOf = (off, h, m) => { const d = dayOffset(off); d.setHours(h == null ? 9 + ri(8) : h, m == null ? ri(60) : m, 0, 0); return dtstr(d); };

  /* ---------- 基础值池 ---------- */
  const XING = ['陈', '林', '吴', '黄', '许', '郑', '杨', '张', '李', '王', '刘', '蔡', '周', '郭', '洪', '曾'];
  const MING = ['志远', '伟', '海', '建国', '敏', '丽', '文强', '帆', '立群', '振华', '静', '佳明', '晓东', '雪琴', '鹏', '少雄', '春生', '小燕'];
  const nameOf = () => pick(XING) + pick(MING);
  const phoneOf = () => '138' + pad(ri(100000000), 8);
  const idcardOf = (i) => '3502' + pad(80 + (i % 18), 2) + (1970 + (i % 35)) + pad(1 + (i % 12), 2) + pad(1 + (i % 28), 2) + pad(1000 + i * 7 % 9000, 4);
  const companyOrgs = ORGS.filter(o => o.type === '成员公司').map(o => o.code);
  const allOrgCodes = ORGS.map(o => o.code);
  const orgName = (c) => (ORGS.find(o => o.code === c) || {}).name || c;
  const projectName = (c) => (PROJECTS.find(p => p.code === c) || {}).name || c;
  const projectsOf = (org) => PROJECTS.filter(p => !org || p.org === org);
  const lockFor = (org) => (org === 'CS' ? '莲前四格' : org === 'ST' ? '储备地' : org === 'JS' ? '学村二期' : org === 'YG' ? '海沧公寓' : '集团');

  const DUTY_MATTERS = enumOf('matterType').map(x => x[0]);

  /* =========================== 生成器 =========================== */
  const GEN = {};

  GEN.org = () => ORGS.map((o, i) => ({
    orgCode: o.code, orgName: o.name, orgType: o.type,
    parentName: o.parent ? orgName(o.parent) : '—',
    leader: nameOf(), phone: phoneOf(),
    status: i === 4 ? '停用' : '启用'
  }));

  GEN.project = () => PROJECTS.map((p, i) => ({
    projectCode: p.code, projectName: p.name, orgCode: p.org, projectType: p.type, area: p.area,
    address: `${p.area}·${p.name.slice(0, 6)}路 ${10 + i} 号`,
    manager: p.manager, managerPhone: p.phone,
    status: i === 7 ? '待审批' : '已生效',
    approveStatus: i === 7 ? '待审核' : '已生效'
  }));

  GEN.role = () => ROLES.map((r, i) => ({
    roleCode: r.code, roleName: r.name, dataScope: r.scope, menuPerms: 18 + i * 7,
    memberCount: 3 + i * 4, desc: r.desc, status: '启用'
  }));

  GEN.user = () => {
    const rows = ROLES.map((r, i) => ({
      userId: 'u' + pad(1001 + i, 4), userName: r.user, phone: phoneOf(), orgCode: r.org,
      roleNames: [r.name], projectScope: r.scope + '（' + lockFor(r.org) + '）',
      bindPerson: r.user, status: '启用', lastLogin: dtOf(-ri(3), 8, 30)
    }));
    for (let i = 0; i < 24; i++) {
      const org = pick(companyOrgs), role = pick(['项目安全员', '项目负责人', '成员公司安全管理员']);
      rows.push({
        userId: 'u' + pad(1010 + i, 4), userName: nameOf(), phone: phoneOf(), orgCode: org,
        roleNames: [role], projectScope: role === '成员公司安全管理员' ? '公司级' : '项目级（' + pick(projectsOf(org)).name + '）',
        bindPerson: nameOf(), status: i % 11 === 0 ? '停用' : '启用', lastLogin: dtOf(-ri(20), 9, 15)
      });
    }
    return rows;
  };

  GEN.personnel = () => {
    const rows = [];
    const fourLevels = ['A类', 'B类', 'C类', 'D类'];
    for (let i = 0; i < 96; i++) {
      const org = pick(companyOrgs);
      const isFront = i % 5 > 1;
      const proj = pick(projectsOf(org));
      const level = isFront ? (proj.projectType === '工程项目' ? '建筑一线' : '生产一线') : pick(fourLevels);
      const isSpecial = isFront && i % 4 === 0;
      const age = 22 + ri(44);
      rows.push({
        personCode: 'RY' + org + pad(i + 1, 4),
        name: nameOf(), idcard: idcardOf(i), phone: phoneOf(), gender: i % 2 ? '男' : '女',
        orgCode: org,
        personType: isFront ? '一线人员' : '四类人员',
        personLevel: level,
        gcType: isFront ? (isSpecial ? '特种作业人员' : '一般作业人员') : pick(['主要负责人', '分管安全负责人', '安全管理人员', '项目负责人']),
        post: isFront ? pick(['架子工', '电工', '焊工', '塔吊司机', '保洁员', '绿化工', '养护工']) : pick(['项目经理', '安全总监', '安全主管', '部门经理']),
        projects: [proj.code, ...(i % 7 === 0 ? [pick(projectsOf(org)).code] : [])].filter((v, k, a) => a.indexOf(v) === k),
        jobType: isFront ? pick(['高处作业', '电气作业', '焊接作业', '起重作业', '普工']) : '',
        isSpecial: isSpecial ? '是' : '否',
        certNo: isSpecial ? 'T35' + pad(i, 10) : '',
        certExpire: isSpecial ? dateOf(20 + ri(400)) : '',
        entryDate: dateOf(-(30 + ri(600))),
        leaveDate: i % 17 === 0 ? dateOf(-ri(20)) : '',
        age: age,
        status: i % 17 === 0 ? '离岗' : (i % 23 === 0 ? '待进场' : '在岗'),
        dutyStatus: pick(['达标', '达标', '达标', '未达标', '待判定']),
        srcSystem: i % 6 === 0 ? '永地项管同步' : '本平台录入',
        createdAt: dtOf(-(5 + ri(300)), 9, 20)
      });
    }
    return rows;
  };

  GEN.dutyRule = () => {
    const rows = [];
    const combos = [['A类', '主要负责人'], ['A类', '分管安全负责人'], ['B类', '安全管理人员'], ['C类', '项目负责人'], ['D类', '安全管理人员'], ['建筑一线', '一般作业人员'], ['生产一线', '一般作业人员']];
    combos.forEach((c, i) => {
      const matters = pickNoRepeat(DUTY_MATTERS, 2);
      matters.forEach((m, j) => {
        rows.push({
          ruleCode: 'GZ' + pad(rows.length + 1, 3), personLevel: c[0], gcType: c[1], matterType: m,
          freq: pick(['每周', '每月', '每季']), requireCount: 1 + ri(3), validDays: 1 + ri(3),
          onlyCheckCount: i % 3 === 0 ? '是' : '否',
          orgScope: i < 2 ? '集团本部' : '', effectDate: dateOf(-90), status: '启用'
        });
      });
    });
    return rows;
  };

  GEN.dutyRecord = () => {
    const rows = [];
    const persons = GEN_people_cache();
    /* 为演示角色（登录人）预置履职记录，保证“个人履职分析”有数 */
    ROLES.forEach((r, ri2) => {
      const orgProjects = projectsOf(r.org).length ? projectsOf(r.org) : PROJECTS;
      for (let k = 0; k < 9; k++) {
        const proj = pick(orgProjects);
        rows.push({
          dutyCode: 'LZ' + pad(9000 + ri2 * 10 + k, 4), personName: r.user, orgCode: r.org,
          projectCode: proj.code, matterType: pick(DUTY_MATTERS), dutyDate: dateOf(-ri(26)),
          location: projectName(proj.code) + '·' + pick(['东门', '主楼', '作业面 3F', '配电房']),
          content: '现场巡查危险源管控措施落实情况，防护设施完好，作业人员防护用品佩戴规范。',
          relatedCheck: '', coWorkers: '', photos: '1 张', validDays: 1 + ri(2),
          status: '达标', source: k % 3 === 0 ? 'PC 端' : '小程序', createdAt: dtOf(-ri(26), 10, 20)
        });
      }
    });
    for (let i = 0; i < 260; i++) {
      const p = pick(persons);
      const proj = (p.projects && p.projects[0]) || 'XM-001';
      rows.push({
        dutyCode: 'LZ' + pad(i + 1, 4), personName: p.name, orgCode: p.orgCode, projectCode: proj,
        matterType: pick(DUTY_MATTERS), dutyDate: dateOf(-ri(28)),
        location: projectName(proj) + '·' + pick(['东门', '主楼', '作业面 3F', '配电房', '材料堆场', '项目部']),
        content: pick([
          '对现场高处作业防护进行检查，临边护栏完好，个别作业人员未系安全带，已现场纠正并交底。',
          '组织班组安全教育交底，重点强调动火作业审批与看火人职责，参加 12 人。',
          '巡查危险源管控措施落实情况，氧气瓶与乙炔瓶间距符合要求。',
          '传达集团安办关于加强年末安全生产工作的通知，要求各班组长签收。',
          '检查应急物资储备，抽水泵 2 台、沙袋 300 只，状态完好。'
        ]),
        relatedCheck: i % 4 === 0 ? 'JC' + pad(1000 + ri(160), 4) : '',
        coWorkers: i % 5 === 0 ? nameOf() : '',
        photos: i % 3 === 0 ? '2 张' : '0 张',
        validDays: 1 + ri(3),
        status: pick(['达标', '达标', '达标', '未达标']),
        source: i % 3 === 0 ? 'PC 端' : '小程序',
        createdAt: dtOf(-ri(28), 10, 24)
      });
    }
    return rows;
  };

  GEN.hazardSource = () => {
    const rows = [];
    const NEWS = {
      '生产经营': ['配电房', '有限空间（污水井）', '燃气锅炉房', '起重机械作业区', '化学品存放间', '冷库', '临时用电箱', '消防控制室'],
      '工程建设': ['深基坑（A3-1）', '高支模体系', '塔式起重机', '临边洞口', '脚手架工程', '施工升降机', '动火作业区', '人工挖孔桩'],
      '储备地': ['储备地围墙', '水体边坡', '临时看护房', '外来人员出入口', '堆土区', '老旧构筑物']
    };
    const templateByClass = {
      '生产经营': '生产经营场所日常安全检查表', '工程建设': '分部分项工程安全检查表', '储备地': '储备地巡查看护检查表'
    };
    for (let i = 0; i < 120; i++) {
      const cls = i % 10 < 5 ? '生产经营' : (i % 10 < 9 ? '工程建设' : '储备地');
      const org = cls === '储备地' ? 'ST' : pick(companyOrgs);
      const proj = pick(projectsOf(org).filter(p => cls === '储备地' ? p.projectType === '储备地' : p.projectType !== '储备地')) || pick(projectsOf(org));
      rows.push({
        sourceCode: 'WXY' + (cls === '生产经营' ? 'SC' : cls === '工程建设' ? 'GC' : 'CB') + pad(i + 1, 4),
        name: pick(NEWS[cls]) + (i % 3 === 0 ? '·' + pick(['1号', '2号', 'A区', 'B区']) : ''),
        hazardClass: cls, orgCode: org, projectCode: proj.code,
        hazardCategory: pick(['设备设施类', '作业活动类', '场所环境类']),
        accidentType: pick(enumOf('accidentType').map(x => x[0])),
        riskLevel: pick(['一级', '二级', '二级', '三级', '三级', '四级']),
        controlLevel: pick(['公司级', '项目级', '班组级', '岗位级']),
        measures: pick([
          '设置围挡与警示标识，作业前进行气体检测，配备正压式呼吸器，安排专人监护。',
          '按专项方案施工，验收合格后使用，每周检查一次并记录。',
          '持证上岗，执行“一机一闸一漏一箱”，每日班前检查并挂牌。',
          '设置临边防护栏杆与安全网，洞口加盖板并固定，移交时书面交接。'
        ]),
        responsible: nameOf(), checkFreq: pick(['每日', '每周', '每月']),
        inspectTemplate: templateByClass[cls],
        status: i % 19 === 0 ? '停用' : '启用',
        srcType: i % 13 === 0 ? 'OCR初稿' : (i % 7 === 0 ? '模板导入' : '手工建档'),
        createdAt: dtOf(-(3 + ri(300)), 10, 10)
      });
    }
    return rows;
  };

  GEN.inspection = () => {
    const rows = [];
    const statusPool = ['草稿', '待审批', '待整改', '待整改', '待整改审核', '待复核', '已归档', '已归档', '已归档', '正常', '审批驳回', '审核驳回'];
    for (let i = 0; i < 160; i++) {
      const org = pick(companyOrgs); const proj = pick(projectsOf(org));
      const status = statusPool[i % statusPool.length];
      const hz = ri(5);
      const maxLevel = hz === 0 ? '—' : pick(['一般安全隐患', '一般安全隐患', '较大安全隐患', '重大安全隐患']);
      rows.push({
        checkCode: 'JC' + org + dateOf(-ri(35)).replace(/-/g, '') + pad(i + 1, 3),
        title: pick(['施工现场月度安全检查', '节前安全生产检查', '危险作业专项检查', '消防安全专项排查', '有限空间作业检查', '临时用电专项检查']) + '（第' + (1 + ri(6)) + '次）',
        orgCode: org, projectCode: proj.code,
        inspectedOrg: pick(['项目部', '劳务分包单位', '物业服务中心', '养护班组', '第三方施工单位']),
        checkType: pick(enumOf('inspectionType').map(x => x[0])),
        hazardSourceCode: i % 3 === 0 ? 'WXY' + pick(['SC', 'GC', 'CB']) + pad(ri(120) + 1, 4) : '',
        checkDate: dateOf(-ri(35)), checker: nameOf(), participants: 1 + ri(5),
        location: proj.name + '·' + pick(['东门', '主楼 1F', '作业面 3F', '配电房', '材料堆场']),
        hazardCount: hz,
        maxLevel: hz === 0 ? '—' : maxLevel,
        punish: i % 8 === 0 ? '是' : '否',
        deadline: dateOf(-ri(35) + 7),
        status: hz === 0 ? '正常' : status,
        checkStatus: hz === 0 ? '正常' : '存在隐患',
        needAudit: i % 6 === 0 ? '是' : '否',
        unitLeader: nameOf(),
        ccUsers: i % 4 === 0 ? nameOf() : '',
        delayStatus: i % 9 === 0 ? '已延期' : '未延期',
        overdue: i % 7 === 0 ? '是' : '否',
        aiSuggestion: i % 5 === 0 ? '建议：对临边防护缺失处加装定型化护栏，并在 3 日内完成二次验收（AI建议，仅供参考）。' : '',
        tags: i % 4 === 0 ? ['重点部位'] : (i % 3 === 0 ? ['季节检查'] : []),
        createdAt: dtOf(-ri(35), 9, 40)
      });
    }
    return rows;
  };

  GEN.inspectionHazard = () => {
    const rows = [];
    const checks = GEN_inspection_cache();
    checks.forEach((c, ci) => {
      for (let k = 0; k < c.hazardCount; k++) {
        const st = c.status === '已归档' ? '已归档' : (c.status === '审批驳回' || c.status === '审核驳回') ? '待整改' : c.status;
        rows.push({
          hazardCode: c.checkCode.slice(-3) + '-' + (k + 1),
          checkCode: c.checkCode,
          hazardLevel: k === 0 ? c.maxLevel : pick(['一般安全隐患', '一般安全隐患', '较大安全隐患']),
          description: pick([
            '三层临边防护栏杆缺失 3 处，未挂设安全网。',
            '配电箱未上锁，箱内一闸多机，未张贴责任人标识。',
            '动火作业未办理审批，看火人不在岗。',
            '材料堆场消防通道被占用约 4 米。',
            '作业人员未正确佩戴安全帽，现场已纠正。'
          ]),
          hazardSource: pick(['临边洞口', '临时用电箱', '动火作业区', '材料堆场']),
          requirement: pick(['3 日内补齐防护并报监理验收。', '当日整改并拍照反馈。', '停工整改，验收合格后方可复工。']),
          rectUser: nameOf(), rectDeadline: dateOf(-ri(20) + 7),
          feedback: st === '已归档' ? '已按要求完成整改并上传整改照片。' : '',
          finishTime: st === '已归档' ? dtOf(-ri(10), 15, 20) : '',
          status: st, photos: st === '已归档' ? '2 张' : '0 张'
        });
      }
    });
    return rows;
  };

  GEN.patrolDeploy = () => {
    const rows = [];
    for (let i = 0; i < 36; i++) {
      const org = pick(companyOrgs); const proj = pick(projectsOf(org));
      rows.push({
        deployCode: 'XB' + pad(i + 1, 3),
        name: proj.name + pick(['夜间巡更', '日常巡检', '汛期巡查', '重点部位巡更']),
        orgCode: org, projectCode: proj.code, executor: nameOf(),
        period: dateOf(-20) + ' ~ ' + dateOf(10 + ri(40)),
        freq: pick(['每日', '每日', '每周', '每旬']), timesPerDay: 1 + ri(3),
        durationMin: pick([15, 20, 30, 45]),
        hazardSources: pick(['配电房、有限空间、材料堆场', '临边洞口、塔吊、加工区', '围墙、水体边坡、看护房']),
        auditUser: nameOf(),
        flowRole: pick(['我的创建', '我的审核', '我的审批']),
        targetRate: 60 + ri(40),
        customTarget: i % 5 === 0 ? '是' : '否',
        status: pick(['待审核', '待审批', '进行中', '进行中', '已结束', '已禁用']),
        createdAt: dtOf(-(20 + ri(60)), 11, 5)
      });
    }
    return rows;
  };

  GEN.patrolTask = () => {
    const rows = [];
    const projects = PROJECTS;
    for (let i = 0; i < 120; i++) {
      const p = pick(projects);
      const st = pick(['待执行', '进行中', '已完成', '已完成', '已完成', '已中断', '已超时']);
      const need = pick([15, 20, 30]);
      const dur = st === '已完成' ? need + ri(20) : (st === '进行中' ? 5 + ri(10) : 0);
      rows.push({
        taskCode: 'RW' + pad(i + 1, 4), deployCode: 'XB' + pad(1 + ri(36), 3),
        projectCode: p.code, executor: nameOf(),
        planTime: dateOf(-ri(14)) + ' ' + pad(19 + ri(4), 2) + ':00-' + pad(20 + ri(4), 2) + ':00',
        durationMin: dur, partCount: 3 + ri(4), abnormalCount: st === '已完成' ? ri(2) : 0,
        trajectory: st === '待执行' ? 0 : 40 + ri(120),
        valid: st === '已完成' ? (dur >= need ? '有效' : '无效') : '无效',
        status: st
      });
    }
    return rows;
  };

  GEN.deployTask = () => {
    const rows = [];
    for (let i = 0; i < 48; i++) {
      const st = pick(['进行中', '进行中', '已完成', '已逾期', '已禁用']);
      rows.push({
        taskCode: 'BS' + pad(i + 1, 3),
        title: pick(['开展年末安全生产大检查', '落实汛前隐患排查整治', '组织有限空间作业专项培训', '开展消防通道专项清理', '完成特种设备年度检验', '高温季节防暑降温工作部署']),
        taskType: pick(enumOf('deployType').map(x => x[0])),
        execRole: pick(['项目安全员', '项目负责人', '成员公司安全管理员']),
        projectScope: pick(['全部项目', '工程项目', '经营场所', '储备地']),
        cycleType: pick(['每月', '每周', '每季']),
        dateRange: dateOf(-20) + ' ~ ' + dateOf(5 + ri(25)),
        content: '按集团安办要求完成排查并上传检查单；发现问题立即整改，重大隐患 24 小时内上报。',
        progress: st === '已完成' ? 100 : (st === '已禁用' ? 0 : 20 + ri(70)),
        status: st, publisher: nameOf(),
        escalate: st === '已逾期' ? '已升级至成员公司负责人' : '正常',
        createdAt: dtOf(-(20 + ri(20)), 9, 10)
      });
    }
    return rows;
  };

  GEN.party = () => {
    const rows = [];
    for (let i = 0; i < 60; i++) {
      const p = pick(PROJECTS);
      rows.push({
        partyCode: 'XGF' + pad(i + 1, 3),
        name: pick(['厦门建磊劳务有限公司', '福建华源建设工程有限公司', '中城投第三工程局', '厦门绿源养护有限公司', '恒安检测技术有限公司', '闽通机械租赁有限公司']) + (i % 3 === 0 ? '（' + (1 + ri(3)) + '标段）' : ''),
        partyType: pick(enumOf('partyType').map(x => x[0])),
        serviceTarget: p.name, workContent: pick(['外立面装饰装修施工', '绿化养护与苗木补植', '塔吊安装与拆卸', '消防设施检测维保', '道路清扫保洁作业']),
        workRange: dateOf(-ri(20)) + ' ~ ' + dateOf(5 + ri(40)),
        workerCount: 3 + ri(40), leader: nameOf(), leaderPhone: phoneOf(),
        attachments: pick(['营业执照.pdf、安全生产协议.pdf', '资质证书.pdf', '作业方案.docx', '—']),
        status: pick(['待审核', '已生效', '已生效', '已生效', '已驳回', '已到期']),
        approver: nameOf(), createdAt: dtOf(-(3 + ri(60)), 14, 30)
      });
    }
    return rows;
  };

  GEN.emergencySite = () => {
    const rows = [];
    for (let i = 0; i < 40; i++) {
      const p = pick(PROJECTS);
      rows.push({
        siteCode: 'BW' + pad(i + 1, 3),
        name: p.name + pick(['地下车库出入口', '基坑边坡', '临时板房区', '低洼配电房', '沿河挡墙', '储备地围墙']),
        orgCode: p.org, projectCode: p.code, area: p.area,
        level: pick(['重点关注', '重点关注', '一般关注']),
        riskDesc: pick(['暴雨易积水，存在倒灌风险', '台风期间边坡失稳', '临时板房抗风不足', '配电设施易受淹']),
        measures: pick(['配备抽水泵 2 台、沙袋 200 只，汛前完成疏通', '设置监测点，台风前加固并撤离人员', '汛期每日巡查并记录水位']),
        responsible: nameOf(), phone: phoneOf(),
        geo: '118.1' + pad(ri(9000), 4) + ', 24.4' + pad(ri(9000), 4),
        status: '启用'
      });
    }
    return rows;
  };

  GEN.emergencyForce = () => {
    const rows = [];
    for (let i = 0; i < 18; i++) {
      rows.push({
        forceCode: 'LL' + pad(i + 1, 3),
        name: pick(['集团应急抢险一队', '城服环卫应急队', '生态绿化抢险队', '建设发展工程抢险队', '运管物业应急组']) + (i > 4 ? '（' + (i + 1) + '组）' : ''),
        orgCode: pick(companyOrgs), forceType: pick(enumOf('forceType').map(x => x[0])),
        personCount: 8 + ri(60), leader: nameOf(), phone: phoneOf(),
        area: pick(['思明片区', '湖里片区', '集美片区', '海沧片区']),
        equipSummary: pick(['抽水泵、发电机、抢险车 2 台', '高空作业车、油锯、运输车', '沙袋、挡水板、照明设备']),
        status: i === 17 ? '停用' : '启用'
      });
    }
    return rows;
  };

  GEN.emergencyDevice = () => {
    const rows = [];
    for (let i = 0; i < 30; i++) {
      const p = pick(PROJECTS);
      rows.push({
        deviceCode: 'SB' + pad(i + 1, 3),
        name: pick(['移动抽水泵', '柴油发电机', '应急照明车', '高空作业车', '油锯', '救生抛投器']),
        deviceType: pick(['排水设备', '供电设备', '照明设备', '抢险车辆', '破拆工具']),
        model: pick(['QW-100', 'YT-30kW', 'ZM-4×500W', 'GK-18m']),
        count: 1 + ri(6), orgCode: p.org, projectCode: p.code,
        storeLocation: pick(['应急物资库', '项目部仓库', '地下车库设备间']),
        status: pick(['完好', '完好', '完好', '待维修']), checkDate: dateOf(-ri(90)), responsible: nameOf()
      });
    }
    return rows;
  };

  GEN.emergencyGoods = () => {
    const rows = [];
    for (let i = 0; i < 36; i++) {
      const p = pick(PROJECTS);
      rows.push({
        goodsCode: 'WZ' + pad(i + 1, 3),
        name: pick(['防汛沙袋', '挡水板', '雨衣雨靴', '应急食品', '医用急救包', '手电筒', '反光背心']),
        spec: pick(['25kg/袋', '1.2m×0.6m', '均码', '500ml×24', '标准型']),
        unit: pick(['袋', '块', '套', '箱', '个']), quantity: 20 + ri(500),
        orgCode: p.org, projectCode: p.code,
        storeLocation: pick(['应急物资库 A 区', '项目部仓库', '值班室']),
        expireDate: dateOf(30 + ri(700)), responsible: nameOf()
      });
    }
    return rows;
  };

  GEN.smallProject = () => {
    const rows = [];
    for (let i = 0; i < 40; i++) {
      const p = pick(PROJECTS);
      const danger = i % 4 === 0 ? '是' : '否';
      rows.push({
        spCode: 'XS' + pad(i + 1, 3),
        name: pick(['屋面防水修补', '围墙局部拆除重建', '路灯线路维修', '排水沟清淤', '空调外机更换', '苗木修剪']),
        orgCode: p.org, projectCode: p.code,
        workLocation: p.name + pick([' 3F 屋面', '东侧围墙', '地下车库', '主入口']),
        workContent: pick(['对渗漏点进行防水处理，面积约 20 ㎡。', '拆除倾斜围墙 8 米并重建。', '更换故障路灯 6 盏及线路 60 米。']),
        scale: (2 + ri(6)) + '人/' + (1 + ri(5)) + '天',
        involveDanger: danger, dangerTypes: danger === '是' ? pick(['高处作业、临时用电', '动火作业']) : '',
        measures: pick(['设置警戒区，专人监护，高处作业系挂安全带。', '动火作业办理审批，配置灭火器 2 只，看火人全程在岗。']),
        responsible: nameOf(), phone: phoneOf(),
        dateRange: dateOf(-ri(10)) + ' ~ ' + dateOf(1 + ri(15)),
        status: pick(['已登记', '作业中', '已完工', '已完工', '已撤销'])
      });
    }
    return rows;
  };

  GEN.equipment = () => {
    const rows = [];
    for (let i = 0; i < 48; i++) {
      const p = pick(PROJECTS.filter(x => x.projectType !== '储备地'));
      const next = 10 + ri(360);
      rows.push({
        eqCode: 'TZ' + pad(i + 1, 3),
        name: pick(['塔式起重机', '施工升降机', '汽车起重机', '压力容器', '叉车', '电梯', '锅炉']) + (i % 2 === 0 ? '（' + (i + 1) + '号）' : ''),
        eqType: pick(enumOf('eqType').map(x => x[0])),
        eqNo: '闽D-T' + pad(1000 + i, 4) + '-' + (2019 + ri(6)),
        orgCode: p.org, projectCode: p.code,
        installDate: dateOf(-(200 + ri(900))), lastCheck: dateOf(-(30 + ri(300))),
        nextCheck: dateOf(next), remindDays: 30,
        checkResult: pick(['合格', '合格', '合格', '合格整改后合格']),
        status: next <= 15 ? '待检' : pick(['在用', '在用', '在用', '停用']),
        responsible: nameOf(), certFile: '检验报告-' + pad(i + 1, 3) + '.pdf'
      });
    }
    return rows;
  };

  GEN.incident = () => {
    const rows = [];
    for (let i = 0; i < 24; i++) {
      const p = pick(PROJECTS);
      rows.push({
        incCode: 'SG' + pad(i + 1, 3), orgCode: p.org, projectCode: p.code,
        incType: pick(enumOf('incType').map(x => x[0])),
        occurTime: dtOf(-(1 + ri(120)), 8 + ri(10), ri(60)),
        location: p.name + pick([' 2F 作业面', '东侧大门', '配电房', '地下车库']),
        brief: pick([
          '作业人员在搬运材料时脚部被砸伤，已送医处置，无生命危险。',
          '配电箱内线路短路冒烟，现场人员使用灭火器扑灭，未造成蔓延。',
          '工人从 1.8 米脚手架跌落，造成轻微擦伤，已现场处置。'
        ]),
        disposal: pick(['立即送医并上报集团安办，现场停工排查隐患。', '切断电源，更换线路并检测合格后恢复。', '现场教育并加设防护，纳入当日隐患整改。']),
        casualty: i % 5 === 0 ? 1 : 0, loss: i % 4 === 0 ? (0.5 + ri(20)) : 0,
        photos: '3 张', reporter: nameOf(),
        status: pick(['已上报', '调查中', '已结案', '已结案']),
        createdAt: dtOf(-(1 + ri(120)), 11, 30)
      });
    }
    return rows;
  };

  GEN.knowledge = () => {
    const rows = [];
    for (let i = 0; i < 40; i++) {
      const type = pick(enumOf('kbType').map(x => x[0]));
      rows.push({
        kbCode: 'ZS' + pad(i + 1, 3),
        title: pick(['有限空间作业安全管理规定', '台风暴雨应急预案（2026版）', '高处作业安全操作指引', '临时用电安全培训课件', '消防设施月度检查要点', '危大工程专项方案编制指南']) + (i > 5 ? '·' + (i + 1) : ''),
        kbType: type,
        fileName: pick(['有限空间作业管理规定', '防台防汛应急预案', '高处作业指引', '临时用电培训']) + '.' + (type === '培训视频' ? 'mp4' : type === '压缩包' ? 'zip' : 'pdf'),
        version: 'v1.' + ri(9),
        tags: pick([['有限空间', '作业审批'], ['防台防汛', '应急'], ['高处作业'], ['临时用电', '配电']]),
        orgScope: i % 6 === 0 ? '集团本部' : '',
        publisher: nameOf(), publishDate: dateOf(-ri(180)),
        viewCount: 20 + ri(900), studyCount: 5 + ri(200),
        status: i % 9 === 0 ? '停用' : '启用'
      });
    }
    return rows;
  };

  GEN.news = () => {
    const rows = [];
    for (let i = 0; i < 30; i++) {
      rows.push({
        newsCode: 'XW' + pad(i + 1, 3),
        title: pick(['集团开展年末安全生产大检查', '我市启动防台风Ⅳ级应急响应，集团部署防御工作', '有限空间作业专项整治取得阶段性成效', '安全知识竞赛圆满结束', '某项目获评市级安全文明标准化工地']) + (i > 4 ? '（' + (i + 1) + '）' : ''),
        cover: '封面-' + pad(i + 1, 2) + '.jpg',
        tags: pick([['集团动态'], ['安全生产', '检查'], ['应急', '防台防汛'], ['培训', '知识竞赛']]),
        sort: i < 2 ? 999 : ri(50),
        summary: '集团安办组织开展专项检查，重点核查危大工程、有限空间与消防通道管理情况。',
        publishDate: dateOf(-ri(60)), viewCount: 30 + ri(2000),
        status: pick(['已发布', '已发布', '已发布', '草稿', '已下架']),
        publisher: nameOf()
      });
    }
    return rows;
  };

  GEN.manual = () => {
    return [
      ['平台总览与登录', '操作文档'], ['隐患排查治理操作手册', '操作文档'], ['安全履职填报指引', '操作文档'],
      ['安全巡更部署与执行', '操作文档'], ['小程序使用手册', '操作文档'], ['领导驾驶舱使用说明', '操作文档'],
      ['系统管理配置手册', '操作文档'], ['审批流配置说明', '操作文档'], ['常见问题 FAQ', '常见问题'],
      ['隐患上报演示视频', '演示视频'], ['巡更执行演示视频', '演示视频'], ['驾驶舱督办演示视频', '演示视频']
    ].map((x, i) => ({
      manualCode: 'SC' + pad(i + 1, 2), name: x[0], manualType: x[1], version: 'v1.' + ri(6),
      updateNote: pick(['补充小程序端截图与字段说明', '同步 2026 年度流程节点调整', '修复错别字与图示编号']),
      updateDate: dateOf(-ri(200)), fileUrl: x[1] === '演示视频' ? 'demo-' + (i + 1) + '.mp4' : 'manual-' + (i + 1) + '.pdf',
      sort: i + 1, downloadCount: 10 + ri(400)
    }));
  };

  GEN.approvalOrder = () => {
    const rows = [];
    const stPool = ['草稿', '待审核', '待审批', '待准入', '作业中', '已中断', '已归档', '已归档', '已驳回'];
    for (let i = 0; i < 60; i++) {
      const p = pick(PROJECTS.filter(x => x.projectType !== '储备地'));
      const level = pick(['一级', '二级', '二级', '三级']);
      const st = stPool[i % stPool.length];
      const nodeMap = { '草稿': '申请人编辑', '待审核': '安全管理员审核', '待审批': '项目负责人审批', '待准入': '现场准入确认', '作业中': '作业中（过程留痕）', '已中断': '中断待继续', '已归档': '归档完成', '已驳回': '退回申请人' };
      rows.push({
        orderCode: 'ZY' + pad(i + 1, 3) + '-' + dateOf(-ri(30)).slice(5).replace('-', ''),
        orderType: '有限空间作业', workLevel: level,
        orgCode: p.org, projectCode: p.code,
        workUnit: pick(['项目部自有班组', '厦门建磊劳务有限公司', '福建华源建设工程有限公司']),
        part: p.name + pick(['污水检查井 W-12', '地下管廊 C 段', '消防水池', '化粪池']),
        planRange: dateOf(ri(3)) + ' 08:00 ~ ' + dateOf(ri(3)) + ' 17:00',
        fieldLeader: nameOf(),
        gasTest: 'O₂ 20.9% / CO 2ppm / H₂S 0ppm / LEL 0%',
        safetyConditions: pick(['已确认 6/6 项', '已确认 4/6 项', '未确认']),
        status: st, currentNode: nodeMap[st], applicant: nameOf(),
        createdAt: dtOf(-ri(30), 9, 30),
        records: [
          { node: '提交申请', user: nameOf(), time: dtOf(-ri(30), 9, 30), action: '提交', opinion: '作业前已完成交底与检测准备。' },
          { node: '安全管理员审核', user: nameOf(), time: dtOf(-ri(29), 10, 10), action: st === '已驳回' ? '驳回' : '通过', opinion: st === '已驳回' ? '气体检测记录缺少第二次检测，请补充后重新提交。' : '措施齐全，同意上报审批。' },
          { node: '项目负责人审批', user: nameOf(), time: dtOf(-ri(28), 11, 0), action: ['待审核', '草稿'].includes(st) ? '待处理' : '通过', opinion: '同意，严格落实监护与通风措施。' },
          { node: '现场准入确认', user: nameOf(), time: dtOf(-ri(27), 8, 40), action: ['待准入', '待审批'].includes(st) ? '待处理' : '完成', opinion: '气体检测复测合格，允许进入作业。' }
        ]
      });
    }
    return rows;
  };

  GEN.message = () => {
    const rows = [];
    const scenes = [
      ['特种设备检验到期提醒', '特种设备', 'PLACE'],
      ['应履职未履职提醒', '安全履职', 'PLACE'],
      ['隐患整改超期预警', '隐患排查治理', 'PLACE'],
      ['待办审批提醒', '审批流', 'PLACE'],
      ['督办通知：年末安全大检查', '工作部署', 'PLACE']
    ];
    for (let i = 0; i < 60; i++) {
      const s = pick(scenes);
      rows.push({
        msgCode: 'MSG' + pad(i + 1, 4),
        title: s[0] + '（' + (1 + ri(9)) + '条）',
        msgType: pick(enumOf('msgType').map(x => x[0])),
        channel: pick(['站内消息', '站内消息', '站内消息+短信']),
        receiver: pick(['陈立群', '吴敏', '黄伟', '许文强', '陈志远']),
        bizType: s[1], bizCode: (s[1] === '特种设备' ? 'TZ' : s[1] === '安全履职' ? 'LZ' : 'JC') + pad(1 + ri(48), 3),
        content: '您有一条待处理事项，请于期限内完成办理，逾期将升级至直接上级。',
        readStatus: i % 3 === 0 ? '未读' : '已读',
        sendTime: dtOf(-ri(15), 8 + ri(10), ri(60))
      });
    }
    return rows;
  };

  GEN.msgTemplate = () => [
    ['特种设备检验到期提醒', '站内消息+短信', '特种设备', '您负责的【${project}】${eqName}（${eqNo}）将于 ${date} 到期检验，请提前安排。'],
    ['应履职未履职提醒', '站内消息+短信', '安全履职', '${name}，您本月已有 ${days} 天未履职，应履职 ${must} 次，请尽快完成。'],
    ['隐患超期预警', '站内消息+短信', '隐患排查治理', '检查单 ${checkCode} 整改期限 ${deadline} 已超期 ${over} 天，请立即整改。'],
    ['审批待办提醒', '站内消息', '审批流', '您有 1 条${orderType}待${node}，单号 ${orderCode}，请及时处理。'],
    ['督办通知', '站内消息+短信', '工作部署', '集团安办督办：${title}，请于 ${deadline} 前反馈。'],
    ['巡更任务提醒', '站内消息', '安全巡更', '您今日有 ${count} 个巡更任务待执行，要求时长 ${minutes} 分钟。'],
    ['相关方到期提醒', '站内消息', '相关方管理', '相关方【${party}】作业许可将于 ${date} 到期，请确认是否续期。']
  ].map((x, i) => ({ tplCode: 'MB' + pad(i + 1, 2), tplName: x[0], channel: x[1], bizScene: x[2], content: x[3], vars: x[3].match(/\$\{[a-zA-Z]+\}/g) ? x[3].match(/\$\{[a-zA-Z]+\}/g).join('、') : '—', status: '启用' }));

  GEN.remindRule = () => [
    ['特种设备检验到期提醒', '特种设备检验到期', 30, '每日', '08:30', '本人、机构安全管理员', '站内消息+短信'],
    ['应履职未履职提醒', '应履职未履职', 0, '每月', '20日 09:00', '本人、直接上级', '站内消息+短信'],
    ['隐患整改超期预警', '隐患超期未整改', 1, '每日', '09:00', '整改责任人、发起人、机构安全管理员', '站内消息+短信'],
    ['巡更任务待办提醒', '巡更待办', 0, '每日', '18:00', '本人', '站内消息'],
    ['审批节点超时催办', '审批超时', 0, '每日', '10:00', '当前节点处理人', '站内消息'],
    ['超龄人员提醒', '一线人员超龄', 0, '每月', '每月1日 09:00', '机构安全管理员', '站内消息']
  ].map((x, i) => ({ ruleCode: 'TX' + pad(i + 1, 2), ruleName: x[0], bizScene: x[1], advanceDays: x[2], cycle: x[3], sendTime: x[4], receivers: x[5], channel: x[6], status: '启用' }));

  GEN.personCategory = () => [
    ['A类', '四类人员', '是'], ['B类', '四类人员', '是'], ['C类', '四类人员', '是'], ['D类', '四类人员', '是'],
    ['建筑一线', '一线人员', '是'], ['生产一线', '一线人员', '是']
  ].map((x, i) => ({ catCode: 'LB' + pad(i + 1, 2), catName: x[0], parentType: x[1], dutyRequire: x[2], sort: i + 1, status: '启用' }))
    .concat([
      { catCode: 'LB07', catName: 'A类—主要负责人类', parentType: '四类人员', dutyRequire: '是', sort: 7, status: '启用' },
      { catCode: 'LB08', catName: 'B类—分管安全负责人', parentType: '四类人员', dutyRequire: '是', sort: 8, status: '启用' },
      { catCode: 'LB09', catName: 'C类—安全管理部门负责人', parentType: '四类人员', dutyRequire: '是', sort: 9, status: '启用' },
      { catCode: 'LB10', catName: 'D类—专职安全员', parentType: '四类人员', dutyRequire: '是', sort: 10, status: '启用' },
      { catCode: 'LB11', catName: '建筑一线—特种作业', parentType: '一线人员', dutyRequire: '否', sort: 11, status: '启用' },
      { catCode: 'LB12', catName: '生产一线—班组长', parentType: '一线人员', dutyRequire: '是', sort: 12, status: '停用' }
    ]);

  GEN.hazardCategory = () => {
    const rows = [];
    ['设备设施类', '作业活动类', '场所环境类'].forEach((p, i) => {
      rows.push({ hcCode: 'WX' + pad(i + 1, 2), hcName: p, parentCode: '', bookType: '危险源类别', accidentType: '其他', hazardClass: '生产经营', status: '启用' });
      ['临时用电', '高处作业', '动火作业', '有限空间'].forEach((c, j) => {
        rows.push({ hcCode: 'WX' + pad(i + 1, 2) + pad(j + 1, 2), hcName: c, parentCode: p, bookType: '危险源类别', accidentType: pick(enumOf('accidentType').map(x => x[0])), hazardClass: pick(['生产经营', '工程建设']), status: '启用' });
      });
    });
    ['高处坠落', '物体打击', '触电', '中毒窒息'].forEach((c, j) => {
      rows.push({ hcCode: 'WZ' + pad(j + 1, 2), hcName: c, parentCode: '主要危害类别', bookType: '主要危害类别', accidentType: c, hazardClass: '工程建设', status: '启用' });
    });
    return rows;
  };

  GEN.externalOrg = () => Array.from({ length: 16 }, (_, i) => ({
    extCode: 'WB' + pad(i + 1, 2),
    name: pick(['厦门建磊劳务有限公司', '福建华源建设工程有限公司', '中城投第三工程局', '恒安检测技术有限公司', '厦门绿源养护有限公司', '闽通机械租赁有限公司']) + (i > 5 ? '·' + (i + 1) : ''),
    extType: pick(enumOf('extOrgType').map(x => x[0])),
    contact: nameOf(), phone: phoneOf(), license: pick(['一级', '二级', '三级', '甲级', '乙级']),
    status: i === 15 ? '停用' : '启用'
  }));

  GEN.jobType = () => ['工程项目', '经营场所', '储备地', '办公场所'].map((n, i) => ({
    jtCode: 'XM' + pad(i + 1, 2), jtName: n, jobGroup: '项目类型', isSpecial: '否', sort: i + 1, status: '启用'
  })).concat(['电工', '焊工', '架子工', '塔吊司机', '起重信号工', '高处作业吊篮', '有限空间作业', '普工'].map((n, i) => ({
    jtCode: 'GZ' + pad(i + 1, 2), jtName: n, jobGroup: '工种类型',
    isSpecial: ['普工', '信号工'].includes(n) ? '否' : '是', sort: i + 1, status: '启用'
  })));

  GEN.processPerson = () => {
    const flows = [['有限空间作业审批', ['提交申请', '安全管理员审核', '项目负责人审批', '现场准入确认']],
    ['隐患整改闭环', ['检查上报', '检查审批', '整改反馈', '整改审核', '复核归档']],
    ['巡更部署审批', ['部署申请', '安全管理员审核', '项目负责人审批']]];
    const rows = [];
    flows.forEach(f => f[1].forEach((node, j) => {
      rows.push({
        ppCode: 'LC' + pad(rows.length + 1, 3), flowName: f[0], nodeName: node,
        roleName: j === 0 ? '发起人' : (node.includes('审核') ? '安全管理员' : '项目负责人'),
        personName: j === 0 ? '' : pick(['陈立群', '吴敏', '黄伟', '陈志远']),
        timeoutHours: [24, 24, 48, 12][j % 4], status: '启用'
      });
    }));
    return rows;
  };

  GEN.dataPerm = () => ROLES.map((r, i) => ({
    dpCode: 'QX' + pad(i + 1, 2), roleName: r.name, dataScope: r.scope,
    orgScope: r.scope === '集团级' ? '全部机构' : orgName(r.org) + (r.scope === '公司级' ? '及下级' : ''),
    projectScope: r.scope === '项目级' ? lockFor(r.org) : (r.scope === '片区级' ? '集美片区、海沧片区' : '全部项目'),
    opScope: r.scope === '集团级' ? '查询/新增/编辑/删除/导出/审批' : '查询/新增/编辑/导出',
    status: '启用'
  }));

  GEN.loginLog = () => Array.from({ length: 60 }, (_, i) => ({
    logId: 'LG' + pad(i + 1, 5), userName: nameOf(), orgName: orgName(pick(companyOrgs)),
    loginTime: dtOf(-ri(10), 8 + ri(12), ri(60)), ip: '10.12.' + ri(255) + '.' + ri(255),
    terminal: pick(['PC-Chrome 138', 'PC-Edge 137', '微信小程序 8.0.56']),
    result: i % 13 === 0 ? '失败' : '成功', msg: i % 13 === 0 ? '验证码错误' : '登录成功'
  }));

  GEN.opLog = () => Array.from({ length: 120 }, (_, i) => {
    const m = pick(['隐患排查治理', '安全履职管理', '危险源管理', '安全巡更', '系统管理', '报表导出', '审批流']);
    return {
      logId: 'OP' + pad(i + 1, 5), userName: pick(['陈立群', '吴敏', '黄伟', '许文强', '陈志远', '李静']),
      opTime: dtOf(-ri(20), 8 + ri(10), ri(60)), module: m,
      action: pick(['新增', '编辑', '提交', '审批', '导出', '批量导入']),
      requestUrl: pick(['/api/inspection/create', '/api/hazard/update', '/api/duty/submit', '/api/export/inspection', '/api/patrol/task/submit']),
      params: '{"id":"' + pick(['JCYG2026120101', 'WXYSC0012', 'LZ0021']) + '","source":"pc"}',
      result: i % 17 === 0 ? '失败' : '成功',
      ip: '10.12.' + ri(255) + '.' + ri(255), duration: 20 + ri(600)
    };
  });

  GEN.errLog = () => Array.from({ length: 30 }, (_, i) => ({
    logId: 'ER' + pad(i + 1, 5), errTime: dtOf(-ri(15), ri(24), ri(60)),
    module: pick(['接口对接', '文件上传', '导出服务', '审批回调', '消息发送']),
    errType: pick(['TimeoutException', 'NullPointerException', 'OSSException', 'BusinessException']),
    message: pick(['调用人居四格接口超时（3000ms）', '附件上传失败：文件大小超过限制', '导出数据量超过 5 万行，请缩小范围', '审批引擎回调签名校验失败']),
    level: pick(['警告', '错误', '错误', '严重']), traceId: 'trace-' + pad(ri(999999), 6)
  }));

  GEN.dataChangeLog = () => Array.from({ length: 60 }, (_, i) => {
    const f = pick([['risk_level', '三级', '二级'], ['status', '待整改', '已归档'], ['rect_deadline', '2026-12-20', '2026-12-27'], ['person_level', 'C类', 'B类']]);
    return {
      logId: 'DC' + pad(i + 1, 5), changeTime: dtOf(-ri(20), 8 + ri(10), ri(60)),
      userName: pick(['陈立群', '吴敏', '许文强', '陈志远']),
      table: pick(['t_hazard_source', 't_inspection', 't_personnel', 't_equipment']),
      bizCode: pick(['WXYGC0007', 'JCYG2026120103', 'RYCS0002', 'TZ0031']),
      field: f[0], oldValue: f[1], newValue: f[2],
      channel: pick(['页面操作', '批量导入', '接口同步', '定时任务'])
    };
  });

  GEN.integrationSource = () => [
    ['建设发展公司（永地）项管', '拉取主数据', '项目主数据、人员主数据', '已接入', '陈志远'],
    ['城服公司（人居）四格平台', '接收推送', '人员、隐患、检查单', '已接入', '张丽'],
    ['运管公司（地丰）公寓系统', '接收推送', '人员、隐患、特种设备', '联调中', '吴敏'],
    ['生态发展公司（集众）储备地 APP', '接收推送', '储备地危险源、巡查记录', '联调中', '郑海']
  ].map((x, i) => ({
    srcCode: 'SRC' + pad(i + 1, 2), srcName: x[0], mode: x[1], bizScope: x[2],
    authMode: 'OAuth 2.0 + 白名单 + 接口级权限',
    lastSync: i < 2 ? dtOf(0, 9, 5 + i * 7) : dtOf(-ri(3), 16, 20),
    todayCount: i < 2 ? 120 + ri(600) : 0, failCount: i < 2 ? ri(6) : ri(20),
    status: x[3], owner: x[4]
  }));

  GEN.stagingRecord = () => Array.from({ length: 30 }, (_, i) => {
    const src = pick(['人居四格平台', '地丰公寓系统', '集众储备地 APP', '永地项管']);
    return {
      stgCode: 'STG' + pad(i + 1, 4), srcName: src,
      bizType: pick(['项目', '人员']), bizCode: pick(['XM-003', 'RYCS0002', 'XM-006', 'JCYG20261201']),
      receivedTime: dtOf(-ri(3), 8 + ri(10), ri(60)),
      diffFields: pick(['person_level（C类→B类）、projects（新增 XM-006）', '无差异', 'project_type（经营场所→储备地）']),
      status: pick(['待核对', '待核对', '已入库', '已入库', '已驳回']),
      payload: '{"source":"' + src + '","op":"upsert","ts":"2026-12-30T09:12:33"}'
    };
  });

  GEN.migrationBatch = () => [
    ['人员档案', '已完成', 1286], ['危险源档案', '已完成', 412], ['检查单与隐患明细', '双轨对账', 3204],
    ['履职记录', '清洗导入', 5612], ['巡更部署与任务', '试导入', 1180], ['应急资源台账', '已完成', 268],
    ['特种设备', '全量导出', 96], ['知识库附件', '进行中', 154]
  ].map((x, i) => ({
    batchCode: 'QY' + pad(i + 1, 2), dataType: x[0], stage: x[1], recordCount: x[2],
    successCount: x[1] === '全量导出' ? 0 : x[2] - ri(40), failCount: x[1] === '全量导出' ? 0 : ri(40),
    status: x[1] === '已完成' ? '已完成' : (i % 4 === 3 ? '有异常' : '进行中'),
    operator: nameOf(), createdAt: dtOf(-(10 + i * 4), 10, 0),
    remark: x[1] === '双轨对账' ? '未闭环隐患按原状态接续，差异 12 条待人工确认' : '按字段对照表清洗'
  }));

  GEN.aiTask = () => Array.from({ length: 24 }, (_, i) => {
    const type = pick(enumOf('aiType').map(x => x[0]));
    return {
      aiCode: 'AI' + pad(i + 1, 4), aiType: type,
      inputSummary: type === '危险源OCR识别' ? '上传《危险源辨识评价表》扫描件 3 页' : type === '隐患整改建议' ? '隐患描述：临边防护缺失 3 处' : '检索：有限空间作业前气体检测要求',
      output: type === '危险源OCR识别' ? '识别出 12 条危险源，初判风险等级：一级 1 条、二级 3 条、三级 8 条' : type === '隐患整改建议' ? '建议加装定型化防护栏杆并挂设安全网，验收合格后恢复作业（AI建议）' : '引用《有限空间作业安全管理规定》第 4.2 条：作业前 30 分钟内检测，检测结果记录留存',
      confirmStatus: pick(['初稿待确认', '已确认', '已确认', '已废弃']),
      userName: nameOf(), createdAt: dtOf(-ri(20), 9 + ri(8), ri(60))
    };
  });

  GEN.tag = () => ['重点部位', '季节检查', '上级检查', '危大工程', '消防', '临时用电', '夜间施工', '复工检查'].map((t, i) => ({
    tagCode: 'TAG' + pad(i + 1, 2), tagName: t, color: i % 2 ? '有效' : '无效', owner: '本人', useCount: ri(40)
  }));

  /* ---------- 现网核对后补充：施工安全日志 / 创城检查 / 人员信用 / 危险源监测 / 教育培训 / 系统配置 ---------- */
  GEN.safetyLog = () => {
    const rows = [];
    for (let i = 0; i < 72; i++) {
      const org = pick(companyOrgs); const proj = pick(projectsOf(org));
      rows.push({
        logCode: 'RZ' + org + pad(i + 1, 4),
        logTitle: proj.name + ' 施工安全日志（' + dateOf(-ri(30)) + '）',
        orgCode: org, projectCode: proj.code, personName: nameOf(), personPost: pick(['项目安全员', '施工员', '项目负责人', '安全总监']),
        logDate: dateOf(-ri(30)),
        workContent: pick(['3#楼 5 层剪力墙钢筋绑扎、模板支设；塔吊 2 台正常作业。', '地下室顶板防水施工，材料吊装 6 车次。', '室外管网开挖（深 2.4m），采用放坡开挖并设临边防护。', '外墙涂料施工，吊篮 4 台验收合格后使用。']),
        riskControl: pick(['临边防护、洞口盖板、临时用电箱全部检查合格。', '动火作业已审批，看火人在岗，灭火器 2 只配置到位。', '基坑监测数据正常，边坡无裂缝。', '有限空间作业前气体检测合格，监护人全程在岗。']),
        problems: i % 4 === 0 ? '三层东侧临边防护缺失 3 处；1 名作业人员未系安全带。' : '',
        measures: i % 4 === 0 ? '现场立即补齐防护并交底，当日复查合格；已转隐患检查单。' : '无',
        photos: i % 3 === 0 ? '3 张' : '0 张',
        status: pick(['已提交', '已提交', '已审阅', '已审阅', '草稿', '已退回']),
        createdAt: dtOf(-ri(30), 17, 30)
      });
    }
    return rows;
  };

  GEN.civCheck = () => {
    const rows = [];
    const stPool = ['正常', '待审批', '待整改', '待整改审核', '待复核', '已归档', '审批驳回', '审核驳回'];
    for (let i = 0; i < 48; i++) {
      const org = pick(companyOrgs); const proj = pick(projectsOf(org));
      const abnormal = i % 3 !== 0;
      const st = abnormal ? stPool[i % stPool.length] : '正常';
      rows.push({
        civCode: 'CC' + org + pad(i + 1, 4),
        title: pick(['创文明城市实地检查', '创城点位专项排查', '文明施工与环境卫生检查', '创城迎检自查']) + '（' + dateOf(-ri(40)) + '）',
        orgCode: org, projectCode: proj.code,
        unit: pick(['项目部', '物业服务处', '养护班组', '第三方施工单位']),
        unitLeader: nameOf(),
        matterType: '隐患排查治理',
        checkDate: dtOf(-ri(40), 9, 20),
        location: proj.name + '·' + pick(['东门', '主楼 1F', '围挡外侧', '材料堆场']),
        checker: nameOf(), checkStatus: abnormal ? '存在隐患' : '正常',
        problemCount: abnormal ? 1 + ri(3) : 0,
        problems: abnormal ? pick(['围挡公益广告破损 2 处；材料堆放占用盲道。', '生活区垃圾未分类，垃圾桶破损。', '施工便道积尘，未落实洒水降尘。']) : '',
        flowStatus: st,
        overdue: abnormal && i % 7 === 0 ? '是' : '否',
        advice: abnormal ? '限期 3 日内整改并上传整改照片，创城审核人复核。' : '现场符合要求，无需整改。',
        reviewer: nameOf(), ccUsers: nameOf(),
        deadline: dateOf(-ri(40) + 7)
      });
    }
    return rows;
  };

  GEN.creditRecord = () => {
    const rows = [];
    const P = GEN_people_cache();
    for (let i = 0; i < 32; i++) {
      const p = pick(P);
      const score = 1 + ri(12);
      rows.push({
        creditCode: 'XY' + pad(i + 1, 4),
        personName: p.name, personIdcard: p.idcard, orgCode: p.orgCode,
        projectCode: (p.projects && p.projects[0]) || '',
        scene: pick(['未按规定佩戴安全帽', '擅自拆除临边防护', '未参加班前安全教育', '违规动火作业', '酒后进入施工现场', '擅自使用非标配电箱']),
        score, level: score <= 3 ? '轻微' : score <= 6 ? '一般' : '严重',
        occurDate: dateOf(-ri(60)),
        status: pick(['待审核', '待审批', '审批通过', '已归档', '审核驳回', '审批驳回']),
        approveTime: i % 3 === 0 ? dtOf(-ri(20), 15, 10) : '',
        remark: i % 4 === 0 ? '累计扣分达 12 分，转离场处理流程' : ''
      });
    }
    return rows;
  };

  GEN.monitorDevice = () => {
    const rows = [];
    for (let i = 0; i < 20; i++) {
      const org = pick(companyOrgs); const proj = pick(projectsOf(org));
      const type = pick(enumOf('monitorType').map(x => x[0]));
      rows.push({
        monitorCode: 'JK' + pad(i + 1, 3),
        monitorName: proj.name + '·' + type,
        projectCode: proj.code,
        hazardName: pick(['深基坑（A3-1）', '高支模体系', '塔式起重机', '有限空间（污水井）', '配电房']),
        monitorType: type, pitType: type === '基坑监测' ? pick(['放坡开挖', '排桩支护', '土钉墙']) : '',
        deviceNo: 'DEV-' + pad(2000 + i, 4),
        installSite: pick(['基坑东侧', '3#楼 3F', '塔吊标准节', '污水井口', '总配电房']),
        pushUsers: nameOf() + '、' + nameOf(),
        pushMode: pick(['站内消息', '站内消息+短信']),
        alarmInterval: pick([5, 10, 15, 30, 60]),
        enabled: i % 9 === 0 ? '停用' : '启用',
        remark: i % 5 === 0 ? '接入集团监测平台，数据 5 分钟一次' : ''
      });
    }
    return rows;
  };

  GEN.monitorParam = () => {
    const rows = [];
    const devs = GEN.monitorDevice();
    const params = [['水平位移', 'mm', 30, 40], ['竖向位移', 'mm', 20, 30], ['支撑轴力', 'kN', 800, 1000], ['地下水位', 'm', 2, 3], ['气体浓度', '%LEL', 10, 20], ['风速', 'm/s', 10.8, 13.8]];
    devs.forEach((d, di) => {
      const n = 1 + (di % 3);
      for (let k = 0; k < n; k++) {
        const p = params[(di + k) % params.length];
        rows.push({
          paramCode: 'CS' + pad(rows.length + 1, 4),
          monitorName: d.monitorName, paramName: p[0], unit: p[1],
          warnUp: p[2], warnDown: 0, alarmUp: p[3],
          alarmLevel: pick(['一级', '二级', '二级', '三级']),
          freqMin: pick([5, 10, 15, 30]), enabled: '启用'
        });
      }
    });
    return rows;
  };

  GEN.monitorAlarm = () => Array.from({ length: 42 }, (_, i) => {
    const d = pick(GEN.monitorDevice());
    const th = pick([30, 40, 800, 1000, 10, 20]);
    const val = th + 1 + ri(20);
    return {
      alarmCode: 'AL' + pad(i + 1, 4),
      monitorName: d.monitorName, projectCode: d.projectCode, monitorType: d.monitorType,
      level: pick(['一级', '二级', '二级', '三级', '三级']),
      alarmValue: val, threshold: th, alarmTime: dtOf(-ri(10), ri(24), ri(60)),
      status: pick(['未处理', '未处理', '处理中', '已处理', '已处理', '已忽略']),
      handler: i % 3 === 0 ? '' : nameOf(),
      handleTime: i % 3 === 0 ? '' : dtOf(-ri(5), 14, 20),
      handleOpinion: i % 3 === 0 ? '' : pick(['已现场复核，数据受施工扰动影响，已复测恢复正常。', '已停止相关作业并加固，监测数据回落至阈值内。', '误报：传感器漂移，已校准并更换。'])
    };
  });

  GEN.eduMaterial = () => Array.from({ length: 28 }, (_, i) => ({
    eduCode: 'JY' + pad(i + 1, 3),
    title: pick(['有限空间作业安全要点', '高处作业防护标准化做法', '动火作业审批与看火人职责', '汛期施工安全注意事项', '新员工三级安全教育课件', '创城期间文明施工要求']),
    category: pick(['安全教育', '安全教育', '新闻']),
    tags: pick(['安全交底', '培训资料', '制度文件', '应急演练']),
    cover: '封面 ' + (i + 1),
    content: '内容详情：包含作业前准备、过程管控、应急处置三部分，附典型事故案例与检查清单。',
    views: 30 + ri(900), sort: 1 + i, status: pick(['已发布', '已发布', '已发布', '草稿', '已下架']),
    author: nameOf(), createdAt: dtOf(-ri(60), 10, 0)
  }));

  GEN.trainRecord = () => {
    const rows = [];
    for (let i = 0; i < 36; i++) {
      const org = pick(companyOrgs); const proj = pick(projectsOf(org));
      const status = pick(['已完成', '已完成', '进行中', '待开始', '缺席']);
      rows.push({
        trainCode: 'PX' + pad(i + 1, 4),
        topic: pick(['高处作业安全培训', '有限空间应急演练', '新进场人员三级教育', '动火作业专项培训', '汛期防汛应急演练', '安全技术交底']),
        trainType: pick(enumOf('trainType').map(x => x[0])),
        orgCode: org, projectCode: proj.code, trainer: nameOf(),
        trainDate: dateOf(-ri(60)), hours: pick([0.5, 1, 1.5, 2, 4]),
        trainees: 5 + ri(60),
        score: status === '已完成' ? 60 + ri(40) : 0,
        status, photos: status === '已完成' ? '2 张' : '0 张'
      });
    }
    return rows;
  };

  GEN.identityDef = () => [
    ['主要负责人', '四类人员', '是'], ['分管安全负责人', '四类人员', '是'], ['安全管理人员', '四类人员', '是'],
    ['项目负责人', '四类人员', '是'], ['专职安全员', '四类人员', '是'], ['特种作业人员', '一线人员', '否'],
    ['一般作业人员', '一线人员', '否'], ['班组长', '一线人员', '是']
  ].map((x, i) => ({
    identityCode: 'SF' + pad(i + 1, 2), identityName: x[0], personType: x[1], needDuty: x[2],
    sort: i + 1, status: '启用', remark: x[2] === '是' ? '须在履职配置中配规则' : ''
  }));

  GEN.pdaVersion = () => [
    ['2.4.0', 'PDA 安全巡检（安卓）', '已发布', '新增隐患拍照 OCR 与离线暂存'], ['2.3.2', 'PDA 安全巡检（安卓）', '已发布', '修复巡更计时异常'],
    ['2.3.0', 'PDA 安全巡检（安卓）', '已下架', '接入有限空间作业准入'], ['1.9.5', '小程序端', '已发布', '新增人员信用查询'],
    ['1.9.0', '小程序端', '已发布', '首页驾驶舱改版'], ['2.5.0', 'PDA 安全巡检（安卓）', '草稿', '计划支持蓝牙气体检测仪直连']
  ].map((x, i) => ({
    versionCode: 'PDA' + pad(i + 1, 3), versionNo: x[0], versionName: x[1], terminal: x[0].indexOf('1.') === 0 ? '否' : '是',
    size: (12 + i * 1.6).toFixed(1) + ' MB', changelog: x[3], publishTime: dtOf(-(10 + i * 20), 10, 0),
    downloads: 120 + ri(900), status: x[2], url: 'https://example.com/pda/' + x[0] + '.apk'
  }));

  GEN.kbCategory = () => [
    ['制度文件', '安全生产管理制度'], ['制度文件', '操作规程'], ['应急预案', '综合应急预案'], ['应急预案', '专项应急预案'],
    ['培训资料', '安全教育培训课件'], ['培训视频', '事故警示教育片'], ['操作指引', '系统操作手册'], ['操作指引', '移动端使用指引']
  ].map((x, i) => ({
    catCode: 'KC' + pad(i + 1, 3), catName: x[1], parentName: x[0], kbType: x[0],
    sort: i + 1, kbCount: 3 + ri(30), status: i === 7 ? '停用' : '启用', remark: ''
  }));


  /* ---------- 生成依赖缓存（避免重复生成） ---------- */
  const cache = {};
  function GEN_people_cache() { if (!cache.people) cache.people = GEN.personnel(); return cache.people; }
  function GEN_inspection_cache() { if (!cache.inspection) cache.inspection = GEN.inspection(); return cache.inspection; }

  /* =========================== Store =========================== */
  const LS_KEY = 'gsp_proto_v1';
  const ORDER = ['org', 'project', 'role', 'user', 'personnel', 'dutyRule', 'dutyRecord', 'hazardSource', 'inspection', 'inspectionHazard',
    'patrolDeploy', 'patrolTask', 'deployTask', 'party', 'emergencySite', 'emergencyForce', 'emergencyDevice', 'emergencyGoods',
    'smallProject', 'equipment', 'incident', 'knowledge', 'news', 'manual', 'approvalOrder', 'message', 'msgTemplate', 'remindRule',
    'personCategory', 'hazardCategory', 'externalOrg', 'jobType', 'processPerson', 'dataPerm',
    'loginLog', 'opLog', 'errLog', 'dataChangeLog', 'integrationSource', 'stagingRecord', 'migrationBatch', 'aiTask', 'tag',
    'safetyLog', 'civCheck', 'creditRecord', 'monitorDevice', 'monitorParam', 'monitorAlarm',
    'eduMaterial', 'trainRecord', 'identityDef', 'pdaVersion', 'kbCategory'];

  const STORE = {
    data: {},
    listeners: [],
    init() {
      rnd = mulberry32(20261230);
      cache.people = null; cache.inspection = null;
      const saved = this._load();
      if (saved) { this.data = saved; return; }
      this.data = {};
      ORDER.forEach(k => { this.data[k] = GEN[k] ? GEN[k]() : []; });
      // 兜底：补齐未生成实体
      Object.keys(ENTITIES).forEach(k => { if (!this.data[k]) this.data[k] = []; });
      this.persist();
    },
    reset() {
      try { localStorage.removeItem(LS_KEY); } catch (e) { }
      this.init();
      this.emit();
    },
    _load() {
      try {
        const raw = localStorage.getItem(LS_KEY);
        if (!raw) return null;
        const o = JSON.parse(raw);
        if (!o.__v || o.__v !== 5) return null;
        delete o.__v;
        return o;
      } catch (e) { return null; }
    },
    persist() {
      try {
        const o = Object.assign({}, this.data, { __v: 5 });
        localStorage.setItem(LS_KEY, JSON.stringify(o));
      } catch (e) { /* 超限时退化为内存模式，不影响演示 */ }
    },
    emit() { this.listeners.forEach(fn => { try { fn(); } catch (e) { } }); },
    on(fn) { this.listeners.push(fn); },

    all(ent) { return this.data[ent] || []; },
    keyOf(ent) { return (ENTITIES[ent] || {}).key || 'id'; },
    find(ent, key) { const k = this.keyOf(ent); return this.all(ent).find(r => r[k] === key); },
    insert(ent, row) {
      const k = this.keyOf(ent);
      if (!row[k]) row[k] = 'NEW' + Date.now();
      this.data[ent] = [row].concat(this.all(ent));
      this.persist(); this.emit(); return row;
    },
    update(ent, key, patch) {
      const k = this.keyOf(ent);
      const row = this.all(ent).find(r => r[k] === key);
      if (row) { Object.assign(row, patch); this.persist(); this.emit(); }
      return row;
    },
    remove(ent, key) {
      const k = this.keyOf(ent);
      this.data[ent] = this.all(ent).filter(r => r[k] !== key);
      this.persist(); this.emit();
    },

    /* 通用查询：筛选 + 关键词 + 排序 + 分页 */
    query(ent, opt) {
      opt = opt || {};
      let rows = this.all(ent).slice();
      const f = opt.filters || {};
      Object.keys(f).forEach(k => {
        const v = f[k];
        if (v === '' || v == null || v === '全部') return;
        if (Array.isArray(v)) { if (!v.length) return; rows = rows.filter(r => v.includes(r[k])); }
        else if (k.indexOf('__') === 0) { /* 预留：区间筛选 */ }
        else rows = rows.filter(r => String(r[k] == null ? '' : r[k]).indexOf(v) >= 0);
      });
      if (opt.keyword) {
        const kw = String(opt.keyword).trim().toLowerCase();
        if (kw) {
          const fields = opt.searchFields || (ENTITIES[ent] ? ENTITIES[ent].fields.map(x => x[0]) : Object.keys(rows[0] || {}));
          rows = rows.filter(r => fields.some(k => String(r[k] == null ? '' : r[k]).toLowerCase().indexOf(kw) >= 0));
        }
      }
      if (opt.predicate) rows = rows.filter(opt.predicate);
      const sort = opt.sort;
      if (sort && sort.k) {
        const dir = sort.dir === 'desc' ? -1 : 1;
        rows.sort((a, b) => {
          const va = a[sort.k], vb = b[sort.k];
          if (va == null) return 1; if (vb == null) return -1;
          if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * dir;
          return String(va).localeCompare(String(vb), 'zh') * dir;
        });
      }
      const total = rows.length;
      const size = opt.size || 10;
      const page = opt.page || 1;
      return { rows: rows.slice((page - 1) * size, page * size), total, all: rows, page, size };
    },

    /* 便捷统计 */
    count(ent, predicate) { return this.all(ent).filter(predicate || (() => true)).length; },
    sum(ent, field, predicate) { return this.all(ent).filter(predicate || (() => true)).reduce((s, r) => s + (Number(r[field]) || 0), 0); },
    groupCount(ent, field, predicate) {
      const m = {};
      this.all(ent).filter(predicate || (() => true)).forEach(r => { const k = r[field] || '—'; m[k] = (m[k] || 0) + 1; });
      return m;
    },
    nextCode(ent, prefix, len) {
      const k = this.keyOf(ent);
      const n = this.all(ent).length + 1;
      return prefix + String(n).padStart(len || 4, '0');
    }
  };

  global.STORE = STORE;
  global.UTIL = { dstr, dtstr, dateOf, dtOf, pick, ri, pad, nameOf, phoneOf, orgName, projectName, projectsOf, lockFor, idcardOf,
    companyOrgs, allOrgCodes, DUTY_MATTERS, NOW };
  /* 全局别名：各页面脚本直接使用（orgName / projectName 等） */
  global.orgName = orgName; global.projectName = projectName; global.projectsOf = projectsOf;
  global.nameOf = nameOf; global.phoneOf = phoneOf; global.lockFor = lockFor; global.idcardOf = idcardOf;
  global.dateOf = dateOf; global.dtOf = dtOf; global.pick = pick; global.ri = ri; global.pad = pad;
})(window);
