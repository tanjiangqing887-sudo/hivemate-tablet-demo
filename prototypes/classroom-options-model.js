// Independent, in-memory sample evidence for interaction comparison.
export const questions = [
  {id:1, stem:'在下面一组数中，与其他数不同的一个数是（ ）。', options:['4.06 m³','4060 dm³','40600 cm³','4060000 cm³'], correct:2, analysis:'统一换算成 cm³ 后比较，40600 cm³ 与其余三个数不同。'},
  {id:2, stem:'奇思将2个西红柿浸没在装有水的容器中（水未溢出），水上升的体积约为（ ）。', options:['400 L','400 mL','40 L','4 mL'], correct:1, analysis:'结合生活经验，两个西红柿的体积约为400 mL。'},
  {id:3, stem:'下面的信息适合用复式折线统计图表示的是（ ）。', options:['五（1）班和五（2）班学生在体能测试中各个项目的合格人数','英才小学和实验小学近五年学生体检近视人数的变化情况','近十年深圳市公园数量的变化情况','张老师近6个月在课堂中使用人工智能的次数情况'], correct:1, analysis:'需要同时比较两组数据随时间的变化，适合用复式折线统计图。'}
];
const received=[26,24,22], correct=[22,17,14], corrected=[2,4,5];
export function createState(variant) {
  return {variant, selected:2, screen:variant==='B'?'lesson':'work', page:1, version:'first', grown:false, lossOnly:false, tool:'help', called:null, raised:[1,10], handled:[], log:[], rounds:questions.map((q,i)=>({status:variant==='C'||i===2?'ready':'review',n:variant==='C'||i===2?0:received[i],right:variant==='C'||i===2?0:correct[i],paused:false}))};
}
export function answerFor(state,index,student) {
  const round=state.rounds[index];
  if(student>=round.n)return null;
  const right=Math.min(round.n,round.right+(state.version==='latest'?corrected[index]:0));
  if(student<right)return questions[index].correct;
  const wrong=[0,1,2,3].filter(value=>value!==questions[index].correct);
  const pattern=[0,0,0,0,0,1,1,2];
  return wrong[pattern[(student-right)%pattern.length]];
}
export function stats(state,index=state.selected) {
  const counts=[0,0,0,0];
  for(let i=0;i<30;i++){const answer=answerFor(state,index,i);if(answer!==null)counts[answer]++;}
  const n=state.rounds[index].n, right=counts[questions[index].correct];
  return {n,right,wrong:n-right,missing:30-n,counts,rate:n?Math.round(right/n*100):null};
}
export function sheetStats(state) {
  let full=0,partial=0,empty=0;
  for(let i=0;i<30;i++){const n=state.rounds.filter(round=>i<round.n).length;if(n===3)full++;else if(n)partial++;else empty++;}
  return {full,partial,empty};
}
export function publish(state,index=state.selected) {
  const targets=state.variant==='C'?[0,1,2]:[index];
  if(state.variant!=='C'&&state.rounds.some((r,i)=>r.status==='answering'&&i!==index))return false;
  for(const i of targets){if(state.rounds[i].status!=='ready')continue;state.rounds[i]={status:'answering',n:received[i],right:correct[i],paused:false};}
  state.log.push(state.variant==='C'?'发放整份练习（3题）':`发放第${index+1}题`);
  return true;
}
export function grow(state) {
  if(state.grown||!state.rounds.some(r=>r.status==='answering'&&!r.paused))return false;
  for(const round of state.rounds){if(round.status!=='answering'||round.paused)continue;const added=Math.min(4,30-round.n);round.n+=added;round.right+=added;}
  state.grown=true;return true;
}
export function collect(state) {
  for(const [i,r] of state.rounds.entries()){if(r.status==='answering'&&(state.variant==='C'||i===state.selected)){r.status='review';r.paused=false;}}
  state.log.push(state.variant==='C'?'收卷，进入讲评':`收第${state.selected+1}题，进入讲评`);
  state.screen=state.variant==='C'?(state.screen==='question'?'question':'work'):state.variant==='B'?'question':'work';
}
export function reopen(state) {
  if(state.variant!=='C'&&state.rounds.some((r,i)=>r.status==='answering'&&i!==state.selected))return false;
  for(const [i,r] of state.rounds.entries()){if(r.status==='review'&&(state.variant==='C'||i===state.selected)){r.status='answering';r.paused=false;}}
  state.log.push(state.variant==='C'?'重新开放整份练习':`重新开放第${state.selected+1}题`);
  return true;
}
