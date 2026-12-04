/* Read-only parent projection of submitted group work. The bound child comes
   from the guardian context, never from the student preview identity. */
(function(host){
 const KEY='hivemate:teaching-exchange:v1';
 const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function projectRows(db,child,hasAccess,courseId){
  if(!hasAccess||!child?.id||!child.schoolId||!child.classId||db?.version!==1||!Array.isArray(db.projects))return [];
  return db.projects.flatMap(project=>{
   if(project.schoolId!==child.schoolId||project.classId!==child.classId||(courseId&&project.courseId!==courseId)||!['published','withdrawn'].includes(project.status))return [];
   const group=project.groups?.find(group=>group.members?.includes(child.id));
   if(!group)return [];
   const work=project.works?.find(work=>work.groupId===group.id);
   if(!work)return [];
   const submission=project.status==='published'&&work.submittedVersion?work.submissions?.find(item=>item.version===work.submittedVersion):undefined;
   // Do not return drafts, old versions, member lists, contributions or private reviews.
   return [{id:project.id,projectTitle:project.title,courseTitle:project.courseTitle,className:project.className,groupName:group.name,teacherName:project.teacherName,
    status:project.status==='withdrawn'?'任务已撤回':submission?'已提交':work.submissions?.length?'已撤回或退回修改':'尚未提交',
    submission:submission?{title:submission.title,body:submission.body,version:submission.version,at:submission.at}:null,
    displayed:!!submission&&work.display?.version===submission.version}];
  });
 }
 function render(){
  if(!host.parentPrototype?.hasGuardianAccess())return '<div class="hmp-page"><p>请先完成孩子关联，再查看小组作品。</p></div>';
  const context=host.parentPrototype.getFamilyContext(),childId=host.schoolDemoRoster.DEMO_GUARDIAN_CHILD_IDS[context.index];
  const child=host.HiveClassroom.roster.find(student=>student.id===childId);
  let rows;try{rows=projectRows(JSON.parse(localStorage.getItem(KEY)||'{"version":1,"projects":[]}'),child,true,host.HiveClassroom.reportScope()||undefined)}catch{return '<div class="hmp-page"><h1>孩子的小组作品</h1><p role="alert">作品记录暂时无法读取。请保留现有数据，稍后重新打开。</p></div>'}
  return `<div class="hmp-page"><h1>孩子的小组作品</h1><p class="hmp-muted">${esc(child?.name||context.student.name)} · ${esc(child?.className||'')} · 仅查看孩子所在小组当前已提交的作品</p><section class="hmp-soft"><p>作品由组员在学生端提交。家长只读，不能代交、编辑或查看其他小组。草稿、成员分工和教师私下点评不向家长开放。</p><p>学生撤回提交、老师退回修改或撤回项目任务后，这里的作品正文同步隐藏；重新提交后再显示。取消班级展示只关闭同学间展示，不影响家长查看本组有效提交。</p></section>${rows.length?rows.map(row=>`<article class="hmp-card hmp-pad"><span class="hmp-tag">${esc(row.status)}${row.displayed?' · 已参加班级展示':''}</span><h2>${esc(row.projectTitle)}</h2><p class="hmp-muted">${esc(row.courseTitle)} · ${esc(row.groupName)} · ${esc(row.teacherName)}</p>${row.submission?`<details><summary>查看本组已提交作品 · V${row.submission.version}</summary><h3>${esc(row.submission.title)}</h3><p style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(row.submission.body)}</p><p class="hmp-muted">提交于 ${esc(new Date(row.submission.at).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',hour12:false}))}</p></details><p>可以请孩子讲讲方案中的一次选择，听听他参与了哪些工作。</p>`:`<p>${row.status==='任务已撤回'?'老师已撤回项目任务，暂不展示作品正文，请等待老师安排。':row.status==='尚未提交'?'本组还未提交作品，草稿仅组员可见。请孩子在「共创空间 → 项目与作品 → 本组作品」完成并提交。':'当前没有有效提交。请孩子按老师要求修改，并从学生端重新提交。'}</p>`}</article>`).join(''):'<section class="hmp-card hmp-pad"><h2>暂时没有小组作品记录</h2><p>老师发布项目并将孩子分入小组后，会在这里显示进度；本组提交后才能查看作品。未分组时请联系老师。</p></section>'}<button data-ui-action="link" class="hmp-link" onclick="hiveParent.open('projectsGuide')">查看作品提交与展示说明</button><button data-ui-action="primary" class="hmp-primary" onclick="hiveParent.open('letter')">写一封暖心来信</button></div>`;
 }
 function refresh(){if(host.hiveParent?.isProjectsPage?.())host.parentPrototype.render()}
 host.addEventListener('storage',event=>{if(event.key===KEY||event.key===null)refresh()});
 host.addEventListener('focus',refresh);
 host.document?.addEventListener('visibilitychange',()=>{if(!host.document.hidden)refresh()});
 host.projectParent={projectRows,render};
})(window);
