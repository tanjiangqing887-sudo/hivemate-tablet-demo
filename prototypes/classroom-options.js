import {questions,createState,answerFor,stats,sheetStats,publish,grow,collect,reopen} from './classroom-options-model.js';

const root=document.getElementById('app'), dialog=document.getElementById('overlay');
const states={A:createState('A'),B:createState('B'),C:createState('C')};
const info={
 A:{title:'逐题带班',scene:'讲授中穿插短互动',note:'题目始终在主位置；发题、看作答、收题和讲评在同一处完成。',tradeoff:'当前题与现场统计一眼可见；连续展示课件时，需要切回授课内容。'},
 B:{title:'课件伴随',scene:'边讲课件，边发起练习',note:'课件保持在主画面；练习从侧边发起，讲评结束直接回到课件。',tradeoff:'讲授连续性更好；检查多道题的统计，需要打开练习面板。'},
 C:{title:'整份练习巡视',scene:'自主练习、随堂小测',note:'一次发放三题；先看谁交齐，再按题找到共性错答，进入讲评。',tradeoff:'适合学生按自己的进度完成；教师逐题带做时，流程没有方案A直接。'}
};
let active=new URLSearchParams(location.search).get('plan')||'A';if(!states[active])active='A';
let restoreId='', panelContext=null, previousKey='', pendingCollect=false;
const positions=new Map();
const letters=['A','B','C','D'];
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const state=()=>states[active];
const btn=(text,action,kind='',extra='')=>`<button type="button" data-action="${action}" class="${kind}" ${extra}>${text}</button>`;
const label=round=>round.status==='ready'?'待发放':round.status==='review'?'已收题':round.paused?'已暂停':'作答中';
const badge=round=>`<span class="pill ${round.status==='answering'?'live':round.status==='review'?'done':''}">${label(round)}</span>`;
const studentName=i=>`学生${String(i+1).padStart(2,'0')}`;
function announce(text){document.getElementById('live-message').textContent=text;}

function optionsMarkup(index,reveal=false){return `<ul class="options">${questions[index].options.map((text,i)=>`<li class="${reveal&&questions[index].correct===i?'correct':''}"><b>${letters[i]}</b><span>${esc(text)}</span>${reveal&&questions[index].correct===i?'<small>正确选项</small>':''}</li>`).join('')}</ul>`;}
function versionControl(value,id='version-control',action='version'){return `<label class="version">统计版本<select id="${id}" data-action="${action}" aria-label="${action==='version'?'本题统计版本':'记录统计版本'}"><option value="first" ${value==='first'?'selected':''}>首次作答</option><option value="latest" ${value==='latest'?'selected':''}>最新作答（含订正）</option></select></label>`;}
function bars(s,index){const data=stats(s,index);return `<div class="distribution" aria-label="第${index+1}题选项分布">${data.counts.map((n,i)=>`<div class="bar-row ${i===questions[index].correct?'is-correct':''}" aria-label="${letters[i]}，${n}人，${data.n?Math.round(n/data.n*100):0}%${i===questions[index].correct?'，正确选项':''}"><b>${letters[i]}${i===questions[index].correct?' ✓':''}</b><span class="bar-track"><i style="width:${data.n?n/data.n*100:0}%"></i></span><span>${n}人</span><span>${data.n?Math.round(n/data.n*100):0}%</span></div>`).join('')}</div>`;}
function rail(s){return `<aside class="question-rail" aria-label="本课题目"><h3>本课题目 · 3题</h3>${questions.map((q,i)=>`<button class="question-choice" data-action="select" data-index="${i}" aria-current="${s.selected===i}"><span class="number-line"><strong>第${i+1}题</strong><small>${label(s.rounds[i])}</small></span><p>${esc(q.stem)}</p></button>`).join('')}</aside>`;}
function primaryAction(s){
 const r=s.rounds[s.selected];
 const other=s.rounds.findIndex((item,i)=>item.status==='answering'&&i!==s.selected);
 if(r.status==='ready'&&s.variant!=='C'&&other>=0)return btn(`回到作答中的第${other+1}题`,'return-active','primary','id="action-primary"');
 if(r.status==='ready')return btn(s.variant==='C'?'发放整份练习':'发给全班 · 30人','publish','primary','id="action-primary"');
 if(r.status==='answering')return btn(s.variant==='C'?'收卷并讲评':'收题并讲评','collect','primary','id="action-primary"');
 return btn('投屏讲评','project','primary','id="action-primary"');
}
function taskFooter(s){const r=s.rounds[s.selected];const secondary=s.variant==='B'?btn('回到课件','back-lesson','quiet'):s.variant==='C'?btn('返回练习概览','back-list','quiet'):btn(s.selected===2?'返回授课':'下一题','next','quiet');return `<footer class="task-footer"><small>${r.status==='ready'?'发放范围：五年级（2）班 · 30人':r.status==='answering'?'已有作答保留，未交不计为错误':'讲评结束后可继续授课'}</small><div class="actions">${r.status==='review'?secondary:btn('投屏题目','project','quiet','id="question-project"')}${primaryAction(s)}</div></footer>`;}
function questionPanel(s,footer=true){const index=s.selected,r=s.rounds[index];return `<section class="question-panel" aria-label="第${index+1}题原题"><div class="q-scroll"><div class="q-meta"><h2>第${index+1}题</h2>${badge(r)}<span>单选 · 1分</span></div><p class="stem">${esc(questions[index].stem)}</p>${optionsMarkup(index,r.status==='review')}${r.status==='review'?`<div class="answer-note"><strong>讲评要点</strong>${esc(questions[index].analysis)}</div>`:''}</div>${footer?taskFooter(s):''}</section>`;}
function insight(s){
 const index=s.selected,r=s.rounds[index],d=stats(s,index);
 if(r.status==='ready')return `<aside class="insight"><h3>本题现场</h3><div class="neutral-empty"><span class="symbol">◎</span><p>发题后在这里看作答进度<br>原题会一直保留在旁边</p></div><div class="helper-note">课堂记录用于回看结果；名单、点名和求助在课堂工具中处理。</div></aside>`;
 return `<aside class="insight" aria-label="第${index+1}题作答现场"><h3>${r.status==='review'?'本题讲评':'本题作答现场'}</h3><div class="progress-hero"><strong>${d.n}</strong><span>/ 30 人已交</span></div><div class="progress-track"><i style="width:${d.n/30*100}%"></i></div><p class="remaining">${d.missing}人未交 · 已判分${d.n}人${r.paused?' · 已暂停接收':''}</p>${r.status==='answering'?`<div class="minor-action">${btn(r.paused?'继续作答':'暂停作答','pause','quiet')}</div>`:''}${versionControl(s.version)}<div class="result-pair"><div><strong>${d.rate===null?'—':d.rate+'%'}</strong><span>本题正确率</span></div><div><strong>${d.wrong}<small> 人</small></strong><span>答错人数</span></div></div>${bars(s,index)}<p class="remaining">正确率仅按已判分作答计算</p>${btn('查看学生作答','students','wide','id="student-answer-button"')}${r.status==='review'?btn(s.variant==='C'?'重新开放整份练习':'重新开放本题','reopen','quiet wide'):''}</aside>`;
}
function slide(s){const titles=['从一组数据到两组数据','什么时候用复式折线统计图？','比较变化，再解释原因'];const page=s.page;return `<section class="slide" aria-label="演示课件"><div class="slide-top"><span>演示课件 · 体积与统计图</span><span>${page+7} / 12</span></div><h2>${titles[page]}</h2><p>${page===0?'先观察一组数据随时间的变化，再加入另一组进行比较。':page===1?'既要观察变化趋势，又要比较两组数据。':'找一找：哪一组变化更明显？哪一段最值得解释？'}</p><div class="slide-visual"><svg viewBox="0 0 620 215" role="img" aria-label="教学示意：两组数据随五个时间点变化，不代表真实班级学情"><path d="M55 25V175H575" fill="none" stroke="#cbd5e1" stroke-width="1.5"/><path d="M55 125H575M55 75H575" fill="none" stroke="#edf2f8"/><polyline points="65,150 185,125 305,112 425,68 550,45" fill="none" stroke="#3b82f6" stroke-width="3"/>${page>0?'<polyline points="65,165 185,145 305,85 425,110 550,70" fill="none" stroke="#8895a8" stroke-width="3"/>':''}${['第一年','第二年','第三年','第四年','第五年'].map((t,i)=>`<text x="${65+i*121}" y="201" text-anchor="middle" fill="#64748b" font-size="12">${t}</text>`).join('')}</svg></div><div class="slide-legend"><span><i></i>第一组（示意）</span>${page>0?'<span><i></i>第二组（示意）</span>':''}</div><div class="slide-footer"><small>讲授内容与练习保持各自进度</small><div class="pager">${btn('上一页','slide-prev','quiet',page===0?'disabled':'')}${btn('下一页','slide-next','quiet',page===2?'disabled':'')}</div></div></section>`;}
function lessonStrip(s){const r=s.rounds[s.selected],d=stats(s);return `<footer class="lesson-strip"><div><strong>${r.status==='ready'?'准备好后插入一道练习':`第${s.selected+1}题 · ${label(r)}`}</strong><p>${r.status==='ready'?'从本课题目选择，发给全班':`${d.n}/30人已交 · ${d.missing}人未交`}</p></div><div class="actions">${r.status==='ready'?btn('发起练习','picker','primary','id="action-primary"'):r.status==='answering'?btn('查看作答现场','live-panel','quiet')+primaryAction(s):btn('继续讲评','return-question','primary','id="action-primary"')+btn('选下一题','picker','quiet')}</div></footer>`;}
function variantB(s){if(s.screen==='question')return `<div class="workbench b-review">${questionPanel(s)}${insight(s)}</div>`;return `<div class="workbench lesson-work">${slide(s)}${lessonStrip(s)}</div>`;}
function variantA(s){if(s.screen==='lesson')return `<div class="workbench lesson-work">${slide(s)}<div class="lesson-strip"><div><strong>继续授课</strong><p>第${s.selected+1}题的作答与讲评状态已保留</p></div>${btn('回看本题','return-question','primary','id="action-primary"')}</div></div>`;return `<div class="workbench variant-a">${rail(s)}${questionPanel(s)}${insight(s)}</div>`;}
function variantC(s){
 if(s.screen==='question')return `<div class="workbench sheet-work"><div class="sheet-detail"><div class="return-row">${btn('← 返回练习概览','back-list','quiet','id="return-list"')}<span>本题与整份练习共用作答记录</span></div><div class="sheet-detail-grid">${questionPanel(s)}${insight(s)}</div></div></div>`;
 const ready=s.rounds.every(r=>r.status==='ready'),open=s.rounds.some(r=>r.status==='answering'),d=sheetStats(s);
 return `<div class="workbench sheet-work"><header class="sheet-heading"><div><h2>本次练习 · 3题</h2><p>学生按自己的顺序作答，教师按题巡视与讲评</p></div>${ready?'<span class="pill">待发放</span>':versionControl(s.version)}</header><div class="sheet-summary"><span><strong>${d.full}人</strong> 已交齐</span><span><strong>${d.partial}人</strong> 部分提交</span><span><strong>${d.empty}人</strong> 未开始</span></div><div class="sheet-table-wrap"><table class="sheet-table"><thead><tr><th>题目</th><th>已交</th><th>正确率</th><th>答错</th><th>操作</th></tr></thead><tbody>${questions.map((q,i)=>{const d=stats(s,i);return `<tr><td><strong>第${i+1}题</strong><p>${esc(q.stem)}</p></td><td data-label="已交" class="number">${d.n}/30</td><td data-label="正确率" class="number">${d.rate===null?'—':d.rate+'%'}</td><td data-label="答错" class="number">${d.n?d.wrong+'人':'—'}</td><td>${btn('查看本题','select','quiet',`data-index="${i}"`)}${s.rounds[i].status==='review'?btn('投屏讲评','project-row','link',`data-index="${i}"`):''}</td></tr>`;}).join('')}</tbody></table></div><footer class="sheet-bottom"><small>${ready?'一次发放本页3题 · 全班30人':open?'可先看单题结果；收卷后公开讲评':'已收卷 · 未交不计为答错'}</small><div class="actions">${ready?btn('发放整份练习 · 3题','publish','primary','id="action-primary"'):open?btn(s.rounds.filter(r=>r.status==='answering').every(r=>r.paused)?'继续整份练习':'暂停整份练习','pause','quiet')+btn('收卷并讲评','collect','primary','id="action-primary"'):btn('回看第'+(s.selected+1)+'题','return-question','primary','id="action-primary"')}</div></footer></div>`;
}
function render(focusId=''){
 const oldScroll=Array.from(root.querySelectorAll('.workbench,.q-scroll,.insight,.question-rail')).map(e=>[e.className,e.scrollTop]);
 if(previousKey)positions.set(previousKey,oldScroll);
 const s=state(),item=info[active],key=`${active}-${s.selected}-${s.screen}`;
 root.innerHTML=`<div class="comparison"><header class="compare-heading"><h1><span>HiveMate</span> / 课堂交互方案</h1><div><span class="pill">独立方案 · 30人示例数据</span><a href="/?teacher-workspace=1">现有原型 ↗</a></div></header><nav class="variant-tabs" role="tablist" aria-label="比较课堂交互方案">${Object.entries(info).map(([id,value])=>`<button class="variant-tab" role="tab" id="plan-${id}" aria-selected="${active===id}" aria-controls="product-panel" data-action="variant" data-plan="${id}"><span class="letter">${id}</span><span><strong>${value.title}${id==='A'?'<em>推荐先体验</em>':''}</strong><small>${value.scene}</small></span></button>`).join('')}</nav><div class="compare-note"><div><strong>${active} · </strong>${item.note}</div><details class="demo-controls"><summary>体验控制</summary><div><p>发题后载入预设作答；首次与订正后均为示例。所有操作只在本页演示，不改变现有课堂。</p>${btn('载入4份示例作答','grow','',`id="demo-grow" ${s.grown||!s.rounds.some(r=>r.status==='answering'&&!r.paused)?'disabled':''}`)}${btn('从头体验当前方案','reset','quiet','id="demo-reset"')}</div></details></div><section class="product" id="product-panel" role="tabpanel" aria-labelledby="plan-${active}"><header class="product-head"><div class="lesson-identity"><div class="brand" aria-hidden="true">⬡</div><div><strong>五年级（2）班 · 数学</strong><small>体积与统计图 <span aria-hidden="true">·</span> 上课中</small></div></div><nav class="product-nav" aria-label="功能分区">${btn('上课','classroom','', 'aria-current="page"')}${btn('课堂记录','records','', 'id="records-button"')}${btn('课堂工具<span class="badge">'+(2-s.handled.length)+'</span>','tools','', 'id="tools-button"')}</nav></header>${active==='A'?variantA(s):active==='B'?variantB(s):variantC(s)}<div class="mechanism"><span>课堂：当前题与操作</span><span>记录：结果与原答</span><span>工具：名单、点名、求助</span></div></section><p class="comparing-footer"><strong>适用取舍：</strong>${item.tradeoff}</p></div>`;
 for(const [cls,top] of positions.get(key)||[]){const el=Array.from(root.querySelectorAll('.workbench,.q-scroll,.insight,.question-rail')).find(e=>e.className===cls);if(el)el.scrollTop=top;}
 previousKey=key;
 if(focusId)document.getElementById(focusId)?.focus({preventScroll:true});
}

function showDialog(title,body,footer='',kind='',returnId=''){
 if(!dialog.open)restoreId=returnId||document.activeElement?.id||'action-primary';
 dialog.className=kind;
 dialog.innerHTML=`<header class="dialog-head"><div><h2 id="overlay-title">${title}</h2></div>${btn('×','close','close','aria-label="关闭面板，返回课堂"')}</header><div class="dialog-body">${body}</div>${footer?`<footer class="dialog-actions">${footer}</footer>`:''}`;
 if(!dialog.open)dialog.showModal();
 dialog.querySelector('button')?.focus();
}
function requestCollect(){
 const s=state(),d=stats(s),whole=active==='C',all=sheetStats(s);
 const missing=whole?all.partial+all.empty:d.missing;
 if(!missing){collect(s);render('action-primary');return;}
 pendingCollect=true;
 showDialog(whole?'收卷并进入讲评？':'收题并进入讲评？',`<p>${whole?`还有${all.partial}人未交齐、${all.empty}人未开始。`:`本题还有${d.missing}人未提交。`}收${whole?'卷':'题'}后停止接收作答，已有作答保留；未交不会计为答错。</p>`,btn('继续等待','close','quiet')+btn(whole?'确认收卷并讲评':'确认收题并讲评','confirm-collect','primary'),'','action-primary');
}
function showProjection(){
 const s=state(),index=s.selected,review=s.rounds[index].status==='review',d=stats(s,index);
 if(!dialog.open)restoreId=document.activeElement?.id||'action-primary';
 const summary=review?`<section><h3>全班作答统计</h3><div class="result-pair" style="margin-top:24px"><div><strong>${d.rate===null?'—':d.rate+'%'}</strong><span>正确率 · ${d.right}/${d.n}人答对</span></div><div><strong>${d.wrong}<small>人</small></strong><span>答错人数</span></div></div>${bars(s,index)}<p class="remaining">已交${d.n}/30人 · 未交${d.missing}人</p><p class="public-note">仅按已判分作答计算；未提交不计为答错。</p></section>`:'';
 dialog.className='public';
 dialog.innerHTML=`<header class="dialog-head"><div><h2 id="overlay-title">${review?'全班讲评':'原题展示'}</h2><p class="public-head-label">${review?(s.version==='first'?'首次作答':'最新作答（含订正）'):'作答结束前不显示答案与统计'} · 示例公开画面</p></div>${btn('结束投屏，返回课堂','close','','id="end-projection"')}</header><div class="public-main ${review?'':'only-question'}"><section><div class="q-meta"><h2>第${index+1}题</h2></div><p class="stem">${esc(questions[index].stem)}</p>${optionsMarkup(index,review)}</section>${summary}</div>`;
 if(!dialog.open)dialog.showModal();dialog.querySelector('button')?.focus();
}
function panelPrimary(s){return primaryAction(s).replace('id="action-primary"','id="panel-primary"');}
function showPicker(){const s=state();showDialog('从本课选题',`<p>题号与原题正文；发给全班30人。</p><div class="picker-list">${questions.map((q,i)=>`<button class="question-choice" aria-current="${s.selected===i}" data-action="pick" data-index="${i}"><span class="number-line"><strong>第${i+1}题</strong><small>${label(s.rounds[i])}</small></span><p>${esc(q.stem)}</p></button>`).join('')}</div><p class="drawer-question">${esc(questions[s.selected].stem)}</p>${optionsMarkup(s.selected,false)}`,panelPrimary(s),'drawer','action-primary');}
function showLivePanel(){const s=state();showDialog(`第${s.selected+1}题 · 作答现场`,`<p class="drawer-question">${esc(questions[s.selected].stem)}</p>${insight(s)}`,panelPrimary(s),'drawer','action-primary');}
function showRecords(){panelContext={kind:'records',version:state().version};const s=state();showDialog('课堂记录',`<p>本场结果回看，不改变当前题的发放状态。</p>${questions.map((q,i)=>{const d=stats(s,i);return `<article class="record-row"><div><strong>第${i+1}题 · ${label(s.rounds[i])}</strong><p>${d.n}/30人已交${d.n?' · '+d.rate+'%正确':''}</p></div>${btn('查看原答','record-students','quiet',`data-index="${i}" ${d.n?'':'disabled'}`)}</article>`;}).join('')}<div class="helper-note">${s.log.length?s.log.map(esc).join('<br>'):(active==='C'?'尚未发放本次练习。':'尚未操作；前两题为已收题的预设记录。')}</div>`,btn('返回课堂','close','primary'),'drawer','records-button');}
function showStudents(index=state().selected,fromRecord=false){
 if(!panelContext||panelContext.kind!=='students'||panelContext.index!==index)panelContext={kind:'students',index,fromRecord,version:state().version,lossOnly:false};
 const c=panelContext,s={...state(),version:c.version},d=stats(s,index);
 let rows='';for(let i=0;i<30;i++){const answer=answerFor(s,index,i),wrong=answer!==null&&answer!==questions[index].correct;if(c.lossOnly&&!wrong)continue;rows+=`<div class="student-row"><strong>${studentName(i)}</strong><span>${answer===null?'未提交':`${letters[answer]} · ${wrong?'答错':'满分'}`}</span></div>`;}
 showDialog(`第${index+1}题 · 学生原答`,versionControl(c.version,'record-version','record-version')+`<div class="record-controls"><span>已交${d.n}/30人</span><label><input type="checkbox" data-action="loss-toggle" ${c.lossOnly?'checked':''}>只看答错</label></div><div class="student-list">${rows||'<p class="no-data">这个版本暂无答错作答。</p>'}</div>`,(fromRecord?btn('返回课堂记录','records','quiet'):'')+btn('返回课堂','close','primary'),'drawer',fromRecord?'records-button':'student-answer-button');
}
function showTools(){
 const s=state(),tab=s.tool;
 const tabs=`<nav class="tools-tabs" role="tablist" aria-label="课堂工具">${[['roster','名单'],['callout','点名举手'],['help','求助 '+(2-s.handled.length)]].map(([id,text])=>`<button role="tab" aria-selected="${tab===id}" data-action="tool-tab" data-tool="${id}">${text}</button>`).join('')}</nav>`;
 let content='';
 if(tab==='roster')content='<p class="toast" style="margin-bottom:14px">本课30人 · 名单只用于查看参与，不改变作答与评分。</p><div class="student-list">'+Array.from({length:30},(_,i)=>`<div class="student-row"><span>${studentName(i)}</span><small>本课学生</small></div>`).join('')+'</div>';
 if(tab==='callout')content=`<div class="callout"><span class="pill">点名回答</span><strong>${s.called===null?'等待邀请':studentName(s.called)}</strong><p class="toast">${s.called===null?'邀请一位学生口头说明理由':'已邀请回答，教师继续组织交流'}</p>${btn(s.called===null?'邀请一位学生':'结束本次点名',s.called===null?'call':'end-call','primary')}</div><h3 style="font-size:14px;margin-bottom:12px">举手 · ${s.raised.length}人</h3>${s.raised.map(i=>`<article class="record-row"><strong>${studentName(i)}</strong>${btn('邀请回答','invite-hand','quiet',`data-student="${i}"`)}</article>`).join('')}`;
 if(tab==='help')content=[7,15].filter(i=>!s.handled.includes(i)).map(i=>`<article class="support-card"><h3>${studentName(i)} · 第3题</h3><p>${i===7?'我不太清楚“两组数据”应该怎么判断。':'单式和复式折线统计图的区别是什么？'}</p>${btn('标记已回应','handle-help','quiet',`data-student="${i}"`)}</article>`).join('')||'<div class="no-data">暂无待处理求助</div>';
 showDialog('课堂工具',tabs+content,btn('返回课堂','close','primary'),'drawer','tools-button');
}
function closeDialog(){dialog.close();}
dialog.addEventListener('close',()=>{panelContext=null;pendingCollect=false;render(restoreId);});

function dispatch(event){
 const target=event.target.closest('[data-action]');if(!target||target.disabled)return;
 const action=target.dataset.action,s=state(),index=Number(target.dataset.index);
 if(event.type==='change'){
  if(action==='version'){s.version=target.value;render('version-control');}
  else if(action==='record-version'){panelContext.version=target.value;showStudents(panelContext.index,panelContext.fromRecord);}
  else if(action==='loss-toggle'){panelContext.lossOnly=target.checked;showStudents(panelContext.index,panelContext.fromRecord);}
  return;
 }
 if(target.tagName==='SELECT'||target.tagName==='INPUT')return;
 if(action==='variant'){active=target.dataset.plan;render('plan-'+active);history.replaceState(null,'',location.pathname+'?plan='+active);return;}
 if(action==='close'){closeDialog();return;}
 if(action==='reset'){states[active]=createState(active);positions.clear();render('demo-reset');announce('当前方案已从头开始');return;}
 if(action==='grow'){grow(s);render('demo-grow');announce('已载入4份示例作答');return;}
 if(action==='select'){s.selected=index;s.screen=active==='C'?'question':'work';render();return;}
 if(action==='pick'){s.selected=index;showPicker();return;}
 if(action==='classroom'){s.screen=active==='B'?'lesson':'work';render();return;}
 if(action==='return-active'){s.selected=s.rounds.findIndex(r=>r.status==='answering');s.screen='work';render();return;}
 if(action==='publish'){
  if(!publish(s)){closeDialog();s.selected=s.rounds.findIndex(r=>r.status==='answering');render();announce('回到正在作答的题目');return;}
  s.screen=active==='B'?'lesson':'work';if(dialog.open)closeDialog();render('action-primary');announce(active==='C'?'已发放整份示例练习':'已发题，载入预设作答');return;
 }
 if(action==='collect'){requestCollect();return;}
 if(action==='confirm-collect'&&pendingCollect){collect(s);closeDialog();render('action-primary');announce('已收题，进入讲评');return;}
 if(action==='pause'){for(const [i,r] of s.rounds.entries()){if(r.status==='answering'&&(active==='C'||i===s.selected))r.paused=!r.paused;}if(active==='B'&&dialog.open)showLivePanel();else render();return;}
 if(action==='reopen'){if(!reopen(s)){s.selected=s.rounds.findIndex(r=>r.status==='answering');announce('另有题正在作答，已返回该题');}render('action-primary');return;}
 if(action==='project-row'){s.selected=index;showProjection();return;}
 if(action==='project'){showProjection();return;}
 if(action==='next'){if(s.selected<2){s.selected++;s.screen='work';}else s.screen='lesson';render();return;}
 if(action==='return-question'){s.screen='question';render();return;}
 if(action==='back-lesson'){s.screen='lesson';render('action-primary');return;}
 if(action==='back-list'){s.screen='work';render('action-primary');return;}
 if(action==='slide-prev'||action==='slide-next'){s.page+=action==='slide-prev'?-1:1;render();return;}
 if(action==='picker'){showPicker();return;}
 if(action==='live-panel'){showLivePanel();return;}
 if(action==='records'){showRecords();return;}
 if(action==='students'){panelContext=null;showStudents();return;}
 if(action==='record-students'){panelContext=null;showStudents(index,true);return;}
 if(action==='tools'){showTools();return;}
 if(action==='tool-tab'){s.tool=target.dataset.tool;showTools();return;}
 if(action==='invite-hand'){s.called=Number(target.dataset.student);s.raised=s.raised.filter(i=>i!==s.called);showTools();return;}
 if(action==='call'||action==='end-call'){s.called=action==='call'?8:null;showTools();return;}
 if(action==='handle-help'){s.handled.push(Number(target.dataset.student));showTools();return;}
}
root.addEventListener('click',dispatch);dialog.addEventListener('click',dispatch);root.addEventListener('change',dispatch);dialog.addEventListener('change',dispatch);
render();
