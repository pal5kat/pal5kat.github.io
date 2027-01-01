
(function(){
  "use strict";

  /* ---------- 移动端导航折叠 ---------- */
  var navToggle = document.getElementById('navToggle');
  var mobileNav = document.getElementById('mobileNav');
  navToggle.addEventListener('click', function(){
    var open = mobileNav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    navToggle.textContent = open ? '✕' : '☰';
  });
  mobileNav.addEventListener('click', function(e){
    if(e.target.tagName === 'A'){
      mobileNav.classList.remove('open');
      navToggle.setAttribute('aria-expanded','false');
      navToggle.textContent = '☰';
    }
  });

  /* ---------- 导航当前项高亮 ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.site-nav a'));
  var sections = navLinks.map(function(a){
    var id = a.getAttribute('href').slice(1);
    return document.getElementById(id);
  }).filter(Boolean);

  function updateActive(){
    var pos = window.scrollY + 120;
    var currentId = '';
    sections.forEach(function(sec){
      if(sec.offsetTop <= pos) currentId = sec.id;
    });
    navLinks.forEach(function(a){
      if(a.getAttribute('href') === '#' + currentId){
        a.classList.add('active');
      } else {
        a.classList.remove('active');
      }
    });
  }
  window.addEventListener('scroll', updateActive, {passive:true});
  updateActive();

  /* ---------- Toast ---------- */
  var toast = document.getElementById('toast');
  var toastTimer = null;
  function showToast(msg){
    toast.textContent = msg;
    toast.classList.add('show');
    if(toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){
      toast.classList.remove('show');
    }, 2200);
  }

  /* ---------- 搜索与标签筛选 ---------- */
  var grid = document.getElementById('seriesGrid');
  var cards = Array.prototype.slice.call(grid.querySelectorAll('.card'));
  var searchInput = document.getElementById('searchInput');
  var searchBtn = document.getElementById('searchBtn');
  var tagBtns = Array.prototype.slice.call(document.querySelectorAll('.tag-btn'));
  var resultCount = document.getElementById('resultCount');
  var emptyTip = document.getElementById('emptyTip');
  var activeTag = '全部';

  function applyFilter(){
    var q = (searchInput.value || '').trim().toLowerCase();
    var visible = 0;
    cards.forEach(function(card){
      var title = card.getAttribute('data-title') || '';
      var tags = card.getAttribute('data-tags') || '';
      var text = (title + ' ' + tags + ' ' + card.textContent).toLowerCase();
      var matchQuery = !q || text.indexOf(q) !== -1;
      var matchTag = activeTag === '全部' || tags.indexOf(activeTag) !== -1;
      var show = matchQuery && matchTag;
      card.style.display = show ? '' : 'none';
      if(show) visible++;
    });
    resultCount.textContent = '共 ' + visible + ' 个系列作品';
    if(visible === 0){
      emptyTip.classList.add('show');
    } else {
      emptyTip.classList.remove('show');
    }
  }

  searchBtn.addEventListener('click', function(){
    applyFilter();
    showToast('已按关键词筛选系列作品');
  });
  searchInput.addEventListener('input', applyFilter);
  searchInput.addEventListener('keydown', function(e){
    if(e.key === 'Enter'){
      e.preventDefault();
      applyFilter();
    }
  });

  tagBtns.forEach(function(btn){
    btn.addEventListener('click', function(){
      tagBtns.forEach(function(b){ b.setAttribute('aria-pressed','false'); });
      btn.setAttribute('aria-pressed','true');
      activeTag = btn.getAttribute('data-tag');
      applyFilter();
    });
  });

  /* ---------- 点赞 ---------- */
  var likeBtn = document.getElementById('likeBtn');
  var likeNum = document.getElementById('likeNum');
  var liked = false;
  likeBtn.addEventListener('click', function(){
    liked = !liked;
    likeBtn.setAttribute('aria-pressed', liked ? 'true' : 'false');
    var n = parseInt(likeNum.textContent, 10);
    likeNum.textContent = liked ? (n + 1) : (n - 1);
    showToast(liked ? '感谢你的喜欢' : '已取消喜欢');
  });

  /* ---------- 收藏状态切换 ---------- */
  var favBtn = document.getElementById('favBtn');
  var faved = false;
  favBtn.addEventListener('click', function(){
    faved = !faved;
    favBtn.setAttribute('aria-pressed', faved ? 'true' : 'false');
    favBtn.textContent = faved ? '★ 已收藏' : '☆ 收藏本页';
    showToast(faved ? '已加入收藏' : '已取消收藏');
  });

  /* ---------- 复制链接 ---------- */
  var copyBtn = document.getElementById('copyBtn');
  copyBtn.addEventListener('click', function(){
    var url = window.location.href;
    function fallbackCopy(){
      var ta = document.createElement('textarea');
      ta.value = url;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      try{ document.execCommand('copy'); }catch(err){}
      document.body.removeChild(ta);
    }
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(url).then(function(){
        showToast('链接已复制到剪贴板');
      }).catch(function(){
        fallbackCopy();
        showToast('链接已复制到剪贴板');
      });
    } else {
      fallbackCopy();
      showToast('链接已复制到剪贴板');
    }
  });

  /* ---------- 分享提示 ---------- */
  var shareBtn = document.getElementById('shareBtn');
  shareBtn.addEventListener('click', function(){
    var data = {
      title: document.title,
      text: '蜜臂mv久久品牌官方网站',
      url: window.location.href
    };
    if(navigator.share){
      navigator.share(data).then(function(){
        showToast('分享已完成');
      }).catch(function(){});
    } else {
      showToast('可复制本页链接后分享给朋友');
    }
  });

  /* ---------- FAQ 展开折叠 ---------- */
  var faqBtns = Array.prototype.slice.call(document.querySelectorAll('.faq-q'));
  faqBtns.forEach(function(btn){
    btn.addEventListener('click', function(){
      var item = btn.closest('.faq-item');
      var open = item.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });

  /* ---------- 弹窗通用 ---------- */
  var modalMask = document.getElementById('modalMask');
  var modalTitle = document.getElementById('modalTitle');
  var modalBody = document.getElementById('modalBody');
  var modalConfirm = document.getElementById('modalConfirm');
  var modalClose = document.getElementById('modalClose');
  var lastFocus = null;

  function openModal(title, html, confirmText){
    lastFocus = document.activeElement;
    modalTitle.textContent = title;
    modalBody.innerHTML = html;
    modalConfirm.textContent = confirmText || '确定';
    modalMask.classList.add('show');
    modalConfirm.focus();
  }
  function closeModal(){
    modalMask.classList.remove('show');
    if(lastFocus && lastFocus.focus) lastFocus.focus();
  }
  modalClose.addEventListener('click', closeModal);
  modalMask.addEventListener('click', function(e){
    if(e.target === modalMask) closeModal();
  });
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && modalMask.classList.contains('show')) closeModal();
  });

  /* ---------- 作者信息弹窗 ---------- */
  document.getElementById('openAuthor').addEventListener('click', function(){
    openModal('作者与团队信息',
      '<p>蜜臂mv久久由影像编辑、摄影与后期整理三个环节组成的小团队维护。团队长期记录日常场景，偏好自然光与固定机位，重视现场环境声的保留。</p>' +
      '<p>团队成员的分工包括：题材确认与现场勘察、拍摄执行、后期调色与音轨整理、图文专栏撰写。</p>',
      '知道了');
  });

  /* ---------- 投稿入口弹窗 ---------- */
  document.getElementById('openSubmit').addEventListener('click', function(){
    openModal('投稿入口',
      '<div class="field"><label for="subName">称呼</label><input id="subName" type="text" placeholder="请输入你的称呼"></div>' +
      '<div class="field"><label for="subType">需求类型</label><select id="subType"><option>短片拍摄</option><option>图文专栏</option><option>系列合作</option><option>其他</option></select></div>' +
      '<div class="field"><label for="subDesc">具体描述</label><textarea id="subDesc" placeholder="请描述场景、期望时长与交付时间"></textarea></div>' +
      '<p class="form-tip" id="subTip">信息已记录，感谢你的提交。</p>',
      '提交');
    modalConfirm.onclick = function(){
      var name = document.getElementById('subName');
      var desc = document.getElementById('subDesc');
      var tip = document.getElementById('subTip');
      if(!name.value.trim() || !desc.value.trim()){
        showToast('请先填写称呼与具体描述');
        return;
      }
      tip.classList.add('show');
      showToast('投稿信息已记录');
      setTimeout(closeModal, 900);
    };
  });

  /* ---------- 反馈弹窗 ---------- */
  document.getElementById('openReport').addEventListener('click', function(){
    openModal('反馈与纠错',
      '<div class="field"><label for="fbType">反馈类型</label><select id="fbType"><option>内容有误</option><option>希望补充说明</option><option>页面显示问题</option><option>其他建议</option></select></div>' +
      '<div class="field"><label for="fbDesc">反馈内容</label><textarea id="fbDesc" placeholder="请具体描述问题所在的位置与情况"></textarea></div>' +
      '<p class="form-tip" id="fbTip">反馈已收到，我们会逐条核对。</p>',
      '提交反馈');
    modalConfirm.onclick = function(){
      var desc = document.getElementById('fbDesc');
      var tip = document.getElementById('fbTip');
      if(!desc.value.trim()){
        showToast('请填写反馈内容');
        return;
      }
      tip.classList.add('show');
      showToast('反馈已提交');
      setTimeout(closeModal, 900);
    };
  });

  /* ---------- 回到顶部 ---------- */
  var backTop = document.getElementById('backTop');
  function toggleBackTop(){
    if(window.scrollY > 420){
      backTop.classList.add('show');
    } else {
      backTop.classList.remove('show');
    }
  }
  window.addEventListener('scroll', toggleBackTop, {passive:true});
  toggleBackTop();
  backTop.addEventListener('click', function(){
    window.scrollTo({top:0, behavior:'smooth'});
  });

})();
