/* Shared local prototype transport. All roles use stable school/student/course IDs.
 * This is intentionally not an authentication or cross-device backend. */
(function (host) {
  const KEY = 'hivemate:classroom:v1', IDENTITY = 'hivemate:classroom:student', EVENT = 'hivemate:classroom-change';
  const clone = value => JSON.parse(JSON.stringify(value));
  const id = () => crypto.randomUUID();
  const now = () => new Date().toISOString();
  const names = ['李','王','张','陈','刘','杨','赵','黄','周','吴','徐','孙','马','朱','胡','郭','何','林','高','罗','郑','梁','谢','宋','唐','许','韩','冯','邓','曹','彭','曾'];
  const given = ['晨','宇','欣','泽','宁','彤','睿','涵','博','怡','轩','琳','然','琪','涛','月','乐','悦','航','颖','阳','萱','洋','思','妍','辰','佳','明','瑶','静','文','昕'];
  const classes = [{id:'c1',name:'七年级(2)班',grade:7,count:30},{id:'c2',name:'七年级(4)班',grade:7,count:28},{id:'c3',name:'八年级(1)班',grade:8,count:32},{id:'c-tianji',name:'五年级(1)班 · 演示',grade:5,count:8}];
  const roster = classes.flatMap(c => Array.from({length:c.count},(_,i)=>({id:`${c.id}-s${String(i+1).padStart(2,'0')}`,name:names[i]+given[(i+c.grade)%32],classId:c.id,className:c.name,schoolId:'luohu-lab'})));
  function read() {
    const raw = localStorage.getItem(KEY);
    if (!raw) return {version:1,revision:0,rooms:[],letters:[]};
    const db = JSON.parse(raw);
    if (db.version!==1 || !Array.isArray(db.rooms) || !Array.isArray(db.letters)) throw Error('课堂记录暂时无法读取，请保留数据并重试。');
    for(const r of db.rooms){if(r.targetStudentIds)r.roster=roster.filter(s=>s.classId===r.classId).map(s=>r.roster.find(old=>old.id===s.id)||clone(s));}
    return db;
  }
  async function write(action) {
    const run = () => {const db=read();const result=action(db);db.revision++;localStorage.setItem(KEY,JSON.stringify(db));host.dispatchEvent(new Event(EVENT));return result;};
    if (navigator.locks) return navigator.locks.request(KEY,run);
    return run();
  }
  const roomOf = (db,rid) => {const r=db.rooms.find(r=>r.id===rid);if(!r)throw Error('这节课不存在，请返回课堂列表。');return r;};
  const roundOf = (r,qid) => {const q=r.rounds.find(q=>q.id===qid);if(!q)throw Error('任务已变更，请刷新后重试。');return q;};
  const member = (r,sid) => {const s=r.roster.find(s=>s.id===sid);if(!s)throw Error('当前学生不属于这个班级。');return s;};
  const active = (r,q) => {if(q.availableAt&&Date.now()<Date.parse(q.availableAt))throw Error('这项任务还未开放。');if(q.status!=='open'||!activityAcceptsAnswers(r,q)||r.status==='withdrawn'||(q.kind==='micro'||q.kind==='post')&&r.status!=='live')throw Error('老师已暂停或回收任务。你的草稿仍保留，可等待老师重新开放。');};
  const isRecipient=(r,q,sid)=>(!r.targetStudentIds||r.targetStudentIds.includes(sid))&&(!q?.recipientIds||q.recipientIds.includes(sid));
  const publicationVisible=(r,at=Date.now())=>!r.publication?.sendAt||Number.isFinite(Date.parse(r.publication.sendAt))&&at>=Date.parse(r.publication.sendAt);
  const eligibleStudents=(r,q)=>r.roster.filter(s=>isRecipient(r,q,s.id)&&!(q?.absent||r.absent).includes(s.id));
  function attempts(r,qid,sid) {return r.attempts.filter(a=>a.roundId===qid&&(!sid||a.studentId===sid));}
  function latest(r,qid,sid) {return attempts(r,qid,sid).at(-1);}
  function participationCandidates(r) {
    const session=r.sessions.at(-1);
    if(r.status!=='live'||!session)return [];
    return r.roster.filter(s=>{
      const p=r.participants[s.id];
      return isRecipient(r,null,s.id)&&!r.absent.includes(s.id)&&p&&(p.sessionId===session.id||!p.sessionId&&Date.parse(p.lastSeen)>=Date.parse(session.start));
    });
  }
  function pickStudent(candidates,drawnIds,cycle) {
    if(!candidates.length)throw Error('暂无可抽取的学生。');
    let pool=candidates.filter(s=>!drawnIds.includes(s.id)),drawn=drawnIds.slice(),nextCycle=cycle;
    if(!pool.length){drawn=[];nextCycle++;pool=candidates;}
    const value=new Uint32Array(1),limit=Math.floor(4294967296/pool.length)*pool.length;
    do{crypto.getRandomValues(value)}while(value[0]>=limit);
    const selected=pool[value[0]%pool.length];
    return {selected,drawnIds:[...drawn,selected.id],cycle:nextCycle};
  }
  function participationState(r) {
    const session=r.sessions.at(-1),state=session?.participation||{hands:[],turns:[],drawnIds:[],cycle:1,enabled:true};
    const candidates=participationCandidates(r),eligible=new Set(candidates.map(s=>s.id));
    return {...state,sessionId:session?.id,candidates,waiting:r.status==='live'?state.hands.filter(h=>h.status==='waiting'&&eligible.has(h.studentId)):[],active:r.status==='live'?state.turns.find(t=>t.status==='invited'&&eligible.has(t.studentId))||null:null};
  }
  function liveParticipation(r,sessionId) {
    const session=r.sessions.at(-1);
    if(r.status!=='live')throw Error('课堂尚未开始或已经结束。');
    if(!sessionId||session?.id!==sessionId)throw Error('课堂场次已变化，请重新进入本场课堂。');
    const state=session.participation||={hands:[],turns:[],drawnIds:[],cycle:1,enabled:true};
    const eligible=new Set(participationCandidates(r).map(s=>s.id));
    state.hands.filter(h=>['waiting','invited'].includes(h.status)&&!eligible.has(h.studentId)).forEach(h=>{h.status='expired';h.endedAt=now()});
    state.turns.filter(t=>t.status==='invited'&&!eligible.has(t.studentId)).forEach(t=>{t.status='expired';t.endedAt=now()});
    return state;
  }
  function closeParticipation(r) {
    const state=r.sessions.at(-1)?.participation;if(!state)return;
    state.hands.filter(h=>['waiting','invited'].includes(h.status)).forEach(h=>{h.status='expired';h.endedAt=now()});
    state.turns.filter(t=>t.status==='invited').forEach(t=>{t.status='ended';t.endedAt=now()});
  }
  function startSpeaking(r,state,studentId,source,hand,operationId) {
    if(state.turns.some(t=>t.status==='invited'))throw Error('请先结束当前学生的回答，再邀请下一位。');
    if(!participationCandidates(r).some(s=>s.id===studentId))throw Error('该生尚未加入本场课堂，或已标记缺席。');
    const waiting=hand||state.hands.find(h=>h.studentId===studentId&&h.status==='waiting');
    const turn={id:id(),studentId,source,handId:waiting?.id||null,operationId:operationId||null,status:'invited',at:now()};
    if(waiting)waiting.status='invited';state.turns.push(turn);return turn.id;
  }
  function submissionState(r,q,sid) {
    const last=latest(r,q.id,sid),request=last?.correct===false?last.correctionRequests?.at(-1):null;
    const state=taskState(r,q),correctionOnly=state==='collected'&&request?.attemptId===last?.id&&!!request?.id&&!!request.feedback?.trim()&&isRecipient(r,q,sid)&&r.roster.some(s=>s.id===sid)&&!(q.absent||r.absent).includes(sid)&&publicationVisible(r)&&(!q.availableAt||Date.now()>=Date.parse(q.availableAt));
    if(correctionOnly)return {allowed:true,request,correctionOnly:true,reason:'老师已向你开放本题订正，请按要求提交。'};
    const blocked=taskState(r,q)!=='open';
    if(blocked)return {allowed:false,request,reason:'老师已暂停或回收任务，或活动尚未开放。草稿已保留。'};
    if(!last)return {allowed:taskState(r,q)==='open',request:null,reason:'当前任务不接收作答，草稿已保留。'};
    if(last.correct===null)return {allowed:false,request:null,reason:last.correctionOf?'订正已提交，等待老师复评。':'答案已提交，等待老师评价。'};
    if(last.correct===true)return {allowed:false,request:null,reason:'本次作答已通过，可回看答案与反馈。'};
    if(!request)return {allowed:false,request:null,reason:'等待老师提出订正要求，原答案已保留。'};
    return {allowed:true,request,reason:'请按老师要求提交订正。'};
  }
  function summary(r,qid) {
    const q=roundOf(r,qid), eligible=eligibleStudents(r,q), rows=eligible.map(s=>({student:s,first:attempts(r,qid,s.id)[0],last:latest(r,qid,s.id),hints:r.hints.filter(h=>h.roundId===qid&&h.studentId===s.id)}));
    const graded=rows.filter(x=>x.last&&typeof x.last.correct==='boolean'), first=rows.filter(x=>x.first&&typeof x.first.correct==='boolean');
    return {rows,expected:eligible.length,submitted:rows.filter(x=>x.last).length,pending:rows.filter(x=>x.last&&x.last.correct===null).length,correct:graded.filter(x=>x.last.correct).length,graded:graded.length,firstCorrect:first.filter(x=>x.first.correct).length,firstGraded:first.length,help:rows.filter(x=>x.hints.length).length,kind:q.kind};
  }
  function taskState(r,q) {
    if(r.status==='withdrawn'||q.status==='withdrawn')return 'withdrawn';
    if(q.status==='paused')return 'paused';
    if(q.status==='collected'||(['micro','post'].includes(q.kind)&&r.status!=='live'))return 'collected';
    if(!activityAcceptsAnswers(r,q))return 'paused';
    return q.availableAt&&Date.now()<Date.parse(q.availableAt)?'scheduled':'open';
  }
  function nextRound(r,rounds,sid) {
    const open=rounds.filter(q=>taskState(r,q)==='open');
    return open.find(q=>submissionState(r,q,sid).allowed)||rounds.find(q=>submissionState(r,q,sid).correctionOnly)||open.at(-1)||rounds.find(q=>taskState(r,q)==='scheduled')||rounds.at(-1);
  }
  function learning(r,sid) {
    return r.rounds.filter(q=>isRecipient(r,q,sid)&&(q.status!=='withdrawn'||attempts(r,q.id,sid).length)).map(q=>{const list=attempts(r,q.id,sid),a=list.at(-1),availability=taskState(r,q);return {round:q,first:list[0],last:a,availability,state:availability==='withdrawn'?'任务已撤回 · 留存记录':!a?({scheduled:'尚未开放',paused:'老师已暂停',collected:'已回收 · 未提交',open:'待完成'}[availability]):a.correct===null?(a.correctionOf?'订正待复评':'待教师评价'):a.correct===false?(submissionState(r,q,sid).request?(submissionState(r,q,sid).allowed?'待订正':'订正待开放'):'等待老师安排订正'):q.kind==='delayed'?'本次延迟检测通过':q.kind==='post'?'本次变式检测通过':list.length>1?'本题已订正':'本次作答通过'};});
  }
  function validDeckExperiment(e){return !e||['buoyancy','cylinder'].includes(e.type)&&[e.volume,e.ratio,e.density,e.depth,e.radius,e.height,e.segments].every(Number.isFinite)&&e.volume>=50&&e.volume<=1000&&e.ratio>=0&&e.ratio<=100&&[1000,1100].includes(e.density)&&e.depth>=0&&e.depth<=45&&(e.ratio===100||e.depth===0)&&e.radius>=1&&e.radius<=6&&e.height>=2&&e.height<=12&&[8,16,32].includes(e.segments);}
  function inquirySpec(r,taskId,pageId){
    const d=r?.lessonDeck,p=d?.pages.find(p=>p.kind==='practice'&&(pageId?p.id===pageId:p.taskId===taskId));
    if(!d||!p||!p.reviewed)return null;
    const pages=d.pages.slice(0,d.pages.indexOf(p)).filter(p=>p.reviewed&&p.experiment&&validDeckExperiment(p.experiment)).map(p=>({id:p.id,title:p.title,body:p.body,kind:'explore',minutes:p.minutes,reviewed:true,experiment:clone(p.experiment)}));
    return pages.length?{version:1,deckId:d.id,deckVersion:d.version,sourcePageId:p.id,pages}:null;
  }
  const predictionOf=(r,qid,sid)=>(r.predictions||[]).find(p=>p.roundId===qid&&p.studentId===sid);
  function inquirySummary(r,qid){const q=roundOf(r,qid),rows=eligibleStudents(r,q);return {predicted:rows.filter(s=>predictionOf(r,qid,s.id)).length,evidence:rows.filter(s=>latest(r,qid,s.id)?.inquiry).length};}
  const experimentKey=e=>JSON.stringify(e.type==='cylinder'?[e.type,e.radius,e.height,e.segments]:[e.type,e.volume,e.ratio,e.density,e.depth]);
  function inquiryEvidence(r,q,sid,input){
    if(!q.inquiry)return null;
    const prediction=predictionOf(r,q.id,sid);if(!prediction)throw Error('请先保存预测，再操作并提交探究证据。');
    if(!input||!Array.isArray(input.records)||input.records.length<2||input.records.length>6)throw Error('请记录两至六组探究条件与观察。');
    const records=input.records.map(x=>{if(!x||typeof x!=='object')throw Error('探究记录无效。');const page=q.inquiry.pages.find(p=>p.id===x.pageId),e=x.experiment;
      if(!page||!e||e.type!==page.experiment.type||!validDeckExperiment(e))throw Error('探究页面或实验参数无效，请使用本轮已发布内容。');
      if(!x.observation?.trim()||x.observation.length>1200)throw Error('请填写每组观察（最多1200字）。');
      const result=e.type==='cylinder'?{area:3.14*e.radius**2,volume:3.14*e.radius**2*e.height}:{displaced:e.volume*e.ratio/100,force:e.density*9.8*(e.volume*e.ratio/100)/1e6};
      return {pageId:page.id,pageTitle:page.title,experiment:Object.fromEntries(['type','volume','ratio','density','depth','compare','radius','height','segments'].map(k=>[k,e[k]])),observation:x.observation.trim(),result};
    });
    if(new Set(records.map(x=>experimentKey(x.experiment))).size<2)throw Error('请至少记录两组不同条件，再比较并说明。');
    const allowed=r.interventions.filter(i=>i.roundId===q.id&&(i.targetStudents?i.targetStudents.includes(sid):i.target==='all'||i.target===sid));
    const reviewIds=Array.isArray(input.reviewIds)?input.reviewIds:[];
    if(reviewIds.some(id=>!allowed.some(i=>i.id===id)))throw Error('讲评来源不属于当前任务或接收范围。');
    return {version:1,deckId:q.inquiry.deckId,deckVersion:q.inquiry.deckVersion,prediction:clone(prediction),records,reviewIds:clone(reviewIds)};
  }
  function taskMaterials(task,resources){
    if(task?.materialRefs===undefined)return [];
    if(!Array.isArray(task.materialRefs))throw Error('任务资料引用格式无效。');
    return task.materialRefs.map(range=>{
      const resource=range&&resources.find(r=>r.resourceId===range.resourceId&&r.version===range.version);
      if(!resource||resource.purpose!=='reading'||resource.audience!=='学生'||!resource.uploadedFile)throw Error('任务引用的学生阅读资料已移除或用途已变更，请重新核对。');
      if(resource.uploadedFile.format==='pdf'&&(!Number.isInteger(range.startPage)||!Number.isInteger(range.endPage)||range.startPage<1||range.endPage<range.startPage)||resource.uploadedFile.format==='image'&&(range.startPage!==undefined||range.endPage!==undefined))throw Error('任务资料页码范围无效。');
      return {resource:clone(resource),range:clone(range)};
    });
  }
  function publish(course,teacher) {
    return write(db=>{
      const publication=course.publication||null;
      if(publication){for(const key of ['sendAt','viewFrom','viewUntil'])if(publication[key]&&!Number.isFinite(Date.parse(publication[key])))throw Error('课程发布时间无效。');if(publication.viewUntil&&Date.parse(publication.viewUntil)<=Math.max(publication.viewFrom?Date.parse(publication.viewFrom):0,publication.sendAt?Date.parse(publication.sendAt):0))throw Error('资料查看结束时间须晚于发送和开放时间。');}
      (course.tasks||[]).forEach(t=>taskMaterials(t,course.resources||[]));
      if((course.resources||[]).some(r=>!r.reviewed))throw Error('请先核对所有教学资源。');
      if((!course.tasks.length&&!course.activities?.length&&!course.resources?.length)||course.tasks.some(t=>!t.reviewed||!t.stem.trim()))throw Error('请先加入授课资料或活动，并核对已有课堂任务。');
      const flowErrors=activityErrors(course.activities,course.resources||[],course.tasks);
      if(flowErrors.length)throw Error(flowErrors.join('；'));
      const activities=course.activities?.length?clone(course.activities):null;
      if(course.lessonDeck){const d=course.lessonDeck;if(d.needsSync||!Array.isArray(d.pages)||!d.pages.length||new Set(d.pages.map(p=>p.id)).size!==d.pages.length||d.pages.some(p=>!['intro','explore','practice','summary'].includes(p.kind)||!validDeckExperiment(p.experiment)||!p.reviewed||!p.title?.trim()||!p.body?.trim()||!Number.isFinite(p.minutes)||p.minutes<1||p.minutes>60||p.kind==='practice'&&!course.tasks.some(t=>t.id===p.taskId)))throw Error('请先核对并审核整课课件的每一页及关联任务。');}
      let r=db.rooms.find(x=>x.id===course.id);
      const publishedDeck=course.lessonDeck?clone({...course.lessonDeck,history:[],sourceNote:''}):null;
      const snapshot={lessonTopic:course.lessonTopic,activities,hintLevel:course.hintLevel,lessonDeck:publishedDeck,resources:clone((course.resources||[]).filter(x=>(x.audience==='学生'||!x.audience&&['互动课件','教学动画'].includes(x.kind))&&x.kind!=='教案'&&x.kind!=='练习').map(x=>({...x,materials:(x.materials||[]).filter(m=>!m.attachmentId)}))),revision:course.revision,title:course.title,goal:course.goal,book:course.book,chapter:course.chapter,tasks:clone(course.tasks),script:course.script?clone(course.script):null,assignment:course.assignment?clone(course.assignment):null,at:now()};
      if(r){if(JSON.stringify(r.targetStudentIds||null)!==JSON.stringify(course.targetStudentIds||null))throw Error('已发布课程不能更换接收学生，请新建针对性课程。');if(r.classId!==course.classId)throw Error('已发布课程不能更换班级，请复用为新课程。');if(r.status==='live')throw Error('请先结束本次课堂，再发布修订版本。');if(r.revision===course.revision)return r.id;r.versions.push(snapshot);Object.assign(r,{activities,lessonDeck:publishedDeck,title:course.title,goal:course.goal,book:course.book,chapter:course.chapter,resources:clone((course.resources||[]).filter(x=>(x.audience==='学生'||!x.audience&&['互动课件','教学动画'].includes(x.kind))&&x.kind!=='教案'&&x.kind!=='练习').map(x=>({...x,materials:(x.materials||[]).filter(m=>!m.attachmentId)}))),tasks:clone(course.tasks),revision:course.revision,status:'ready'});}
      else {r={lessonTopic:course.lessonTopic,activities,lessonDeck:publishedDeck,id:course.id,demoLesson:course.demoLesson===true,demoContentVersion:course.demoContentVersion||0,demoTopic:course.demoTopic||'',demoStage:-1,schoolId:'luohu-lab',classId:course.classId,title:course.title,goal:course.goal,book:course.book,chapter:course.chapter,teacher,revision:course.revision,versions:[snapshot],resources:clone((course.resources||[]).filter(x=>(x.audience==='学生'||!x.audience&&['互动课件','教学动画'].includes(x.kind))&&x.kind!=='教案'&&x.kind!=='练习').map(x=>({...x,materials:(x.materials||[]).filter(m=>!m.attachmentId)}))),tasks:clone(course.tasks),targetStudentIds:course.targetStudentIds?clone(course.targetStudentIds):null,roster:clone(roster.filter(s=>s.classId===course.classId)),status:'ready',participants:{},absent:[],rounds:[],attempts:[],hints:[],requests:[],interventions:[],sessions:[],createdAt:now()};if(!r.roster.length)throw Error('请先为该班级建立学生名册。');db.rooms.push(r);}
      r.publication=publication?clone(publication):null;
      r.resources=r.resources.map(ref=>({...ref,availability:publication?clone(publication):undefined}));
      snapshot.publication=r.publication;snapshot.resources=clone(r.resources);
      if(course.deliveryStyle==='paper-plane'){
        (r.deliveries||=[]).push({id:id(),kind:'course',revision:r.revision,at:now(),availableAt:r.publication?.sendAt||now(),teacher:r.teacher,resourceIds:r.resources.filter(x=>x.audience==='学生'&&x.kind!=='教案'&&x.kind!=='练习').map(x=>x.resourceId)});
      }
      return r.id;
    });
  }
  function deckRound(r,pageId){const d=r.lessonDeck,p=d?.pages.find(p=>p.id===pageId);if(!p||p.kind!=='practice')return null;return r.rounds.filter(q=>q.kind==='micro'&&!q.sourceActivityId&&q.taskId===p.taskId&&q.status!=='withdrawn'&&q.sessionId===(r.sessions.at(-1)?.id||null)&&(q.sourcePageId?q.sourcePageId===pageId&&q.deckId===d.id&&q.deckVersion===d.version:q.revision===r.revision)).at(-1)||null;}
  function knowledge(sid){
    const groups=new Map();
    for(const r of read().rooms.filter(r=>r.status!=='withdrawn'&&r.roster.some(s=>s.id===sid)))for(const item of learning(r,sid).filter(x=>x.last)){
      const key=r.id+':'+(item.round.knowledge||r.chapter),group=groups.get(key)||{id:key,roomId:r.id,title:item.round.knowledge||r.chapter,course:r.title,records:[],state:'待确认'};
      group.records.push(item);groups.set(key,group);
    }
    return [...groups.values()].map(g=>{const last=g.records.slice().sort((a,b)=>Date.parse(a.last.at)-Date.parse(b.last.at)).at(-1);g.state=last.last.correct===null?'等待教师确认':last.last.correct===false?'仍需巩固':last.round.kind==='delayed'?'本次延迟检测通过':last.round.kind==='post'?'本次变式检测通过':'已完成本次任务，待后续验证';return g});
  }
  // Stable groups derived from the immutable room roster. Recipient IDs are snapshotted on each intervention.
  function groups(r){const count=Math.min(6,r.roster.length);return Array.from({length:count},(_,i)=>({id:"group:"+i,name:"第"+["一","二","三","四","五","六"][i]+"组",members:r.roster.filter((_,j)=>Math.floor(j*count/r.roster.length)===i).map(s=>s.id)}));}
  const activityKinds=['lecture','reading','answer','experiment','interactive'];
  function activityResources(kind,resources){
    return resources.filter(r=>{
      if(kind==='interactive')return r.audience==='学生'&&(validInteractiveApp(r.app)||['html','package'].includes(r.uploadedFile?.format));
      if(kind==='lecture')return !['教案','练习'].includes(r.kind);
      if(r.audience!=='学生')return false;
      if(kind==='reading')return r.kind==='教学资料'&&r.purpose==='reading';
      if(kind==='experiment')return ['互动课件','教学动画'].includes(r.kind)&&
        (['chemistry','geometry'].includes(r.interactiveDemo)&&r.artifactVersion===1||/浮力|排水体积/.test(r.title+' '+r.goal));
      return false;
    });
  }
  function activityErrors(activities,resources,tasks){
    if(!activities?.length)return [];
    const errors=[];
    if(new Set(activities.map(a=>a.id)).size!==activities.length)errors.push('活动标识重复。');
    for(const [index,a] of activities.entries()){
      const label='第 '+(index+1)+' 项活动';
      if(!a.id||!activityKinds.includes(a.kind)||!a.title?.trim())errors.push(label+'需要类型和名称。');
      if(a.kind==='answer'&&!tasks.some(t=>t.id===a.taskId&&t.reviewed&&t.stem?.trim()&&t.answer?.trim()&&t.analysis?.trim()))errors.push(label+'需要关联已审核的本课课堂任务。');
      if(a.resource){
        const found=activityResources(a.kind,resources).find(r=>r.resourceId===a.resource.id&&r.version===a.resource.version);
        if(!found?.reviewed)errors.push(label+'引用的资料版本缺失、未审核或用途不匹配。');
      }else if(a.kind==='reading'||a.kind==='experiment'||a.kind==='interactive')errors.push(label+'需要选择本课资料。');
      else if(a.kind==='lecture'&&!a.instructions?.trim())errors.push(label+'需要填写讲授内容或选择讲授资料。');
    }
    return errors;
  }
  function activityState(r){
    const session=r.sessions?.at(-1);
    return session?.revision===r.revision?session.activities:null;
  }
  function liveActivitySession(r,revision,sessionId){
    const session=r.sessions.at(-1);
    if(r.status!=='live'||!r.activities?.length||r.revision!==revision||session?.id!==sessionId)
      throw Error('课堂或活动流程已变更，请刷新后重试。');
    return session;
  }
  function activityAcceptsAnswers(r,q){
    if(!q.sourceActivityId)return true;
    const state=activityState(r);
    return state?.currentId===q.sourceActivityId&&!state.paused&&state.roundIds[q.sourceActivityId]===q.id;
  }
  function collectOpenRounds(r,except){
    r.rounds.filter(q=>q.id!==except&&['micro','post'].includes(q.kind)&&q.status==='open').forEach(q=>q.status='collected');
  }
  function practiceRound(r,taskId){
    const session=r.sessions.at(-1)?.id,task=r.tasks.find(t=>t.id===taskId);
    if(!task)return null;
    const direct=r.rounds.filter(q=>q.kind==='micro'&&q.taskId===taskId&&q.sessionId===session).at(-1);
    if(direct)return direct;
    // Older worksheet rounds deliberately have no taskId. Reuse only an exact,
    // unambiguous published snapshot; retain all distinct worksheet instances.
    const fingerprint=t=>JSON.stringify([t.stem,t.options||[],t.correctOption||'',t.maxScore??null,t.answer||'',t.analysis||'',t.stemImages||[]]);
    const signature=fingerprint(task);
    if(r.tasks.filter(t=>fingerprint(t)===signature).length!==1)return null;
    return r.rounds.filter(q=>q.kind==='micro'&&q.worksheetId&&!q.taskId&&q.sessionId===session&&fingerprint(q)===signature).at(-1)||null;
  }
  function releaseRound(room, config, batch=false) {
    const {kind}=config;
    const publishedTask=kind==='micro'&&room.tasks.find(t=>t.id===config.taskId);
    if(publishedTask)config={...config,maxScore:publishedTask.maxScore??null,choiceKind:publishedTask.choiceKind,stemImages:publishedTask.stemImages,questionType:publishedTask.questionType,options:publishedTask.options,correctOption:publishedTask.correctOption,paperSource:publishedTask.paperSource};
    if(config.maxScore!=null&&(!Number.isFinite(config.maxScore)||config.maxScore<=0||config.maxScore>1000||Math.abs(config.maxScore*100-Math.round(config.maxScore*100))>1e-7))throw Error('题目满分须为0到1000之间的正数，最多两位小数。');
    if(config.choiceKind==='judgment'&&(config.questionType!=='single'||config.options?.length!==2||config.options[0]?.text!=='正确'||config.options[1]?.text!=='错误'))throw Error('判断题须使用正确、错误两个固定选项。');
    if(config.questionType==='single'){
      if(!Array.isArray(config.options)||config.options.length<2||config.options.length>8||config.options.some(o=>typeof o.id!=='string'||!o.id||!o.text?.trim())||new Set(config.options.map(o=>o.id)).size!==config.options.length||new Set(config.options.map(o=>o.text.trim())).size!==config.options.length||!config.options.some(o=>o.id===config.correctOption)||!(config.maxScore>0))throw Error('请核对单选题选项、正确选项和满分。');
      if(config.inquiryEnabled)throw Error('单选题请独立发布，不作为探究证据表。');
    }
    if(config.sourcePageId){
      const deck=room.lessonDeck,page=deck?.pages.find(p=>p.id===config.sourcePageId);
      const task=room.tasks.find(t=>t.id===page?.taskId);
      if(kind!=='micro'||!deck||deck.id!==config.deckId||deck.version!==config.deckVersion||page?.kind!=='practice'||
        !task||task.id!==config.taskId||task.stem!==config.stem||task.answer!==config.answer||
        task.analysis!==config.analysis||!page.reviewed||!task.reviewed)
        throw Error('课件页或题目版本已变更，请使用已发布课件。');
      if(room.status!=='live')throw Error('请先开始课堂。');
      const existing=deckRound(room,page.id);
      if(existing)return existing.id;
    }
    const recipients=config.recipientIds;
    if(recipients&&(!recipients.length||new Set(recipients).size!==recipients.length||
      recipients.some(sid=>!room.roster.some(s=>s.id===sid)||!isRecipient(room,null,sid))))
      throw Error('请选择有效的接收学生。');
    if(config.draftId){
      const existing=room.rounds.find(q=>q.draftId===config.draftId);
      if(existing)return existing.id;
    }
    if(!config.reviewed||!config.stem?.trim())throw Error('请先确认任务和评价要求。');
    if(kind==='preview'&&room.status!=='ready')throw Error('课前导学在开课前发布；已开课请使用课堂任务。');
    if(['micro','post'].includes(kind)&&room.status!=='live')throw Error('请先开始课堂。');
    if(room.status==='withdrawn')throw Error('课程已撤回。');
    if(config.independentHomework!==undefined&&typeof config.independentHomework!=='boolean')throw Error('作业来源设置无效。');
    if(config.independentHomework&&(kind!=='homework'||config.parentRoundId||room.status!=='ended'))throw Error('请结束本节课后，再按本课内容布置作业。');
    if(['post','delayed','homework','practice'].includes(kind)&&!config.independentHomework&&
      !room.rounds.some(q=>q.id===config.parentRoundId&&q.kind==='micro'&&q.status!=='withdrawn'))
      throw Error('请选择有效的来源课堂任务。');
    if(kind==='post'&&!room.interventions.some(x=>x.roundId===config.parentRoundId))
      throw Error('先确认卡点并记录教学干预，再发布后测。');
    if(kind==='delayed'&&!room.rounds.some(q=>q.kind==='post'&&q.parentRoundId===config.parentRoundId&&q.status!=='withdrawn'))
      throw Error('请先发布对应的即时后测。');
    if(kind==='practice'&&(!config.answer?.trim()||!config.analysis?.trim()||!config.due||
      config.due<new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Shanghai'})))
      throw Error('请核对答案、解析和有效截止日期。');
    if(config.purpose==='assessment'){
      const source=room.rounds.find(q=>q.id===config.sourceRoundId&&q.status!=='withdrawn');
      if(kind!=='practice'||!source||(source.kind==='micro'?source.id:source.parentRoundId)!==config.parentRoundId)throw Error('检测的来源问题与课堂任务不一致。');
      if(!recipients?.length||!Array.isArray(config.sourceEvidence)||config.sourceEvidence.length!==recipients.length)throw Error('请核对检测对象及来源原答。');
      config=clone(config);
      config.sourceEvidence=recipients.map(studentId=>{
        const a=latest(room,source.id,studentId),evidence=config.sourceEvidence.find(x=>x.studentId===studentId);
        if(!isRecipient(room,source,studentId)||(source.absent||room.absent).includes(studentId)||!a||typeof a.correct!=='boolean')throw Error('请先核对所选学生的原答与评价，未提交、待评价及缺席不作为已确认问题。');
        if(!evidence||a.id!==evidence.attemptId||(a.grades?.length||0)!==evidence.gradeCount)throw Error('来源作答或评价已更新，请重新核对原答依据后审核。');
        return {studentId,attemptId:a.id,gradeCount:a.grades?.length||0,correct:a.correct,feedback:a.feedback||''};
      });
      config.hintLimit=0;config.hints=[];config.disabledHints=[];
    }
    if(kind==='homework'&&(!config.advanced?.trim()||!config.due))throw Error('请填写两套巩固任务与截止日期。');
    if(kind==='delayed'&&(!config.availableAt||!Number.isFinite(Date.parse(config.availableAt))))
      throw Error('请选择延迟检测开放日期。');
    if(!batch&&['micro','post'].includes(kind))collectOpenRounds(room);
    const round={
      ...clone(config),
      taskMaterials:kind==='micro'?taskMaterials(room.tasks.find(t=>t.id===config.taskId),room.resources||[]):[],
      inquiry:kind==='micro'&&config.inquiryEnabled?inquirySpec(room,config.taskId,config.sourcePageId):null,
      id:id(),revision:room.revision,sessionId:room.sessions.at(-1)?.id||null,status:'open',
      createdAt:now(),absent:clone(room.absent),disabledHints:[],hintLimit:config.hintLimit??1,
    };
    room.rounds.push(round);
    return round.id;
  }
  function submitAnswer(db,rid,qid,sid,payload){
      const r=roomOf(db,rid),q=roundOf(r,qid);member(r,sid);
      if(!isRecipient(r,q,sid))throw Error('当前学生不在本任务接收范围。');
      const duplicate=r.attempts.find(a=>a.id===payload.id);
      if(duplicate){if(duplicate.studentId!==sid||duplicate.roundId!==qid)throw Error('提交标识冲突，请刷新后重试。');return duplicate.id;}
      if(!r.participants[sid])throw Error('请先加入课堂。');
      if(q.availableAt&&Date.now()<Date.parse(q.availableAt))throw Error('这项延迟检测还未开放。');
      const prior=latest(r,qid,sid);
      if(prior&&q.kind==='homework'&&prior.choice!==payload.choice)throw Error('提交后不能换套，可继续订正当前作业。');
      const permission=submissionState(r,q,sid);
      if(!permission.allowed)throw Error(permission.reason);
      if(prior&&(payload.correctionOf!==prior.id||payload.correctionRequestId!==permission.request.id))throw Error('订正要求已更新，请重新查看老师反馈后提交。');
      if(!prior&&(payload.correctionOf||payload.correctionRequestId))throw Error('找不到本次订正对应的原答。');
      const selected=q.questionType==='single'?q.options.find(o=>o.id===payload.selectedOption):null;
      if(q.questionType==='single'&&!selected)throw Error('请选择本题的一个有效选项。');
      if(!selected&&!payload.answer?.trim()&&!payload.image)throw Error('请写下答案或添加手写作答。');
      if(payload.image&&(!/^data:image\/(png|jpeg|webp);base64,/.test(payload.image)||payload.image.length>1600000))throw Error('图片过大或格式不支持，请压缩后重试。');
      if(q.kind==='homework'&&!(q.exploration?.trim()?['basic','advanced','exploration']:['basic','advanced']).includes(payload.choice))throw Error('请选择本轮提供的一套分层任务。');
      if(q.kind==='project'&&!payload.contribution?.trim())throw Error('请说明你的个人贡献。');
      const inquiry=inquiryEvidence(r,q,sid,payload.inquiry);
      const a={id:payload.id||id(),studentId:sid,roundId:qid,answer:payload.answer?.trim()||'',image:payload.image||'',choice:q.kind==='homework'?payload.choice:'',contribution:payload.contribution||'',source:'student',...(inquiry?{inquiry}:{}),...(prior?{correctionOf:prior.id,correctionRequestId:permission.request.id,correctionRequirement:clone(permission.request)}:{}),hintLevel:r.hints.filter(h=>h.roundId===qid&&h.studentId===sid).length,correct:null,feedback:'',grades:[],at:now(),late:!!(q.due&&Date.now()>Date.parse(q.due+'T23:59:59+08:00'))};
      if(selected){
        a.selectedOption=selected.id;a.answer=selected.id+'. '+selected.text;a.image='';a.correct=selected.id===q.correctOption;a.score=a.correct?q.maxScore:0;a.maxScore=q.maxScore;a.scoringMethod='automatic';
        a.feedback=a.correct?'本题选择正确。':'本题选择有误，请等待老师讲评或安排订正。';
        a.grades=[{correct:a.correct,score:a.score,maxScore:q.maxScore,feedback:a.feedback,teacher:'系统自动核对',method:'automatic',at:a.at}];
      }
      q.absent=(q.absent||r.absent).filter(x=>x!==sid);r.absent=r.absent.filter(x=>x!==sid);r.attempts.push(a);return a.id;
  }
  function validInteractiveApp(app){
    if(!app||app.schemaVersion!==1||!app.prompt?.trim())return false;
    if(app.template==='callout')return ['stars','wheel','cards'].includes(app.mode);
    const ps=app.pairs;
    return app.template==='word-match'&&Array.isArray(ps)&&ps.length>=2&&ps.length<=10&&ps.every(p=>p.id&&p.word?.trim()&&p.meaning?.trim())&&new Set(ps.map(p=>p.id)).size===ps.length&&new Set(ps.map(p=>p.word.trim().toLowerCase())).size===ps.length&&new Set(ps.map(p=>p.meaning.trim())).size===ps.length;
  }
  function appContext(r,aid,sessionId){
    const session=r.sessions.at(-1),activity=r.activities?.find(a=>a.id===aid),resource=r.resources?.find(v=>v.resourceId===activity?.resource?.id&&v.version===activity.resource.version);
    if(!session||session.id!==sessionId||activity?.kind!=='interactive'||!validInteractiveApp(resource?.app))throw Error('活动或课堂场次已变化，请重新进入。');
    return {session,activity,resource,state:activityState(r)};
  }
  const api={publicationVisible,practiceRound,pickStudent,participationCandidates,participationState,submissionState,activityResources,activityErrors,activityState,inquirySpec,predictionOf,inquirySummary,isRecipient,eligibleStudents,groups,KEY,IDENTITY,EVENT,read,roster,classes,attempts,latest,summary,learning,publish,knowledge,taskState,nextRound,
    identity(){return roster.find(s=>s.id===localStorage.getItem(IDENTITY))||roster[0];},
    setIdentity(sid){if(!roster.some(s=>s.id===sid))throw Error('请选择有效学生。');localStorage.setItem(IDENTITY,sid);host.dispatchEvent(new Event(EVENT));},
    renameCourse(rid,title){return write(db=>{const room=roomOf(db,rid);if(typeof title!=='string'||!title.trim()||title.trim().length>100)throw Error('请填写100字以内的课程名称。');room.title=title.trim();});},
    sendMaterials(rid,revision,requestId){return write(db=>{
      const r=roomOf(db,rid);if(r.status==='withdrawn'||!publicationVisible(r))throw Error('本课尚未发送或已撤回。');
      if(r.revision!==revision)throw Error('发布版本已变化，请核对本课资料后再发送。');
      if(typeof requestId!=='string'||!requestId.trim())throw Error('发送标识无效，请重试。');
      const prior=(r.deliveries||[]).find(x=>x.id===requestId);if(prior){if(prior.kind!=='materials'||prior.revision!==revision)throw Error('发送标识与原记录不一致。');return clone(prior);}
      if(r.publication?.viewUntil&&Date.now()>=Date.parse(r.publication.viewUntil))throw Error('资料查看时段已结束，请先调整发布设置。');
      const resourceIds=r.resources.filter(x=>x.audience==='学生'&&x.kind!=='教案'&&x.kind!=='练习').map(x=>x.resourceId);
      if(!resourceIds.length)throw Error('本课暂无可发送给学生的资料，请先在发布设置中确认用途。');
      const delivery={id:requestId,kind:'materials',revision,at:now(),availableAt:now(),teacher:r.teacher,resourceIds};(r.deliveries||=[]).push(delivery);return clone(delivery);
    });},
    addMaterials(rid,resources,revision,requestId){return write(db=>{
      const r=roomOf(db,rid);
      if(r.status!=='live'||!publicationVisible(r))throw Error('请在正在进行的课堂中补充资料。');
      if(r.revision!==revision)throw Error('课堂版本已变化，请重新打开上传窗口。');
      if(!requestId||!Array.isArray(resources)||!resources.length)throw Error('请先保存要加入课堂的资料。');
      if(resources.some(x=>!x.resourceId||!Number.isInteger(x.version)||x.audience!=='学生'||x.kind!=='教学资料'||!x.uploadedFile?.material?.attachmentId))throw Error('仅可加入已保存且允许学生查看的文件资料。');
      const prior=(r.materialUpdates||[]).find(x=>x.id===requestId);
      if(prior){if(JSON.stringify(prior.resourceIds)!==JSON.stringify(resources.map(x=>x.resourceId)))throw Error('资料请求已变化，请重试。');return;}
      for(const value of resources){const existing=r.resources.find(x=>x.resourceId===value.resourceId);if(existing&&existing.version!==value.version)throw Error('本课已有该资料的其他版本，请在课后修订。');if(!existing)r.resources.push({...clone(value),availability:r.publication?clone(r.publication):undefined});}
      (r.materialUpdates||=[]).push({id:requestId,at:now(),sessionId:r.sessions.at(-1)?.id,resourceIds:resources.map(x=>x.resourceId)});
    });},
    start(rid){return write(db=>{const r=roomOf(db,rid);if(r.status==='withdrawn')throw Error('课程已撤回，请重新发布。');if(!publicationVisible(r))throw Error('尚未到定时发送时间，请先在发布设置中调整。');if(r.status==='live')return;const wasReady=r.status==='ready';r.status='live';r.rounds.filter(q=>q.kind==='preview'&&['open','paused'].includes(q.status)).forEach(q=>q.status='collected');r.sessions.push({id:id(),start:now(),revision:r.revision});if(wasReady)Object.values(r.participants).forEach(p=>p.sessionId=r.sessions.at(-1).id);});},
    end(rid){return write(db=>{const r=roomOf(db,rid);closeParticipation(r);r.status='ended';if(r.sessions.length)r.sessions.at(-1).end=now();r.rounds.filter(q=>['micro','post'].includes(q.kind)&&['open','paused'].includes(q.status)).forEach(q=>q.status='collected');});},
    withdraw(rid){return write(db=>{const r=roomOf(db,rid);closeParticipation(r);r.status='withdrawn';r.rounds.forEach(q=>q.status='withdrawn');});},
    join(rid,sid){return write(db=>{const r=roomOf(db,rid);member(r,sid);if(!isRecipient(r,null,sid))throw Error('当前学生不在本课接收范围。');if(r.status==='withdrawn')throw Error('课程已撤回。');if(!publicationVisible(r))throw Error('这节课尚未发送。');r.participants[sid]={joinedAt:r.participants[sid]?.joinedAt||now(),lastSeen:now(),sessionId:r.status==='live'?r.sessions.at(-1)?.id:null};r.absent=r.absent.filter(x=>x!==sid);r.rounds.filter(q=>q.status==='open').forEach(q=>{q.absent=(q.absent||r.absent).filter(x=>x!==sid)});});},
    absence(rid,sid,absent,qid){return write(db=>{const r=roomOf(db,rid);member(r,sid);const q=qid?roundOf(r,qid):r.rounds.at(-1);if(q){q.absent=(q.absent||r.absent).filter(x=>x!==sid);if(absent)q.absent.push(sid);}r.absent=r.absent.filter(x=>x!==sid);if(absent)r.absent.push(sid);if(r.status==='live'&&r.sessions.at(-1)?.participation)liveParticipation(r,r.sessions.at(-1).id);});},
    raiseHand(rid,sid,sessionId){return write(db=>{
      const r=roomOf(db,rid);member(r,sid);if(!isRecipient(r,null,sid))throw Error('当前学生不在本课接收范围。');
      const state=liveParticipation(r,sessionId);
      if(!participationCandidates(r).some(s=>s.id===sid))throw Error('请先加入本场课堂。');
      const old=state.hands.find(h=>h.studentId===sid&&['waiting','invited'].includes(h.status));if(old)return old.id;
      if(state.turns.some(t=>t.studentId===sid&&t.status==='invited'))throw Error('老师已经邀请你回答。');
      if(!state.enabled)throw Error('老师暂时关闭了举手，请先听讲。');
      const hand={id:id(),studentId:sid,status:'waiting',at:now()};state.hands.push(hand);return hand.id;
    });},
    lowerHand(rid,sid,handId,sessionId){return write(db=>{
      const r=roomOf(db,rid);member(r,sid);if(!isRecipient(r,null,sid))throw Error('当前学生不在本课接收范围。');
      const state=liveParticipation(r,sessionId),hand=state.hands.find(h=>h.id===handId&&h.studentId===sid);
      if(!hand)throw Error('这条举手记录不属于当前学生。');if(!['waiting','invited'].includes(hand.status))return;
      hand.status='withdrawn';hand.endedAt=now();state.turns.filter(t=>t.handId===handId&&t.status==='invited').forEach(t=>{t.status='declined';t.endedAt=now()});
    });},
    inviteHand(rid,handId,sessionId){return write(db=>{
      const r=roomOf(db,rid),state=liveParticipation(r,sessionId),hand=state.hands.find(h=>h.id===handId);
      if(!hand)throw Error('找不到这条举手记录。');
      const existing=state.turns.find(t=>t.handId===handId);if(existing)return existing.id;
      if(hand.status!=='waiting')throw Error('该生已经放下手，或邀请已失效。');
      return startSpeaking(r,state,hand.studentId,'hand',hand);
    });},
    drawStudent(rid,sessionId,operationId){return write(db=>{
      const r=roomOf(db,rid),state=liveParticipation(r,sessionId);
      if(typeof operationId!=='string'||!operationId||operationId.length>100)throw Error('请重新开始随机点名。');
      const existing=state.turns.find(t=>t.operationId===operationId);if(existing)return existing.id;
      if(state.turns.some(t=>t.status==='invited'))throw Error('请先结束当前学生的回答，再邀请下一位。');
      const candidates=participationCandidates(r);if(!candidates.length)throw Error('暂无已加入且未标缺席的学生。');
      const pick=pickStudent(candidates,state.drawnIds,state.cycle),turn=startSpeaking(r,state,pick.selected.id,'random',null,operationId);state.drawnIds=pick.drawnIds;state.cycle=pick.cycle;return turn;
    });},
    finishAnswer(rid,turnId,sessionId){return write(db=>{
      const r=roomOf(db,rid),state=liveParticipation(r,sessionId),turn=state.turns.find(t=>t.id===turnId);
      if(!turn)throw Error('找不到这次回答邀请。');if(turn.status!=='invited')return;
      turn.status='finished';turn.endedAt=now();const hand=state.hands.find(h=>h.id===turn.handId);if(hand){hand.status='completed';hand.endedAt=now();}
    });},
    declineAnswer(rid,sid,turnId,sessionId){return write(db=>{
      const r=roomOf(db,rid);member(r,sid);if(!isRecipient(r,null,sid))throw Error('当前学生不在本课接收范围。');
      const state=liveParticipation(r,sessionId),turn=state.turns.find(t=>t.id===turnId&&t.studentId===sid);
      if(!turn)throw Error('这次邀请不属于当前学生。');if(turn.status!=='invited')return;
      turn.status='declined';turn.endedAt=now();const hand=state.hands.find(h=>h.id===turn.handId);if(hand){hand.status='withdrawn';hand.endedAt=now();}
    });},
    setHandsEnabled(rid,enabled,sessionId){return write(db=>{if(typeof enabled!=='boolean')throw Error('举手状态无效。');liveParticipation(roomOf(db,rid),sessionId).enabled=enabled;});},
    clearWaitingHands(rid,sessionId){return write(db=>{const state=liveParticipation(roomOf(db,rid),sessionId);state.hands.filter(h=>h.status==='waiting').forEach(h=>{h.status='withdrawn';h.endedAt=now()});});},
    deckRound,
    async releaseDeckTask(rid,pageId,withInquiry=false){const r=roomOf(read(),rid),d=r.lessonDeck,p=d?.pages.find(p=>p.id===pageId),t=r.tasks.find(t=>t.id===p?.taskId);if(!d||!p||p.kind!=='practice'||!t)throw Error('本页尚未关联已发布的本课任务。');return this.release(rid,{...clone(t),taskId:t.id,kind:'micro',inquiryEnabled:!!withInquiry,sourcePageId:p.id,sourcePageTitle:p.title,deckId:d.id,deckVersion:d.version,hintLimit:Math.min(r.versions.at(-1)?.hintLevel??1,t.hints?.length||0),reviewed:true});},
    addAppActivity(rid,resource,actor,requestId){return write(db=>{
      const r=roomOf(db,rid);
      if(!actor?.classIds?.includes(r.classId)||actor.schoolId!==r.schoolId||actor.name!==r.teacher)throw Error('无权向此课堂添加活动。');
      if(r.status!=='live')throw Error('课堂状态已变化，请重新选择。');
      if(!resource?.reviewed||!validInteractiveApp(resource.app))throw Error('请先试用并核对应用。');
      const session=r.sessions.at(-1);
      const existing=(session.appAdditions||[]).find(a=>a.requestId===requestId||a.resourceId===resource.resourceId&&a.version===resource.version);
      if(existing)return existing.activityId;
      if(r.resources.some(v=>v.resourceId===resource.resourceId&&v.version!==resource.version))throw Error('本场已引用此应用其他版本，请另存副本后加入。');
      const activity={id:id(),kind:'interactive',title:resource.title,instructions:resource.app.prompt,resource:{id:resource.resourceId,version:resource.version}};
      if(!r.resources.some(v=>v.resourceId===resource.resourceId&&v.version===resource.version))r.resources.push(clone(resource));
      (r.activities||=[]).push(activity);
      (session.appAdditions||=[]).push({requestId,resourceId:resource.resourceId,version:resource.version,activityId:activity.id,at:now()});
      session.activities||={currentId:'',openedIds:[],paused:false,roundIds:{}};
      return activity.id;
    });},
    finishUploadedActivity(rid,aid,sessionId){return write(db=>{const r=roomOf(db,rid),session=liveActivitySession(r,r.revision,sessionId),state=session.activities,activity=r.activities.find(a=>a.id===aid),resource=r.resources.find(ref=>ref.resourceId===activity?.resource?.id&&ref.version===activity.resource.version);if(state?.currentId!==aid||activity?.kind!=='interactive'||!['html','package'].includes(resource?.uploadedFile?.format))throw Error('当前互动包尚未开放。');(session.appClosed||={})[aid]=true;state.paused=true;});},
    finishAppActivity(rid,aid,sessionId){return write(db=>{const r=roomOf(db,rid),{session,state,resource}=appContext(r,aid,sessionId);if(r.status!=='live'||state?.currentId!==aid)throw Error('这项活动当前未开放。');if(resource.app.template==='callout'){const p=liveParticipation(r,sessionId),turn=p.turns.find(t=>t.status==='invited');if(turn){turn.status='finished';turn.endedAt=now();const hand=p.hands.find(h=>h.id===turn.handId);if(hand){hand.status='completed';hand.endedAt=now();}}}(session.appClosed||={})[aid]=true;state.paused=true;});},
    submitApp(rid,aid,sid,sessionId,payload){return write(db=>{
      const r=roomOf(db,rid),{session,resource,state}=appContext(r,aid,sessionId);
      if(!r.roster.some(s=>s.id===sid)||!isRecipient(r,null,sid)||!r.participants[sid]||r.absent.includes(sid))throw Error('请先以本班学生身份加入课堂。');
      const previous=(r.appAttempts||[]).find(x=>x.sessionId===sessionId&&x.activityId===aid&&x.studentId===sid);
      if(previous){if(previous.id===payload.id)return previous.id;throw Error('已提交本次配对，请查看结果。');}
      if(r.status!=='live'||state?.currentId!==aid||state.paused||session.appClosed?.[aid])throw Error('活动已暂停、结束或切换，配对草稿已保留。');
      if(resource.app.template!=='word-match')throw Error('此应用不收集作答。');
      const pairs=resource.app.pairs,answers=payload.answers;
      if(!payload.id||!answers||Object.keys(answers).length!==pairs.length||pairs.some(p=>!pairs.some(o=>o.id===answers[p.id]))||new Set(Object.values(answers)).size!==pairs.length)throw Error('请完成所有单词配对后提交。');
      const rows=pairs.map(p=>({word:p.word,meaning:p.meaning,selected:pairs.find(o=>o.id===answers[p.id]).meaning,correct:answers[p.id]===p.id}));
      (r.appAttempts||=[]).push({id:payload.id,sessionId,activityId:aid,studentId:sid,resourceId:resource.resourceId,version:resource.version,answers:clone(answers),rows,correctCount:rows.filter(x=>x.correct).length,total:rows.length,at:now()});
      return payload.id;
    });},
    openActivity(rid,activityId,revision,sessionId){
      return write(db=>{
        const r=roomOf(db,rid),session=liveActivitySession(r,revision,sessionId);
        const activity=r.activities.find(row=>row.id===activityId);
        if(!activity)throw Error('这项活动不在已发布流程中。');
        if(session.appClosed?.[activityId])throw Error('此应用活动已结束，可查看结果；再次练习请新开课堂。');
        const state=session.activities||={currentId:'',openedIds:[],paused:false,roundIds:{}};
        if(state.currentId!==activity.id){
          const previous=r.rounds.find(q=>q.id===state.roundIds[state.currentId]);
          if(previous?.status==='open')previous.status='paused';
        }
        if(activity.kind==='answer'){
          const round=r.rounds.find(q=>q.id===state.roundIds[activity.id]);
          if(round?.status==='withdrawn')throw Error('此活动的任务已撤回，需在下一次上课重新开放。');
          if(round&&round.status!=='open'){
            collectOpenRounds(r,round.id);
            round.status='open';
          }
          if(!round){
            const task=r.tasks.find(q=>q.id===activity.taskId);
            if(!task?.reviewed)throw Error('绑定的课堂任务不可用。');
            state.roundIds[activity.id]=releaseRound(r,{...clone(task),taskId:task.id,kind:'micro',sourceActivityId:activity.id,
              hintLimit:Math.min(r.versions.at(-1)?.hintLevel??1,task.hints?.length||0)});
          }
        }
        if(!state.openedIds.includes(activity.id))state.openedIds.push(activity.id);
        state.currentId=activity.id;
        state.paused=false;
      });
    },
    pauseActivity(rid,activityId,paused,revision,sessionId){
      return write(db=>{
        const r=roomOf(db,rid),session=liveActivitySession(r,revision,sessionId),state=session.activities;
        if(state?.currentId!==activityId)throw Error('当前活动已切换，请刷新后重试。');
        if(session.appClosed?.[activityId])throw Error('此应用活动已结束。');
        const round=r.rounds.find(q=>q.id===state.roundIds[activityId]);
        if(round?.status==='withdrawn'&&!paused)throw Error('此活动的任务已撤回。');
        if(round?.status==='open'&&paused)round.status='paused';
        if(round?.status==='paused'&&!paused){collectOpenRounds(r,round.id);round.status='open';}
        state.paused=!!paused;
      });
    },
    // Unified classroom uses explicit scopes. Legacy release/activity sequencing stays intact.
    releasePractice(rid,input){return write(db=>{
      const r=roomOf(db,rid),session=r.sessions.at(-1);
      if(r.status!=='live'||!session||session.id!==input.sessionId||r.revision!==input.revision)throw Error('课堂场次或版本已变化，请重新核对。');
      if(!input.reviewed||!Array.isArray(input.taskIds)||!input.taskIds.length||new Set(input.taskIds).size!==input.taskIds.length)throw Error('请核对题目与发放范围。');
      const tasks=input.taskIds.map(taskId=>{const t=r.tasks.find(t=>t.id===taskId);if(!t||!t.reviewed||!t.stem?.trim()||!t.answer?.trim()||!t.analysis?.trim())throw Error('题目尚未审核或已变更，请返回备课核对。');return t;});
      return tasks.map(t=>{
        const existing=practiceRound(r,t.id);
        if(existing){if(existing.status==='withdrawn')throw Error('本题已撤回，请重新备课发布。');return existing.id;}
        if(r.activities?.some(a=>a.taskId===t.id))throw Error('此题属于已编排活动，请从课堂活动开放。');
        const page=r.lessonDeck?.pages.find(p=>p.kind==='practice'&&p.taskId===t.id);
        return releaseRound(r,{...clone(t),kind:'micro',taskId:t.id,reviewed:true,
          inquiryEnabled:t.questionType!=='single'&&!!input.inquiryEnabled,
          hintLimit:Math.min(r.versions.at(-1)?.hintLevel??1,t.hints?.length||0),
          ...(page?{sourcePageId:page.id,sourcePageTitle:page.title,deckId:r.lessonDeck.id,deckVersion:r.lessonDeck.version}:{})},true);
      });
    });},
    controlPractice(rid,input){return write(db=>{
      const r=roomOf(db,rid),session=r.sessions.at(-1);
      if(r.status!=='live'||session?.id!==input.sessionId||r.revision!==input.revision)throw Error('请在原场课堂中操作，课堂版本已变化。');
      if(!['open','paused','collected'].includes(input.status)||!Array.isArray(input.roundIds)||!input.roundIds.length||new Set(input.roundIds).size!==input.roundIds.length)throw Error('请选择有效题目与状态。');
      const rounds=input.roundIds.map(qid=>{const q=roundOf(r,qid);if(q.sessionId!==session.id||!['micro','post'].includes(q.kind)||q.status==='withdrawn')throw Error('所选题目不属于本场可操作任务。');if(input.status==='open'&&!activityAcceptsAnswers(r,q))throw Error('请先从课堂活动开放本项。');if(input.status!=='open'&&!['open','paused'].includes(q.status))throw Error('题目状态已变化，请重新核对。');return q;});
      rounds.forEach(q=>{q.status=input.status;});
    });},
    release(rid,config){return write(db=>{if(config.sourceActivityId)throw Error('请从已发布活动开放任务。');return releaseRound(roomOf(db,rid),config);});},
    publishReview(rid,input){return write(db=>{const r=roomOf(db,rid);if(r.status==='withdrawn')throw Error('课程已撤回。');const parent=roundOf(r,input.sourceRoundId);if(parent.status==='withdrawn')throw Error('来源任务已撤回。');if(!input.reviewed||!input.text?.trim())throw Error('请审核讲评内容。');if(input.recipientIds&&(!input.recipientIds.length||input.recipientIds.some(sid=>!r.roster.some(s=>s.id===sid)||!isRecipient(r,null,sid))))throw Error('请选择有效接收学生。');const existing=(r.teachingReviews||[]).find(x=>x.draftId===input.draftId);if(existing)return existing.id;const review={...clone(input),id:id(),at:now()};(r.teachingReviews||=[]).push(review);return review.id;});},
    control(rid,qid,status){return write(db=>{const r=roomOf(db,rid),q=roundOf(r,qid);if(!['open','paused','collected','withdrawn'].includes(status))throw Error('任务状态无效。');if(q.status==='withdrawn')throw Error('已撤回任务不能重新开放，请发布新任务。');if(status==='open'&&q.kind==='preview'&&r.status!=='ready')throw Error('开课后请发布课堂任务，课前导学保留回看。');if(status==='open'&&['micro','post'].includes(q.kind)){if(!activityAcceptsAnswers(r,q))throw Error('请先在课堂活动中开放本项。');if(r.status!=='live')throw Error('请先开始课堂。');collectOpenRounds(r,qid);}q.status=status;});},
    hintsPolicy(rid,qid,limit,sid){return write(db=>{const q=roundOf(roomOf(db,rid),qid);if(q.purpose==='assessment'&&limit>0)throw Error('针对性检测采用独立作答，不开放课堂提示。');if(sid){q.disabledHints=q.disabledHints.filter(x=>x!==sid);if(!limit)q.disabledHints.push(sid);}else q.hintLimit=Math.max(0,Math.min(2,limit));});},
    hint(rid,qid,sid){return write(db=>{const r=roomOf(db,rid),q=roundOf(r,qid);member(r,sid);if(!isRecipient(r,q,sid))throw Error('当前学生不在本任务接收范围。');active(r,q);if(q.disabledHints.includes(sid))throw Error('老师已关闭你的本题提示，可以请求老师帮助。');const used=r.hints.filter(h=>h.roundId===qid&&h.studentId===sid).length;if(used>=q.hintLimit||!q.hints?.[used])throw Error('本题已没有更多提示。');r.hints.push({id:id(),roundId:qid,studentId:sid,level:used+1,text:q.hints[used],at:now()});});},
    help(rid,qid,sid){return write(db=>{const r=roomOf(db,rid),q=roundOf(r,qid);member(r,sid);if(!isRecipient(r,q,sid))throw Error('当前学生不在本任务接收范围。');active(r,q);if(!r.requests.some(x=>x.roundId===qid&&x.studentId===sid&&!x.handled))r.requests.push({id:id(),roundId:qid,studentId:sid,at:now(),handled:false});});},
    intervene(rid,qid,method,text,target,material='',options={}){return write(db=>{const r=roomOf(db,rid),q=roundOf(r,qid);if(r.status==='withdrawn'||q.status==='withdrawn')throw Error('来源任务已撤回，不能保存教学行动。');if(options.requestId){const old=r.interventions.find(i=>i.requestId===options.requestId);if(old){if(old.roundId!==qid||old.method!==method||old.text!==text.trim()||old.target!==target||(old.material||'')!==material.trim())throw Error('该请求已保存其他内容，请重新核对。');return old.id;}}if(options.expectedRevision!==undefined&&options.expectedRevision!==r.revision)throw Error('课堂版本已更新，请重新核对后保存。');if(!text.trim())throw Error('请填写教学行动。');if(typeof material!=='string'||material.length>6000)throw Error('讲评素材应为6000字以内的文字。');const group=groups(r).find(g=>g.id===target);if(target!=='all'&&!group)member(r,target);const targetStudents=(target==='all'?r.roster.map(s=>s.id):group?group.members:[target]).filter(sid=>isRecipient(r,q,sid));if(!targetStudents.length)throw Error('所选对象不在本轮接收范围。');r.interventions.push({id:id(),roundId:qid,method,text:text.trim(),...(material.trim()?{material:material.trim()}:{}),target,targetLabel:group?.name,targetStudents,at:now(),confirmed:true,...(options.requestId?{requestId:options.requestId}:{})});r.requests.filter(x=>x.roundId===qid&&targetStudents.includes(x.studentId)).forEach(x=>x.handled=true);return r.interventions.at(-1).id;});},
    predict(rid,qid,sid,text){return write(db=>{const r=roomOf(db,rid),q=roundOf(r,qid);member(r,sid);if(!isRecipient(r,q,sid))throw Error('当前学生不在本任务接收范围。');active(r,q);if(!r.participants[sid])throw Error('请先加入课堂。');if(!q.inquiry)throw Error('本轮未开启学生探究。');if(!text?.trim()||text.length>2000)throw Error('请写下预测与理由（最多2000字）。');const old=predictionOf(r,qid,sid);if(old){if(old.text!==text.trim())throw Error('初始预测已保留，请在解释或订正中记录新的想法。');return old.id;}const p={id:id(),roundId:qid,studentId:sid,text:text.trim(),at:now()};(r.predictions||=[]).push(p);return p.id;});},
    submit(rid,qid,sid,payload){return write(db=>submitAnswer(db,rid,qid,sid,payload));},
    releaseWorksheet(rid,input){return write(db=>{
      const r=roomOf(db,rid);
      if(r.status!=='live')throw Error('请先开始课堂。');
      if(!input.id||!input.title?.trim()||!Array.isArray(input.tasks)||!input.tasks.length||input.tasks.length>100)throw Error('请核对练习名称与题目（1—100题）。');
      const old=(r.worksheets||[]).find(x=>x.id===input.id);if(old)return old.id;
      if(input.tasks.some(t=>!t.reviewed||!t.stem?.trim()||!t.answer?.trim()||!t.analysis?.trim()||!(t.maxScore>0)))throw Error('请补全题干、答案、解析、分值并确认预览。');
      if(new Set(input.tasks.map(t=>t.id)).size!==input.tasks.length)throw Error('题目标识重复。');
      collectOpenRounds(r);
      const roundIds=input.tasks.map((t,i)=>releaseRound(r,{...clone(t),taskId:undefined,kind:'micro',worksheetId:input.id,worksheetNumber:i+1,worksheetSize:input.tasks.length,hintLimit:0,hints:[],reviewed:true},true));
      (r.worksheets||=[]).push({id:input.id,title:input.title,roundIds,sessionId:r.sessions.at(-1).id,createdAt:now(),sourceNames:input.sourceNames||[]});return input.id;
    });},
    controlWorksheet(rid,wid,status){return write(db=>{
      const r=roomOf(db,rid),w=(r.worksheets||[]).find(x=>x.id===wid);
      if(!w||!['open','paused','collected'].includes(status))throw Error('练习或状态无效。');
      const rounds=w.roundIds.map(qid=>roundOf(r,qid));
      if(status==='open'){
        if(r.status!=='live'||w.sessionId!==r.sessions.at(-1)?.id)throw Error('请在原场课堂中继续练习。');
        if(rounds.some(q=>q.status==='withdrawn'))throw Error('练习中有已撤回题目，请重新发布。');
        collectOpenRounds(r);
      }
      rounds.forEach(q=>{if(q.status!=='withdrawn')q.status=status});
    });},
    submitWorksheet(rid,wid,sid,payload){return write(db=>{
      const r=roomOf(db,rid),w=(r.worksheets||[]).find(x=>x.id===wid);member(r,sid);
      if(!w)throw Error('练习不存在。');
      if(!isRecipient(r,null,sid))throw Error('当前学生不在本课接收范围。');
      if(!payload.id||!payload.answers)throw Error('提交内容无效。');
      const previous=(w.submissions||[]).find(x=>x.studentId===sid);
      if(previous){if(previous.id===payload.id)return previous.id;throw Error('本份练习已提交，请按老师要求订正。');}
      for(const qid of w.roundIds){
        const value=payload.answers[qid];
        if(!value)throw Error('请完成全部题目后提交。');
        submitAnswer(db,rid,qid,sid,{...value,id:payload.id+':'+qid});
      }
      (w.submissions||=[]).push({id:payload.id,studentId:sid,at:now()});return payload.id;
    });},
    grade(rid,aid,correct,feedback,teacher,options={}){return write(db=>{
      const r=roomOf(db,rid),a=r.attempts.find(a=>a.id===aid);
      if(!a)throw Error('找不到这份作答。');
      const q=roundOf(r,a.roundId);
      const scored=Number.isFinite(q.maxScore)&&q.maxScore>0,score=options.score;
      if(scored&&(!Number.isFinite(score)||score<0||score>q.maxScore||Math.abs(score*100-Math.round(score*100))>1e-7))throw Error('请填写0到本题满分之间的得分，最多两位小数。');
      if(!scored&&score!==undefined)throw Error('本题发布时未设置分值，不能补写分数。');
      if(r.status==='withdrawn'||q.status==='withdrawn')throw Error('任务已撤回，历史评价仅供回看。');
      if(latest(r,a.roundId,a.studentId)?.id!==aid)throw Error('学生已提交新版本，请评价最新作答，历史评价保留。');
      if(options.expectedGrades!==undefined&&options.expectedGrades!==(a.grades||[]).length)throw Error('评价已更新，请核对最新记录后重试。');
      if(typeof correct!=='boolean')throw Error('请确认评价。');
      const text=(feedback||'').trim();
      if(!correct&&!text)throw Error('请写明需要订正的内容，再发送订正要求。');
      if(text.length>4000)throw Error('评价反馈请控制在4000字以内。');
      const previous=a.grades?.at(-1);
      if(previous&&previous.correct===correct&&previous.feedback===text&&previous.teacher===teacher&&(!scored||previous.score===score)&&(correct||a.correctionRequests?.length))return;
      const at=now();a.correct=correct;a.feedback=text;
      if(scored){a.score=score;a.maxScore=q.maxScore;a.scoringMethod='teacher';}
      const request=!correct?{id:id(),attemptId:aid,feedback:text,teacher,at}:null;
      if(request)(a.correctionRequests||=[]).push(request);
      (a.grades||=[]).push({correct,feedback:text,teacher,at,...(scored?{score,maxScore:q.maxScore}:{}),...(request?{correctionRequestId:request.id}:{})});
    });},
    sendLetter(sid,text,audio,messageId,roomId){return write(db=>{if(!roster.some(s=>s.id===sid))throw Error('孩子关联无效。');if(!text.trim()&&!audio)throw Error('请先填写鼓励。');if(audio&&(!audio.startsWith('data:audio/')||audio.length>2900000))throw Error('请使用 2 MB 以内的音频。');if(messageId&&db.letters.some(l=>l.id===messageId))return messageId;if(roomId)member(roomOf(db,roomId),sid);const l={id:messageId||id(),roomId:roomId||null,studentId:sid,text:text.trim(),audio:audio||'',at:now(),readAt:null,playedAt:null};db.letters.push(l);return l.id;});},
    reviseDemo(rid,patch){return write(db=>{const r=roomOf(db,rid);if(!r.demoLesson)throw Error('仅能更新已标记的演示课堂。');if(patch.version<= (r.demoContentVersion||0))return;let changed=0;const originals=[];for(const item of patch.changes||[]){if(!['tasks','rounds','attempts','interventions','letters'].includes(item.collection))throw Error('演示更新范围无效。');const rows=item.collection==='letters'?db.letters:r[item.collection],index=rows.findIndex(x=>x.id===item.id);if(index<0||JSON.stringify(rows[index])!==JSON.stringify(item.before))continue;if(item.collection==='letters'&&rows[index].roomId!==rid)continue;if(item.after.id!==item.id)throw Error('不能更换证据标识。');originals.push({collection:item.collection,record:clone(rows[index])});rows[index]=clone(item.after);changed++;}if(patch.goal&&r.goal===patch.goal.before)r.goal=patch.goal.after;r.demoContentVersion=patch.version;r.demoTopic=patch.topic;r.demoRevisions=r.demoRevisions||[];r.demoRevisions.push({version:patch.version,at:now(),changed,originals});});},
    advanceDemo(rid,stage,options={}){return write(db=>{const r=roomOf(db,rid);if(!r.demoLesson)throw Error('仅可快进全流程演示课堂。');if(!Number.isInteger(stage)||stage<0||stage>5)throw Error('演示阶段无效。');if(options.openRoundId){const q=roundOf(r,options.openRoundId);if(q.kind!=='delayed')throw Error('只能快进延迟检测。');q.scheduledAvailableAt=q.scheduledAvailableAt||q.availableAt;q.availableAt=now();q.status='open';q.demoFastForward=true;}r.demoStage=Math.max(r.demoStage??-1,stage);});},
    acknowledge(sid,lid,played=false){return write(db=>{const l=db.letters.find(l=>l.id===lid&&l.studentId===sid);if(!l)throw Error('来信不存在。');l.readAt=l.readAt||now();if(played)l.playedAt=l.playedAt||now();});}
  };
  // Preserve shared report projections when Vite refreshes this transport module.
  host.HiveClassroom=Object.assign(host.HiveClassroom||{},api);
})(window);
