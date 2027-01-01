
(function(){
  "use strict";

  /* 移动端导航折叠 */
  var navToggle = document.getElementById('navToggle');
  var mainNav = document.getElementById('mainNav');
  navToggle.addEventListener('click', function(){
    var open = mainNav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  mainNav.addEventListener('click', function(e){
    if(e.target.tagName === 'A'){
      mainNav.classList.remove('open');
      navToggle.setAttribute('aria-expanded','false');
    }
  });

  /* Toast */
  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  function showToast(msg){
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ toastEl.classList.remove('show'); }, 2200);
  }

  /* 搜索与标签筛选 */
  var cards = Array.prototype.slice.call(document.querySelectorAll('#cardGrid .card'));
  var searchInput = document.getElementById('searchInput');
  var searchBtn = document.getElementById('searchBtn');
  var tagRow = document.getElementById('tagRow');
  var resultCount = document.getElementById('resultCount');
  var emptyNote = document.getElementById('emptyNote');
  var activeTag = 'all';

  function applyFilter(){
    var kw = searchInput.value.trim().toLowerCase();
    var shown = 0;
    cards.forEach(function(card){
      var title = (card.getAttribute('data-title') || '').toLowerCase();
      var tags = (card.getAttribute('data-tags') || '').toLowerCase();
      var region = (card.getAttribute('data-region') || '').toLowerCase();
      var matchKw = !kw || title.indexOf(kw) !== -1 || tags.indexOf(kw) !== -1 || region.indexOf(kw) !== -1;
      var matchTag = activeTag === 'all' || tags.indexOf(activeTag.toLowerCase()) !== -1;
      if(matchKw && matchTag){
        card.classList.remove('hidden');
        shown++;
      } else {
        card.classList.add('hidden');
      }
    });
    resultCount.textContent = shown;
    emptyNote.classList.toggle('show', shown === 0);
  }

  searchBtn.addEventListener('click', applyFilter);
  searchInput.addEventListener('input', applyFilter);
  searchInput.addEventListener('keydown', function(e){
    if(e.key === 'Enter'){ e.preventDefault(); applyFilter(); }
  });

  tagRow.addEventListener('click', function(e){
    var btn = e.target.closest('.tag');
    if(!btn) return;
    Array.prototype.forEach.call(tagRow.querySelectorAll('.tag'), function(t){
      t.classList.remove('active');
    });
    btn.classList.add('active');
    activeTag = btn.getAttribute('data-tag');
    applyFilter();
  });

  /* 点赞与收藏 */
  document.getElementById('cardGrid').addEventListener('click', function(e){
    var likeBtn = e.target.closest('.like-btn');
    if(likeBtn){
      var liked = likeBtn.classList.toggle('liked');
      var numSpan = likeBtn.querySelector('.num');
      var base = parseInt(likeBtn.getAttribute('data-likes'), 10);
      if(liked){
        numSpan.textContent = base + 1;
        likeBtn.firstChild.textContent = '👍 赞过 ';
        showToast('已为这部作品点赞');
      } else {
        numSpan.textContent = base;
        likeBtn.firstChild.textContent = '👍 点赞 ';
      }
      return;
    }
    var saveBtn = e.target.closest('.save-btn');
    if(saveBtn){
      var saved = saveBtn.classList.toggle('saved');
      saveBtn.textContent = saved ? '★ 已收藏' : '☆ 收藏';
      showToast(saved ? '已加入收藏，本浏览器内可保留状态' : '已取消收藏');
    }
  });

  /* FAQ 折叠 */
  document.querySelectorAll('.faq-item').forEach(function(item){
    var btn = item.querySelector('.faq-q');
    btn.addEventListener('click', function(){
      var open = item.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });

  /* 弹窗 */
  function openModal(id){
    var m = document.getElementById(id);
    m.classList.add('open');
    var focusable = m.querySelector('input, textarea, button');
    if(focusable) focusable.focus();
  }
  function closeModal(id){
    document.getElementById(id).classList.remove('open');
  }
  document.getElementById('openSubmit').addEventListener('click', function(){ openModal('submitModal'); });
  document.getElementById('openFeedback').addEventListener('click', function(){ openModal('feedbackModal'); });

  document.querySelectorAll('[data-close]').forEach(function(btn){
    btn.addEventListener('click', function(){ closeModal(btn.getAttribute('data-close')); });
  });
  document.querySelectorAll('.modal').forEach(function(m){
    m.addEventListener('click', function(e){
      if(e.target === m) m.classList.remove('open');
    });
  });
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape'){
      document.querySelectorAll('.modal.open').forEach(function(m){ m.classList.remove('open'); });
    }
  });

  document.getElementById('submitSend').addEventListener('click', function(){
    var name = document.getElementById('submitName').value.trim();
    if(!name){ showToast('请先填写片名'); return; }
    closeModal('submitModal');
    document.getElementById('submitName').value = '';
    document.getElementById('submitReason').value = '';
    showToast('投稿已记录，感谢推荐');
  });

  document.getElementById('feedbackSend').addEventListener('click', function(){
    var txt = document.getElementById('feedbackText').value.trim();
    if(!txt){ showToast('请描述需要修正的问题'); return; }
    closeModal('feedbackModal');
    document.getElementById('feedbackText').value = '';
    showToast('反馈已记录，我们会复核');
  });

  /* 复制链接 */
  document.getElementById('copyLink').addEventListener('click', function(){
    var url = window.location.href;
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(url).then(function(){
        showToast('页面链接已复制');
      }, function(){
        showToast('复制失败，请手动复制地址栏链接');
      });
    } else {
      var ta = document.createElement('textarea');
      ta.value = url;
      ta.setAttribute('readonly','');
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); showToast('页面链接已复制'); }
      catch(err){ showToast('复制失败，请手动复制地址栏链接'); }
      document.body.removeChild(ta);
    }
  });

  /* 回到顶部 */
  var toTop = document.getElementById('toTop');
  window.addEventListener('scroll', function(){
    if(window.pageYOffset > 320) toTop.classList.add('show');
    else toTop.classList.remove('show');
  }, {passive:true});
  toTop.addEventListener('click', function(){
    window.scrollTo({top:0, behavior:'smooth'});
  });

  /* 初始筛选状态 */
  applyFilter();
})();
