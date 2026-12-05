import {questions,answerFor,stats} from './classroom-options-model.js';
export {questions,answerFor,stats};
const received=[26,24,22],correct=[22,17,14];
export function createSession(){return {view:'lesson',exerciseView:'question',page:1,selected:2,version:'first',publicationOrder:[],rounds:questions.map(()=>({status:'ready',n:0,right:0,paused:false,grown:false})),tool:'help',called:null,raised:[1,10],handled:[],log:[]};}
function checkedTargets(targets){if(!Array.isArray(targets)||!targets.length||targets.some(i=>!Number.isInteger(i)||i<0||i>=questions.length))throw new Error('请选择有效题目。');return [...new Set(targets)];}
export function published(s){return s.rounds.flatMap((r,i)=>r.status!=='ready'?[i]:[]);}
export function activeRounds(s){return s.rounds.flatMap((r,i)=>r.status==='answering'?[i]:[]);}
export function completion(s,targets=published(s)){
  let full=0,partial=0,empty=0;
  if(!targets.length)return {assigned:0,full:0,partial:0,empty:0};
  for(let student=0;student<30;student++){const count=targets.filter(i=>student<s.rounds[i].n).length;if(count===targets.length)full++;else if(count)partial++;else empty++;}
  return {assigned:targets.length,full,partial,empty};
}
export function publishTargets(s,targets){
  const ids=checkedTargets(targets),added=ids.filter(i=>s.rounds[i].status==='ready');
  if(!added.length)return [];
  for(const i of added){s.rounds[i]={status:'answering',n:received[i],right:correct[i],paused:false,grown:false};s.publicationOrder.push(i);}
  s.log.push(`发放第${added.map(i=>i+1).join('、')}题${added.length<ids.length?'，既有题目和作答保留':''}`);
  return added;
}
export function collectTargets(s,targets){
  const ids=checkedTargets(targets).filter(i=>s.rounds[i].status==='answering');
  for(const i of ids){s.rounds[i].status='review';s.rounds[i].paused=false;}
  if(ids.length)s.log.push(`收第${ids.map(i=>i+1).join('、')}题，保留已有作答`);
  return ids;
}
export function setPaused(s,targets,paused){for(const i of checkedTargets(targets)){if(s.rounds[i].status==='answering')s.rounds[i].paused=paused;}}
export function reopenQuestion(s,index){checkedTargets([index]);if(s.rounds[index].status!=='review')return false;s.rounds[index].status='answering';s.rounds[index].paused=false;s.log.push(`重新开放第${index+1}题`);return true;}
export function showView(s,view,exerciseView=s.exerciseView){if(!['lesson','questions'].includes(view)||!['question','overview'].includes(exerciseView))throw new Error('无效视图');s.view=view;s.exerciseView=exerciseView;}
export function growSample(s){let changed=false;for(const r of s.rounds){if(r.status==='answering'&&!r.paused&&!r.grown){const count=Math.min(4,30-r.n);r.n+=count;r.right+=count;r.grown=true;changed=true;}}return changed;}
