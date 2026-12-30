(() => {
  'use strict';
  const script=document.currentScript;
  const base=new URL('./',script.src);
  const key='hivemate-demo-access:4187-20261210-01:20261230-01:'+base.pathname;
  const lifetime=8*60*60*1000;
  const salt="c80d573d41fa017ff65045ae41d959b0409da93efe609f60",expected="baba83eadfa4235fbbc906df60a8824ed0396f37a335ff2fdc72ffda0b914268";
  const loginURL=new URL('access.html',base);
  const isLogin=location.pathname===loginURL.pathname;
  const now=Date.now();
  let unlocked=false;
  try {const issued=Number(sessionStorage.getItem(key));unlocked=issued>0&&now>=issued&&now-issued<lifetime;}catch{}
  function nextURL(){
    const value=new URL(location.href).searchParams.get('next')||base.href;
    try {const target=new URL(value,base);if(target.origin===base.origin&&target.pathname.startsWith(base.pathname)&&target.pathname!==loginURL.pathname)return target.href;}catch{}
    return base.href;
  }
  if(!isLogin){
    if(!unlocked){
      document.documentElement.style.visibility='hidden';
      loginURL.searchParams.set('next',location.pathname+location.search+location.hash);
      window.stop();location.replace(loginURL.href);return;
    }
    if(window.top===window.self){
      document.addEventListener('DOMContentLoaded',()=>{
        const button=document.createElement('button');button.type='button';button.textContent='退出演示';button.className='hm-demo-exit';
        const style=document.createElement('style');style.textContent='.hm-demo-exit{position:fixed;right:16px;bottom:16px;z-index:2147483000;min-height:44px;padding:0 16px;border:1px solid #d7e1ef;border-radius:24px;background:#fff;color:#344761;font:14px/1.4 system-ui,sans-serif;cursor:pointer;box-shadow:0 3px 14px #173a6820}.hm-demo-exit:focus-visible{outline:3px solid #1d4ed8;outline-offset:3px}@media(max-width:600px){.hm-demo-exit{top:12px;bottom:auto;right:12px;min-height:40px;font-size:13px}}';
        button.addEventListener('click',()=>{try{sessionStorage.removeItem(key);}catch{}location.replace(loginURL.href);});
        document.head.append(style);document.body.append(button);
      },{once:true});
    }
    return;
  }
  if(unlocked){location.replace(nextURL());return;}
  document.addEventListener('DOMContentLoaded',()=>{
    const form=document.querySelector('form'),input=document.querySelector('#password'),error=document.querySelector('#error'),submit=document.querySelector('#submit'),toggle=document.querySelector('#toggle');
    toggle.addEventListener('click',()=>{const show=input.type==='password';input.type=show?'text':'password';toggle.textContent=show?'隐藏密码':'显示密码';toggle.setAttribute('aria-pressed',String(show));});
    input.addEventListener('input',()=>{input.removeAttribute('aria-invalid');error.textContent='';});
    form.addEventListener('submit',async event=>{
      event.preventDefault();error.textContent='';submit.disabled=true;submit.textContent='正在验证…';
      try {
        const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(salt+':'+input.value));
        const actual=Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('');
        if(actual!==expected){input.setAttribute('aria-invalid','true');error.textContent='密码不正确，请重试。';input.focus();input.select();return;}
        try {sessionStorage.setItem(key,String(Date.now()));if(!sessionStorage.getItem(key))throw Error();}
        catch {error.textContent='当前浏览器无法保存访问状态，请允许网站存储后重试。';return;}
        location.replace(nextURL());
      } catch {error.textContent='暂时无法验证密码，请刷新页面重试。';}
      finally {submit.disabled=false;submit.textContent='进入演示';}
    });
    input.focus();
  },{once:true});
})();
