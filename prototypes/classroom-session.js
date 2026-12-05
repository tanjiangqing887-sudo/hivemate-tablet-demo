import {questions,answerFor,stats,createSession,published,activeRounds,completion,publishTargets,collectTargets,setPaused,reopenQuestion,showView,growSample} from './classroom-session-model.js';

const root=document.getElementById('app'),dialog=document.getElementById('overlay');
let session=createSession(),picker=null,pending=null,panel=null,restoreId='',lastKey='';
const positions=new Map(),letters=['A','B','C','D'];
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(text,action,cls='',attrs='')=>`<button type="button" data-action="${action}" class="${cls}" ${attrs}>${text}</button>`;
const name=i=>'学生'+String(i+1).padStart(2,'0');
const status=r=>r.status==='ready'?'未发放':r.status==='review'?'已收题':r.paused?'已暂停':'作答中';
const tag=r=>`<span class="pill ${r.status==='answering'?'live':r.status==='review'?'done':''}">${status(r)}</span>`;
const announce=text=>document.getElementById('live-message').textContent=text;
const questionName=ids=>'第'+ids.map(i=>i+1).join('、')+'题';

function options(index,reveal=false){return `<ul class="options">${questions[index].options.map((text,i)=>`<li class="${reveal&&i===questions[index].correct?'correct':''}"><b>${letters[i]}</b><span>${esc(text)}</span>${reveal&&i===questions[index].correct?'<small>正确选项</small>':''}</li>`).join('')}</ul>`;}
function version(value,id='version-control',action='version'){return `<label class="version">统计版本<select id="${id}" data-action="${action}" aria-label="${action==='version'?'课堂统计版本':'记录统计版本'}"><option value="first" ${value==='first'?'selected':''}>首次作答</option><option value="latest" ${value==='latest'?'selected':''}>最新作答（含订正）</option></select></label>`;}
function bars(s,index){const d=stats(s,index);return `<div class="distribution" aria-label="第${index+1}题选项分布">${d.counts.map((count,i)=>`<div class="bar-row ${i===questions[index].correct?'is-correct':''}" aria-label="${letters[i]}，${count}人，${d.n?Math.round(count/d.n*100):0}%${i===questions[index].correct?'，正确选项':''}"><b>${letters[i]}${i===questions[index].correct?' ✓':''}</b><span class="bar-track"><i style="width:${d.n?count/d.n*100:0}%"></i></span><span>${count}人</span><span>${d.n?Math.round(count/d.n*100):0}%</span></div>`).join('')}</div>`;}
function activityStrip(){
 const s=session,open=activeRounds(s),ids=published(s);
 if(!ids.length)return `<div class="activity-strip idle"><p><strong>本课3题待发放</strong> · 可发单题或整份练习</p></div>`;
 if(open.length){
  const single=open.length===1,d=single?stats(s,open[0]):completion(s,open),paused=open.every(i=>s.rounds[i].paused);
  const description=single?`<strong>第${open[0]+1}题${paused?'已暂停':'正在作答'}</strong> · ${d.n}/30人已交 · ${d.missing}人未交`:`<strong>${open.length}题${paused?'已暂停':'正在作答'}</strong> · ${d.full}人已交齐开放题`;
  const alreadyHere=s.view==='questions'&&(s.exerciseView==='overview'||single&&s.selected===open[0]);
  return `<div class="activity-strip"><p>${description}</p><div class="actions">${alreadyHere?'':button('查看作答','active-view','quiet','id="active-view"')}${s.view==='lesson'?button(single?`收第${open[0]+1}题并讲评`:'收全部开放题','collect-active','primary','id="active-collect"'):''}</div></div>`;
 }
 const last=s.publicationOrder.at(-1),d=stats(s,last);
 return `<div class="activity-strip idle"><p><strong>本课已发${ids.length}/3题，均已收题</strong> · 作答与统计保留</p><div class="actions">${s.view==='lesson'?button(`继续第${last+1}题讲评`,'last-review','quiet','id="last-review"'):''}</div></div>`;
}
function rail(){const s=session,done=published(s).length;return `<aside class="question-rail session-rail" aria-label="本课题目"><h3>本课题目</h3><button class="question-choice overview-choice" data-action="overview" aria-current="${s.exerciseView==='overview'}"><span class="number-line"><strong>整份进度</strong><small>已发${done}/3题</small></span><p>查看各题提交与结果</p></button>${questions.map((q,i)=>`<button class="question-choice" data-action="select" data-index="${i}" aria-current="${s.exerciseView==='question'&&s.selected===i}"><span class="number-line"><strong>第${i+1}题</strong><small>${status(s.rounds[i])}</small></span><p>${esc(q.stem)}</p></button>`).join('')}</aside>`;}
function questionPanel(){const s=session,i=s.selected,r=s.rounds[i];return `<section class="question-panel" aria-label="第${i+1}题原题"><div class="q-scroll"><div class="q-meta"><h2>第${i+1}题</h2>${tag(r)}<span>单选 · 1分</span></div><p class="stem">${esc(questions[i].stem)}</p>${options(i,r.status==='review')}${r.status==='review'?`<div class="answer-note"><strong>讲评要点</strong>${esc(questions[i].analysis)}</div>`:''}</div><footer class="task-footer"><small>${r.status==='ready'?'本题已备好 · 全班30人':r.status==='answering'?'收本题不影响其他开放题':'回到课件后仍可继续本题讲评'}</small><div class="actions">${r.status==='review'?button('回到课件','lesson','quiet'):button('投屏题目','project','quiet','id="question-project"')}${r.status==='ready'?button(`发第${i+1}题`,'publish-current','primary','id="action-primary"'):r.status==='answering'?button('收本题并讲评','collect-current','primary','id="action-primary"'):button('投屏讲评','project','primary','id="action-primary"')}</div></footer></section>`;}
function insight(){const s=session,i=s.selected,r=s.rounds[i],d=stats(s,i);if(r.status==='ready')return `<aside class="insight"><h3>本题现场</h3><div class="neutral-empty"><span class="symbol">◎</span><p>发题后查看本题作答进度</p></div><div class="helper-note">选择题目只切换查看内容，不会自动发题或收题。</div></aside>`;
 return `<aside class="insight" aria-label="第${i+1}题作答现场"><h3>${r.status==='review'?'本题讲评':'本题作答现场'}</h3><div class="progress-hero"><strong>${d.n}</strong><span>/30 人已交</span></div><div class="progress-track"><i style="width:${d.n/30*100}%"></i></div><p class="remaining">${d.missing}人未交 · 已判分${d.n}人</p>${r.status==='answering'?`<div class="minor-action">${button(r.paused?'继续本题作答':'暂停本题作答','pause-current','quiet')}</div>`:''}${version(s.version)}<div class="result-pair"><div><strong>${d.rate===null?'—':d.rate+'%'}</strong><span>本题正确率</span></div><div><strong>${d.wrong}<small>人</small></strong><span>答错人数</span></div></div>${bars(s,i)}<p class="remaining">未提交不计为答错</p>${button('查看学生原答','students','wide','id="students-button"')}${r.status==='review'?button('重新开放本题','reopen','quiet wide'):''}</aside>`;
}
function overview(){const s=session,ids=published(s),open=activeRounds(s),d=completion(s),remaining=s.rounds.flatMap((r,i)=>r.status==='ready'?[i]:[]),paused=open.length&&open.every(i=>s.rounds[i].paused);return `<section class="sheet-work" aria-label="整份练习进度"><header class="sheet-heading"><div><h2>本课练习 · 3题</h2><p>${ids.length?`已发${ids.length}题；完成情况仅按已发题计算`:'3题均未发放，未发题不计为未提交'}</p></div>${ids.length?version(s.version):''}</header>${ids.length?`<div class="sheet-summary"><span><strong>${d.full}人</strong> 已交齐已发题</span><span><strong>${d.partial}人</strong> 部分提交</span><span><strong>${d.empty}人</strong> 未提交</span></div>`:''}<div class="sheet-table-wrap"><table class="sheet-table"><thead><tr><th>题目</th><th>状态</th><th>已交</th><th>正确率</th><th>操作</th></tr></thead><tbody>${questions.map((q,i)=>{const r=s.rounds[i],x=stats(s,i);return `<tr><td><strong>第${i+1}题</strong><p>${esc(q.stem)}</p></td><td data-label="状态">${status(r)}</td><td data-label="已交">${r.status==='ready'?'—':x.n+'/30'}</td><td data-label="正确率">${x.rate===null?'—':x.rate+'%'}</td><td>${button('查看本题','select','quiet',`data-index="${i}" id="view-question-${i}"`)}${r.status==='review'?button('投屏讲评','project-row','link',`data-index="${i}" id="project-row-${i}"`):''}</td></tr>`;}).join('')}</tbody></table></div><footer class="sheet-bottom"><small>${remaining.length?`${remaining.length}题未发，已发题与原答继续保留`:'本课3题共用原答与统计'}</small><div class="actions">${remaining.length?button(ids.length?`补发剩余${remaining.length}题`:'发整份练习','publish-all-picker',open.length?'quiet':'primary','id="publish-all-button"'):''}${open.length?button(paused?'继续开放题作答':'暂停开放题作答','pause-active','quiet')+button('收全部开放题','collect-active','primary','id="action-primary"'):''}</div></footer></section>`;}
function slide(){const s=session,titles=['从一组数据到两组数据','什么时候用复式折线统计图？','比较变化，再解释原因'];return `<section class="slide" aria-label="本课课件"><div class="slide-top"><span>体积与统计图 · 演示课件</span><span>第${s.page+7}页 / 12页</span></div><h2>${titles[s.page]}</h2><p>${s.page===0?'先观察一组数据随时间的变化，再加入另一组进行比较。':s.page===1?'既要观察变化趋势，又要比较两组数据。':'找一找：哪一组变化更明显？哪一段最值得解释？'}</p><div class="slide-visual"><svg viewBox="0 0 620 215" role="img" aria-label="两组数据随时间变化的教学示意，不是班级学情"><path d="M55 25V175H575" fill="none" stroke="#cbd5e1" stroke-width="1.5"/><path d="M55 125H575M55 75H575" fill="none" stroke="#edf2f8"/><polyline points="65,150 185,125 305,112 425,68 550,45" fill="none" stroke="#3b82f6" stroke-width="3"/>${s.page>0?'<polyline points="65,165 185,145 305,85 425,110 550,70" fill="none" stroke="#8895a8" stroke-width="3"/>':''}${['第一年','第二年','第三年','第四年','第五年'].map((text,i)=>`<text x="${65+i*121}" y="201" text-anchor="middle" fill="#64748b" font-size="12">${text}</text>`).join('')}</svg></div><div class="slide-legend"><span><i></i>第一组（示意）</span>${s.page>0?'<span><i></i>第二组（示意）</span>':''}</div><div class="slide-footer"><small>翻页或切换画面，学生仍按原状态作答</small><div class="pager">${button('上一页','prev','quiet',s.page===0?'disabled':'')}${button('下一页','next','quiet',s.page===2?'disabled':'')}</div></div></section>`;}
function render(focus=''){
 if(lastKey)positions.set(lastKey,Array.from(root.querySelectorAll('.workbench,.q-scroll,.insight,.question-rail,.sheet-table-wrap')).map(e=>[e.className,e.scrollTop]));
 const s=session,key=`${s.view}-${s.exerciseView}-${s.selected}`;
 root.innerHTML=`<div class="unified-demo"><div class="demo-bar"><h1>HiveMate · 互动课堂</h1><div><span class="pill">统一体验 · 30人示例数据</span><details class="demo-controls"><summary>体验控制</summary><div><p>同一课堂共用状态；发题后载入预设作答。所有操作只在本页演示，不改变现有课堂。</p>${button('载入4份示例作答','grow','',`id="demo-grow" ${s.rounds.some(r=>r.status==='answering'&&!r.paused&&!r.grown)?'':'disabled'}`)}${button('重新体验这节课','reset','quiet','id="demo-reset"')}</div></details></div></div><section class="product"><header class="product-head"><div class="lesson-identity"><span class="brand" aria-hidden="true">⬡</span><div><strong>五年级（2）班 · 数学</strong><small>体积与统计图 · 上课中</small></div></div><nav class="product-nav" aria-label="课堂功能分区">${button('上课','classroom','','aria-current="page"')}${button('课堂记录','records','','id="records-button"')}${button('课堂工具<span class="badge">'+(2-s.handled.length)+'</span>','tools','','id="tools-button"')}</nav></header><div class="classroom-toolbar"><nav class="view-switch" aria-label="上课工作区">${button('课件','lesson','',`aria-pressed="${s.view==='lesson'}" id="lesson-view"`)}${button('题目与作答','questions','',`aria-pressed="${s.view==='questions'}" id="questions-view"`)}</nav>${button('发起练习','publish-picker',s.view==='lesson'&&!published(s).length?'primary':'quiet','id="publish-picker"')}</div>${activityStrip()}${s.view==='lesson'?`<div class="workbench lesson-work">${slide()}</div>`:`<div class="workbench session-work ${s.exerciseView==='overview'?'overview-work':''}">${rail()}${s.exerciseView==='overview'?overview():questionPanel()+insight()}</div>`}<div class="mechanism"><span>上课：发放、现场与讲评</span><span>记录：回看结果与原答</span><span>工具：名单、点名与求助</span></div></section></div>`;
 for(const [cls,top] of positions.get(key)||[]){const e=Array.from(root.querySelectorAll('.workbench,.q-scroll,.insight,.question-rail,.sheet-table-wrap')).find(e=>e.className===cls);if(e)e.scrollTop=top;}
 lastKey=key;if(focus)document.getElementById(focus)?.focus({preventScroll:true});
}
function showDialog(title,body,footer='',kind='drawer',back=''){
 if(!dialog.open)restoreId=back||document.activeElement?.id||'questions-view';
 dialog.className=kind;dialog.innerHTML=`<header class="dialog-head"><h2 id="overlay-title">${title}</h2>${button('×','close','close','aria-label="关闭面板，回到课堂"')}</header><div class="dialog-body">${body}</div>${footer?`<footer class="dialog-actions">${footer}</footer>`:''}`;
 if(!dialog.open)dialog.showModal();dialog.querySelector('button')?.focus();
}
function openPicker(scope='single'){
 if(!picker)picker={index:session.selected,scope};
 const {index}=picker,all=picker.scope==='all',targets=all?[0,1,2]:[index],newIds=targets.filter(i=>session.rounds[i].status==='ready');
 const text=newIds.length?(all?(newIds.length===3?'发整份练习 · 3题':`补发剩余${newIds.length}题`):`发第${index+1}题 · 全班30人`):(all?'查看整份进度':`查看第${index+1}题${session.rounds[index].status==='review'?'讲评':'作答'}`);
 showDialog('发起练习',`<p>本课题目 · 发给全班30人</p><fieldset class="scope-switch"><legend>发放题目</legend><label><input type="radio" name="publish-scope" data-action="picker-scope" value="single" ${!all?'checked':''}>本题</label><label><input type="radio" name="publish-scope" data-action="picker-scope" value="all" ${all?'checked':''}>整份练习（3题）</label></fieldset><div class="picker-list">${questions.map((q,i)=>`<button class="question-choice" aria-current="${index===i}" data-action="picker-select" data-index="${i}"><span class="number-line"><strong>第${i+1}题</strong><small>${status(session.rounds[i])}</small></span><p>${esc(q.stem)}</p></button>`).join('')}</div>${all?`<p class="publish-note">${newIds.length?`本次新增${questionName(newIds)}。`:'本课题目已全部发放。'}已发题继续原状态，已有作答不会清空或重复发放。</p>`:''}<p class="drawer-question"><strong>第${index+1}题</strong> · ${esc(questions[index].stem)}</p>${options(index,false)}`,button(text,'picker-publish','primary','id="picker-publish"'),'drawer','publish-picker');
}
function startPublish(targets,index=null){const added=publishTargets(session,targets);if(index!==null)session.selected=index;if(targets.length>1&&session.view==='questions')session.exerciseView='overview';if(dialog.open)dialog.close();render(session.view==='lesson'?'active-view':'questions-view');announce(added.length?`已发放${questionName(added)}，既有作答保留`:'题目已发放，保留原有状态');}
function requestCollect(targets){
 const ids=targets.filter(i=>session.rounds[i].status==='answering');if(!ids.length)return;
 const d=completion(session,ids),missing=30-d.full;
 pending={ids,view:session.view,exerciseView:session.exerciseView,selected:session.selected};
 const title=ids.length===1?`收第${ids[0]+1}题并讲评？`:`收全部${ids.length}道开放题？`;
 const detail=ids.length===1?`本题还有${missing}人未交。`:`还有${missing}人未交齐这些开放题，其中${d.empty}人未提交。`;
 showDialog(title,`<p>${detail}只停止接收${questionName(ids)}，已有作答保留，未交不计为答错。</p>`,button('继续等待','close','quiet')+button('确认收题并讲评','confirm-collect','primary'),'','questions-view');
}
function finishCollect(){if(!pending)return;const context=pending,ids=collectTargets(session,context.ids);if(!ids.length)return;
 if(ids.length===1){session.selected=ids[0];showView(session,'questions','question');}else if(context.view==='questions'&&context.exerciseView==='question'&&ids.includes(context.selected)){showView(session,'questions','question');}else showView(session,'questions','overview');
 dialog.close();render('action-primary');announce(`已收${questionName(ids)}，其他题保持原状态`);
}
function showProject(){
 const s=session,index=s.selected,r=s.rounds[index],d=stats(s,index),review=r.status==='review';
 if(!dialog.open)restoreId=document.activeElement?.id||'action-primary';
 dialog.className='public';dialog.innerHTML=`<header class="dialog-head"><div><h2 id="overlay-title">${review?'全班讲评':'原题展示'}</h2><p class="public-head-label">${review?(s.version==='first'?'首次作答':'最新作答（含订正）'):'不显示答案与统计'} · 示例公开画面</p></div>${button('结束投屏，返回课堂','close','','id="end-projection"')}</header><div class="public-main ${review?'':'only-question'}"><section><div class="q-meta"><h2>第${index+1}题</h2></div><p class="stem">${esc(questions[index].stem)}</p>${options(index,review)}</section>${review?`<section><h3>全班作答统计</h3><div class="result-pair" style="margin-top:24px"><div><strong>${d.rate===null?'—':d.rate+'%'}</strong><span>正确率 · ${d.right}/${d.n}人答对</span></div><div><strong>${d.wrong}<small>人</small></strong><span>答错人数</span></div></div>${bars(s,index)}<p class="remaining">已交${d.n}/30人 · 未交${d.missing}人</p><p class="public-note">仅按已判分作答计算；未提交不计为答错。</p></section>`:''}</div>`;
 if(!dialog.open)dialog.showModal();dialog.querySelector('button')?.focus();
}
function openRecords(){panel={kind:'records'};const ids=[...session.publicationOrder].reverse();showDialog('课堂记录',`<p>回看本课已发题与原答，不改变当前课堂。</p>${ids.length?ids.map(i=>{const d=stats(session,i);return `<article class="record-row"><div><strong>第${i+1}题 · ${status(session.rounds[i])}</strong><p>${d.n}/30人已交 · ${d.rate===null?'尚未判分':d.rate+'%正确'}</p></div>${button('查看原答','record-students','quiet',`data-index="${i}"`)}</article>`;}).join(''):'<div class="no-data">本课尚未发题，发放后可在这里回看原答。</div>'}<div class="helper-note">${session.log.length?session.log.map(esc).join('<br>'):'课堂还没有发放记录。'}</div>`,button('回到课堂','close','primary'),'drawer','records-button');}
function showStudents(index=session.selected,fromRecord=false){if(!panel||panel.kind!=='students'||panel.index!==index)panel={kind:'students',index,fromRecord,version:session.version,lossOnly:false};const p=panel,s={...session,version:p.version},d=stats(s,index);let rows='';for(let student=0;student<30;student++){const a=answerFor(s,index,student),wrong=a!==null&&a!==questions[index].correct;if(p.lossOnly&&!wrong)continue;rows+=`<div class="student-row"><strong>${name(student)}</strong><span>${a===null?'未提交':letters[a]+' · '+(wrong?'答错':'满分')}</span></div>`;}
 showDialog(`第${index+1}题 · 学生原答`,version(p.version,'record-version','record-version')+`<div class="record-controls"><span>已交${d.n}/30人</span><label><input type="checkbox" data-action="loss-only" ${p.lossOnly?'checked':''}>只看答错</label></div><div class="student-list">${rows||'<div class="no-data">当前版本暂无答错作答。</div>'}</div>`,(fromRecord?button('返回课堂记录','records','quiet'):'')+button('回到课堂','close','primary'),'drawer',fromRecord?'records-button':'students-button');}
function openTools(){const s=session,tabs=`<nav class="tools-tabs" role="tablist" aria-label="课堂工具">${[['roster','名单'],['callout','点名举手'],['help',`求助 ${2-s.handled.length}`]].map(([id,text])=>`<button role="tab" data-action="tool-tab" data-tool="${id}" aria-selected="${s.tool===id}">${text}</button>`).join('')}</nav>`;let body='';
 if(s.tool==='roster')body='<p class="toast" style="margin-bottom:14px">本课30人 · 查看名单不改变当前活动</p><div class="student-list">'+Array.from({length:30},(_,i)=>`<div class="student-row"><span>${name(i)}</span><small>本课学生</small></div>`).join('')+'</div>';
 if(s.tool==='callout')body=`<div class="callout"><span class="pill">点名回答</span><strong>${s.called===null?'等待邀请':name(s.called)}</strong><p class="toast">${s.called===null?'邀请学生口头说明理由':'已邀请回答，教师继续组织交流'}</p>${button(s.called===null?'邀请一位学生':'结束本次点名',s.called===null?'call':'end-call','primary')}</div><h3 style="font-size:14px;margin-bottom:12px">举手 · ${s.raised.length}人</h3>${s.raised.map(i=>`<article class="record-row"><strong>${name(i)}</strong>${button('邀请回答','invite','quiet',`data-student="${i}"`)}</article>`).join('')}`;
 if(s.tool==='help')body=[7,15].filter(i=>!s.handled.includes(i)).map(i=>`<article class="support-card"><h3>${name(i)} · 本课材料</h3><p>${i===7?'我不太清楚“两组数据”应该怎么判断。':'单式和复式折线统计图的区别是什么？'}</p>${button('标记已回应','handle-help','quiet',`data-student="${i}"`)}</article>`).join('')||'<div class="no-data">暂无待处理求助</div>';
 showDialog('课堂工具',tabs+body,button('回到课堂','close','primary'),'drawer','tools-button');
}
dialog.addEventListener('close',()=>{picker=null;pending=null;panel=null;render(restoreId);});
function dispatch(event){const target=event.target.closest('[data-action]');if(!target||target.disabled)return;const action=target.dataset.action,index=Number(target.dataset.index),s=session;
 if(event.type==='change'){
  if(action==='version'){s.version=target.value;render('version-control');}
  if(action==='picker-scope'){picker.scope=target.value;openPicker();}
  if(action==='record-version'){panel.version=target.value;showStudents(panel.index,panel.fromRecord);}
  if(action==='loss-only'){panel.lossOnly=target.checked;showStudents(panel.index,panel.fromRecord);}
  return;
 }
 if(['INPUT','SELECT'].includes(target.tagName))return;
 if(action==='close'){dialog.close();return;}
 if(action==='reset'){session=createSession();positions.clear();render('lesson-view');announce('已重新开始这节示例课');return;}
 if(action==='grow'){growSample(s);render();announce('已载入额外示例作答');return;}
 if(action==='classroom'){render(s.view==='lesson'?'lesson-view':'questions-view');return;}
 if(action==='lesson'){showView(s,'lesson');render('lesson-view');return;}
 if(action==='questions'){showView(s,'questions');render('questions-view');return;}
 if(action==='select'){s.selected=index;showView(s,'questions','question');render();return;}
 if(action==='overview'){showView(s,'questions','overview');render();return;}
 if(action==='active-view'){const ids=activeRounds(s);if(ids.length===1){s.selected=ids[0];showView(s,'questions','question');}else showView(s,'questions','overview');render('questions-view');return;}
 if(action==='last-review'){s.selected=s.publicationOrder.at(-1);showView(s,'questions','question');render('questions-view');return;}
 if(action==='prev'||action==='next'){s.page+=action==='prev'?-1:1;render();return;}
 if(action==='publish-picker'||action==='publish-all-picker'){picker=null;openPicker(action==='publish-all-picker'?'all':'single');return;}
 if(action==='picker-select'){picker.index=index;openPicker();return;}
 if(action==='picker-publish'){
  const ids=picker.scope==='all'?[0,1,2]:[picker.index],current=picker.index,newIds=ids.filter(i=>s.rounds[i].status==='ready');
  if(newIds.length)startPublish(ids,picker.scope==='single'?current:null);else{if(picker.scope==='single'){s.selected=current;showView(s,'questions','question');}else showView(s,'questions','overview');dialog.close();render('questions-view');}return;
 }
 if(action==='publish-current'){startPublish([s.selected],s.selected);return;}
 if(action==='collect-current'){requestCollect([s.selected]);return;}
 if(action==='collect-active'){requestCollect(activeRounds(s));return;}
 if(action==='confirm-collect'){finishCollect();return;}
 if(action==='pause-current'){setPaused(s,[s.selected],!s.rounds[s.selected].paused);render();return;}
 if(action==='pause-active'){const ids=activeRounds(s);setPaused(s,ids,!ids.every(i=>s.rounds[i].paused));render();return;}
 if(action==='reopen'){reopenQuestion(s,s.selected);render('action-primary');return;}
 if(action==='project-row'){s.selected=index;showProject();return;}
 if(action==='project'){showProject();return;}
 if(action==='records'){openRecords();return;}
 if(action==='record-students'){panel=null;showStudents(index,true);return;}
 if(action==='students'){panel=null;showStudents();return;}
 if(action==='tools'){openTools();return;}
 if(action==='tool-tab'){s.tool=target.dataset.tool;openTools();return;}
 if(action==='call'||action==='end-call'){s.called=action==='call'?8:null;openTools();return;}
 if(action==='invite'){s.called=Number(target.dataset.student);s.raised=s.raised.filter(i=>i!==s.called);openTools();return;}
 if(action==='handle-help'){s.handled.push(Number(target.dataset.student));openTools();return;}
}
root.addEventListener('click',dispatch);dialog.addEventListener('click',dispatch);root.addEventListener('change',dispatch);dialog.addEventListener('change',dispatch);
if(new URLSearchParams(location.search).has('plan'))history.replaceState(null,'',location.pathname);
render();
