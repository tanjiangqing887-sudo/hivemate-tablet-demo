/* Read-only projections shared by teacher, student and parent surfaces. */
(function(host){
 const api=host.HiveClassroom;
 const labels={preview:'课前导学',micro:'课堂任务',post:'即时后测',homework:'分层巩固',delayed:'延迟检测',feynman:'费曼讲解',project:'项目协作',practice:'针对性巩固'};
 const result=a=>!a?'未提交':a.correct===null?'待教师确认':a.correct?'本次通过':'需巩固';
 const scope=()=>{const requested=new URLSearchParams(host.location?.search||'').get('demo-course');if(requested)return requested;try{const d=JSON.parse(localStorage.getItem('hivemate:lesson-demo:v1')||'null');return d?.enabled?d.roomId:null}catch{return null}};
 // App submissions keep their own evidence and never enter quiz scores/stages.
 function appActivities(r,sid){
  const members=r.roster.filter(s=>(!sid||s.id===sid)&&api.isRecipient(r,null,s.id));
  const allowed=new Set(members.map(s=>s.id)),latestSession=r.sessions?.at(-1);
  return (r.sessions||[]).flatMap((session,index)=>{
   const saved=(r.appAttempts||[]).filter(a=>a.sessionId===session.id&&allowed.has(a.studentId));
   const snapshot=(r.versions||[]).find(v=>v.revision===session.revision);
   const current=session===latestSession&&session.revision===r.revision;
   const activities=current?r.activities:snapshot?.activities;
   const resources=current?r.resources:snapshot?.resources;
   const ids=[...new Set([...(session.activities?.openedIds||[]),...saved.map(a=>a.activityId)])];
   return ids.flatMap(aid=>{
    const activity=activities?.find(a=>a.id===aid),attempts=saved.filter(a=>a.activityId===aid);
    const resource=resources?.find(v=>v.resourceId===activity?.resource?.id&&v.version===activity.resource.version);
    if(!attempts.length&&resource?.app?.template!=='word-match')return [];
    const rows=members.flatMap(student=>{
     const a=attempts.find(a=>a.studentId===student.id);
     if(!current&&!a)return [];
     const absent=current&&(r.absent||[]).includes(student.id);
     return [{student:{id:student.id,name:student.name},state:a?'submitted':absent?'absent':'unsubmitted',absent,
      attempt:a?{id:a.id,at:a.at,resourceId:a.resourceId,version:a.version,correctCount:a.correctCount,total:a.total,
       rows:(a.rows||[]).map(row=>({word:row.word,selected:row.selected,meaning:row.meaning,correct:row.correct}))}:null}];
    });
    const submitted=rows.filter(row=>row.attempt),correct=submitted.reduce((n,row)=>n+row.attempt.correctCount,0),total=submitted.reduce((n,row)=>n+row.attempt.total,0);
    return [{id:session.id+':'+aid,activityId:aid,sessionId:session.id,sessionNumber:index+1,startedAt:session.start,
     title:activity?.title||resource?.title||'单词配对',version:attempts[0]?.version||resource?.version||null,
     resourceId:attempts[0]?.resourceId||resource?.resourceId||null,current,
     expected:current?rows.filter(row=>row.attempt||!row.absent).length:null,
     submitted:submitted.length,unsubmitted:current?rows.filter(row=>row.state==='unsubmitted').length:null,
     absent:current?rows.filter(row=>row.state==='absent').length:null,
     needsReview:submitted.filter(row=>row.attempt.correctCount<row.attempt.total).length,correct,total,rows}];
   });
  }).reverse();
 }
 function journey(r,records,sid){
  if(!sid||!r.demoLesson)return null;
  const base=records.filter(x=>x.round.kind==='micro'&&x.included).at(-1),pick=kind=>records.filter(x=>x.round.kind===kind&&x.included&&(kind==='preview'||x.round.parentRoundId===base?.round.id)).at(-1);
  const preview=pick('preview'),post=pick('post'),homework=pick('homework'),delayed=pick('delayed');
  const step=(id,title,row,a,empty)=>({id,title,roundId:row?.round.id||null,status:a?result(a):row?.availability==='scheduled'?'尚未开放':row?'等待作答':'尚未发布',text:a?.answer||(a?.image?'见这次提交的手写作答':empty),feedback:a?.feedback||'',image:a?.image||''});
  const initial=step('initial','首次作答与错因',base,base?.first,'先独立作答，再由老师核对理由。');
  if(base?.first&&base.first.correct===null)initial.status='待教师确认，不推断错因';
  const actions=base?.interventions||[],correction=base?.history.length>1?base.last:null;
  const steps=[step('prediction','课前预测',preview,preview?.first,'先留下判断和想验证的问题。'),initial,{id:'intervention',title:'教师怎样帮助',roundId:base?.round.id||null,status:actions.length?'已记录教学行动':'等待教师行动',text:actions.length?actions.map(i=>i.method+'：'+i.text).join('\n\n'):'教师查看原始作答后再选择实验、追问或其他帮助。',feedback:''},step('correction','订正后的解释',base,correction,'尚无新的订正；保留首次作答。'),step('post','独立变式后测',post,post?.last,'完成新情境后再判断能否迁移，不用订正代替后测。'),step('homework','课后巩固',homework,homework?.last,'按老师安排选择一套任务完成。'),step('delayed','三天后的延迟验证',delayed,delayed?.last,'等任务开放后独立作答，不提前宣称理解已保持。')];
  if(preview?.first)steps[0].status='已记录预测 · 不预判对错';
  if(!correction)steps[3].status='尚无补充作答';
  const evaluated=[base?.last,post?.last,homework?.last,delayed?.last].filter(Boolean);
  const summary=evaluated.some(a=>a.correct===false)?'仍有卡点，需要继续验证':evaluated.some(a=>a.correct===null)?'等待教师确认新的解释':delayed?.last?.correct===true&&post?.last?.correct===true&&base?.last?.correct===true?'本次延迟验证通过':post?.last?.correct===true?'当堂迁移通过，等待延迟验证':base?.last?.correct===true?'已能解释本题，等待独立验证':base?.first?'已留下首次作答，等待帮助':'从一个预测开始';
  return {topic:r.demoTopic||'浸得更深，浮力一定更大吗？',summary,steps,note:'首次判断、订正与独立验证分别保留；一次通过不等于长期掌握。'+(r.rounds.some(q=>q.demoFastForward)?'延迟结果包含演示快进样例，并非真实经过三天。':'')};
 }
 function report(roomOrId,sid){
  const db=api.read(),r=typeof roomOrId==='string'?db.rooms.find(r=>r.id===roomOrId):roomOrId;
  if(!r||r.status==='withdrawn')return null;
  const student=sid?r.roster.find(s=>s.id===sid):null;if(sid&&(!student||!api.isRecipient(r,null,sid)))return null;
  const members=student?[student]:r.roster;
  const records=members.flatMap(s=>api.learning(r,s.id).map(x=>{
   const history=api.attempts(r,x.round.id,s.id),absent=(x.round.absent||r.absent).includes(s.id);
   return {...x,student:s,history,absent,included:x.round.status!=='withdrawn'&&!absent,label:x.round.purpose==='assessment'?'针对性检测':labels[x.round.kind],firstResult:result(x.first),latestResult:result(x.last),feedback:x.last?.feedback||'',question:x.last?.choice==='exploration'?x.round.exploration:x.last?.choice==='advanced'?x.round.advanced:x.round.stem,interventions:r.interventions.filter(i=>(i.roundId===x.round.id||i.roundId===x.round.parentRoundId)&&(i.target==='all'||i.target===s.id||i.targetStudents?.includes(s.id)))};
  }));
  const current=records.filter(x=>x.included),submitted=current.filter(x=>x.last),graded=submitted.filter(x=>typeof x.last.correct==='boolean');
  const activeRounds=r.rounds.filter(q=>q.status!=='withdrawn'&&(!student||api.isRecipient(r,q,sid)));
  const tasks=activeRounds.map(q=>{const rows=current.filter(x=>x.round.id===q.id),first=rows.filter(x=>typeof x.first?.correct==='boolean'),last=rows.filter(x=>typeof x.last?.correct==='boolean');return {id:q.id,title:q.title,kind:q.kind,label:q.purpose==='assessment'?'针对性检测':labels[q.kind],availability:api.taskState(r,q),expected:rows.length,submitted:rows.filter(x=>x.last).length,attempts:rows.reduce((n,x)=>n+x.history.length,0),pending:rows.filter(x=>x.last?.correct===null).length,firstGraded:first.length,firstPassed:first.filter(x=>x.first.correct).length,graded:last.length,passed:last.filter(x=>x.last.correct).length,absent:records.filter(x=>x.round.id===q.id&&x.absent).length};});
  const base=activeRounds.filter(q=>q.kind==='micro').at(-1);
  const stages=['micro','post','delayed'].map(kind=>{const q=kind==='micro'?base:activeRounds.filter(q=>q.kind===kind&&q.parentRoundId===base?.id).at(-1);const t=q&&tasks.find(t=>t.id===q.id);const denominator=t?(kind==='micro'?t.firstGraded:t.graded):0,numerator=t?(kind==='micro'?t.firstPassed:t.passed):0;return {kind,label:kind==='micro'?'首次作答':kind==='post'?'即时后测':'延迟验证',roundId:q?.id||null,numerator,denominator,percent:denominator?Math.round(numerator/denominator*100):null,status:!t?'未发布':denominator?'已评价':t.availability==='scheduled'?'尚未开放':t.pending?'待教师确认':'暂无已评价作答'};});
  const knowledge=[...new Set(current.map(x=>x.round.knowledge||r.chapter))].map(title=>{const rows=current.filter(x=>(x.round.knowledge||r.chapter)===title&&x.last);const last=rows.slice().sort((a,b)=>Date.parse(a.last.at)-Date.parse(b.last.at)).at(-1);return {title,evidence:rows.length,state:!last?'等待学习证据':last.latestResult==='待教师确认'?'待教师确认':last.last.correct===false?'仍需巩固':last.round.kind==='delayed'?'本次延迟检测通过':last.round.kind==='post'?'本次变式检测通过':'本次任务通过，待后续验证'};});
  const apps=appActivities(r,sid);
  const letters=db.letters.filter(l=>l.roomId===r.id&&(!sid||l.studentId===sid));
  const dates=[...(r.teachingReviews||[]).map(x=>x.at),r.createdAt,...apps.flatMap(app=>app.rows.flatMap(row=>row.attempt?[row.attempt.at]:[])),...r.rounds.map(q=>q.createdAt),...records.flatMap(x=>x.history.flatMap(a=>[a.at,...(a.grades||[]).map(g=>g.at)])),...r.interventions.map(i=>i.at),...letters.flatMap(l=>[l.at,l.readAt,l.playedAt])].filter(Boolean).sort();
  return {appActivities:apps,teachingReviews:(r.teachingReviews||[]).filter(x=>!sid||api.isRecipient(r,x,sid)),audienceCount:r.roster.filter(s=>api.isRecipient(r,null,s.id)).length,journey:journey(r,records,sid),lessonId:r.id,title:r.title,book:r.book,chapter:r.chapter,teacher:r.teacher,className:api.classes.find(c=>c.id===r.classId)?.name||'',lessonStatus:r.status,student,sourceRevision:db.revision,updatedAt:dates.at(-1)||r.createdAt,scope:student?student.name+' · 本节课':r.targetStudentIds?'指定学生 · 本节课':'全班 · 本节课',roster:r.roster.length,joined:Object.keys(r.participants).length,participants:new Set(submitted.map(x=>x.student.id)).size,taskCount:activeRounds.length,submitted:submitted.length,attempts:submitted.reduce((n,x)=>n+x.history.length,0),corrections:submitted.reduce((n,x)=>n+Math.max(0,x.history.length-1),0),pending:submitted.filter(x=>x.last.correct===null).length,passed:graded.filter(x=>x.last.correct).length,needsWork:graded.filter(x=>!x.last.correct).length,graded:graded.length,actionable:current.filter(x=>api.submissionState(r,x.round,x.student.id).allowed).length,scheduled:current.filter(x=>x.availability==='scheduled').length,closedUnsubmitted:current.filter(x=>x.availability==='collected'&&!x.last).length,absent:records.filter(x=>x.absent&&x.round.status!=='withdrawn').length,records,tasks,stages,knowledge,letters:{sent:letters.length,read:letters.filter(l=>l.readAt).length,played:letters.filter(l=>l.playedAt).length},fastForward:r.rounds.some(q=>q.demoFastForward)};
 }
 function quizReportText(d){if(!d)return '本节课暂无可查看的数据。';return `${d.title}\n范围：${d.scope}\n班级：${d.className}\n来源：课堂作答与教师评价（演示）\n课程 ID：${d.lessonId}\n数据版本：${d.sourceRevision}\n\n任务数：${d.taskCount}\n已提交任务：${d.submitted}${d.student?' 项':' 人次'}\n作答次数：${d.attempts}\n订正次数：${d.corrections}\n待评价：${d.pending}\n最新通过：${d.passed}\n仍需巩固：${d.needsWork}\n尚未开放：${d.scheduled}\n\n`+(d.journey?'理解变化：'+d.journey.summary+'\n'+d.journey.steps.map(s=>s.title+' · '+s.status+'\n'+s.text+(s.feedback?'\n教师反馈：'+s.feedback:'')).join('\n\n')+'\n\n':'')+d.stages.map(s=>`${s.label}：${s.denominator?s.numerator+'/'+s.denominator+'（'+s.percent+'%）':s.status}`).join('\n')+'\n\n'+(d.teachingReviews||[]).map(x=>'教师讲评：'+x.title+'\n'+x.text).join('\n\n')+'\n\n'+d.records.map(x=>`${x.student.name} · ${x.label} · ${x.round.title}\n状态：${x.state}${x.absent?' · 本轮缺席，不计入统计':''}\n题目：${x.question}\n首次：${x.first?.answer||(x.first?.image?'手写作答，请到页面查看':'未提交')} · ${x.firstResult}\n最新：${x.last?.answer||(x.last?.image?'手写作答，请到页面查看':'未提交')} · ${x.latestResult}\n反馈：${x.feedback||'暂无教师反馈'}\n`+(x.history||[]).filter(a=>a.inquiry).map((a,i)=>'探究提交 '+(i+1)+' · 初始预测：'+a.inquiry.prediction.text+'\n'+a.inquiry.records.map((v,j)=>'观察 '+(j+1)+'：'+v.observation+'；条件 '+JSON.stringify(v.experiment)+'；模型结果 '+JSON.stringify(v.result)).join('\n')).join('\n')).join('\n')+`\n家长鼓励：${d.letters.sent} 封；已读 ${d.letters.read} 封；已播放 ${d.letters.played} 封。\n${d.fastForward?'延迟验证包含演示快进数据，并非实际经过三天。\n':''}未提交、缺席和待评价均不作为答错；一次通过不等于长期掌握。`}
 function reportText(d){
  const base=quizReportText(d);
  if(!d?.appActivities?.length)return base;
  return base+'\n\n互动应用结果（不计入试题总分）\n'+d.appActivities.map(app=>
   app.title+' · 第'+app.sessionNumber+'次课堂 · 资源V'+(app.version??'未知')+'\n'+
   (app.current?'已提交 '+app.submitted+'/'+app.expected+'；未提交 '+app.unsubmitted+'；缺席 '+app.absent:'历史提交 '+app.submitted+' 份；当时未交和缺席人数未记录')+'\n'+
   app.rows.map(row=>row.student.name+'：'+(row.attempt?
    row.attempt.correctCount+'/'+row.attempt.total+'组正确 · '+row.attempt.at+' · 提交ID '+row.attempt.id+'\n'+
    row.attempt.rows.map(word=>word.word+' → '+word.selected+' · '+(word.correct?'正确':'正确释义：'+word.meaning)).join('\n'):
    row.state==='absent'?'缺席':'未提交')).join('\n')
  ).join('\n\n')+'\n配对结果仅反映本次作答，不代表长期掌握。';
 }
 api.reportScope=scope;api.report=report;api.reportText=reportText;api.resultLabel=result;
})(window);
