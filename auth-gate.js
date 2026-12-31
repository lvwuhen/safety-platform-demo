/* 简易访问门禁：所有页面引入本文件（在业务脚本之前），密码取自 config.js
   说明：纯前端门禁只能防误入，不具备技术级防护；对外长期使用请叠加平台级访问控制。 */
(function () {
  'use strict';
  var CFG = window.PROTOTYPE_CONFIG || { password: 'ziyuan2026', storageKey: 'gsp_gate_ok_v1' };
  var KEY = CFG.storageKey || 'gsp_gate_ok_v1';

  function passed() {
    try { return sessionStorage.getItem(KEY) === '1'; } catch (e) { return false; }
  }

  function css() {
    var s = document.createElement('style');
    s.textContent = [
      '#gsp-gate{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;',
      'background:linear-gradient(180deg,#F6FBF2 0%,#F2F8FD 55%,#FFFFFF 100%);',
      'font-family:"PingFang SC","Microsoft YaHei",system-ui,sans-serif;}',
      '#gsp-gate .card{width:380px;max-width:90vw;background:#fff;border:1px solid #E5EAF0;border-radius:14px;',
      'box-shadow:0 20px 60px rgba(28,45,64,.14);padding:26px 26px 22px;text-align:left;}',
      '#gsp-gate img{height:34px;margin-bottom:14px;}',
      '#gsp-gate h1{font-size:17px;margin:0 0 4px;color:#242A31;letter-spacing:.2px;}',
      '#gsp-gate p.sub{font-size:12px;color:#8B95A3;margin:0 0 18px;line-height:1.7;}',
      '#gsp-gate label{font-size:12px;color:#5A6673;display:block;margin-bottom:5px;}',
      '#gsp-gate input{width:100%;box-sizing:border-box;border:1px solid #E5EAF0;border-radius:8px;padding:9px 11px;',
      'font-size:13px;outline:none;transition:.15s;}',
      '#gsp-gate input:focus{border-color:#1D7ABF;box-shadow:0 0 0 3px rgba(29,122,191,.12);}',
      '#gsp-gate button{width:100%;margin-top:14px;border:none;border-radius:9px;padding:10px;font-size:13.5px;',
      'font-weight:600;color:#fff;cursor:pointer;background:linear-gradient(135deg,#4C9A38,#3596D2);}',
      '#gsp-gate button:hover{filter:brightness(1.04);}',
      '#gsp-gate .err{color:#D64545;font-size:12px;margin-top:9px;min-height:16px;}',
      '#gsp-gate .foot{font-size:11px;color:#8B95A3;margin-top:16px;line-height:1.7;border-top:1px solid #EFF3F7;padding-top:10px;}',
      '#gsp-gate .bar{height:3px;width:100%;border-radius:2px;background:linear-gradient(90deg,#8AC43E,#3596D2);margin-bottom:16px;}',
      'body.gsp-locked{overflow:hidden;}'
    ].join('');
    document.head.appendChild(s);
  }

  function show() {
    css();
    document.body.classList.add('gsp-locked');
    var box = document.createElement('div');
    box.id = 'gsp-gate';
    box.innerHTML = '<div class="card">' +
      '<img src="' + (CFG.logo || (location.pathname.indexOf('/pages/') >= 0 ? '../img/logo-full.png' : 'img/logo-full.png')) + '" alt="' + (CFG.org || '') + '" />' +
      '<div class="bar"></div>' +
      '<h1>' + (CFG.title || '原型访问') + '</h1>' +
      '<p class="sub">' + (CFG.subtitle || '') + '<br>' + (CFG.tip || '') + '</p>' +
      '<label>访问密码</label>' +
      '<input id="gsp-pwd" type="password" placeholder="请输入访问密码" autocomplete="current-password" />' +
      '<button id="gsp-go">进入原型</button>' +
      '<div class="err" id="gsp-err"></div>' +
      '<div class="foot">' + (CFG.org || '') + ' · ' + (CFG.version || '') + '<br>如需正式访问权限，请联系集团安办。</div>' +
      '</div>';
    document.body.appendChild(box);
    var input = box.querySelector('#gsp-pwd');
    var err = box.querySelector('#gsp-err');
    function submit() {
      if (input.value === (CFG.accessPassword || CFG.password || '')) {
        try { sessionStorage.setItem(KEY, '1'); } catch (e) { }
        document.body.classList.remove('gsp-locked');
        box.remove();
      } else {
        err.textContent = '密码不正确，请重新输入';
        input.value = '';
        input.focus();
      }
    }
    box.querySelector('#gsp-go').addEventListener('click', submit);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') submit(); });
    setTimeout(function () { input.focus(); }, 60);
  }

  if (!passed()) {
    if (document.body) show();
    else document.addEventListener('DOMContentLoaded', show);
  }
})();
