import{bh as he,cf as g,bB as e,aG as be,a_ as ve,ad as ge,a6 as ke,aa as te,c as ie,Q as ye,ay as qe,aJ as we,a as Ie,aK as fe,h as ae,aq as je,a0 as Se,d as le}from"./index-CLmUBGmO.js";/**
 * @license lucide-react v0.556.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ee=[["path",{d:"m11 17 2 2a1 1 0 1 0 3-3",key:"efffak"}],["path",{d:"m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4",key:"9pr0kb"}],["path",{d:"m21 3 1 11h-2",key:"1tisrp"}],["path",{d:"M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3",key:"1uvwmv"}],["path",{d:"M3 4h8",key:"1ep09j"}]],ue=he("handshake",Ee);/**
 * @license lucide-react v0.556.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ae=[["path",{d:"m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551",key:"1miecu"}]],pe=he("paperclip",Ae),Re=()=>({schemaVersion:1,revision:0,messages:[],drafts:{},seen:{}}),G=t=>`${t.role}:${t.id}`;function re(t){return`hivemate:module:communication:v1:${encodeURIComponent(t.schoolId)}:${t.members.map(G).sort().map(encodeURIComponent).join(":")}`}function De(t){const u=new Set,f=()=>u.forEach(a=>a()),b=(a,l)=>{const n=t.relations().find(c=>c.id===l);if(!n||!n.active||n.schoolId!==a.schoolId||!n.members.some(c=>G(c)===G(a)&&c.schoolId===a.schoolId)||n.members[0].role===n.members[1].role||n.members.some(c=>c.schoolId!==n.schoolId))throw Error("当前关系不可用，无法读取或发送。");return n},q=(a,l)=>{const n=b(a,l),c=t.storage.getItem(re(n));if(!c)return Re();let k;try{k=JSON.parse(c)}catch{throw Error("本机会话数据无法读取，原记录已保留。")}if(k.schemaVersion!==1||!Array.isArray(k.messages)||!k.drafts||!k.seen||!Number.isInteger(k.revision))throw Error("会话版本不兼容，原记录已保留。");return k},j=(a,l)=>{const n=q(a,l);return n.drafts=Object.fromEntries(Object.entries(n.drafts).filter(([c])=>c===G(a))),n.seen=Object.fromEntries(Object.entries(n.seen).filter(([c])=>c===G(a))),n},C=(a,l,n,c)=>{const k=b(a,l),v=q(a,l);if(c!==void 0&&v.revision!==c)throw Error("会话已更新，请重试保存当前草稿。");n(v),v.revision++,t.storage.setItem(re(k),JSON.stringify(v)),f()},d=(a,l,n)=>{try{const c=b(a,l);return!n.id||!n.evidence&&!n.resource||(n.kind==="answer"||n.kind==="correction")&&!n.evidence||n.resource&&(!n.resource.resourceId||!Number.isInteger(n.resource.version)||n.resource.version<1)||n.evidence&&(!n.evidence.courseId||!n.evidence.roundId||!n.evidence.attemptId||!Number.isInteger(n.evidence.gradeCount)||n.evidence.gradeCount<0)?!1:c.members.every(k=>t.allowReference(k,c,n))}catch{return!1}},S=(a,l,n)=>{if(!n.text.trim()&&!n.attachment&&!n.reference)throw Error("请先写消息或选择附件。");if(n.text.length>2e3)throw Error("消息最多2000字。");if(n.reference&&!d(a,l,n.reference))throw Error("引用已失效或双方无权查看，请移除引用后重试。");if(n.attachment){const c=n.attachment;if(!(c.kind==="image"&&/^data:image\/(png|jpeg|webp);base64,/.test(c.data)||c.kind==="audio"&&/^data:audio\/(webm|ogg|mpeg|mp4|wav|x-wav)(;codecs=[^;]+)?;base64,/.test(c.data))||c.data.length>28e5)throw Error("附件格式不支持或超过2MB。")}};return{relations:a=>t.relations().filter(l=>{try{return b(a,l.id),!0}catch{return!1}}),read:j,referenceAllowed:d,saveDraft(a,l,n,c){b(a,l),C(a,l,k=>{k.drafts[G(a)]=structuredClone(n)},c)},async send(a,l,n){var k;if(b(a,l),S(a,l,n),await new Promise(v=>setTimeout(v,180)),(k=t.offline)!=null&&k.call(t))throw Error("当前模拟网络不可用，草稿已保留，请恢复网络后重试。");const c=()=>{b(a,l),S(a,l,n),C(a,l,v=>{var p;const R=v.messages.find(h=>h.id===n.id);if(R&&(R.senderId!==G(a)||R.text!==n.text||JSON.stringify(R.attachment)!==JSON.stringify(n.attachment)||JSON.stringify(R.reference)!==JSON.stringify(n.reference)))throw Error("消息标识冲突，原记录保留，请重新进入会话。");R||v.messages.push({...structuredClone(n),senderId:G(a),at:new Date().toISOString()}),((p=v.drafts[G(a)])==null?void 0:p.id)===n.id&&delete v.drafts[G(a)]})};typeof navigator<"u"&&navigator.locks?await navigator.locks.request(re(b(a,l)),c):c()},markRead(a,l){const n=j(a,l);n.seen[G(a)]!==n.messages.length&&C(a,l,c=>{c.seen[G(a)]=c.messages.length})},subscribe(a){u.add(a);const l=n=>{var c;(c=n.key)!=null&&c.startsWith("hivemate:module:communication:v1:")&&a()};return typeof window<"u"&&window.addEventListener("storage",l),()=>{u.delete(a),typeof window<"u"&&window.removeEventListener("storage",l)}}}}const $=G;function Te({disabled:t,onFile:u,onError:f,onBusy:b}){const[q,j]=g.useState(!1),[C,d]=g.useState(0),S=g.useRef(void 0),a=g.useRef(void 0),l=g.useRef(void 0),n=g.useRef(!0),c=g.useRef(!1),k=g.useRef({onFile:u,onError:f,onBusy:b});k.current={onFile:u,onError:f,onBusy:b};const v=()=>{var h;l.current&&clearInterval(l.current),(h=a.current)==null||h.getTracks().forEach(D=>D.stop()),a.current=void 0},R=h=>{var D;c.current=h,((D=S.current)==null?void 0:D.state)==="recording"?S.current.stop():v(),j(!1)};g.useEffect(()=>(n.current=!0,()=>{var h;n.current=!1,c.current=!1,((h=S.current)==null?void 0:h.state)==="recording"&&S.current.stop(),v(),k.current.onBusy(!1)}),[]);const p=async()=>{var h;if(!(t||q)){if(!((h=navigator.mediaDevices)!=null&&h.getUserMedia)||typeof MediaRecorder>"u"){f("当前浏览器不支持录音，可上传已有语音文件。");return}b(!0),f(""),c.current=!1;try{const D=await navigator.mediaDevices.getUserMedia({audio:!0});if(!n.current){D.getTracks().forEach(w=>w.stop());return}a.current=D;const M=["audio/webm;codecs=opus","audio/webm","audio/mp4","audio/ogg"].find(w=>MediaRecorder.isTypeSupported(w)),o=new MediaRecorder(D,M?{mimeType:M}:void 0);S.current=o;const i=[];o.ondataavailable=w=>{w.data.size&&i.push(w.data)},o.onerror=()=>{c.current=!1,v(),n.current&&(j(!1),k.current.onBusy(!1),k.current.onError("录音中断，原草稿保留，可重新录制或上传文件。"))},o.onstop=()=>{if(v(),!n.current||(j(!1),k.current.onBusy(!1),!c.current))return;const w=(o.mimeType||M||"audio/webm").split(";")[0],y=new Blob(i,{type:w});if(!y.size){k.current.onError("没有录到声音，请重新录制。");return}k.current.onFile(new File([y],`语音-${new Date().toLocaleTimeString("zh-CN",{hour12:!1}).replaceAll(":","-")}.${w==="audio/mp4"?"m4a":w==="audio/ogg"?"ogg":"webm"}`,{type:w}))},o.start(),j(!0),d(0);const m=Date.now();l.current=setInterval(()=>{const w=Math.floor((Date.now()-m)/1e3);d(w),w>=60&&R(!0)},250)}catch(D){v(),n.current&&(b(!1),f(D.name==="NotAllowedError"?"未获得麦克风权限，原草稿保留，可上传语音文件。":"无法开始录音，原草稿保留，请检查麦克风或上传语音文件。"))}}};return q?e.jsxs("div",{className:"comm-recording",children:[e.jsxs("span",{role:"status",children:["录音中 ",C,"秒 / 最长60秒"]}),e.jsxs("button",{onClick:()=>R(!0),children:[e.jsx(be,{size:15}),"停止并保留"]}),e.jsxs("button",{onClick:()=>R(!1),children:[e.jsx(ve,{size:15}),"取消录音"]})]}):e.jsxs("button",{disabled:t,onClick:p,children:[e.jsx(ge,{size:18}),"录制语音"]})}const oe=()=>({id:crypto.randomUUID(),text:""});function Ce(t){return e.jsx(Ne,{...t},`${t.actor.schoolId}:${$(t.actor)}`)}function Ne({actor:t,adapter:u,onBack:f,onOpenLetters:b,onOpenReference:q,openRequest:j,referenceChoices:C=[]}){const[d,S]=g.useState(""),[a,l]=g.useState(0),[n,c]=g.useState(oe),[k,v]=g.useState(""),[R,p]=g.useState(""),[h,D]=g.useState(!1),[M,o]=g.useState(""),i=g.useRef(new Map),m=g.useRef(0),w=g.useRef(null),y=g.useRef(0),N=g.useRef(""),L=g.useRef(null),F=g.useRef(null);g.useEffect(()=>{const s=()=>l(A=>A+1),I=u.subscribe(s);return document.addEventListener("visibilitychange",s),()=>{I(),document.removeEventListener("visibilitychange",s)}},[u]);const x=u.relations(t),O=x.find(s=>s.id===d),U=O==null?void 0:O.members.find(s=>$(s)!==$(t));let P,B="";try{d&&(P=u.read(t,d))}catch(s){B=s.message}const E=(s,I)=>{try{const A=u.read(t,s);let z=i.current.get(s)||A.drafts[$(t)]||oe();if(I){if(!u.referenceAllowed(t,s,I))throw Error("此引用不可供双方查看。");z={...z,reference:I},u.saveDraft(t,s,z,A.revision)}m.current++,c(z),S(s),v(i.current.has(s)?"草稿尚未保存，请重试保存。":""),p(i.current.has(s)?"草稿尚未保存":""),y.current=u.read(t,s).revision,setTimeout(()=>{var K;return(K=F.current)==null?void 0:K.focus()},0)}catch(A){v(A.message)}};g.useEffect(()=>{if(j&&N.current!==j.requestId){N.current=j.requestId;const s=u.relations(t).find(I=>I.members.some(A=>A.id===j.peerId&&$(A)!==$(t)));s?E(s.id,j.reference):v("当前没有与该对象的有效沟通关系。")}},[j]),g.useEffect(()=>{var s;if(!(!d||document.visibilityState!=="visible"||!((s=w.current)!=null&&s.getClientRects().length)))try{u.markRead(t,d),y.current=u.read(t,d).revision}catch{}},[d,a]),g.useEffect(()=>{var I;const s=(I=L.current)==null?void 0:I.parentElement;s&&(s.scrollTop=s.scrollHeight)},[d,P==null?void 0:P.messages.length]);const Q=s=>{c(s),v("");try{u.saveDraft(t,d,s,y.current),y.current=u.read(t,d).revision,i.current.delete(d),p("草稿已保存在本机")}catch(I){v(I.message),i.current.set(d,s),p("草稿尚未保存")}},se=async()=>{var I;if(h)return;const s=m.current;D(!0),v("");try{if(await u.send(t,d,n),s!==m.current)return;i.current.delete(d),c(oe()),p("已发送"),y.current=u.read(t,d).revision,(I=F.current)==null||I.focus()}catch(A){s===m.current&&v(A.message)}finally{D(!1)}},Z=async s=>{if(!s)return;if(s.size>2*1024*1024){v("附件最多2MB，请选择较小文件。");return}if(!/^(image\/(png|jpeg|webp)|audio\/(webm|ogg|mpeg|mp4|wav|x-wav))$/.test(s.type)){v("请选择PNG/JPEG/WebP图片或常见音频文件。");return}const I=m.current;D(!0);try{const A=await new Promise((z,K)=>{const r=new FileReader;r.onload=()=>z(String(r.result)),r.onerror=K,r.readAsDataURL(s)});if(I!==m.current)return;Q({...n,attachment:{kind:s.type.startsWith("image/")?"image":"audio",name:s.name,data:A}})}catch{v("附件读取失败，请重新选择。")}finally{D(!1)}},J=async s=>{try{if(!u.referenceAllowed(t,d,s))throw Error("引用已失效或当前无权查看。");if(!q)throw Error("宿主尚未接入来源查看。");await q(s)}catch(I){v(I.message)}},Y=()=>{m.current++,d?(S(""),v(""),p("")):f()},ee=e.jsxs("div",{className:`comm-layout ${d?"has-selection":""}`,children:[e.jsxs("aside",{className:"comm-contacts",children:[e.jsxs("div",{className:"comm-list-head",children:[e.jsx("h2",{children:"联系人"}),e.jsxs("span",{children:[x.length,"位"]})]}),e.jsx("input",{"aria-label":"搜索联系人",placeholder:"搜索姓名或关系",value:M,onChange:s=>o(s.target.value)}),e.jsx("nav",{"aria-label":"沟通联系人",children:x.filter(s=>s.members.some(I=>I.name.includes(M))||s.label.includes(M)).map(s=>{var r;const I=s.members.find(T=>$(T)!==$(t));let A;try{A=u.read(t,s.id)}catch{}const z=(A==null?void 0:A.messages.slice(A.seen[$(t)]||0).filter(T=>T.senderId!==$(t)).length)||0,K=A==null?void 0:A.messages.at(-1);return e.jsxs("button",{"aria-current":d===s.id?"page":void 0,onClick:()=>E(s.id),children:[e.jsx("span",{className:"comm-avatar",children:I.name.slice(-2)}),e.jsxs("span",{className:"comm-contact-text",children:[e.jsx("strong",{children:I.name}),e.jsx("small",{children:s.label}),e.jsx("span",{children:(r=A==null?void 0:A.drafts[$(t)])!=null&&r.text?"[草稿] "+A.drafts[$(t)].text:(K==null?void 0:K.text)||(K?"附件或教学引用":"开始聊一聊")})]}),z>0&&e.jsx("b",{className:"comm-unread","aria-label":`${z}条未读`,children:z})]},s.id)})}),!x.length&&e.jsx("p",{children:"暂无有效联系人，请通过学校确认教学或监护关系。"}),b&&t.role!=="teacher"&&e.jsxs("button",{className:"comm-letters",onClick:b,children:[e.jsx(ke,{size:18}),"暖心来信 ",e.jsx("span",{children:"查看原来的来信"})]})]}),e.jsx("section",{className:"comm-thread","aria-label":"会话",children:d?e.jsxs(e.Fragment,{children:[e.jsxs("header",{className:"comm-thread-head",children:[e.jsxs("div",{children:[e.jsx("h2",{children:(U==null?void 0:U.name)||"关系不可用"}),e.jsxs("p",{children:[(O==null?void 0:O.label)||"历史保留，暂不可访问",O!=null&&O.members.every(s=>s.role!=="teacher")?" · 仅你和家人可见":""]})]}),e.jsxs("button",{onClick:()=>S(""),"aria-label":"返回联系人",children:[e.jsx(ie,{size:18}),e.jsx("span",{children:"联系人"})]})]}),B?e.jsxs("div",{role:"alert",className:"comm-error",children:[B,e.jsx("button",{onClick:()=>l(s=>s+1),children:"重新读取"})]}):e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"comm-history",role:"log","aria-label":"聊天记录",children:[!(P!=null&&P.messages.length)&&e.jsx("p",{className:"comm-start",children:"这里是你们的新会话。可以从一个问题、一份发现开始。"}),P==null?void 0:P.messages.map(s=>{var I,A;return e.jsxs("article",{className:`comm-message ${s.senderId===$(t)?"mine":""}`,children:[e.jsxs("small",{children:[s.senderId===$(t)?"我":U==null?void 0:U.name," · ",new Date(s.at).toLocaleString("zh-CN",{timeZone:"Asia/Shanghai",month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"})]}),e.jsxs("div",{className:"comm-bubble",children:[s.text&&e.jsx("p",{children:s.text}),((I=s.attachment)==null?void 0:I.kind)==="image"&&e.jsx("a",{href:s.attachment.data,target:"_blank",rel:"noreferrer",children:e.jsx("img",{src:s.attachment.data,alt:s.attachment.name})}),((A=s.attachment)==null?void 0:A.kind)==="audio"&&e.jsx("audio",{controls:!0,src:s.attachment.data,"aria-label":s.attachment.name})," ",s.reference&&e.jsxs("button",{className:"comm-reference",onClick:()=>J(s.reference),children:[e.jsx(pe,{size:16}),u.referenceAllowed(t,d,s.reference)?s.reference.title:"引用已失效或无权查看"]})]})]},s.id)}),e.jsx("div",{ref:L})]}),e.jsxs("div",{className:"comm-compose",children:[e.jsxs("div",{className:"comm-tools",children:[e.jsx(Te,{disabled:h,onFile:Z,onError:v,onBusy:D},d),e.jsxs("label",{children:[e.jsx(ye,{size:18}),"图片",e.jsx("input",{type:"file",accept:"image/png,image/jpeg,image/webp",disabled:h,onChange:s=>{var I;Z((I=s.target.files)==null?void 0:I[0]),s.target.value=""}})]}),e.jsxs("label",{children:[e.jsx(ge,{size:18}),"语音文件",e.jsx("input",{type:"file",accept:"audio/*",disabled:h,onChange:s=>{var I;Z((I=s.target.files)==null?void 0:I[0]),s.target.value=""}})]}),C.filter(s=>u.referenceAllowed(t,d,s)).map(s=>e.jsxs("button",{disabled:h,onClick:()=>Q({...n,reference:s}),children:[e.jsx(pe,{size:16}),"引用",s.kind==="answer"?"作答":"任务"]},s.id))]}),n.attachment&&e.jsxs("div",{className:"comm-attached",children:[e.jsx("span",{children:n.attachment.name}),e.jsx("button",{disabled:h,onClick:()=>Q({...n,attachment:void 0}),children:"移除附件"})]}),n.reference&&e.jsxs("div",{className:"comm-attached",children:[e.jsx("span",{children:n.reference.title}),e.jsx("button",{disabled:h,onClick:()=>Q({...n,reference:void 0}),children:"移除引用"})]}),e.jsx("textarea",{ref:F,"aria-label":"消息内容",placeholder:"写下想说的话…",maxLength:2e3,disabled:h,value:n.text,onChange:s=>Q({...n,text:s.target.value})}),e.jsxs("div",{className:"comm-send-row",children:[e.jsx("span",{role:"status",children:h?"正在处理…":R||"Enter换行，点击发送"}),e.jsxs("button",{className:"comm-primary",disabled:h||!n.text.trim()&&!n.attachment&&!n.reference,onClick:se,children:[e.jsx(qe,{size:17}),k?"重试发送":"发送"]})]})]})]})]}):e.jsxs("div",{className:"comm-empty",children:[e.jsx(te,{size:38}),e.jsx("h2",{children:"把想说的话，送给关心你的人"}),e.jsx("p",{children:"选择联系人，继续上一次交流。"})]})})]});return e.jsxs("div",{ref:w,className:`comm-root comm-${t.role}`,children:[e.jsxs("header",{className:"comm-heading",children:[t.role==="student"?e.jsx(we,{onClick:Y,"aria-label":d?"返回联系人":"返回来源"}):e.jsx("button",{onClick:Y,"aria-label":d?"返回联系人":"返回来源",children:e.jsx(ie,{size:20})}),e.jsxs("div",{children:[e.jsx("h1",{children:"沟通"}),e.jsxs("p",{children:[t.name," · ",t.role==="teacher"?"教学沟通":t.role==="student"?"有人愿意听你说":"与老师和孩子聊一聊"]})]})]}),k&&e.jsxs("div",{className:"comm-error",role:"alert",children:[k,R==="草稿尚未保存"&&e.jsx("button",{onClick:()=>{try{y.current=u.read(t,d).revision,Q(n)}catch(s){v(s.message)}},children:"重试保存草稿"})]}),t.role==="student"?e.jsx(Ie,{children:e.jsx(fe,{className:"comm-surface",children:ee},"communication")}):ee]})}const W=t=>t.role+":"+t.id,de=t=>new Date(t).toLocaleString("zh-CN",{timeZone:"Asia/Shanghai",month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"});function We(t){return e.jsx(Me,{...t},t.actor.schoolId+W(t.actor))}function Me({actor:t,student:u,adapter:f,learning:b,onBack:q,headerActions:j}){const C="hivemate:module:communication:v1:view:"+t.schoolId+":"+W(t),[d,S]=g.useState(()=>{try{return{tab:"learning",selected:"",days:7,filter:"全部",...JSON.parse(sessionStorage.getItem(C)||"{}")}}catch{return{tab:"learning",selected:"",days:7,filter:"全部"}}}),a=g.useRef(null),l=g.useRef({}),n=d.tab+":"+d.selected;g.useLayoutEffect(()=>{a.current&&(a.current.scrollTop=l.current[n]||0)},[n]);const[c,k]=g.useState(0),[v,R]=g.useState(""),[p,h]=g.useState(""),[D,M]=g.useState(!1),[o,i]=g.useState(),[m,w]=g.useState(!1),[y,N]=g.useState(!1),[L,F]=g.useState(),x=r=>S(T=>({...T,...r}));g.useEffect(()=>b.subscribe(()=>k(r=>r+1)),[b]),g.useEffect(()=>{try{sessionStorage.setItem(C,JSON.stringify(d))}catch{R("页面位置未能保存；当前内容仍可继续使用。")}},[C,d]);let O=[],U=[],P=[],B="";try{O=b.matters(t),U=b.agreements(t),P=f.relations(t)}catch(r){B=r.message}const E=O.find(r=>r.id===d.selected),Q=U.filter(r=>!E||r.matterId===E.id),se=new Date(Math.max(Date.now(),Date.parse("2026-12-05T00:00:00+08:00"))+8*36e5).toISOString().slice(0,10),Z=Date.parse(se+"T00:00:00+08:00")-(d.days-1)*864e5,J=O.filter(r=>Date.parse(r.updatedAt)>=Z),Y=J.filter(r=>d.filter==="全部"||r.focus===d.filter),ee=(r,T)=>{try{return r(),R(""),h(T),k(_=>_+1),!0}catch(_){return R(_.message),!1}},s=r=>{N(!1),x({selected:r,tab:"learning"}),w(!1),M(!1),i(void 0),R(""),h("")},I=(r,T)=>{try{const _=r.members.find(X=>W(X)!==W(t));F({requestId:crypto.randomUUID(),peerId:_.id,source:T?"task":"contact",reference:T?b.reference(t,T.id):void 0}),x({tab:"messages",...T?{selected:T.id}:{}}),R("")}catch(_){R(_.message)}},A=()=>{if(y&&d.tab==="learning"){N(!1),x({tab:"messages"});return}if(m){w(!1);return}if(E){x({selected:""}),M(!1);return}q()},z=P.map(r=>({relation:r,peer:r.members.find(T=>W(T)!==W(t))})),K=e.jsxs(e.Fragment,{children:[e.jsxs("header",{className:"lc-header",children:[e.jsxs("div",{className:"lc-heading",children:[(t.role!=="teacher"||E||m||y)&&(t.role==="student"?e.jsx(we,{onClick:A,"aria-label":y?"返回交流":E?"返回学习关注":"返回来源"}):e.jsx("button",{className:"lc-icon",onClick:A,"aria-label":y?"返回交流":E?"返回学习关注":"返回来源",children:e.jsx(ie,{size:20})})),e.jsxs("div",{children:[t.role!=="teacher"&&e.jsx("p",{className:"lc-eyebrow",children:t.role==="student"?"我的学习与交流":"陪伴孩子学习"}),e.jsx("h1",{children:"沟通"})]})]}),j?e.jsx("div",{className:"lc-header-actions",children:j}):e.jsx("span",{className:"lc-demo",children:"样例学情 · 本机演示"})]}),e.jsx("nav",{className:"lc-tabs","aria-label":"沟通功能",children:[["learning",t.role==="teacher"?"学习关注":"学习近况",ae],["messages","交流消息",te],["support","支持跟进",ue]].map(([r,T,_])=>e.jsxs("button",{"aria-current":d.tab===r?"page":void 0,onClick:()=>{x({tab:r}),w(!1),M(!1),R("")},children:[je.createElement(_,{size:18}),T,r==="support"&&U.filter(X=>X.status!=="已结束").length>0&&e.jsx("span",{className:"lc-count",children:U.filter(X=>X.status!=="已结束").length})]},r))}),(v||B)&&e.jsxs("div",{className:"lc-error",role:"alert",children:[v||B,e.jsx("button",{onClick:()=>{R(""),k(r=>r+1)},children:"重试读取"})]}),p&&e.jsx("p",{className:"lc-notice",role:"status",children:p}),!B&&d.tab==="learning"&&e.jsx("div",{ref:a,onScroll:r=>{l.current[n]=r.currentTarget.scrollTop},className:"lc-content",children:E?e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"lc-detail-title",children:[e.jsxs("div",{children:[e.jsxs("p",{className:"lc-eyebrow",children:[u.name," · ",E.subject," · 模拟学习来源"]}),e.jsx("h2",{children:E.title}),e.jsx("p",{children:E.goal})]}),e.jsx("span",{className:"lc-status",children:E.status})]}),e.jsxs("div",{className:"lc-detail-grid",children:[e.jsxs("div",{className:"lc-evidence-column",children:[e.jsxs("section",{className:"lc-card",children:[e.jsx("h3",{children:"学生怎么想"}),e.jsx("p",{children:E.expression}),e.jsx("small",{children:"学生自述 · 不等同于能力判断"})]}),e.jsxs("section",{className:"lc-card",children:[e.jsx("h3",{children:"学习证据"}),E.evidence.length?E.evidence.map(r=>e.jsxs("article",{className:"lc-evidence",children:[e.jsxs("div",{children:[e.jsx("strong",{children:r.kind}),e.jsx("time",{children:de(r.at)})]}),e.jsx("p",{children:r.text}),r.feedback&&e.jsxs("blockquote",{children:[e.jsx("strong",{children:"教师反馈"}),e.jsx("p",{children:r.feedback})]})]},r.id)):e.jsx("p",{className:"lc-muted",children:"尚未提交，没有可评价的作答记录。"}),e.jsx("p",{className:"lc-muted",children:"暂无关联独立检测，不能据订正或行动完成认定掌握。"})]})]}),e.jsxs("aside",{className:"lc-next",children:[e.jsxs("section",{className:"lc-card",children:[e.jsx("h3",{children:"一起往前走一步"}),e.jsx("p",{children:E.focus==="值得鼓励"?"把具体的发现分享给关心你的人。":"带着当前任务与证据交流，约定一个做得到的下一步。"}),e.jsxs("div",{className:"lc-actions",children:[z.map(({relation:r,peer:T})=>e.jsxs("button",{onClick:()=>I(r,E),children:[e.jsx(te,{size:16}),t.role==="student"?"和":"联系",T.name]},r.id)),e.jsx("button",{className:"lc-primary",onClick:()=>{M(!0),i(void 0)},children:"约定下一步"}),t.role==="student"&&e.jsx("button",{onClick:()=>w(!0),children:"继续尝试（模拟任务）"})]})]}),e.jsxs("section",{className:"lc-card",children:[e.jsx("h3",{children:"正在支持"}),e.jsx("p",{children:Q.filter(r=>r.status!=="已结束").length?Q.filter(r=>r.status!=="已结束").length+" 项约定正在跟进":"还没有约定。可以先交流，不必创建任务。"}),e.jsxs("button",{onClick:()=>x({tab:"support"}),children:["查看支持记录 ",e.jsx(le,{size:16})]})]})]})]}),m&&e.jsx(_e,{actor:t,matter:E,learning:b,onDone:()=>{w(!1),h("新的尝试已保存在模拟记录中，等待评价。")},onCancel:()=>w(!1)},E.id)]}):e.jsxs(e.Fragment,{children:[e.jsxs("section",{className:"lc-student-summary",children:[e.jsx("div",{className:"lc-avatar",children:u.name.slice(-1)}),e.jsxs("div",{children:[e.jsx("h2",{children:u.name}),e.jsx("p",{children:"七年级 · 先了解发生了什么，再决定怎样支持"})]}),e.jsx("span",{children:"来源：协同演示数据"})]}),e.jsx("div",{className:"lc-overview",children:[["待评价",J.filter(r=>r.status==="待评价").length],["需要支持",J.filter(r=>r.focus==="需要支持").length],["值得鼓励",J.filter(r=>r.focus==="值得鼓励").length]].map(([r,T])=>e.jsxs("div",{children:[e.jsx("span",{children:r}),e.jsxs("strong",{children:[T,e.jsx("small",{children:" 项"})]})]},r))}),e.jsxs("div",{className:"lc-filter",children:[e.jsx("div",{role:"group","aria-label":"学习关注筛选",children:["全部","需要支持","值得鼓励","进行中"].map(r=>e.jsx("button",{"aria-pressed":d.filter===r,onClick:()=>x({filter:r}),children:r},r))}),e.jsx("div",{role:"group","aria-label":"学情时间范围",children:[7,30].map(r=>e.jsxs("button",{"aria-pressed":d.days===r,onClick:()=>x({days:r}),children:["近",r,"日"]},r))})]}),e.jsx("p",{className:"lc-muted",children:"仅含当前获准的4项模拟任务，未提交与待评价不计为错误。学习结果不由聊天或约定状态推断。"}),e.jsx("div",{className:"lc-matters",children:Y.map(r=>e.jsxs("button",{className:"lc-matter",onClick:()=>s(r.id),children:[e.jsx("span",{className:"lc-matter-icon "+(r.focus==="值得鼓励"?"positive":""),children:r.focus==="值得鼓励"?e.jsx(Se,{}):e.jsx(ae,{})}),e.jsxs("div",{children:[e.jsxs("div",{className:"lc-matter-meta",children:[e.jsx("span",{children:r.subject}),e.jsx("span",{className:"lc-status",children:r.status})]}),e.jsx("h3",{children:r.title}),e.jsx("p",{children:r.expression}),e.jsxs("small",{children:["更新于 ",de(r.updatedAt)," · ",r.focus]})]}),e.jsx(le,{size:18})]},r.id))}),!Y.length&&e.jsx("p",{className:"lc-empty",children:"当前筛选暂无记录，可切换范围查看。"})]})}),!B&&d.tab==="support"&&e.jsxs("div",{ref:a,onScroll:r=>{l.current[n]=r.currentTarget.scrollTop},className:"lc-content",children:[e.jsxs("div",{className:"lc-detail-title",children:[e.jsxs("div",{children:[e.jsx("h2",{children:E?E.title+" · 支持跟进":"支持跟进"}),e.jsx("p",{children:"约定、行动和学习证据分别记录。仅显示你参与的交流。"})]}),E?e.jsx("button",{onClick:()=>x({selected:""}),children:"查看全部约定"}):null]}),E&&e.jsx("button",{className:"lc-primary",onClick:()=>{M(!0),i(void 0)},children:"约定下一步"}),Q.length?Q.slice().reverse().map(r=>e.jsx(Pe,{item:r,actor:t,matters:O,relations:P,onEvidence:()=>s(r.matterId),onChat:()=>{const T=P.find(_=>_.id===r.relationId);T&&I(T,O.find(_=>_.id===r.matterId))},onRevise:()=>{x({selected:r.matterId}),i(r),M(!0)},onAction:(T,_)=>ee(()=>b.update(t,r.id,r.relationId,r.revision,T,_),"支持记录已更新。")},r.id)):e.jsxs("div",{className:"lc-empty",children:[e.jsx(ue,{size:32}),e.jsx("h3",{children:"从一个具体需要开始"}),e.jsx("p",{children:"先查看学习情况，再决定是否约定支持；普通交流无需建立约定。"}),e.jsx("button",{onClick:()=>x({tab:"learning"}),children:"查看学习近况"})]})]}),!B&&e.jsxs("div",{className:"lc-chat",style:{display:d.tab==="messages"?"flex":"none"},children:[E&&e.jsxs("div",{className:"lc-context",children:[e.jsxs("span",{children:["当前学习事情：",E.title]}),e.jsx("button",{onClick:()=>x({tab:"learning"}),children:"回看学习证据"}),e.jsx("button",{onClick:()=>{M(!0),i(void 0)},children:"约定下一步"})]}),e.jsx(Ce,{actor:t,adapter:f,openRequest:L,onBack:()=>x({tab:"learning"}),onOpenReference:r=>{b.reference(t,r.id),s(r.id),N(!0)},referenceChoices:E?[b.reference(t,E.id)]:[]})]}),D&&E&&!B&&e.jsx(Oe,{actor:t,matter:E,relations:P,learning:b,editing:o,onClose:()=>{M(!1),i(void 0)},onSaved:()=>{M(!1),i(void 0),x({tab:"support"}),h("约定已保存，等待对方明确回应。")}},W(t)+E.id+((o==null?void 0:o.id)||"new"))]});return e.jsx("section",{className:"lc-root lc-"+t.role,"aria-label":"学习协同",children:t.role==="student"?e.jsx(fe,{className:"lc-student-surface",children:K}):K})}function Oe({actor:t,matter:u,relations:f,learning:b,editing:q,onClose:j,onSaved:C}){const d=g.useRef(null),S=g.useRef(null);g.useEffect(()=>{var o;const p=document.activeElement,h=d.current,D=()=>Array.from((h==null?void 0:h.querySelectorAll("button:not(:disabled),input:not(:disabled),textarea:not(:disabled)"))||[]);(o=D()[0])==null||o.focus();const M=i=>{if(i.key!=="Tab")return;const m=D(),w=m[0],y=m.at(-1);i.shiftKey&&document.activeElement===w?(i.preventDefault(),y==null||y.focus()):!i.shiftKey&&document.activeElement===y&&(i.preventDefault(),w==null||w.focus())};return h==null||h.addEventListener("keydown",M),()=>{h==null||h.removeEventListener("keydown",M),p==null||p.focus()}},[]);const a="hivemate:module:communication:v1:agreement-draft:"+t.schoolId+":"+W(t)+":"+u.studentId+":"+u.id,[l,n]=g.useState(()=>{var p,h;if(q)return{id:q.id,relationId:q.relationId,action:q.action,reviewAt:q.reviewAt};try{return JSON.parse(localStorage.getItem(a)||"null")||{id:crypto.randomUUID(),relationId:((p=f[0])==null?void 0:p.id)||"",action:"",reviewAt:""}}catch{return{id:crypto.randomUUID(),relationId:((h=f[0])==null?void 0:h.id)||"",action:"",reviewAt:""}}}),[c,k]=g.useState(""),v=p=>{const h={...l,...p};n(h);try{q||localStorage.setItem(a,JSON.stringify(h)),k("")}catch{k("草稿未能保存，请保留当前页面并重试。")}},R=()=>{try{const p=S.current?S.current.value:l.reviewAt;q?b.update(t,q.id,q.relationId,q.revision,"revise",l.action,p):b.propose(t,{...l,reviewAt:p,matterId:u.id});try{localStorage.removeItem(a)}catch{}C()}catch(p){k(p.message)}};return e.jsx("div",{className:"lc-dialog-shade",children:e.jsxs("section",{ref:d,className:"lc-dialog",role:"dialog","aria-modal":"true","aria-labelledby":"lc-agreement-title",onKeyDown:p=>{p.key==="Escape"&&j()},children:[e.jsx("h2",{id:"lc-agreement-title",children:q?"修改约定，重新商量":"约定一个下一步"}),e.jsxs("p",{children:[u.title," · ",t.name,"发起"]}),e.jsxs("fieldset",{children:[e.jsx("legend",{children:"请谁来做"}),f.map(p=>{const h=p.members.find(D=>W(D)!==W(t));return e.jsxs("label",{children:[e.jsx("input",{type:"radio",name:"agreement-peer",value:p.id,checked:l.relationId===p.id,disabled:!!q,onChange:()=>v({relationId:p.id})}),h.name]},p.id)})]}),e.jsxs("label",{children:["具体做什么",e.jsx("textarea",{autoFocus:!0,"aria-label":"约定内容",maxLength:1e3,value:l.action,onChange:p=>v({action:p.target.value}),placeholder:"例如：先自己解释一次思路，再记录还不确定的地方"})]}),e.jsxs("label",{children:["什么时候一起回看（可选）",e.jsx("input",{ref:S,type:"date","aria-label":"回看日期",value:l.reviewAt,onChange:p=>v({reviewAt:p.target.value})})]}),e.jsx("p",{className:"lc-muted",children:"只对本次双方可见。对方可以协商或说明不方便，不会自动布置作业。"}),c&&e.jsx("p",{role:"alert",className:"lc-error",children:c}),e.jsxs("footer",{children:[e.jsx("button",{onClick:j,children:"稍后再说"}),e.jsx("button",{className:"lc-primary",onClick:R,children:"发出约定"})]})]})})}function Pe({item:t,actor:u,matters:f,relations:b,onEvidence:q,onChat:j,onRevise:C,onAction:d}){var v,R;const[S,a]=g.useState(""),l=t.creator===W(u),n=t.assignee===W(u),c=b.find(p=>p.id===t.relationId),k=((v=c==null?void 0:c.members.find(p=>W(p)===t.assignee))==null?void 0:v.name)||"执行者";return e.jsxs("article",{className:"lc-card lc-agreement",children:[e.jsxs("div",{className:"lc-agreement-heading",children:[e.jsx("span",{className:"lc-status",children:t.status}),e.jsx("span",{children:t.progress}),e.jsxs("small",{children:["第",t.revision,"版"]})]}),e.jsx("h3",{children:t.action}),e.jsxs("p",{children:[k,"来做 · ",(R=f.find(p=>p.id===t.matterId))==null?void 0:R.title," ",t.reviewAt?"· "+t.reviewAt+"回看":"· 回看时间可商量"]}),t.status!=="已结束"&&e.jsxs(e.Fragment,{children:[e.jsxs("label",{className:"lc-response-label",children:["补充说明（可选）",e.jsx("input",{value:S,maxLength:1e3,onChange:p=>a(p.target.value),placeholder:"说明困难、进展或希望调整的地方"})]}),e.jsxs("div",{className:"lc-actions",children:[n&&t.progress==="未反馈"&&e.jsxs(e.Fragment,{children:[e.jsx("button",{onClick:()=>{d("accept",S)&&a("")},children:"可以，我来做"}),e.jsx("button",{onClick:()=>{d("negotiate",S)&&a("")},children:"想商量一下"}),e.jsx("button",{onClick:()=>{d("decline",S)&&a("")},children:"这次不方便"})]}),n&&t.status==="已约定"&&t.progress!=="已完成行动"&&e.jsxs(e.Fragment,{children:[e.jsx("button",{onClick:()=>{d("start",S)&&a("")},children:"记录已开展"}),e.jsx("button",{onClick:()=>{d("complete",S)&&a("")},children:"记录行动完成"})]}),l&&e.jsxs(e.Fragment,{children:[e.jsx("button",{onClick:C,children:"修改约定"}),e.jsx("button",{onClick:()=>d("close",S),children:"结束跟进"})]})]})]}),e.jsxs("div",{className:"lc-actions",children:[e.jsxs("button",{onClick:q,children:[e.jsx(ae,{size:16}),"回看学习证据"]}),e.jsxs("button",{onClick:j,children:[e.jsx(te,{size:16}),"继续交流"]})]}),e.jsxs("details",{children:[e.jsxs("summary",{children:["约定与行动记录（",t.history.length,"）"]}),t.history.map((p,h)=>e.jsxs("p",{children:[de(p.at)," · ",p.actor,"：",p.text]},h))]}),e.jsx("small",{children:"行动完成或结束跟进，不代表学生已经掌握。"})]})}function _e({actor:t,matter:u,learning:f,onDone:b,onCancel:q}){const j=g.useRef(null);g.useEffect(()=>{var n,c,k;(n=j.current)==null||n.scrollIntoView({block:"nearest"}),(k=(c=j.current)==null?void 0:c.querySelector("textarea"))==null||k.focus({preventScroll:!0})},[]);const[C,d]=g.useState(()=>f.draft(t,u.id)),[S,a]=g.useState(""),[l]=g.useState(()=>crypto.randomUUID());return e.jsxs("section",{ref:j,className:"lc-card lc-attempt",children:[e.jsx("h3",{children:"继续尝试 · 模拟任务"}),e.jsx("p",{children:u.task}),e.jsxs("label",{children:["我的新尝试",e.jsx("textarea",{"aria-label":"我的新尝试",value:C,maxLength:1e3,onChange:n=>{d(n.target.value);try{f.saveDraft(t,u.id,n.target.value),a("")}catch(c){a(c.message)}}})]}),e.jsx("p",{className:"lc-muted",children:"提交后，获准教师和家长可查看这次模拟尝试；未提交草稿仅本人可见。不会写入课堂成绩。"}),S&&e.jsx("p",{role:"alert",className:"lc-error",children:S}),e.jsxs("div",{className:"lc-actions",children:[e.jsx("button",{onClick:q,children:"保留草稿并返回"}),e.jsx("button",{className:"lc-primary",onClick:()=>{try{f.submitAttempt(t,u.id,l,C),b()}catch(n){a(n.message)}},children:"提交模拟尝试"})]})]})}const H=t=>t.role+":"+t.id;function Le(t){const{storage:u,student:f}=t,b=t.now||(()=>new Date().toISOString()),q=new Set,j=()=>q.forEach(o=>o()),C="hivemate:module:communication:v1:support:"+encodeURIComponent(f.schoolId)+":"+encodeURIComponent(f.id)+":",d=o=>t.relations().filter(i=>i.active&&i.schoolId===o.schoolId&&i.members.every(m=>m.schoolId===i.schoolId)&&i.members.some(m=>H(m)===H(o))),S=o=>{if(o.schoolId!==f.schoolId||!d(o).length)throw Error("当前身份没有该学生的学习查看权限。")},a=(o,i)=>{S(o);const m=d(o).find(w=>w.id===i);if(!m)throw Error("当前沟通关系已失效。");return m};function l(o,i){const m=u.getItem(C+o);if(!m)return i;try{const w=JSON.parse(m);if(w.schema!==1||!("value"in w)||Array.isArray(i)&&!Array.isArray(w.value)||typeof i=="string"&&typeof w.value!="string")throw Error();return w.value}catch{throw Error("本机协同记录无法读取或版本不兼容，原记录已保留。")}}function n(o,i){u.setItem(C+o,JSON.stringify({schema:1,value:i})),j()}const c=()=>l("attempts",[]),k=[{id:"demo-float",studentId:f.id,title:"浮力与排开水的体积",subject:"科学",goal:"用证据解释浮力与排开水体积的关系",status:"需订正",focus:"需要支持",updatedAt:"2026-12-05T02:00:00Z",expression:"我知道浮力和排开的水有关，但还分不清物体体积和排开水的体积。",task:"两个相同物体分别浸入水中一半和全部。比较浮力，并解释你采用的证据。",evidence:[{id:"float-first",kind:"首次作答 · 模拟",at:"2026-12-04T02:00:00Z",text:"两个物体一样大，所以浮力一样。",feedback:"请区分物体总体积与浸入水中的体积，再解释浮力变化。"},{id:"float-correction",kind:"订正 · 模拟",at:"2026-12-05T02:00:00Z",text:"全部浸入时排开水更多，浮力可能更大。",feedback:"已补充体积比较；下一次尝试请说明如何由实验数据支持判断。"}]},{id:"demo-reading",studentId:f.id,title:"把阅读发现讲给别人听",subject:"语文",goal:"用文本中的细节支持自己的看法",status:"已评价",focus:"值得鼓励",updatedAt:"2026-12-04T08:00:00Z",expression:"这次我找到了两处细节，想分享我的理解。",task:"选择一个人物，引用两处细节说明你的看法。",evidence:[{id:"reading-first",kind:"作品反馈 · 模拟",at:"2026-12-04T08:00:00Z",text:"我认为人物很勇敢，因为他主动帮助同伴，也承认自己的错误。",feedback:"观点明确，并能用两处细节解释。可以继续听听别人不同的理解。"}]},{id:"demo-math",studentId:f.id,title:"用方程表达数量关系",subject:"数学",goal:"把情境中的等量关系写成方程",status:"待评价",focus:"进行中",updatedAt:"2026-12-05T01:00:00Z",expression:"我已经提交，想等老师反馈后再看看。",task:"请用方程表示三本同价笔记本和一支5元笔共计26元。",evidence:[{id:"math-first",kind:"首次提交 · 待评价 · 模拟",at:"2026-12-05T01:00:00Z",text:"3x + 5 = 26"}]},{id:"demo-observe",studentId:f.id,title:"记录一次生活中的观察",subject:"科学",goal:"区分观察事实与自己的推测",status:"未提交",focus:"进行中",updatedAt:"2026-12-03T03:00:00Z",expression:"还没有提交记录。",task:"记录一个生活中的现象，分别写下观察事实和你的推测。",evidence:[]}],v=o=>{S(o);const i=c();return k.map(m=>{var y;const w=i.filter(N=>N.matterId===m.id);return{...m,status:w.length?"待评价":m.status,updatedAt:((y=w.at(-1))==null?void 0:y.at)||m.updatedAt,evidence:[...m.evidence,...w.map(N=>({id:N.id,kind:"新的尝试 · 待评价 · 模拟",at:N.at,text:N.text}))]}})},R=(o,i)=>{const m=v(o).find(w=>w.id===i);if(!m)throw Error("学习来源已失效。");return m},p=(o,i)=>(a(o,i),l("relation:"+encodeURIComponent(i),[])),h=o=>{const i=o.trim();if(!i||i.length>1e3)throw Error("请填写1至1000字的具体内容。");return i},D=o=>{if(o&&(!/^\d{4}-\d{2}-\d{2}$/.test(o)||Number.isNaN(Date.parse(o))))throw Error("请选择有效回看日期。");return o},M=(o,i)=>{if(R(o,i),o.role!=="student"||o.id!==f.id)throw Error("只有学生本人可以保存或提交这份尝试。")};return{matters:v,agreements(o){return S(o),d(o).flatMap(i=>p(o,i.id))},propose(o,i){const m=a(o,i.relationId);R(o,i.matterId);const w=p(o,m.id),y=w.find(x=>x.id===i.id),N=h(i.action),L=D(i.reviewAt);if(y){if(y.creator!==H(o)||y.action!==N||y.matterId!==i.matterId||y.reviewAt!==L)throw Error("操作标识冲突，请重新发起。");return y}const F={...i,action:N,reviewAt:L,studentId:f.id,creator:H(o),assignee:H(m.members.find(x=>H(x)!==H(o))),revision:1,status:"待商量",progress:"未反馈",history:[{at:b(),actor:o.name,text:"提出约定："+N+"；回看："+(L||"待商量")}]};return n("relation:"+encodeURIComponent(m.id),[...w,F]),F},update(o,i,m,w,y,N="",L=""){const F=p(o,m),x=F.find(U=>U.id===i);if(!x)throw Error("约定不存在或无权查看。");if(x.revision!==w)throw Error("约定已更新，请查看最新内容后重试。");if(x.status==="已结束")throw Error("这项跟进已结束。");let O="";if(y==="revise"){if(x.creator!==H(o))throw Error("只有发起人可修改约定。");x.action=h(N),x.reviewAt=D(L),x.status="待商量",x.progress="未反馈",O="修改约定，请重新确认："+x.action+"；回看："+(x.reviewAt||"待商量")}else if(y==="close"){if(x.creator!==H(o))throw Error("只有发起人可结束跟进。");x.status="已结束",O="结束本次跟进（不代表学习已掌握）"}else{if(x.assignee!==H(o))throw Error("请由约定的执行者回应。");if(y==="start"||y==="complete"){if(x.status!=="已约定")throw Error("先明确同意约定，再反馈行动。");if(y==="start"&&x.progress==="已完成行动")throw Error("行动已完成，不能退回开展中。");x.progress=y==="start"?"已开展":"已完成行动",O=x.progress+(N.trim()?"："+h(N):"")}else{if(x.progress!=="未反馈")throw Error("行动已经开展，请联系发起人重新协商。");x.status=y==="accept"?"已约定":y==="negotiate"?"协商中":"暂不参与",O=x.status+(N.trim()?"："+h(N):"")}}x.revision++,x.history.push({at:b(),actor:o.name,text:O}),n("relation:"+encodeURIComponent(m),F)},draft(o,i){return M(o,i),l("draft:"+H(o)+":"+i,"")},saveDraft(o,i,m){if(M(o,i),m.length>1e3)throw Error("尝试最多1000字。");n("draft:"+H(o)+":"+i,m)},submitAttempt(o,i,m,w){M(o,i);const y=h(w),N=c(),L=N.find(F=>F.id===m);if(L){if(L.matterId!==i||L.text!==y)throw Error("提交标识冲突。");return}n("attempts",[...N,{id:m,matterId:i,text:y,at:b()}])},subscribe(o){q.add(o);const i=m=>{(!m.key||m.key.startsWith(C))&&o()};return typeof window<"u"&&window.addEventListener("storage",i),()=>{q.delete(o),typeof window<"u"&&window.removeEventListener("storage",i)}},reference(o,i){const m=R(o,i);return{id:m.id,title:m.title+" · 模拟学习来源",kind:"task",resource:{resourceId:"communication-simulation:"+m.id,version:1}}}}}(()=>{const t={roster:`"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.reportDate = exports.getDemoClass = exports.getDemoStudent = exports.DEMO_GUARDIAN_CHILD_IDS = exports.GUARDIAN_STUDENT_ID = exports.DEMO_STUDENTS = exports.DEMO_CLASSES = exports.REPORT_END = exports.SCHOOL_NAME = void 0;
exports.getDemoTeachingAssignments = getDemoTeachingAssignments;
exports.formatHomeworkTitle = formatHomeworkTitle;
exports.isRedundantCompletedHomeworkDemo = isRedundantCompletedHomeworkDemo;
exports.isRedundantIncompleteHomeworkDemo = isRedundantIncompleteHomeworkDemo;
// 与平板端 2026-10-12 的校级演示名册保持相同的班级、学生 ID 和人数。
exports.SCHOOL_NAME = '罗湖实验学校';
exports.REPORT_END = '2026-10-12';
function getDemoTeachingAssignments(teacherId) {
    if (teacherId === 'teacher-demo-001')
        return [{ subject: '数学', classIds: ['c1', 'c2'] }, { subject: '英语', classIds: ['c1', 'c2'] }];
    if (teacherId === 'other-teacher-demo')
        return [{ subject: '语文', classIds: ['c1'] }];
    return [];
}
function formatHomeworkTitle(subject, kind = 'homework', at = new Date()) {
    const date = new Date(at.getTime() + 8 * 60 * 60 * 1000);
    return \`\${date.getUTCMonth() + 1}月\${date.getUTCDate()}日（周\${'日一二三四五六'[date.getUTCDay()]}）\${subject}\${kind === 'checkin' ? '打卡' : '任务'}\`;
}
exports.DEMO_CLASSES = [
    { id: 'c1', name: '七年级(2)班', grade: 7, count: 30, used7: 18, learned7: 15, used30: 26, learned30: 23, subjects7: { 数学: 12, 语文: 10, 英语: 8 }, subjects30: { 数学: 21, 语文: 18, 英语: 15 } },
    { id: 'c2', name: '七年级(4)班', grade: 7, count: 28, used7: 21, learned7: 18, used30: 25, learned30: 22, subjects7: { 数学: 15, 语文: 12, 英语: 11 }, subjects30: { 数学: 21, 语文: 19, 英语: 18 } },
    { id: 'c3', name: '八年级(1)班', grade: 8, count: 32, used7: 19, learned7: 14, used30: 28, learned30: 24, subjects7: { 数学: 11, 语文: 10, 英语: 8, 物理: 7 }, subjects30: { 数学: 20, 语文: 19, 英语: 16, 物理: 15 } },
];
const surnames = ['李', '王', '张', '陈', '刘', '杨', '赵', '黄', '周', '吴', '徐', '孙', '马', '朱', '胡', '郭', '何', '林', '高', '罗', '郑', '梁', '谢', '宋', '唐', '许', '韩', '冯', '邓', '曹', '彭', '曾'];
const givenNames = ['晨', '宇', '欣', '泽', '宁', '彤', '睿', '涵', '博', '怡', '轩', '琳', '然', '琪', '涛', '月', '乐', '悦', '航', '颖', '阳', '萱', '洋', '思', '妍', '辰', '佳', '明', '瑶', '静', '文', '昕'];
exports.DEMO_STUDENTS = exports.DEMO_CLASSES.flatMap(row => Array.from({ length: row.count }, (_, index) => ({
    id: \`\${row.id}-s\${String(index + 1).padStart(2, '0')}\`,
    name: surnames[index % surnames.length] + givenNames[(index + row.grade) % givenNames.length],
    classId: row.id,
    className: row.name,
    grade: row.grade,
})));
exports.GUARDIAN_STUDENT_ID = 'c1-s01';
exports.DEMO_GUARDIAN_CHILD_IDS = ['c1-s01', 'c2-s02'];
const getDemoStudent = (studentId) => exports.DEMO_STUDENTS.find(student => student.id === studentId);
exports.getDemoStudent = getDemoStudent;
const getDemoClass = (classId) => exports.DEMO_CLASSES.find(row => row.id === classId);
exports.getDemoClass = getDemoClass;
const reportDate = (day) => {
    const date = new Date(\`\${exports.REPORT_END}T00:00:00Z\`);
    date.setUTCDate(date.getUTCDate() - day);
    return date.toISOString().slice(0, 10);
};
exports.reportDate = reportDate;
/** Only retire redundant built-in completed-list examples; keep task/submission history intact. */
function isRedundantCompletedHomeworkDemo(taskId, completedTaskIds = []) {
    return ['teacher-history-completed', 'teacher-history-pending', 'guardian-demo-status-v1-completed-english', 'guardian-demo-status-v1-completed-read', 'demo-read-cycle-2', 'demo-read-cycle-3'].includes(taskId)
        || taskId === 'grading-demo-v1' && completedTaskIds.includes('homework-console-v1');
}
/** Curate only known seed IDs and only when an equivalent scenario remains visible. */
function isRedundantIncompleteHomeworkDemo(entry, entries) {
    if (entry.completed)
        return false;
    const peers = entries.filter(other => other.id !== entry.id && !other.completed && other.kind === entry.kind && other.closed === entry.closed && other.completedCount === entry.completedCount);
    if (['guardian-demo-status-v1-pending-math', 'guardian-demo-status-v1-pending-read'].includes(entry.id) && !entry.closed && entry.completedCount === 0)
        return peers.length > 0;
    if (['guardian-demo-status-v1-ended-math', 'guardian-demo-status-v1-ended-english'].includes(entry.id) && entry.closed && entry.endedByDeadline)
        return peers.some(other => other.endedByDeadline && !other.id.startsWith('guardian-demo-status-v1-ended-') && !/cycle-[23]$/.test(other.id));
    const base = entry.id.match(/^(demo-read|task-demo-2)-cycle-[23]$/)?.[1];
    return Boolean(base && peers.some(other => other.id === base && (!entry.closed || other.endedByDeadline === entry.endedByDeadline)));
}
`,learning:`"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.learningReportDays = exports.timelineRows = exports.featureRows = exports.knowledgeRows = exports.subjectRows = exports.getStudentLearning = exports.pct = exports.getLearningQuestion = void 0;
exports.personalLearningRange = personalLearningRange;
exports.personalLearningReport = personalLearningReport;
exports.personalLearningView = personalLearningView;
exports.subjectAnswerRange = subjectAnswerRange;
exports.subjectAnswerQuestions = subjectAnswerQuestions;
exports.subjectStudentCounts = subjectStudentCounts;
exports.queryLearning = queryLearning;
exports.learningOnDay = learningOnDay;
exports.activityEvidence = activityEvidence;
exports.reportParticipation = reportParticipation;
exports.reportAttemptEvidence = reportAttemptEvidence;
exports.reportMistakes = reportMistakes;
exports.reportSubjects = reportSubjects;
exports.reportDayIssues = reportDayIssues;
exports.reportPracticeDays = reportPracticeDays;
exports.reportIssueGroups = reportIssueGroups;
exports.rankReportQuestions = rankReportQuestions;
exports.reportDayFocus = reportDayFocus;
exports.reportWeeklyComparison = reportWeeklyComparison;
exports.withSubjectMaterialData = withSubjectMaterialData;
exports.subjectMaterialQuestions = subjectMaterialQuestions;
exports.subjectMaterialStats = subjectMaterialStats;
exports.subjectMaterialView = subjectMaterialView;
const schoolDemoRoster_1 = require("./schoolDemoRoster");
function personalLearningRange(mode, start = '', end = '') {
    const last = exports.learningReportDays[0], earliest = exports.learningReportDays[29];
    if (mode === 'custom') {
        if (!exports.learningReportDays.includes(start) || !exports.learningReportDays.includes(end) || start > end)
            return null;
        return { mode, start, end };
    }
    // This prototype has a 30-day data window, not complete term data.
    if (mode === 'term')
        return { mode, start: last.slice(0, 4) + '-09-01', end: last };
    const days = { '1d': 1, '7d': 7, '14d': 14, '30d': 30 }[mode];
    return days ? { mode, start: exports.learningReportDays[days - 1] || earliest, end: last } : null;
}
function personalLearningReport(report, range) {
    const inRange = (day) => range.mode !== 'term' && exports.learningReportDays[day] >= range.start && exports.learningReportDays[day] <= range.end;
    const activities = report.activities.filter(row => inRange(row.day));
    const ids = new Set(activities.map(row => row.id));
    const operations = report.operations.filter(row => inRange(row.day));
    return { ...report, activities, operations, answers: report.answers.filter(row => ids.has(row.activityId)), pendingAnswers: report.pendingAnswers?.filter(row => ids.has(row.activityId)),
        solveRequests: report.solveRequests.filter(row => ids.has(row.activityId)),
        usedIds: new Set(operations.map(row => row.studentId)), learnedIds: new Set(activities.map(row => row.studentId)),
        minutes: activities.reduce((n, row) => n + row.minutes, 0) };
}
function personalLearningView(report, studentId, range, filter = 'all', topic = 'all') {
    const scoped = personalLearningReport(report, range);
    const summary = subjectStudentCounts(scoped, studentId);
    const count = (questions) => ({ all: questions.length,
        correct: questions.filter(q => !q.wrongPeople).length, wrong: questions.filter(q => q.wrongPeople > 0).length,
        corrected: questions.filter(q => q.students.some(student => student.hasCorrection)).length });
    const topics = [...new Set(summary.questions.map(q => q.knowledge).filter(Boolean))].map(name => ({ name, ...count(summary.questions.filter(q => q.knowledge === name)) }));
    const unknownCount = summary.questions.filter(q => !q.knowledge).length;
    const selectedTopic = topics.some(row => row.name === topic) || (unknownCount > 0 && topic === '知识点暂未明确') ? topic : 'all';
    const questions = summary.questions.filter(q => selectedTopic === 'all' || (selectedTopic === '知识点暂未明确' ? !q.knowledge : q.knowledge === selectedTopic));
    const visible = questions.filter(q => filter === 'all' || (filter === 'correct' ? !q.wrongPeople : filter === 'wrong' ? q.wrongPeople > 0 : q.students.some(student => student.hasCorrection)));
    const label = { '1d': '今天', '7d': '近7天', '14d': '近14天', '30d': '近30天', custom: '自选日期', term: '本学期' }[range.mode];
    return { range, label, complete: range.mode !== 'term', summary, topics, selectedTopic, filter, counts: count(questions), visible,
        unknownCount, activities: (0, exports.timelineRows)(scoped), topicOptions: ['全部知识点', ...topics.map(row => row.name), ...(unknownCount ? ['知识点暂未明确'] : [])] };
}
// Subject-teacher drill-downs share one scope and retain individual answer chains.
function subjectAnswerRange(report, days, day) {
    const activities = report.activities.filter(row => day === undefined ? row.day < days : row.day === day);
    const ids = new Set(activities.map(row => row.id));
    return { ...report, activities, answers: report.answers.filter(row => ids.has(row.activityId)), pendingAnswers: report.pendingAnswers?.filter(row => ids.has(row.activityId)), learnedIds: new Set(activities.map(row => row.studentId)) };
}
function subjectAnswerQuestions(report) {
    const activities = new Map(report.activities.map(row => [row.id, row]));
    const first = report.answers.filter(row => row.kind === '首次' && activities.has(row.activityId));
    const evidence = (row) => {
        const activity = activities.get(row.activityId);
        return { id: row.id, date: exports.learningReportDays[activity.day], time: activity.start, correct: row.correct,
            answer: row.answerText || (row.kind === '订正' ? '原始订正内容暂缺' : '原始作答内容暂缺') };
    };
    const ordered = (a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time);
    return [...new Set(first.map(row => row.questionId))].map(id => {
        const rows = first.filter(row => row.questionId === id);
        const students = report.roster.filter(student => rows.some(row => row.studentId === student.id)).map(student => {
            const chains = rows.filter(row => row.studentId === student.id).map(row => {
                const corrections = report.answers.filter(item => item.kind === '订正' && item.originalAttemptId === row.id && item.studentId === row.studentId && item.questionId === id && activities.has(item.activityId)).map(evidence).sort(ordered);
                return { ...evidence(row), corrections, latest: corrections[corrections.length - 1] || null };
            }).sort(ordered);
            const wrong = chains.filter(row => !row.correct);
            const status = !wrong.length ? 'correct' : wrong.some(row => row.latest && !row.latest.correct) ? 'still' : wrong.some(row => !row.latest) ? 'missing' : 'fixed';
            return { id: student.id, name: student.name, chains, wrong: wrong.length > 0, status,
                statusLabel: { correct: '答对', still: '订正仍错', missing: '暂无订正记录', fixed: '订正答对' }[status],
                date: (wrong[0] || chains[0]).date, hasCorrection: wrong.some(row => row.corrections.length > 0) };
        });
        const question = rows[0].question || (0, exports.getLearningQuestion)(id);
        return { id, knowledge: rows[0].knowledge, stem: question?.stem || '原题暂缺', reference: question?.answer || '参考答案暂缺', source: question?.source,
            people: students.length, wrongPeople: students.filter(row => row.wrong).length, days: new Set(rows.map(row => activities.get(row.activityId).day)).size,
            attempts: rows.length, correctAttempts: rows.filter(row => row.correct).length, students };
    }).sort((a, b) => b.wrongPeople - a.wrongPeople || b.people - a.people || a.id.localeCompare(b.id));
}
function subjectStudentCounts(report, studentId) {
    const questions = subjectAnswerQuestions({ ...report, answers: report.answers.filter(row => row.studentId === studentId) });
    const wrong = questions.filter(row => row.wrongPeople > 0);
    return { correctCount: questions.length - wrong.length, wrongCount: wrong.length,
        correctedCount: wrong.filter(row => row.students.some(student => student.hasCorrection)).length,
        totalCount: questions.length, questions };
}
const activities = [];
const attempts = [];
const usage = [];
const solves = [];
const QUESTION_BANK = [
    { id: 'report:before', stem: '一袋米原有 25 千克，剩下原来的 ⅗。还剩多少千克？', answer: '25 × ⅗ = 15 千克', wrong: '', scoring: '示例判定', version: '学情演示' },
    { id: 'report:after', stem: '一件衣服原价 80 元，现价是原价的 ¾。现价是多少元？', answer: '80 × ¾ = 60 元', wrong: '', scoring: '示例判定', version: '学情演示' },
    { id: 'report:product', stem: '求 20 的 ⅗ 是多少。', answer: '12', wrong: '', scoring: '示例判定', version: '学情演示' },
    { id: 'report:remainder', stem: '一桶水有 24 升，用去它的 ⅜，还剩多少升？', answer: '15 升', wrong: '', scoring: '示例判定', version: '学情演示' },
    { id: '7:数学:q0', stem: '计算：(-3) × [2 - (-4)]。', answer: '-18', wrong: '18', scoring: '系统判分', version: '演示题库 v1' },
    { id: '7:数学:q1', stem: '计算：12 ÷ (-3) + 5。', answer: '1', wrong: '-9', scoring: '系统判分', version: '演示题库 v1' },
    { id: '8:数学:q0', stem: '一次函数 y = 2x - 3 与 y 轴交点的坐标是？', answer: '(0, -3)', wrong: '(0, 3)', scoring: '系统判分', version: '演示题库 v1' },
    { id: '8:数学:q1', stem: '函数 y = -2x + 1 中，x 增大时 y 如何变化？', answer: '减小', wrong: '增大', scoring: '系统判分', version: '演示题库 v1' },
    ...[7, 8].flatMap(grade => [
        { id: \`\${grade}:语文:q0\`, stem: '短文：雨停后，同学们一起扫去操场的积水，摆好器材，继续练习接力。请概括这段话的主要内容。', answer: '同学们清理雨后的操场并继续练习接力。', wrong: '雨停了。', scoring: '人工评价（演示）', version: '演示题库 v1' },
        { id: \`\${grade}:语文:q1\`, stem: '短文：小林找来纸箱，和同伴分类整理班级图书，还制作了借阅登记表。请概括小林和同伴做了什么。', answer: '整理班级图书并制作借阅登记表。', wrong: '找来纸箱。', scoring: '人工评价（演示）', version: '演示题库 v1' },
        { id: \`\${grade}:英语:q0\`, stem: 'Tom went to the library to borrow a science book. Why did Tom go to the library?', answer: 'To borrow a science book.', wrong: 'To meet his friend.', scoring: '系统判分', version: '演示题库 v1' },
        { id: \`\${grade}:英语:q1\`, stem: 'Mary walks to school every day. How does Mary go to school?', answer: 'On foot.', wrong: 'By bus.', scoring: '系统判分', version: '演示题库 v1' },
    ]),
    { id: '8:物理:q0', stem: '小车在 10 秒内行驶 50 米，平均速度是多少？', answer: '5 m/s', wrong: '0.2 m/s', scoring: '系统判分', version: '演示题库 v1' },
    { id: '8:物理:q1', stem: '小车以 4 m/s 匀速行驶 5 秒，经过的路程是多少？', answer: '20 m', wrong: '1.25 m', scoring: '系统判分', version: '演示题库 v1' },
];
const getLearningQuestion = (id) => QUESTION_BANK.find(question => question.id === id) || null;
exports.getLearningQuestion = getLearningQuestion;
const getSubjectStudents = (row, period, subject) => {
    const subjects = (period === '7d' ? row.subjects7 : row.subjects30);
    const count = subjects[subject] || 0;
    const roster = schoolDemoRoster_1.DEMO_STUDENTS.filter(student => student.classId === row.id);
    const index = Object.keys(subjects).indexOf(subject);
    if (row.id === 'c3' && period === '30d' && subject === '物理')
        return [...roster.slice(0, 7), ...roster.slice(16, 24)].map(student => student.id);
    const learned = period === '7d' ? row.learned7 : row.learned30;
    const offset = row.id === 'c3' && subject === '语文' ? 4 : index === 1 ? Math.max(0, learned - count) : 0;
    return roster.slice(offset, offset + count).map(student => student.id);
};
const subjectActivities = (row, period) => Object.keys((period === '7d' ? row.subjects7 : row.subjects30))
    .flatMap(subject => getSubjectStudents(row, period, subject).map(studentId => ({ studentId, subject })));
const knowledgeFor = (row, subject) => subject === '数学' ? row.grade === 7 ? '有理数混合运算' : '一次函数图像' : subject === '语文' ? '概括主要内容' : subject === '英语' ? '提取文章信息' : '速度计算';
const titleFor = (row, subject, feature) => \`\${knowledgeFor(row, subject)} · \${feature}\`;
schoolDemoRoster_1.DEMO_CLASSES.forEach((row, classIndex) => {
    const recent = subjectActivities(row, '7d');
    const monthly = subjectActivities(row, '30d');
    monthly.forEach((item, index) => {
        const inWeek = recent.some(record => record.studentId === item.studentId && record.subject === item.subject);
        const day = inWeek ? (index + classIndex) % 6 + 1 : 9 + index % 20;
        const add = (suffix, feature, activityDay, minutes) => {
            const record = { id: \`\${item.studentId}:\${item.subject}:\${suffix}\`, studentId: item.studentId, classId: row.id, subject: item.subject, feature, title: titleFor(row, item.subject, feature), day: activityDay, start: '', minutes, status: index % 11 === 10 && feature === '同步微课' ? '学习中断' : '已完成' };
            activities.push(record);
            usage.push({ id: record.id, studentId: item.studentId, classId: row.id, subject: item.subject, day: activityDay, feature });
            return record;
        };
        add('video', '同步微课', day, 6 + index % 7);
        if (index % 5 !== 4) {
            const practice = add('practice', '自主练习', day - 1, 8 + index % 9);
            const wrong = [];
            for (let qIndex = 0; qIndex < 2; qIndex++) {
                const correct = (index + qIndex + classIndex) % 4 >= 2;
                if (!correct)
                    wrong.push(qIndex);
                attempts.push({ id: \`\${practice.id}:q\${qIndex}\`, activityId: practice.id, studentId: item.studentId, classId: row.id, subject: item.subject, questionId: \`\${row.grade}:\${item.subject}:q\${qIndex}\`, knowledge: knowledgeFor(row, item.subject), correct, kind: '首次' });
            }
            if (wrong.length && index % 3 === 0) {
                const correction = add('correction', '错题订正', day - 1, 4);
                wrong.forEach(qIndex => attempts.push({ id: \`\${correction.id}:q\${qIndex}\`, activityId: correction.id, studentId: item.studentId, classId: row.id, subject: item.subject, questionId: \`\${row.grade}:\${item.subject}:q\${qIndex}\`, knowledge: knowledgeFor(row, item.subject), correct: index % 2 === 0, kind: '订正', originalAttemptId: \`\${practice.id}:q\${qIndex}\` }));
            }
        }
        if (index % 4 === 1) {
            const activity = add('solve', 'AI解题', day - 1, 5);
            const requests = index % 3 === 0 ? 2 : 1;
            for (let request = 0; request < requests; request++)
                solves.push({ id: \`\${activity.id}:request:\${request}\`, activityId: activity.id, studentId: item.studentId, classId: row.id, subject: item.subject, day: activity.day, problemId: \`\${activity.id}:problem\`, askCount: request === 0 ? 1 + index % 2 : 1 });
        }
        if (index % 7 === 0)
            for (let question = 0; question < 1 + index % 3; question++)
                usage.push({ id: \`\${item.studentId}:\${item.subject}:ask:\${index}:\${question}\`, studentId: item.studentId, classId: row.id, subject: '', day: day - 1, feature: '小晤问答' });
    });
    schoolDemoRoster_1.DEMO_STUDENTS.filter(student => student.classId === row.id).slice(0, row.used30).forEach((student, index) => usage.push({ id: \`\${student.id}:app-use\`, studentId: student.id, classId: row.id, subject: '', day: index < row.used7 ? index % 7 : 10 + index % 18 }));
});
const elapsedByStudentDay = new Map();
activities.forEach(activity => {
    const key = \`\${activity.studentId}:\${activity.day}\`;
    const elapsed = elapsedByStudentDay.get(key) || 0;
    activity.start = \`\${16 + Math.floor(elapsed / 60)}:\${String(elapsed % 60).padStart(2, '0')}\`;
    elapsedByStudentDay.set(key, elapsed + activity.minutes + 2);
});
// The report preview uses linked examples without changing the original school dashboard fixtures.
const reportActivities = [];
const reportAttempts = [];
const reportPupils = schoolDemoRoster_1.DEMO_STUDENTS.filter(student => student.classId === 'c1');
reportPupils.forEach((student, index) => {
    const context = { studentId: student.id, classId: student.classId, subject: '数学' };
    const primary = student.id === schoolDemoRoster_1.GUARDIAN_STUDENT_ID;
    const afterId = \`report:\${student.id}:after\`;
    const add = (id, feature, title, day, start, minutes) => reportActivities.push({ ...context, id, feature, title, day, start, minutes, status: '已完成' });
    if (index < 28) {
        const beforeId = \`report:\${student.id}:before\`;
        const correct = index >= 14;
        add(beforeId, '自主练习', '分数应用题 · 第一次检查', 4, '16:40', 4);
        reportAttempts.push({ ...context, id: beforeId, activityId: beforeId, questionId: 'report:before', knowledge: '找整体', kind: '首次', correct,
            answerText: correct ? '整体是原有的米，25 × ⅗' : '整体是剩下的米，25 ÷ ⅗',
            check: { key: 'fraction-whole', stage: 'before', label: '找整体', correct } });
    }
    if (index === 29)
        return;
    const foundWhole = !(index >= 8 && index < 17 || index === 28);
    add(afterId, '自主练习', '分数乘法应用题', 0, '16:40', 8);
    reportAttempts.push({ ...context, id: afterId, activityId: afterId, questionId: 'report:after', knowledge: '找整体', kind: '首次', correct: foundWhole && !primary,
        answerText: foundWhole ? (primary ? '整体是原价，80 ÷ ¾' : '整体是原价，80 × ¾') : '整体是现价，80 ÷ ¾',
        check: { key: 'fraction-whole', stage: 'after', label: '找整体', description: '判断题目中的哪个量是整体', correct: foundWhole } });
    if (!primary)
        return;
    add(\`report:\${student.id}:video\`, '同步微课', '分数应用题讲解', 0, '17:10', 5);
    const productId = \`\${afterId}:product\`;
    reportAttempts.push({ ...context, id: productId, activityId: afterId, questionId: 'report:product', knowledge: '分数乘法', kind: '首次', correct: false, answerText: '60' }, { ...context, id: \`\${afterId}:remainder\`, activityId: afterId, questionId: 'report:remainder', knowledge: '找整体', kind: '首次', correct: false, answerText: '整体是用去的水，算得 9 升', check: { key: 'fraction-whole', label: '找整体', description: '判断题目中的哪个量是整体', correct: false } });
    const correctionId = \`report:\${student.id}:correction\`;
    add(correctionId, '错题订正', '分数乘法练习订正', 0, '17:20', 3);
    reportAttempts.push({ ...context, id: correctionId, activityId: correctionId, questionId: 'report:product', knowledge: '分数乘法', kind: '订正', correct: true, answerText: '12', originalAttemptId: productId });
});
const activityKey = (row) => \`\${row.studentId}:\${row.subject}:\${row.day}:\${row.feature}\`;
const reportActivityKeys = new Set(reportActivities.map(activityKey));
function queryLearning(period, classId = 'all', subject = 'all', studentId = 'all', includeReportExamples = false) {
    const days = period === '1d' ? 1 : period === '7d' ? 7 : period === '14d' ? 14 : 30;
    const inScope = (row) => (classId === 'all' || row.classId === classId) && (studentId === 'all' || row.studentId === studentId) && (row.day === undefined || row.day < days) && (subject === 'all' || row.subject === subject);
    const roster = schoolDemoRoster_1.DEMO_STUDENTS.filter(student => (classId === 'all' || student.classId === classId) && (studentId === 'all' || student.id === studentId));
    const source = includeReportExamples ? [...activities.filter(row => !reportActivityKeys.has(activityKey(row))), ...reportActivities] : activities;
    const learning = source.filter(inScope);
    const activityIds = new Set(learning.map(row => row.id));
    const operations = usage.filter(inScope);
    const answers = (includeReportExamples ? [...attempts, ...reportAttempts] : attempts).filter(row => activityIds.has(row.activityId));
    const solveRequests = solves.filter(row => activityIds.has(row.activityId));
    return { roster, activities: learning, operations, answers, solveRequests, usedIds: new Set([...operations, ...learning].map(row => row.studentId)), learnedIds: new Set(learning.map(row => row.studentId)), minutes: learning.reduce((sum, row) => sum + row.minutes, 0) };
}
function learningOnDay(data, day) {
    const activities = data.activities.filter(row => row.day === day);
    const activityIds = new Set(activities.map(row => row.id));
    const operations = data.operations.filter(row => row.day === day);
    return { ...data, activities, operations, answers: data.answers.filter(row => activityIds.has(row.activityId)), solveRequests: data.solveRequests.filter(row => activityIds.has(row.activityId)), usedIds: new Set(operations.map(row => row.studentId)), learnedIds: new Set(activities.map(row => row.studentId)), minutes: activities.reduce((sum, row) => sum + row.minutes, 0) };
}
function activityEvidence(data, activityId) {
    const activity = data.activities.find(row => row.id === activityId);
    if (!activity)
        return null;
    return { activity, date: (0, schoolDemoRoster_1.reportDate)(activity.day), questions: data.answers.filter(row => row.activityId === activityId).map(row => {
            const question = row.question || (0, exports.getLearningQuestion)(row.questionId);
            return { id: row.id, kind: row.kind, stem: question?.stem || '原题暂缺', answer: row.answerText || '原始作答暂缺', correct: row.correct, result: row.correct ? '正确' : '错误', reference: question?.answer || '暂无参考答案', scoring: question?.scoring || '判分方式暂缺', version: question?.version || '来源暂缺' };
        }) };
}
function reportParticipation(data) {
    const first = data.answers.filter(row => row.kind === '首次');
    return {
        enrolled: data.roster.length,
        learned: data.learnedIds.size,
        answered: new Set(first.map(row => row.studentId)).size,
        firstAttempts: first.length,
    };
}
const pct = (part, whole) => whole ? Math.round(part / whole * 1000) / 10 : 0;
exports.pct = pct;
const getStudentLearning = (data, studentId) => {
    const rows = data.activities.filter(row => row.studentId === studentId);
    const first = data.answers.filter(row => row.studentId === studentId && row.kind === '首次');
    return { studentId, minutes: rows.reduce((sum, row) => sum + row.minutes, 0), days: new Set(rows.map(row => row.day)).size, firstCount: first.length, firstWrong: first.filter(row => !row.correct).length, latest: rows.length ? (0, schoolDemoRoster_1.reportDate)(Math.min(...rows.map(row => row.day))) : '', learned: rows.length > 0, used: data.usedIds.has(studentId) };
};
exports.getStudentLearning = getStudentLearning;
const subjectRows = (data) => [...new Set(data.activities.map(row => row.subject))].map(subject => {
    const rows = data.activities.filter(row => row.subject === subject);
    return { subject, people: new Set(rows.map(row => row.studentId)).size, minutes: rows.reduce((sum, row) => sum + row.minutes, 0), count: rows.length };
}).sort((a, b) => b.people - a.people);
exports.subjectRows = subjectRows;
const knowledgeRows = (data) => [...new Set(data.answers.filter(row => row.kind === '首次').map(row => \`\${row.subject}:\${row.knowledge}\`))].map(key => {
    const rows = data.answers.filter(row => row.kind === '首次' && \`\${row.subject}:\${row.knowledge}\` === key);
    return { key, subject: rows[0].subject, knowledge: rows[0].knowledge, students: new Set(rows.map(row => row.studentId)).size, questions: new Set(rows.map(row => row.questionId)).size, wrongPeople: new Set(rows.filter(row => !row.correct).map(row => row.studentId)).size };
}).sort((a, b) => b.wrongPeople - a.wrongPeople);
exports.knowledgeRows = knowledgeRows;
const featureRows = (data) => {
    const regular = [...new Map(data.operations.filter(row => row.feature && row.feature !== 'AI解题').map(row => [row.id, row])).values()];
    const solveRequests = [...new Map(data.solveRequests.map(row => [row.id, row])).values()];
    const names = [...new Set([...regular.map(row => row.feature), ...(solveRequests.length ? ['AI解题'] : [])])];
    return names.map(name => {
        const rows = name === 'AI解题' ? solveRequests : regular.filter(row => row.feature === name);
        return { name, people: new Set(rows.map(row => row.studentId)).size, count: rows.length, problems: name === 'AI解题' ? new Set(solveRequests.map(row => row.problemId)).size : 0, questions: name === 'AI解题' ? solveRequests.reduce((sum, row) => sum + row.askCount, 0) : 0 };
    });
};
exports.featureRows = featureRows;
const timelineRows = (data) => [...data.activities].sort((a, b) => a.day - b.day || b.start.localeCompare(a.start)).map(row => ({ ...row, date: (0, schoolDemoRoster_1.reportDate)(row.day), answers: data.answers.filter(answer => answer.activityId === row.id && answer.kind === '首次').length }));
exports.timelineRows = timelineRows;
exports.learningReportDays = Array.from({ length: 30 }, (_, day) => (0, schoolDemoRoster_1.reportDate)(day));
function reportAttemptEvidence(row, activity) {
    const question = (0, exports.getLearningQuestion)(row.questionId);
    return {
        id: row.id, activityId: row.activityId, questionId: row.questionId,
        subject: row.subject, knowledge: row.knowledge, date: (0, schoolDemoRoster_1.reportDate)(activity.day),
        time: activity.start, title: activity.title, stem: question?.stem || '原题暂缺',
        answer: row.answerText || '原始作答暂缺', reference: question?.answer || '参考答案暂缺',
        result: row.correct ? '整题答对' : '整题答错',
        step: row.check ? \`\${row.check.label}\${row.check.correct ? '正确' : '有误'}\` : '',
    };
}
function reportMistakes(data, day) {
    const byActivity = new Map(data.activities.map(row => [row.id, row]));
    const corrections = new Map();
    const rows = [...data.answers].sort((a, b) => {
        const left = byActivity.get(a.activityId), right = byActivity.get(b.activityId);
        return (left?.day ?? 0) - (right?.day ?? 0) || (right?.start || '').localeCompare(left?.start || '');
    });
    for (const row of rows) {
        if (row.kind === '订正' && row.originalAttemptId && !corrections.has(row.originalAttemptId)) {
            corrections.set(row.originalAttemptId, row);
        }
    }
    const used = new Set();
    return rows.flatMap(row => {
        const activity = byActivity.get(row.activityId);
        const key = \`\${row.studentId}:\${row.questionId}\`;
        if (!activity || activity.day !== day || row.kind !== '首次' || row.correct || used.has(key))
            return [];
        used.add(key);
        const correction = corrections.get(row.id);
        const correctionActivity = correction && byActivity.get(correction.activityId);
        const linked = correction && correctionActivity && correction.studentId === row.studentId && correction.questionId === row.questionId;
        return [{ ...reportAttemptEvidence(row, activity), correction: linked ? reportAttemptEvidence(correction, correctionActivity) : null }];
    });
}
function reportSubjects(data) {
    return (0, exports.subjectRows)(data).map(subject => {
        const first = data.answers.filter(row => row.subject === subject.subject && row.kind === '首次');
        const corrections = data.answers.filter(row => row.subject === subject.subject && row.kind === '订正');
        return {
            ...subject, first: first.length, firstCorrect: first.filter(row => row.correct).length,
            corrections: corrections.length, correctionCorrect: corrections.filter(row => row.correct).length,
            contents: [...new Set(data.activities.filter(row => row.subject === subject.subject).map(row => row.title))].slice(0, 3).join('、'),
        };
    });
}
function reportDayIssues(data, day, basis = 'step') {
    const today = learningOnDay(data, day);
    const roster = new Map(today.roster.map(row => [row.id, row.name]));
    const activities = new Map(today.activities.map(row => [row.id, row]));
    const groups = new Map();
    for (const row of today.answers) {
        if (row.kind !== '首次' || !roster.has(row.studentId))
            continue;
        const key = \`\${row.classId}:\${row.subject}:\${row.questionId}\`;
        const group = groups.get(key) ?? new Map();
        if (!group.has(row.studentId))
            group.set(row.studentId, row);
        groups.set(key, group);
    }
    const results = [...groups.values()].flatMap(group => {
        const first = [...group.values()];
        const question = first[0];
        const activity = activities.get(question.activityId);
        if (!activity)
            return [];
        const checks = first.flatMap(row => row.check ? [row.check] : []);
        const check = checks[0];
        const hasStep = Boolean(check && checks.every(item => item.key === check.key && item.stage === check.stage));
        const judged = hasStep ? first.filter(row => row.check) : first;
        const mistakes = judged.filter(row => hasStep ? row.check?.correct === false : !row.correct);
        const toEvidence = (rows) => rows.flatMap(row => {
            const record = activities.get(row.activityId);
            return record ? [{ ...reportAttemptEvidence(row, record), studentId: row.studentId, name: roster.get(row.studentId) || '学生' }] : [];
        });
        const evidence = toEvidence(mistakes);
        const wholeWrong = first.filter(row => !row.correct);
        if (!(basis === 'question' ? wholeWrong.length : mistakes.length))
            return [];
        const groups = hasStep ? [
            { label: check.label + '有误', rows: wholeWrong.filter(row => row.check?.correct === false) },
            { label: check.label + '正确，整题答错', rows: wholeWrong.filter(row => row.check?.correct === true) },
            { label: '暂无步骤判定，整题答错', rows: wholeWrong.filter(row => !row.check) },
            { label: check.label + '有误，整题答对', rows: mistakes.filter(row => row.correct) },
        ] : [{ label: '整题答错', rows: wholeWrong }];
        const answerGroups = groups.filter(group => group.rows.length).map(group => ({
            label: group.label, students: toEvidence(group.rows),
        }));
        return [{
                ...reportAttemptEvidence(question, activity), day,
                checkType: hasStep ? 'step' : 'question',
                checkLabel: hasStep ? '步骤判定' : '整题判定',
                checkName: hasStep ? check.description || check.label : '本题作答是否正确',
                finding: hasStep ? '该项有误' : '首次答错本题',
                answered: first.length, judged: judged.length, wrong: evidence.length,
                students: basis === 'question' ? toEvidence(wholeWrong) : evidence,
                wholeWrong: wholeWrong.length, answerGroups,
                representative: evidence.find(row => row.answer !== '原始作答暂缺') ?? null,
            }];
    });
    results.sort((a, b) => b.wrong - a.wrong || b.answered - a.answered);
    return results;
}
function reportPracticeDays(data) {
    const firstActivityIds = new Set(data.answers.filter(row => row.kind === '首次').map(row => row.activityId));
    return [...new Set(data.activities.filter(row => firstActivityIds.has(row.id)).map(row => row.day))].sort((a, b) => a - b);
}
function reportIssueGroups(issues) {
    const groups = new Map();
    for (const issue of issues) {
        const key = issue.subject + ':' + issue.knowledge;
        const group = groups.get(key) ?? { name: issue.subject + ' · ' + issue.knowledge, knowledge: issue.knowledge, issues: [], people: new Set(), questionIds: new Set() };
        group.issues.push(issue);
        group.questionIds.add(issue.questionId);
        for (const student of issue.students)
            group.people.add(student.studentId);
        groups.set(key, group);
    }
    return [...groups.values()].map(group => ({ ...group, questionCount: group.questionIds.size }))
        .sort((a, b) => b.people.size - a.people.size || b.questionCount - a.questionCount);
}
function rankReportQuestions(issues) {
    return [...issues].sort((a, b) => b.wholeWrong - a.wholeWrong || b.answered - a.answered);
}
function reportDayFocus(data, day) {
    return reportDayIssues(data, day)[0] ?? null;
}
function reportWeeklyComparison(data) {
    const roster = new Map(data.roster.map(row => [row.id, row.name]));
    const activities = new Map(data.activities.filter(row => row.day >= 0 && row.day < 7).map(row => [row.id, row]));
    const groups = new Map();
    for (const row of data.answers) {
        if (!row.check?.stage || row.kind !== '首次' || !activities.has(row.activityId) || !roster.has(row.studentId))
            continue;
        const key = \`\${row.classId}:\${row.subject}:\${row.check.key}\`;
        const group = groups.get(key) ?? { before: new Map(), after: new Map(), ambiguous: new Set() };
        const stage = group[row.check.stage];
        if (stage.has(row.studentId) && stage.get(row.studentId)?.id !== row.id)
            group.ambiguous.add(row.studentId);
        stage.set(row.studentId, { ...row, check: row.check });
        groups.set(key, group);
    }
    // A cohort comparison must use the same two checks, not merely the same knowledge tag.
    const cohorts = new Map();
    for (const [groupKey, group] of groups) {
        for (const [studentId, before] of group.before) {
            const after = group.after.get(studentId);
            if (!after || group.ambiguous.has(studentId) || before.questionId === after.questionId || before.check.label !== after.check.label)
                continue;
            const previous = activities.get(before.activityId);
            const latest = activities.get(after.activityId);
            if (previous.day <= latest.day)
                continue;
            const key = JSON.stringify([groupKey, before.questionId, after.questionId, previous.day, latest.day]);
            const cohort = cohorts.get(key) ?? { label: before.check.label, beforeDay: previous.day, afterDay: latest.day, pairs: [] };
            cohort.pairs.push({
                studentId, name: roster.get(studentId) || '学生',
                before: reportAttemptEvidence(before, previous), after: reportAttemptEvidence(after, latest),
                beforeCorrect: before.check.correct, afterCorrect: after.check.correct,
            });
            cohorts.set(key, cohort);
        }
    }
    const cohort = [...cohorts.values()].sort((a, b) => b.pairs.length - a.pairs.length || a.afterDay - b.afterDay)[0];
    if (!cohort)
        return null;
    const { label, beforeDay, afterDay, pairs } = cohort;
    return {
        label, beforeDate: (0, schoolDemoRoster_1.reportDate)(beforeDay), afterDate: (0, schoolDemoRoster_1.reportDate)(afterDay), size: pairs.length, pairs,
        beforeWrong: pairs.filter(row => !row.beforeCorrect).length, afterWrong: pairs.filter(row => !row.afterCorrect).length,
        improved: pairs.filter(row => !row.beforeCorrect && row.afterCorrect).length,
        newlyWrong: pairs.filter(row => row.beforeCorrect && !row.afterCorrect).length,
        repeated: pairs.filter(row => !row.beforeCorrect && !row.afterCorrect),
    };
}
const MATERIAL_SOURCES = {
    "w1": {
        "name": "数学周末练习",
        "date": "2026-10-12",
        "kind": "上传资料",
        "icon": "▤"
    },
    "p1": {
        "name": "有理数与方程巩固练习",
        "date": "2026-09-26",
        "kind": "自主练习",
        "icon": "▧"
    },
    "w2": {
        "name": "数学课堂巩固练习",
        "date": "2026-10-08",
        "kind": "上传资料",
        "icon": "▤"
    }
};
const MATERIAL_QUESTION_SEEDS = [
    {
        "id": "k1",
        "source": "w1",
        "num": 1,
        "knowledge": "找整体",
        "stem": "一件衣服原价80元，现价是原价的¾。现价是多少元？",
        "answer": "60元",
        "wrong": [
            0,
            1,
            2,
            3,
            4,
            9,
            12,
            13,
            14,
            15,
            16
        ],
        "valid": 29,
        "page": 1,
        "date": "2026-10-12"
    },
    {
        "id": "k2",
        "source": "w1",
        "num": 2,
        "knowledge": "分数乘法",
        "stem": "求20的⅗是多少。",
        "answer": "12",
        "wrong": [
            3,
            4
        ],
        "valid": 29,
        "page": 1,
        "date": "2026-10-12"
    },
    {
        "id": "k3",
        "source": "w1",
        "num": 3,
        "knowledge": "异分母分数加减法",
        "stem": "计算：½＋¼。",
        "answer": "¾",
        "wrong": [
            5,
            6,
            7,
            8
        ],
        "valid": 28,
        "page": 1,
        "date": "2026-10-12"
    },
    {
        "id": "u2",
        "source": "w1",
        "num": 4,
        "knowledge": "",
        "stem": "一个长方形花坛长12米，宽比长的½多2米。它的面积是多少平方米？",
        "answer": "96平方米",
        "wrong": [
            7,
            8,
            9,
            10
        ],
        "valid": 27,
        "page": 2,
        "date": "2026-10-12"
    },
    {
        "id": "u1",
        "source": "w1",
        "num": 5,
        "knowledge": "",
        "stem": "一根绳子长24米，第一次用去全长的⅓，第二次用去剩下的¼。还剩多少米？",
        "answer": "12米",
        "wrong": [
            0,
            1,
            2,
            3,
            4,
            5,
            6,
            7,
            8
        ],
        "valid": 28,
        "page": 2,
        "date": "2026-10-12"
    },
    {
        "id": "k4",
        "source": "p1",
        "num": 1,
        "knowledge": "有理数混合运算",
        "stem": "计算：－8＋3×（－2）。",
        "answer": "－14",
        "wrong": [
            1,
            6,
            12,
            13,
            20
        ],
        "valid": 29,
        "page": 1,
        "date": "2026-09-26"
    },
    {
        "id": "k5",
        "source": "p1",
        "num": 2,
        "knowledge": "有理数混合运算",
        "stem": "计算：（－12）÷3＋5。",
        "answer": "1",
        "wrong": [
            6,
            12,
            21
        ],
        "valid": 29,
        "page": 1,
        "date": "2026-09-26"
    },
    {
        "id": "k6",
        "source": "p1",
        "num": 3,
        "knowledge": "一元一次方程",
        "stem": "解方程：3x＋5＝20。",
        "answer": "x＝5",
        "wrong": [],
        "valid": 29,
        "page": 1,
        "date": "2026-09-26"
    },
    {
        "id": "k7",
        "source": "w2",
        "num": 1,
        "knowledge": "找整体",
        "stem": "一桶水有24升，用去它的⅜，还剩多少升？",
        "answer": "15升",
        "wrong": [
            0,
            2,
            7,
            10,
            17
        ],
        "valid": 29,
        "page": 1,
        "date": "2026-10-08"
    },
    {
        "id": "u3",
        "source": "w2",
        "num": 2,
        "knowledge": "",
        "stem": "一本书有120页，第一天读了全书的¼，第二天读了余下的⅓。还剩多少页？",
        "answer": "60页",
        "wrong": [
            10,
            11
        ],
        "valid": 29,
        "page": 1,
        "date": "2026-10-08"
    }
];
// Isolated subject-teacher demo: uploaded material identity is independent of knowledge classification.
// Called only after role/class/subject/student authorization. Other roles retain queryLearning's records.
function withSubjectMaterialData(base, subject, period) {
    if (subject !== '数学' || !base.roster.some(s => s.classId === 'c1'))
        return base;
    const days = { '1d': 1, '7d': 7, '14d': 14, '30d': 30 }[period];
    const students = schoolDemoRoster_1.DEMO_STUDENTS.filter(s => s.classId === 'c1');
    const allowed = new Set(base.roster.filter(s => s.classId === 'c1').map(s => s.id));
    const retained = base.activities.filter(a => !(a.classId === 'c1' && a.subject === '数学'));
    const retainedIds = new Set(retained.map(a => a.id));
    const events = [], answers = [], pending = [];
    for (const seed of MATERIAL_QUESTION_SEEDS) {
        const day = exports.learningReportDays.indexOf(seed.date);
        if (day < 0 || day >= days)
            continue;
        const info = MATERIAL_SOURCES[seed.source];
        const question = { id: 'material:' + seed.id, stem: seed.stem, answer: seed.answer, wrong: '', scoring: '演示判定', version: '资料版本1', source: { id: seed.source, name: info.name, date: info.date, kind: info.kind, number: seed.num, page: seed.page, version: 1 } };
        students.forEach((student, index) => {
            if (!allowed.has(student.id))
                return;
            const id = question.id + ':' + student.id + ':original';
            const isWrong = seed.wrong.includes(index), known = index < seed.valid;
            const context = { studentId: student.id, classId: 'c1', subject: '数学' };
            events.push({ ...context, id, feature: info.kind === '上传资料' ? '作业练习' : '自主练习', title: info.name + ' · 第' + seed.num + '题', day, start: '16:00', minutes: 2, status: '已完成' });
            const attempt = { ...context, id, activityId: id, questionId: question.id, knowledge: seed.knowledge, kind: '首次', correct: !isWrong, answerText: !known ? '原始作答内容暂缺' : isWrong ? (seed.id === 'u1' ? '24 × (1－⅓－¼) = 10米' : '原始作答内容暂缺') : seed.answer, question };
            (known ? answers : pending).push(attempt);
            if (known && seed.id === 'u1' && index < 6) {
                const correctionId = id + ':correction', correct = ![2, 3].includes(index);
                events.push({ ...context, id: correctionId, feature: '错题订正', title: info.name + ' · 第5题订正', day, start: '17:20', minutes: 2, status: '已完成' });
                answers.push({ ...attempt, id: correctionId, activityId: correctionId, kind: '订正', correct, originalAttemptId: id, answerText: correct ? '24 × (1－⅓) × (1－¼) = 12米' : '24－8－6 = 10米' });
            }
        });
    }
    const activities = [...retained, ...events];
    const operations = base.operations.filter(a => !(a.classId === 'c1' && a.subject === '数学'));
    return { ...base, activities, operations, answers: [...base.answers.filter(a => retainedIds.has(a.activityId)), ...answers],
        pendingAnswers: [...(base.pendingAnswers || []).filter(a => retainedIds.has(a.activityId)), ...pending],
        solveRequests: base.solveRequests.filter(a => retainedIds.has(a.activityId)), usedIds: new Set([...operations, ...activities].map(a => a.studentId)), learnedIds: new Set(activities.map(a => a.studentId)), minutes: activities.reduce((n, a) => n + a.minutes, 0) };
}
function subjectMaterialQuestions(report) {
    const questions = subjectAnswerQuestions(report);
    const activities = new Map(report.activities.map(a => [a.id, a]));
    const pending = (report.pendingAnswers || []).filter(a => activities.has(a.activityId) && report.roster.some(s => s.id === a.studentId));
    const ids = [...new Set([...questions.map(q => q.id), ...pending.map(a => a.questionId)])];
    return ids.map(id => {
        const raw = questions.find(q => q.id === id), sample = pending.find(a => a.questionId === id);
        const q = raw || { id, knowledge: sample?.knowledge || '', stem: sample?.question?.stem || '原题暂缺', reference: sample?.question?.answer || '参考答案暂缺', source: sample?.question?.source, people: 0, wrongPeople: 0, days: 0, attempts: 0, correctAttempts: 0, students: [] };
        const source = q.source || { id: 'legacy:' + (report.answers.find(a => a.questionId === id)?.subject || '') + ':' + (q.students[0]?.date || ''), name: '自主练习', kind: '自主练习', date: q.students[0]?.date || '', number: 0, page: 0, version: 1 };
        const allStudents = report.roster.flatMap(student => {
            const valid = q.students.find(s => s.id === student.id);
            const records = pending.filter(a => a.questionId === id && a.studentId === student.id).map(a => ({ id: a.id, answer: a.answerText || '原始作答内容暂缺', date: exports.learningReportDays[activities.get(a.activityId).day], time: activities.get(a.activityId).start }));
            if (!valid && !records.length)
                return [];
            return [{ ...(valid || { id: student.id, name: student.name, chains: [], wrong: false, status: 'pending', statusLabel: '待复核', date: records[0].date, hasCorrection: false }), pendingAttempts: records }];
        });
        return { ...q, source, allStudents, pendingPeople: allStudents.filter(s => s.pendingAttempts.length).length, pendingAttempts: pending.filter(a => a.questionId === id).length,
            correctedPeople: q.students.filter(s => s.wrong && s.hasCorrection).length, correctPeople: q.students.filter(s => !s.wrong).length,
            title: source.number ? '第' + source.number + '题' + (source.page > 1 ? ' · 第' + source.page + '页' : '') : q.knowledge || '练习题目' };
    }).sort((a, b) => b.wrongPeople - a.wrongPeople || a.id.localeCompare(b.id));
}
function subjectMaterialStats(questions) {
    const valid = questions.filter(q => q.people > 0);
    return { questions: valid.length, totalQuestions: questions.length, people: new Set(valid.flatMap(q => q.students.map(s => s.id))).size,
        bad: new Set(valid.flatMap(q => q.students.filter(s => s.wrong).map(s => s.id))).size,
        wrongQuestions: valid.filter(q => q.wrongPeople > 0).length, attempts: valid.reduce((n, q) => n + q.attempts, 0), correct: valid.reduce((n, q) => n + q.correctAttempts, 0),
        wrongAttempts: valid.reduce((n, q) => n + q.attempts - q.correctAttempts, 0), linked: valid.filter(q => !!q.knowledge).length, pending: questions.reduce((n, q) => n + q.pendingAttempts, 0) };
}
function subjectMaterialView(report, days, selection = {}) {
    const questions = subjectMaterialQuestions(subjectAnswerRange(report, days));
    const stats = subjectMaterialStats(questions);
    const matches = questions.filter(q => (!selection.sourceId || q.source.id === selection.sourceId) && (!selection.unknown || !q.knowledge) && (!selection.knowledge || q.knowledge === selection.knowledge));
    const visible = matches.filter(q => !selection.onlyWrong || q.wrongPeople > 0);
    const sources = [...new Set(visible.map(q => q.source.id))].map(id => { const rows = visible.filter(q => q.source.id === id); return { ...rows[0].source, questions: rows, stats: subjectMaterialStats(rows) }; }).sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));
    const groups = [...new Set(questions.filter(q => q.people && q.knowledge).map(q => q.knowledge))].map(name => { const rows = questions.filter(q => q.knowledge === name); return { name, questions: rows, stats: subjectMaterialStats(rows) }; });
    const unknown = questions.filter(q => !q.knowledge && q.people);
    return { questions, stats, sources, groups, unknown, unknownStats: subjectMaterialStats(unknown), matches, visible, selectionStats: subjectMaterialStats(matches), enrolled: report.roster.length };
}
`,grading:`"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.HOMEWORK_FILE_LIMITS = exports.homeworkFileExtensions = exports.homeworkClosed = exports.homeworkTime = exports.homeworkChangeLabel = exports.HOMEWORK_MAX_PHOTOS = exports.DEMO_QUESTION_CONTENT = void 0;
exports.demoQuestionContent = demoQuestionContent;
exports.demoPhotoPath = demoPhotoPath;
exports.realPhotoQuestions = realPhotoQuestions;
exports.gradingSignature = gradingSignature;
exports.isFormalGrade = isFormalGrade;
exports.isResultReleased = isResultReleased;
exports.hasPendingHomeworkContent = hasPendingHomeworkContent;
exports.homeworkItemDisplayStatus = homeworkItemDisplayStatus;
exports.homeworkGradingNotice = homeworkGradingNotice;
exports.gradingWaitNotice = gradingWaitNotice;
exports.teacherGradedStatistics = teacherGradedStatistics;
exports.gradingOverviewStatus = gradingOverviewStatus;
exports.teacherGradingProgress = teacherGradingProgress;
exports.teacherTaskWindow = teacherTaskWindow;
exports.teacherListSubmissionSummary = teacherListSubmissionSummary;
exports.teacherListGradingStatus = teacherListGradingStatus;
exports.canUseAIExplanation = canUseAIExplanation;
exports.releaseQuestion = releaseQuestion;
exports.gradeLabel = gradeLabel;
exports.parentGradeLabel = parentGradeLabel;
exports.gradingProgress = gradingProgress;
exports.teacherReference = teacherReference;
exports.answersEquivalent = answersEquivalent;
exports.standardPhase = standardPhase;
exports.initializeAnswerStandards = initializeAnswerStandards;
exports.confirmAnswerStandard = confirmAnswerStandard;
exports.startStandardGrading = startStandardGrading;
exports.completeMockStandardGrading = completeMockStandardGrading;
exports.confirmManualResult = confirmManualResult;
exports.holdManualResult = holdManualResult;
exports.gradingStatistics = gradingStatistics;
exports.homeworkSnapshotText = homeworkSnapshotText;
exports.homeworkOriginalError = homeworkOriginalError;
exports.homeworkPreviewNotice = homeworkPreviewNotice;
exports.homeworkSubmissionReceipt = homeworkSubmissionReceipt;
exports.homeworkMediaDurationError = homeworkMediaDurationError;
exports.homeworkAttachmentError = homeworkAttachmentError;
exports.homeworkFileError = homeworkFileError;
exports.homeworkDocumentError = homeworkDocumentError;
exports.homeworkPublishError = homeworkPublishError;
exports.homeworkPublishTimingError = homeworkPublishTimingError;
exports.validateHomeworkChange = validateHomeworkChange;
exports.applyHomeworkChange = applyHomeworkChange;
exports.submissionGradingComplete = submissionGradingComplete;
exports.submissionImageFailure = submissionImageFailure;
exports.submissionImagePages = submissionImagePages;
exports.DEMO_QUESTION_CONTENT = [
    { stem: '计算：1/2 + 1/4 =（　）。', analysis: '异分母分数相加，先通分，再把分子相加。', explanation: '1/2 = 2/4，所以 1/2 + 1/4 = 2/4 + 1/4 = 3/4。', keyPoint: '通分时分数的大小不变；结果能约分时要约分。', knowledge: '异分母分数加法' },
    { stem: '学校合唱队有 40 名学生，其中男生占 3/5，男生有多少人？', analysis: '把合唱队总人数看作单位“1”，求一个数的几分之几用乘法。', explanation: '40 × 3/5 = 24（人）。答：男生有 24 人。', keyPoint: '对应数量＝单位“1”的量 × 对应分率。', knowledge: '分数乘法应用题' },
];
function demoQuestionContent(id) { return exports.DEMO_QUESTION_CONTENT[/q2$/.test(id) ? 1 : 0]; }
// 用户提供的两页纸质作业；同一照片用于多个学生时仅作演示样张。
function demoPhotoPath(itemId) {
    return /(?:grading|console)-page-[12]$/.test(itemId) ? '/assets/homework-real-page-' + (/2$/.test(itemId) ? '2.png' : '1.jpg') : '/assets/homework-demo-paper.png';
}
function realPhotoQuestions(itemId, prefix) {
    const second = /2$/.test(itemId);
    const content = second ? [
        { label: '第 23 题 · 分数乘法', stem: '探索 3/7 × 2/5：画图表示、参照整数与小数乘法写出计算过程，并总结分数乘法法则。本题题干在第 1 页，续答在第 2 页。', answer: '6/35', studentAnswer: '6/35（部分过程待核实）', correct: true, state: 'review', region: { x: .065, y: .015, width: .905, height: .42 }, analysis: '分数乘法可以理解为求一个分数的几分之几。跨页的画图和推导过程需结合两页核对。', explanation: '把 3/7 改写为 3 × 1/7，把 2/5 改写为 2 × 1/5，积为（3 × 2）×（1/7 × 1/5）＝6/35。分子相乘作分子，分母相乘作分母。', keyPoint: '结果为 6/35；画图与手写推导尚需教师复核。', knowledge: '分数乘法的意义与计算法则' },
        { label: '第 24 题 · 路程问题', stem: '上午走了这段路程的 1/4，下午又走了这段路程的 3/8。（1）已经走了几分之几？（2）还剩几分之几没走完？', answer: '（1）5/8；（2）3/8', studentAnswer: '（1）1/4 + 3/8 = 2/8 + 2/8 = 1/2；（2）3/8', correct: false, state: 'confirmed', region: { x: .012, y: .565, width: .975, height: .395 }, analysis: '把整段路程看作单位“1”。已走路程相加，剩余路程用 1 减去已走部分。', explanation: '（1）1/4 + 3/8 = 2/8 + 3/8 = 5/8。原作答把 3/8 错写成了 2/8。（2）1 − 5/8 = 3/8。第（1）问错误，第（2）问结果正确。', keyPoint: '通分只改写 1/4 为 2/8，3/8 保持不变。', knowledge: '异分母分数加减法、路程应用题' }
    ] : [
        { label: '第 21 题 · 线段图', stem: '看图列算式或方程，并解答：男生有 24 人，对应 4 份，全班对应 7 份。全班有多少人？', answer: '42 人', studentAnswer: '24 ÷ 4 = 6；6 × 7 = 42（人）', correct: true, state: 'confirmed', region: { x: .112, y: .16, width: .425, height: .17 }, analysis: '先根据男生的 24 人求出每份人数，再求全班 7 份的人数。', explanation: '每份人数为 24 ÷ 4 = 6（人），全班人数为 6 × 7 = 42（人）。答：全班有 42 人。', keyPoint: '24 人对应 4 份，全班对应 7 份。', knowledge: '线段图与倍比问题' },
        { label: '第 22 题 · 列方程', stem: '看图列方程，并解答：上方线段为 x，下方线段为 4x，两段合计 78.5。求 x。', answer: '15.7', studentAnswer: 'x + 4x = 78.5；5x = 78.5；x = 15.7', correct: true, state: 'confirmed', region: { x: .085, y: .379, width: .40, height: .217 }, analysis: '两条线段的长度分别为 x 和 4x，合计 78.5，据此列方程。', explanation: 'x + 4x = 78.5，合并同类项得 5x = 78.5，两边同时除以 5，得 x = 15.7。', keyPoint: '右侧大括号表示上下两段合计。', knowledge: '看图列方程、一元一次方程' }
    ];
    return content.map((q, index) => ({ ...q, id: prefix + 'q' + (index + 1), questionVersion: 1, answerVersion: 1 }));
}
function gradingSignature(q) {
    return JSON.stringify([q.reviewReason || '', q.decisionSource || '', q.state, q.correct, q.answer, q.answerVersion || 1, q.reviewedAt || '', q.explanation || '']);
}
function isFormalGrade(q) { return q.state === 'confirmed' && !q.reviewReason; }
// Compatibility name: eligible current results are now visible without a release action.
function isResultReleased(q) { return isFormalGrade(q); }
/** Display stage does not change the effective submission or completion count. */
function hasPendingHomeworkContent(pending) { return Boolean(pending && (Array.isArray(pending.photos) ? pending.photos.length : pending.path)); }
function homeworkItemDisplayStatus(input) {
    if (!input.submitted)
        return input.pending ? '待提交' : '未提交';
    if (!input.gradingEnabled)
        return '已提交';
    const questions = input.questions || [];
    if ((input.gradingError && !/未接入|等待|已重试/.test(input.gradingError)) || questions.some(q => q.state === 'failed'))
        return '批改失败';
    return (questions.length > 0 ? questions.every(isResultReleased) && input.gradingComplete !== false : input.gradingComplete === true) ? '已批改' : '待批改';
}
/** Supporting copy follows the same item stage as the badge in both clients. */
function homeworkGradingNotice(status, error) {
    if (status === '已批改' || status === '已提交' || status === '未提交' || status === '待提交')
        return '';
    if (status === '批改失败')
        return error || '批改失败，请稍后重试';
    return status === '待批改' ? (error || '已提交，批改结果尚未全部完成') : '';
}
function currentGradingEstimate(record, now) {
    const estimate = record.gradingWaitEstimate;
    if (estimate && estimate.taskId === record.taskId && estimate.itemId === record.itemId && estimate.studentId === record.studentId
        && estimate.submissionVersion === (record.version || 1) && Date.parse(estimate.expiresAt) > now)
        return estimate;
}
function estimatedMinutes(records, now, queue = false) {
    const ranges = records.map(record => {
        // The estimate covers this submission as a whole. Failed parts invalidate
        // that completion promise even while its other questions keep processing.
        if (gradingRecordFailed(record))
            return [undefined, undefined];
        const estimate = currentGradingEstimate(record, now);
        return queue ? [estimate?.queueMinMinutes, estimate?.queueMaxMinutes] : [estimate?.minMinutes, estimate?.maxMinutes];
    });
    const valid = ranges.filter((range) => {
        const [min, max] = range;
        return typeof min === 'number' && Number.isFinite(min) && min > 0 && typeof max === 'number' && Number.isFinite(max) && max >= min;
    });
    if (!valid.length || valid.length !== ranges.length)
        return '';
    const min = Math.ceil(Math.max(...valid.map(range => range[0])));
    const max = Math.ceil(Math.max(...valid.map(range => range[1])));
    return min === max ? String(min) : min + '—' + max;
}
function gradingWaitNotice(records, now = Date.now()) {
    const waiting = records.filter(record => {
        const questions = record.questions || [];
        if (!questions.length && submissionGradingComplete(record) === true)
            return false;
        if (!questions.length && record.gradingError && !/未接入|等待|已重试/.test(record.gradingError))
            return false;
        return questions.some(q => ['queued', 'processing'].includes(q.state)) || (!questions.length && ['queued', 'processing'].includes(record.gradingQueueState || ''));
    });
    if (!waiting.length)
        return '';
    const estimate = estimatedMinutes(waiting, now);
    return estimate ? \`批改预计还需\${estimate}分钟完成\` : '正在排队批改，完成时间暂无法估算';
}
function needsTeacherReview(question) {
    return question.state === 'review' || Boolean(question.reviewReason) || question.mappingConfirmed === false;
}
function gradingRecordComplete(record) {
    const explicit = submissionGradingComplete(record);
    const questions = record.questions || [];
    if (gradingRecordFailed(record) || questions.some(q => needsTeacherReview(q) || ['queued', 'processing'].includes(q.state)))
        return false;
    return explicit === true || (explicit === undefined && !record.gradingError && questions.length > 0 &&
        questions.every(question => question.state === 'confirmed'));
}
function gradingRecordFailed(record) {
    return Boolean(record.gradingError && !/未接入|等待|已重试/.test(record.gradingError)) ||
        Boolean(record.questions?.some(q => q.state === 'failed'));
}
/** Callers provide scoped, latest effective submissions; percentages are weighted by judged question attempts. */
function teacherGradedStatistics(records) {
    const judged = records.flatMap(record => record.questions || []).filter(q => q.state === 'confirmed' && !q.reviewReason && q.mappingConfirmed !== false && typeof q.correct === 'boolean');
    const total = judged.length, correct = judged.filter(q => q.correct).length;
    return { total, correct, wrong: total - correct, rate: total ? Math.round(correct / total * 100) : null };
}
function gradingOverviewStatus(records, now = Date.now(), reviewStudents) {
    const active = records.filter(r => !gradingRecordComplete(r));
    const questions = active.flatMap(r => r.questions || []);
    const failed = active.some(gradingRecordFailed);
    const review = reviewStudents ?? questions.filter(needsTeacherReview).length;
    const reviewLabel = reviewStudents === undefined ? \`待复核 \${review} 题次\` : \`\${review} 人的作业待复核\`;
    const queued = [], processing = [];
    for (const record of active) {
        const states = record.questions?.length ? record.questions.map(q => q.state)
            : gradingRecordFailed(record) ? [] : [record.gradingQueueState];
        if (states.includes('processing'))
            processing.push(record);
        if (states.includes('queued'))
            queued.push(record);
    }
    const activity = { queued: queued.length > 0, processing: processing.length > 0, failed };
    if (queued.length || processing.length) {
        const title = processing.length ? queued.length ? '正在批改，部分内容排队等待' : '正在批改' : '排队等待中';
        const delayed = [...queued, ...processing].some(r => r.gradingDelayed);
        const descriptions = [];
        if (queued.length) {
            const queueTime = estimatedMinutes(queued, now, true);
            const totalTime = processing.length ? '' : estimatedMinutes(queued, now);
            const queueDescription = queueTime ? \`预计还需 \${queueTime} 分钟开始批改\` : '开始批改时间暂无法估算';
            descriptions.push(processing.length ? '排队内容，' + queueDescription : queueDescription);
            if (!queueTime && totalTime)
                descriptions.push(\`预计 \${totalTime} 分钟内完成批改（含排队）\`);
        }
        if (processing.length) {
            const shared = queued.some(record => processing.includes(record));
            const remaining = estimatedMinutes(shared ? Array.from(new Set([...queued, ...processing])) : processing, now);
            const processingDescription = remaining ? \`预计还需 \${remaining} 分钟完成批改\${shared ? '（含排队）' : ''}\` : '完成时间暂无法估算';
            descriptions.push(shared ? '当前排队及批改中的内容，' + processingDescription : queued.length ? '批改中的内容，' + processingDescription : processingDescription);
        }
        const note = [delayed ? '批改时间较长' : '', failed ? '部分内容批改失败' : '', review ? reviewLabel : ''].filter(Boolean).join(' · ');
        const phase = processing.length ? (queued.length ? 'mixed' : 'processing') : 'queued';
        return { phase, title, text: descriptions.join('。') + '。', note, tone: delayed || failed ? 'warning' : 'waiting', activity };
    }
    if (failed)
        return { phase: 'failed', title: '部分内容批改失败', text: '已完成结果保留，失败内容不计入对错统计', note: review ? reviewLabel : '请进入对应作业项查看详情', tone: 'warning', activity };
    if (review)
        return { phase: 'review', title: reviewLabel, text: '请核对学生原图，未复核题次不计入正确率', note: '', tone: 'warning', activity };
    const complete = records.length && records.every(gradingRecordComplete);
    if (complete)
        return { phase: 'complete', title: '批改已完成', text: '当前已提交的内容均已处理', note: '', tone: 'complete', activity };
    return null;
}
function teacherGradingProgress(records, now = Date.now()) {
    const byStudent = new Map();
    for (const record of records) {
        if (!record.studentId)
            continue;
        const studentRecords = byStudent.get(record.studentId) || [];
        studentRecords.push(record);
        byStudent.set(record.studentId, studentRecords);
    }
    const reviewIds = [];
    const failedIds = [];
    let completed = 0;
    for (const [studentId, studentRecords] of byStudent) {
        if (studentRecords.some(record => record.questions?.some(needsTeacherReview)))
            reviewIds.push(studentId);
        if (studentRecords.some(gradingRecordFailed))
            failedIds.push(studentId);
        if (studentRecords.every(gradingRecordComplete))
            completed++;
    }
    const total = byStudent.size;
    const status = gradingOverviewStatus(records, now, reviewIds.length);
    const label = total && completed === total ? \`\${completed} 人的作业已批完\`
        : completed ? \`已批 \${completed}/\${total} 人\`
            : '暂无已批改结果';
    return { total, completed, reviewIds, failedIds, status, label };
}
function teacherTaskWindow(task, now = Date.now()) {
    if (task.withdrawnAt)
        return { label: '老师已撤回', tone: 'closed', open: false, deadline: '' };
    if (task.stoppedAt)
        return { label: '打卡已终止', tone: 'closed', open: false, deadline: '' };
    if (task.deadlineEnabled === false)
        return { label: '进行中', tone: 'ongoing', open: true, deadline: '' };
    if ((0, exports.homeworkTime)(task.deadline) > now)
        return { label: '进行中', tone: 'ongoing', open: true, deadline: task.deadline };
    if ((0, exports.homeworkTime)(task.submitDeadline) > now)
        return { label: '可补交', tone: 'supplement', open: true, deadline: task.submitDeadline };
    return { label: '已截止', tone: 'closed', open: false, deadline: '' };
}
function teacherListSubmissionSummary(submission, taskTarget) {
    const { target, completed } = submission;
    return {
        scope: taskTarget > target ? \`\${target} 人 · 共 \${taskTarget} 人\` : '',
        counts: target ? \`共 \${target} 人 · 已交 \${completed} 人 · 待交 \${target - completed} 人\` : '当前范围暂无学生',
    };
}
function teacherListGradingStatus(progress) {
    const { total, reviewIds, failedIds, status } = progress;
    const note = failedIds.length ? '有失败' : '';
    if (reviewIds.length)
        return { label: \`待复核 \${reviewIds.length} 人\`, note, tone: 'attention', action: 'review', actionLabel: '查看待复核' };
    if (status?.phase === 'complete')
        return { label: '已批完', note: '', tone: 'complete', action: 'results', actionLabel: '查看结果' };
    if (status?.phase === 'failed')
        return { label: '批改异常', note: '', tone: 'attention', action: 'issues', actionLabel: '查看批改异常' };
    const label = status?.phase === 'queued' ? '排队中'
        : status?.phase === 'mixed' ? '批改中'
            : status?.phase === 'processing' ? '批改中'
                : !total ? '暂无待批作业'
                    : '暂无批改结果';
    return { label, note, tone: note ? 'attention' : 'normal', action: '', actionLabel: '' };
}
function canUseAIExplanation(q) { return isFormalGrade(q) && !q.explanationInvalidated && !(q.decisionSource === 'teacher' && typeof q.aiCorrect === 'boolean' && q.aiCorrect !== q.correct); }
function releaseQuestion(q, at) { if (!isFormalGrade(q))
    return false; q.releasedSignature = gradingSignature(q); q.releasedAt = at; return true; }
function gradeLabel(q) {
    return { queued: '等待批改', processing: '正在批改', failed: '批改失败', review: '待核对', unreadable: '无法批改', 'no-answer': '暂无答案', unanswered: '未作答' }[q.state] || (isFormalGrade(q) ? q.correct ? '答对' : '答错' : '待核对');
}
function parentGradeLabel(q) { return gradeLabel(q); }
function gradingProgress(questions, _parent = false) {
    const pending = questions.filter(q => ['queued', 'processing'].includes(q.state));
    const failed = questions.filter(q => q.state === 'failed').length, valid = questions.filter(isFormalGrade);
    const estimates = pending.map(q => q.estimatedMinutes).filter((n) => typeof n === 'number' && Number.isFinite(n) && n > 0);
    const estimate = estimates.length ? Math.ceil(Math.max(...estimates)) : null;
    const review = questions.length - pending.length - failed - valid.length;
    const title = pending.length ? \`\${pending.every(q => q.state === 'queued') ? '等待批改' : '正在批改'}\${estimate ? \`，预计还需约 \${estimate} 分钟\` : '，请稍后查看'}\` : failed ? '部分题目批改失败' : review ? '部分题目待处理，已有结果可查看' : valid.length ? '批改结果已同步' : '暂无批改结果';
    return { title, total: questions.length, pending: pending.length, failed, confirmed: valid.length, released: valid.length, review, correct: valid.filter(q => q.correct).length, wrong: valid.filter(q => !q.correct).length, unavailable: questions.length - valid.length, estimate };
}
// The mock catalog uses an assigned question ID. Real uploaded pages need verified mapping first.
function teacherReference(task, questionId, parent = false, record) {
    const reference = task.answerStandards?.find(s => s.questionId === questionId);
    if (!reference)
        return null;
    const answer = reference.source === 'custom' ? reference.answer : reference.teacherAnswer;
    const explanation = reference.source === 'custom' ? reference.explanation : reference.teacherExplanation;
    if (!answer?.trim())
        return null;
    const locked = parent && (!record?.questions.some(q => q.id === questionId) || !record.questions.every(isResultReleased) || submissionGradingComplete(record) === false);
    return { answer: locked ? '' : answer, explanation: locked ? '' : explanation, locked, availableAt: '' };
}
function answersEquivalent(a, b) {
    const tidy = (s) => s.replace(/[（(][12][)）]/g, '').replace(/\\s|[（）()。]/g, '');
    const x = tidy(a), y = tidy(b);
    if (x === y)
        return Boolean(x);
    const parse = (text) => text.split(/[；;]/).map(part => { const match = part.match(/^([+-]?\\d+(?:\\.\\d+)?)(?:\\/(\\d+(?:\\.\\d+)?))?(人|个|米|厘米|千米|cm|km|m|元|分钟|小时)?$/); if (!match)
        return null; return { value: Number(match[1]) / (match[2] ? Number(match[2]) : 1), unit: match[3] || '' }; });
    const u = parse(x), v = parse(y);
    return u.length === v.length && u.every((n, i) => { const other = v[i]; return n !== null && other !== null && Number.isFinite(n.value) && Number.isFinite(other.value) && (!n.unit || !other.unit || n.unit === other.unit) && Math.abs(n.value - other.value) < 1e-9; });
}
function standardPhase(task) { return task.answerStandards?.length ? 'ready' : 'legacy'; }
function preserveAI(q) {
    if (q.aiAnswer === undefined) {
        q.aiAnswer = q.answer;
        q.aiExplanation = q.explanation || q.analysis || '';
    }
    if (!q.aiUnavailable && !['queued', 'processing', 'failed'].includes(q.state) && q.aiCorrect === undefined) {
        q.aiCorrect = q.correct;
        q.aiState = q.state;
    }
}
function initializeAnswerStandards(task, records, conflicts = false) {
    // Restore snapshots from the old reference-driven demo once; never invent a missing AI verdict.
    if (task.gradingPolicyVersion !== 3) {
        records.forEach(r => r.questions.forEach(q => {
            if (q.standardVersion || q.reviewReason === 'answer-changed') {
                if (q.aiAnswer !== undefined) {
                    q.answer = q.aiAnswer;
                    q.explanation = q.aiExplanation || '';
                    q.analysis = q.aiExplanation || '';
                }
                if (q.standardVersion && !q.aiState && q.decisionSource !== 'teacher') {
                    q.aiUnavailable = true;
                    q.state = 'review';
                    q.reviewReason = 'manual-hold';
                }
                if (q.reviewReason === 'answer-changed') {
                    if (q.decisionSource === 'teacher')
                        delete q.reviewReason;
                    else if (!q.aiUnavailable && q.aiState && typeof q.aiCorrect === 'boolean') {
                        q.state = q.aiState;
                        q.correct = q.aiCorrect;
                        delete q.reviewReason;
                    }
                    else {
                        q.state = 'review';
                        q.reviewReason = 'manual-hold';
                    }
                }
            }
            delete q.standardStatus;
            delete q.standardVersion;
        }));
        task.answerStandards?.forEach(s => { if (s.version)
            s.status = 'approved'; });
        task.gradingPolicyVersion = 3;
    }
    const unique = new Map();
    records.forEach(r => r.questions.forEach(q => { preserveAI(q); if (!unique.has(q.id))
        unique.set(q.id, q); }));
    const existing = task.answerStandards || [];
    // Legacy unconfirmed mock references were copied from one student's AI result.
    // Clear that copy; only a teacher save may provide the reference.
    existing.forEach(s => { if (!s.version && !s.confirmedBy && !s.demoTeacherReference) {
        s.teacherAnswer = '';
        s.teacherExplanation = '';
    } });
    task.answerStandards = [...existing, ...[...unique.values()].filter(q => !existing.some(s => s.questionId === q.id)).map((q, index) => ({ questionId: q.id, label: q.label, stem: q.stem || '', teacherAnswer: conflicts && index === 0 ? '40 人' : '', teacherExplanation: conflicts && index === 0 ? '演示用教师意见：全班人数为 40 人。' : '', demoTeacherReference: conflicts && index === 0, aiAnswer: q.aiAnswer || q.answer, aiExplanation: q.aiExplanation || q.explanation || '', answer: '', explanation: '', source: '', version: 0, status: 'pending' }))];
}
function confirmAnswerStandard(task, _records, id, source, by, answer = '', explanation = '') {
    const s = task.answerStandards?.find(s => s.questionId === id);
    if (!s)
        return false;
    const value = source === 'teacher' ? s.teacherAnswer : source === 'ai' ? s.aiAnswer : answer, detail = source === 'teacher' ? s.teacherExplanation : source === 'ai' ? s.aiExplanation : explanation;
    if (!value.trim())
        return false;
    s.version++;
    s.answer = value.trim();
    s.explanation = detail.trim();
    s.source = source;
    s.status = 'approved';
    s.confirmedAt = new Date().toISOString();
    s.confirmedBy = by;
    s.history = [...(s.history || []), { version: s.version, answer: s.answer, source, at: s.confirmedAt, by }];
    return true;
}
function startStandardGrading(_task, _records) { return false; }
function completeMockStandardGrading(_task, _records) { return false; }
function confirmManualResult(_task, _records, q, correct, at) {
    preserveAI(q);
    if (q.correct !== correct || q.aiUnavailable || q.aiCorrect === undefined)
        q.explanationInvalidated = true;
    q.correct = correct;
    q.state = 'confirmed';
    q.decisionSource = 'teacher';
    q.reviewedAt = at;
    delete q.reviewReason;
}
function holdManualResult(q, at) { preserveAI(q); q.state = 'review'; q.reviewReason = 'manual-hold'; q.reviewedAt = at; }
function gradingStatistics(questions) {
    const valid = questions.filter(isFormalGrade), wrong = valid.filter(q => !q.correct).length;
    return { ratePending: false, wrongRate: valid.length ? Math.round(wrong / valid.length * 100) : null, correctness: valid.length ? Math.round((valid.length - wrong) / valid.length * 100) : null };
}
// Shared publishing and submission rules used by the native pages and web preview.
exports.HOMEWORK_MAX_PHOTOS = 9;
const homeworkChangeLabel = (action) => ({ withdraw: '撤回任务', extend: '延长截止', reopen: '重新开放补交', correct: '更正文字说明', stop: '终止连续打卡' }[action] || '更新任务');
exports.homeworkChangeLabel = homeworkChangeLabel;
function homeworkSnapshotText(snapshot) {
    try {
        const value = JSON.parse(snapshot);
        return [\`老师的要求：\${value.description || '无'}\`, \`正常截止：\${value.deadline || '无'}\`, \`补交截止：\${value.submitDeadline || '无'}\`, ...(value.items || []).map((item, index) => \`第 \${index + 1} 项：\${item.title}\\n\${item.instruction}\`)].join('\\n');
    }
    catch {
        return '历史变更内容暂不可用，请查看变更原因。';
    }
}
const homeworkTime = (value) => new Date((value || '').replace(' ', 'T')).getTime();
exports.homeworkTime = homeworkTime;
const homeworkClosed = (task, now = Date.now()) => Boolean(task.withdrawnAt || task.stoppedAt || (task.deadlineEnabled !== false && (!Number.isFinite((0, exports.homeworkTime)(task.submitDeadline)) || now > (0, exports.homeworkTime)(task.submitDeadline))));
exports.homeworkClosed = homeworkClosed;
function homeworkOriginalError(file) {
    if (file.unavailable || file.uploadState === 'failed')
        return '原件上传失败或已失效，请重新上传。';
    if (file.uploadState && file.uploadState !== 'complete')
        return '原件仍在上传，请等待上传完成。';
    return file.validationError || '';
}
function homeworkPreviewNotice(file, attachment = false) {
    if (!file || homeworkOriginalError(file))
        return '';
    if (file.previewState === 'pending')
        return attachment ? '附件预览生成中' : '已提交，预览生成中';
    if (file.previewState === 'failed')
        return attachment ? '附件预览生成失败，原件可查看' : '预览生成失败，提交已保留，可查看原件';
    return '';
}
// Both prototypes simulate this service boundary locally. Production must supply server receipt time.
function homeworkSubmissionReceipt(task, receivedAt = Date.now()) {
    const due = task.deadlineEnabled === false ? Infinity : (0, exports.homeworkTime)(task.deadline);
    const end = task.deadlineEnabled === false ? Infinity : task.allowSupplement === false ? due : (0, exports.homeworkTime)(task.submitDeadline);
    if (!Number.isFinite(receivedAt) || Number.isNaN(due) || Number.isNaN(end) || task.withdrawnAt || task.stoppedAt || receivedAt > end)
        throw new Error('任务已撤回、终止或补交已结束，当前选择已保留。');
    const date = new Date(receivedAt), pad = (n) => String(n).padStart(2, '0');
    const submittedAt = \`\${date.getFullYear()}-\${pad(date.getMonth() + 1)}-\${pad(date.getDate())} \${pad(date.getHours())}:\${pad(date.getMinutes())}:\${pad(date.getSeconds())}\`;
    return { receivedAt, submittedAt, late: receivedAt > due };
}
const homeworkFileExtensions = (graded) => graded ? ['pdf', 'doc', 'docx'] : ['pdf', 'doc', 'docx', 'ppt', 'pptx', 'xls', 'xlsx', 'txt'];
exports.homeworkFileExtensions = homeworkFileExtensions;
exports.HOMEWORK_FILE_LIMITS = {
    photo: { bytes: 20 * 1024 * 1024, label: '20MB' },
    file: { bytes: 50 * 1024 * 1024, label: '50MB' },
    video: { bytes: 100 * 1024 * 1024, seconds: 3 * 60, label: '100MB、3分钟' },
    audio: { bytes: 20 * 1024 * 1024, seconds: 5 * 60, label: '20MB、5分钟' }
};
function homeworkMediaDurationError(type, seconds) {
    if (!Number.isFinite(seconds) || seconds <= 0)
        return '无法读取文件时长，请重新选择。';
    return seconds > exports.HOMEWORK_FILE_LIMITS[type].seconds ? \`\${type === 'video' ? '视频' : '录音'}不能超过 \${exports.HOMEWORK_FILE_LIMITS[type].seconds / 60} 分钟，请剪辑后重新选择。\` : '';
}
function homeworkAttachmentError(files) {
    if (files.length > 10)
        return '每个任务最多添加 10 个附件，原附件已保留。';
    if (files.reduce((sum, file) => sum + (file.size || 0), 0) > 200 * 1024 * 1024)
        return '每个任务附件合计不能超过 200MB，原附件已保留。';
    const invalid = files.find(file => (file.size || 0) > (exports.HOMEWORK_FILE_LIMITS[file.type === 'image' ? 'photo' : file.type] || exports.HOMEWORK_FILE_LIMITS.file).bytes);
    return invalid ? '附件超过对应类型的大小限制，请移除或重新选择。' : '';
}
function homeworkFileError(name, size, type, graded) {
    if (!size || size < 0)
        return '文件为空，请重新选择。';
    const limit = exports.HOMEWORK_FILE_LIMITS[type] || exports.HOMEWORK_FILE_LIMITS.file;
    if (size > limit.bytes)
        return \`文件过大，\${type === 'photo' ? '每张图片' : type === 'video' ? '视频' : type === 'audio' ? '录音' : '文件'}上限 \${limit.bytes / 1024 / 1024}MB。\`;
    const ext = name.split('.').pop()?.toLowerCase() || '';
    const allowed = type === 'file' ? (0, exports.homeworkFileExtensions)(graded) : type === 'photo' ? ['jpg', 'jpeg', 'png', 'webp', 'heic', 'heif'] : type === 'video' ? ['mp4', 'mov', 'webm'] : ['mp3', 'm4a', 'wav'];
    return allowed.includes(ext) ? '' : graded && type === 'file' ? '本项需自动批改，仅支持 PDF、Word。' : '文件格式不支持，请按本项要求重新选择。';
}
function homeworkDocumentError(name, bytes) {
    const ext = name.split('.').pop()?.toLowerCase();
    const signature = String.fromCharCode(...Array.from(bytes.slice(0, 8)));
    // Validate containers locally; document conversion/recognition remains a service concern.
    let text = '';
    for (let i = 0; i < bytes.length; i += 16384)
        text += String.fromCharCode(...Array.from(bytes.slice(i, i + 16384)));
    if (ext === 'pdf') {
        if (!signature.startsWith('%PDF-') || !text.includes('%%EOF'))
            return 'PDF 损坏或实际格式不符，请重新导出。';
        if (/\\/Encrypt\\b/.test(text))
            return '文档已加密，请导出为无需密码的 PDF。';
    }
    if (ext === 'docx' && (!signature.startsWith('PK') || !text.includes('word/')))
        return 'Word 文档损坏、加密或实际格式不符，请重新导出。';
    if (ext === 'doc' && ![208, 207, 17, 224, 161, 177, 26, 225].every((c, i) => bytes[i] === c))
        return 'Word 实际格式不符，请重新导出。';
    if (text.includes('EncryptionInfo') || text.includes('EncryptedPackage'))
        return '文档已加密，请导出为无需密码的 Word 或 PDF。';
    return '';
}
function homeworkPublishError(task, now = Date.now()) {
    if (!task.title.trim())
        return '请填写作业标题。';
    if (!task.description.trim() && !task.attachments?.length)
        return '请填写老师的要求或添加附件。';
    const capacityError = homeworkAttachmentError(task.attachments || []);
    if (capacityError)
        return capacityError;
    const attachmentError = task.attachments?.map(homeworkOriginalError).find(Boolean);
    if (attachmentError)
        return attachmentError;
    if (!task.items.length || task.items.some(i => !i.title.trim() || !(i.type || i.submitType)))
        return '请补全每项要求和提交方式。';
    return homeworkPublishTimingError(task, now);
}
function homeworkPublishTimingError(task, now = Date.now()) {
    const sendTime = task.scheduledAt ? (0, exports.homeworkTime)(task.scheduledAt) : now;
    if (task.scheduledAt && !(sendTime > now))
        return '定时发送时间请选择未来时间。';
    if (task.deadlineEnabled === false)
        return '';
    if (!((0, exports.homeworkTime)(task.deadline) > sendTime))
        return task.scheduledAt ? '提交截止必须晚于发送时间。' : '截止时间已过，请重新设置。';
    if (!(task.allowSupplement === false ? (0, exports.homeworkTime)(task.submitDeadline) === (0, exports.homeworkTime)(task.deadline) : (0, exports.homeworkTime)(task.submitDeadline) > (0, exports.homeworkTime)(task.deadline)))
        return '请调整补交时间：开启补交时须晚于正常截止，关闭时与正常截止一致。';
    return '';
}
function validateHomeworkChange(task, action, input, actor, allowed, now = Date.now()) {
    if (task.publishedBy !== actor || !task.classIds.length || !task.classIds.every(id => allowed.includes(id)))
        return '权限已变化，请返回任务列表重新进入。';
    if (!['withdraw', 'extend', 'reopen', 'correct', 'stop'].includes(action))
        return '不支持的任务操作。';
    if (!input.reason.trim())
        return '请填写本次变更的原因。';
    if (task.withdrawnAt || task.stoppedAt)
        return '任务已撤回或终止，不能继续修改；可复制重发。';
    if (action === 'extend' || action === 'reopen') {
        if (task.deadlineEnabled === false)
            return '本作业不限提交时间。';
        const due = (0, exports.homeworkTime)(input.deadline || task.deadline), end = (0, exports.homeworkTime)(input.submitDeadline || '');
        if (!Number.isFinite(due) || !Number.isFinite(end) || due < (0, exports.homeworkTime)(task.deadline) || end < (0, exports.homeworkTime)(task.submitDeadline) || end < due || end <= now)
            return '只允许延长时间，补交截止须晚于当前时间且不早于正常截止。';
        if (action === 'extend' && (0, exports.homeworkClosed)(task, now))
            return '任务已结束，请使用“重新开放补交”。';
        if (action === 'reopen' && !(0, exports.homeworkClosed)(task, now))
            return '任务尚未结束，请使用“延长截止”。';
        if (due === (0, exports.homeworkTime)(task.deadline) && end === (0, exports.homeworkTime)(task.submitDeadline))
            return '请设置比原来更晚的截止时间。';
    }
    if (action === 'stop' && (task.kind !== 'checkin' || !Number.isInteger(input.fromCycle) || Number(input.fromCycle) < 1))
        return '请选择有效的终止期次。';
    if (action === 'correct' && (!input.description?.trim() || task.items.some(i => !input.itemTexts?.some(row => row.id === i.id && row.title.trim())) || input.itemTexts?.length !== task.items.length))
        return '请填写完整的总说明与各项文字，不能增删项目。';
    return '';
}
function applyHomeworkChange(task, action, input, actor, at) {
    const before = JSON.stringify({ description: task.description, items: task.items.map(i => ({ id: i.id, title: i.title, instruction: i.instruction })), deadline: task.deadline, submitDeadline: task.submitDeadline });
    if (action === 'withdraw')
        task.withdrawnAt = at;
    if (action === 'stop')
        task.stoppedAt = at;
    if (action === 'extend' || action === 'reopen') {
        task.deadline = input.deadline || task.deadline;
        task.submitDeadline = input.submitDeadline;
        task.allowSupplement = (0, exports.homeworkTime)(task.submitDeadline) > (0, exports.homeworkTime)(task.deadline);
    }
    if (action === 'correct') {
        task.description = input.description;
        task.items.forEach(i => { const text = input.itemTexts.find(row => row.id === i.id); i.title = text.title; i.instruction = text.instruction; });
    }
    task.revision = (task.revision || 0) + 1;
    task.managementReason = input.reason.trim();
    const after = JSON.stringify({ description: task.description, items: task.items.map(i => ({ id: i.id, title: i.title, instruction: i.instruction })), deadline: task.deadline, submitDeadline: task.submitDeadline });
    task.changes = [...(task.changes || []), { at, action, reason: input.reason.trim(), before, after, by: actor }];
    task.notification = { status: 'pending', message: '本地演示：变更已保存，通知待服务接入后发送。', attempts: 0 };
}
/** Completion is an explicit result fact, independent of available image count. */
function submissionGradingComplete(record) {
    const result = record?.gradingResult;
    return result?.submissionVersion === (record?.version || 1) && typeof result?.complete === 'boolean' ? result.complete : undefined;
}
/** Fall back once; an unavailable original becomes a visible error, without retry loops. */
function submissionImageFailure(page) {
    if (!page.showOriginal && page.gradedPath && page.path === page.gradedPath && page.originalPath) {
        return { ...page, path: page.originalPath, showOriginal: true, imageError: '批改图加载失败，已显示原图' };
    }
    return { ...page, path: '', showOriginal: true, imageError: '原图加载失败，请关闭后重新打开' };
}
function submissionImagePages(record, originals, showOriginal = false) {
    const result = record?.gradingResult, valid = result && result.submissionVersion === (record?.version || 1) && Array.isArray(result.photos) ? result.photos : [];
    return originals.filter(Boolean).map((originalPath, page) => { const returnedPath = valid.find(image => image?.pageIndex === page)?.path; const gradedPath = typeof returnedPath === 'string' ? returnedPath.trim() : ''; return { originalPath, gradedPath, path: showOriginal || !gradedPath ? originalPath : gradedPath, showOriginal: showOriginal || !gradedPath, page }; });
}
`,filters:`"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ALL_TASK_STATUSES = exports.TASK_STATUS_GROUPS = void 0;
exports.normalizeTaskStatuses = normalizeTaskStatuses;
exports.matchesTaskStatuses = matchesTaskStatuses;
exports.taskStatusKeys = taskStatusKeys;
exports.TASK_STATUS_GROUPS = [
    { id: 'submission', label: '提交情况', options: [
            { id: 'unsubmitted', label: '未交齐' }, { id: 'submitted', label: '已交齐' },
        ] },
    { id: 'grading', label: '批改进度', options: [
            { id: 'queued', label: '等待批改' }, { id: 'processing', label: '批改中' }, { id: 'graded', label: '批改完成' },
        ] },
];
exports.ALL_TASK_STATUSES = exports.TASK_STATUS_GROUPS.flatMap(group => group.options.map(option => option.id));
function normalizeTaskStatuses(ids) { return exports.ALL_TASK_STATUSES.filter(id => ids.includes(id)); }
function matchesTaskStatuses(selected, states) {
    const ids = normalizeTaskStatuses(selected);
    if (!ids.length)
        return false;
    return exports.TASK_STATUS_GROUPS.every(group => {
        const choices = group.options.filter(option => ids.includes(option.id));
        // An untouched/all-selected group and an empty group both mean no restriction.
        return !choices.length || choices.length === group.options.length || choices.some(option => states.includes(option.id));
    });
}
function taskStatusKeys(summary, questions) {
    const states = [];
    if (summary.target > 0)
        states.push(summary.completed === summary.target ? 'submitted' : 'unsubmitted');
    if (questions.length) {
        const pending = questions.filter(q => q.state === 'queued' || q.state === 'processing');
        states.push(pending.length === questions.length && pending.every(q => q.state === 'queued') ? 'queued' : pending.length ? 'processing' : 'graded');
    }
    return states;
}
`,homeworkLearning:`"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isValidMistakeReason = exports.mistakeReasonLength = exports.normalizeMistakeReason = exports.CUSTOM_MISTAKE_REASON_LIMIT = exports.MISTAKE_REASONS = exports.NOTEBOOK_KEY = void 0;
exports.submissionEffectPages = submissionEffectPages;
exports.setSubmissionEffectView = setSubmissionEffectView;
exports.submissionEffectFailure = submissionEffectFailure;
exports.submissionPreviewStyle = submissionPreviewStyle;
exports.questionRegion = questionRegion;
exports.questionMark = questionMark;
exports.notebookKey = notebookKey;
exports.addNotebookEntry = addNotebookEntry;
exports.questionGuide = questionGuide;
exports.checkGuideAnswer = checkGuideAnswer;
const homeworkGrading_1 = require("./homeworkGrading");
/** Share the same actual image and located results between cards and full-screen previews. */
function submissionEffectPages(record, originals, original = false, parent = true) {
    const questions = record?.questions || [], mock = Boolean(record?.isMock || record?.mock);
    const located = questions.flatMap((q, index) => {
        if (parent ? !(0, homeworkGrading_1.isResultReleased)(q) : !['confirmed', 'review', 'unreadable', 'no-answer'].includes(q.state))
            return [];
        const region = questionRegion(q, index, mock);
        if (!region)
            return [];
        const mark = questionMark(q, parent);
        return [{ page: q.pageIndex || 0, id: q.id, label: q.label, tone: mark.tone, mark: mark.mark, ai: q.aiCorrect !== undefined || q.decisionSource === 'ai' || mock && !q.decisionSource, style: 'left:' + region.x * 100 + '%;top:' + region.y * 100 + '%;width:' + region.width * 100 + '%;height:' + region.height * 100 + '%;' }];
    });
    return (0, homeworkGrading_1.submissionImagePages)(record, originals, original).map(page => {
        const allMarks = located.filter(mark => mark.page === page.page), hasEffect = Boolean(page.gradedPath || allMarks.length);
        return setSubmissionEffectView({ ...page, allMarks, marks: [], hasEffect, aiMarked: allMarks.some(mark => mark.ai) }, original);
    });
}
function setSubmissionEffectView(page, original) {
    const showOriginal = original || !page.hasEffect;
    return { ...page, showOriginal, path: showOriginal ? page.originalPath : page.gradedPath || page.originalPath, marks: showOriginal || page.gradedPath ? [] : page.allMarks, imageError: '' };
}
function submissionEffectFailure(page) {
    return { ...(0, homeworkGrading_1.submissionImageFailure)(page), marks: [] };
}
function submissionPreviewStyle(width, height, viewportWidth, viewportHeight) {
    if (![width, height, viewportWidth, viewportHeight].every(v => Number.isFinite(v) && v > 0))
        return '';
    const scale = Math.min(viewportWidth / width, viewportHeight / height), w = width * scale, h = height * scale;
    return 'width:' + w + 'px;height:' + h + 'px;left:' + (viewportWidth - w) / 2 + 'px;top:' + (viewportHeight - h) / 2 + 'px;';
}
exports.NOTEBOOK_KEY = 'demo_homework_notebook_v1';
exports.MISTAKE_REASONS = ['知识点不熟', '思路不清', '计算失误', '审题疏漏', '其他'];
exports.CUSTOM_MISTAKE_REASON_LIMIT = 10;
const normalizeMistakeReason = (value) => String(value || '').replace(/\\s/gu, '');
exports.normalizeMistakeReason = normalizeMistakeReason;
const mistakeReasonLength = (value) => Array.from((0, exports.normalizeMistakeReason)(value)).length;
exports.mistakeReasonLength = mistakeReasonLength;
const isValidMistakeReason = (value) => (0, exports.mistakeReasonLength)(value) > 0 && (0, exports.mistakeReasonLength)(value) <= exports.CUSTOM_MISTAKE_REASON_LIMIT;
exports.isValidMistakeReason = isValidMistakeReason;
function questionRegion(question, index, mock = false) {
    const region = question.region || (mock && index < 2 ? { x: .11, y: index === 0 ? .25 : .515, width: .78, height: .215 } : undefined);
    if (!region || ![region.x, region.y, region.width, region.height].every(Number.isFinite) || region.x < 0 || region.y < 0 || region.width <= 0 || region.height <= 0 || region.x + region.width > 1 || region.y + region.height > 1)
        return null;
    return region;
}
function questionMark(question, parent = true) {
    if (question.state === 'confirmed' && (!parent || (0, homeworkGrading_1.isResultReleased)(question)))
        return { mark: question.correct ? '✓' : '×', tone: question.correct ? 'correct' : 'wrong', label: question.correct ? '答对' : '答错' };
    const labels = { review: '待复核', unreadable: '识别存疑', 'no-answer': '答案存疑', failed: '批改失败', queued: '等待批改', processing: '正在批改', confirmed: '结果已同步' };
    return { mark: ['queued', 'processing'].includes(question.state) ? '…' : question.state === 'confirmed' ? '待核对' : '?', tone: 'pending', label: labels[question.state] || (0, homeworkGrading_1.parentGradeLabel)(question) };
}
function notebookKey(studentId, taskId, itemId, questionId) { return JSON.stringify([studentId, taskId, itemId, questionId]); }
function addNotebookEntry(entries, source, question, reason) {
    if (!(0, homeworkGrading_1.isResultReleased)(question) || !(0, exports.isValidMistakeReason)(reason))
        return entries;
    reason = (0, exports.normalizeMistakeReason)(reason);
    const key = notebookKey(source.studentId, source.taskId, source.itemId, question.id);
    const entry = { ...source, questionId: question.id, key, reason, addedAt: new Date().toISOString(), question: JSON.parse(JSON.stringify(question)) };
    if (!(0, homeworkGrading_1.canUseAIExplanation)(question)) {
        entry.question.answer = '';
        entry.question.analysis = '';
        entry.question.explanation = '';
        entry.question.keyPoint = '';
        entry.question.knowledgeVideoUrl = '';
        entry.question.aiAnswer = '';
        entry.question.aiExplanation = '';
    }
    return [...entries.filter(item => item.key !== key), entry];
}
function questionGuide(question) {
    const fraction = question.stem?.includes('1/2 + 1/4');
    const choir = question.stem?.includes('合唱队有 40');
    return [
        { title: '先理清题意', text: question.analysis || question.stem || '先读题，找出已知条件和要求的量。' },
        { title: '一起分步推导', text: fraction ? '先把 1/2 通分成 2/4，再计算 2/4 + 1/4。' : choir ? '总人数是 40，男生占 3/5，列出算式 40 × 3/5。' : question.explanation || '根据解析逐步写出你的思路。' },
        { title: '试着独立作答', text: '现在请写下这道题的最终答案，再核对自己的思路。' },
    ];
}
function checkGuideAnswer(answer, expected) {
    const normalize = (text) => text.trim().replace(/\\s|[（）()。]/g, '').replace(/人$/, '');
    const a = normalize(answer), b = normalize(expected);
    if (!a)
        return false;
    if (a === b)
        return true;
    const value = (text) => { if (/^[+-]?\\d+(?:\\.\\d+)?$/.test(text))
        return Number(text); const fraction = text.match(/^([+-]?\\d+(?:\\.\\d+)?)\\/([+-]?\\d+(?:\\.\\d+)?)$/); return fraction && Number(fraction[2]) !== 0 ? Number(fraction[1]) / Number(fraction[2]) : null; };
    const x = value(a), y = value(b);
    return x !== null && y !== null && Number.isFinite(x) && Number.isFinite(y) && Math.abs(x - y) < 1e-9;
}
`,homeworkTutor:`"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TUTOR_STORAGE_KEY = void 0;
exports.tutorPlan = tutorPlan;
exports.tutorKey = tutorKey;
exports.tutorFingerprint = tutorFingerprint;
exports.createTutor = createTutor;
exports.tutorCurrent = tutorCurrent;
exports.tutorText = tutorText;
exports.tutorTransfer = tutorTransfer;
exports.tutorReduce = tutorReduce;
exports.tutorDelay = tutorDelay;
exports.tutorCells = tutorCells;
exports.tutorSummary = tutorSummary;
/** Shared, deterministic teaching controller. Sample content only; never mutates grading records. */
exports.TUTOR_STORAGE_KEY = 'homework_tutor_sessions_v1';
const clean = (s) => s.trim().replace(/\\s|[，。！？、；：,.!?;:（）()]/g, '').toLowerCase();
const board = (lines, columns = 0, rows = 0, fillColumns = 0, fillRows = 0, caption = '') => ({ lines, columns, rows, fillColumns, fillRows, caption });
const action = (id, title, speech, b, extra = {}) => ({ id, title, speech, board: b, tag: '分步讲解', ...extra });
function tutorPlan(q) {
    const stem = (q.stem || '').replace(/\\s/g, ''), answer = clean(q.answer);
    const scenario = /^tutor-scenario-(\\d+)-q1$/.exec(q.id);
    if (scenario) {
        const cases = [
            ['比多比少', '24张是小明的张数；“小红比小明多8张”说明要在24上增加。', '小红有多少张？', '32张', '16张', '24 + 8 = 32（张）', '再画两条线段：小红那条比小明多出8格。', '若小明有20张，小红多5张，小红有多少张？', '25张', '小红=小明+多出的张数。'],
            ['分数应用题', '女生12人是男生人数的3/4；男生人数才是这里的整体。', '12人对应几份？', '3份', '4份', '12÷3=4人/份，男生有4份，所以4×4=16人。', '先把男生画成4个相同的小格，女生占其中3格。', '女生15人是男生的3/5，男生有多少人？', '25人', '15÷3×5=25人。'],
            ['组合图形面积', '大长方形中缺去一个小长方形，实际图形要扣除缺口。', '应计算哪部分面积？', '大长方形减缺口', '只算大长方形', '8×6−3×2=42（平方厘米）。', '先用笔圈出不属于图形的3×2缺口。', '8×5的长方形挖去2×2，余下面积是多少？', '36平方厘米', '40−4=36。'],
            ['去括号方程', '3乘的是整个(x−2)，括号里两项都要乘3。', '去括号后左边是什么？', '3x−6', '3x−2', '3x−6=12，3x=18，x=6。', '代回：3×(6−2)=12。', '2(y−3)=10，y是多少？', '8', '2y−6=10，y=8。'],
            ['几何证明', '图上看着相等还不够；需要写出可用于证明的已知条件。', '由D是BC中点，可以得到什么？', 'BD=DC', 'AB=AC', 'AB=AC、BD=DC、AD公共，△ABD≅△ACD，所以∠BAD=∠CAD。', '把两边三角形共有的AD也标出来。', '两三角形三边对应相等，可以判定什么？', '全等', '用SSS判定全等。'],
            ['阅读理解', '“好孩子”是感受，回答还要指出文中的具体动作和它表现的品质。', '哪句动作最能支持你的判断？', '把伞向同学那边倾斜', '他是好孩子', '小宇把伞向同学那边倾斜，表现他关心同学、愿意照顾别人。', '按“文中动作→人物品质”组织答案。', '人物把座位让给老人，表现什么？', '关心他人', '用让座动作支撑判断。'],
            ['英语时态', 'Look! 提醒我们动作正在发生；Tom是单数不能单独决定时态。', '这里应选择什么形式？', 'is playing', 'plays', 'Look! Tom is playing football in the playground.', '先找时间信号词，再看主语决定be动词。', 'Listen! She ___ a song.', 'is singing', 'Listen! 提示现在进行时。'],
            ['猜对但理由错', '结论“两个负数相乘为正”是对的，但“乘法总让数变大”不是普遍规律。', '2×0.5 会让数变大吗？', '不会', '会', '乘法可能变大也可能变小；本题依据是负负得正。', '用反例检查自己说的“总是”。', '−3×−2 的符号是什么？', '正', '负负得正。']
        ];
        const c = cases[Number(scenario[1]) - 1];
        if (!c)
            return [];
        const prefix = 'scenario-' + scenario[1] + '-';
        return [
            action(prefix + 'read', '先读懂题目', c[1], board([c[0], c[1]], 0, 0, 0, 0, '从学生原题出发')),
            action(prefix + 'check', '先判断关键一步', '别急着看完整答案，先说说这一步。', board([c[2]], 0, 0, 0, 0, '轮到你判断'), { tag: '敲重点', prompt: c[2], options: [c[3], c[4]], accepted: [c[3]], rejected: [c[4]], hint: c[6], explanation: c[9] }),
            action(prefix + 'solve', '把理由讲完整', c[5], board([c[5]], 0, 0, 0, 0, '对照原题核查'), { tag: '难点步骤' }),
            action(prefix + 'method', '带走这道题的方法', c[9], board([c[9], c[7]], 0, 0, 0, 0, '再试一个同类判断'), { tag: '本题方法' })
        ];
    }
    if (stem.includes('3/7') && stem.includes('2/5') && answer === '6/35')
        return [
            action('whole', '先确定整体', '这个长方形代表单位“1”。我们先表示七分之三，再理解它的五分之二。', board(['整个长方形 = 单位“1”'], 1, 1, 0, 0, '先看整体')),
            action('first', '表示七分之三', '把同一个长方形平均分成七列，取其中三列。绿色部分是整体的七分之三。', board(['平均分成7列，取3列'], 7, 1, 3, 0, '绿色表示 3/7')),
            action('base', '判断取部分的对象', '这里的五分之二，是从哪一个量中取？请先判断。', board(['求 3/7 的 2/5'], 7, 1, 3, 0, '保留已知图形'), { tag: '敲重点', prompt: '这里的 2/5 是从哪部分取？', options: ['绿色部分', '整个长方形'], accepted: ['绿色部分', '绿色', '七分之三', '3/7'], rejected: ['整个长方形', '整体', '单位1'], hint: '找一找“谁的五分之二”中的“谁”。', explanation: '这里求的是七分之三的五分之二，所以应把绿色部分作为这一次取部分的对象；单位整体仍是原长方形。', followup: '请区分：取整个长方形的2/5，与取绿色部分的2/5，得到的区域相同吗？' }),
            action('second', '再等分，取其中两份', '保留原来的七列，横向平均分成五行。从绿色区域中取两行，用蓝紫色标出来。横分便于同时看清两次等分，不是唯一合法画法。', board(['保留7列 → 平均分成5行', '在绿色部分中取2行'], 7, 5, 3, 2, '蓝紫色表示部分中的部分'), { tag: '难点步骤' }),
            action('area', '对应到整个长方形', '现在看蓝紫色区域相对于整个长方形占多少。先数总份数，再数取出的份数。', board(['每个小格面积相同', '总份数 = ？　取的份数 = ？'], 7, 5, 3, 2, '请根据等面积小格说明'), { prompt: '蓝紫色占整个长方形的几分之几？', options: ['6/35', '2/5', '3/7'], accepted: ['6/35', '三十五分之六', '总共35格取6格'], rejected: ['2/5', '3/7', '5/12'], hint: '整体有7列、5行，蓝紫色有3列、2行。', explanation: '整体有7×5=35个等面积小格，蓝紫色有3×2=6个，所以相对整体是6/35。只说2/5会丢掉“这是绿色部分的2/5”这个条件。', followup: '换一个观察角度：为什么不能只用蓝紫色的2行除以整个图的5行？' }),
            action('method', '把图形与计算连起来', '分子相乘表示取出的份数，分母相乘表示整体被等分的份数。以后遇到一个量的几分之几，先明确取部分的对象。', board(['3/7 × 2/5 = (3×2)/(7×5) = 6/35', '识别：一个量的几分之几', '边界：分清整体与这次取部分的对象'], 7, 5, 3, 2, '图形、份数与算式一致'), { tag: '本题方法' })
        ];
    if (stem.includes('1/2+1/4') && answer === '3/4')
        return [
            action('read', '先看分数单位', '一半和四分之一的每一份大小不同。把同一个整体分成同样大的小份，才能直接合并份数。', board(['1/2 + 1/4', '分数单位不同，先统一'], 2, 1, 1, 0, '同一个单位整体')),
            action('unit', '先确定共同单位', '把一半改写成四分之几，大小才保持不变？', board(['1/2 = ？/4'], 4, 1, 2, 0, '观察同一整体的一半'), { tag: '敲重点', prompt: '1/2 = ?/4，分子应该填几？', options: ['2', '1', '3'], accepted: ['2', '2/4', '四分之二', '两份'], rejected: ['1', '3', '1/4', '3/4'], hint: '整个图有4个相等小格，一半占几个？', explanation: '分母从2变成4，相当于每份再分成2份；分子也要乘2。因此1/2=2/4，分数的大小没有变。', followup: '如果只改分母不改分子，分数大小会保持不变吗？' }),
            action('combine', '合并相同大小的份', '把两个四分之一与一个四分之一放在一起。分母描述每份大小，分子描述有几份。', board(['1/2 = 2/4', '2/4 + 1/4 = ？'], 4, 1, 2, 0, '先统一单位，再合并份数'), { tag: '难点步骤' }),
            action('result', '试着完成这一步', '现在把相同分数单位的份数合并，结果是多少？', board(['2个1/4 + 1个1/4 = ？'], 4, 1, 2, 0, '请先作答'), { prompt: '1/2 + 1/4 等于多少？', options: ['3/4', '2/6', '2/4'], accepted: ['3/4', '四分之三', '0.75'], rejected: ['2/6', '2/4', '1/2'], hint: '已经有2份，再合并1份，每份还是1/4。', explanation: '2/4+1/4=3/4。合并的是份数，不是把分母相加；分数单位仍是四分之一。', followup: '为什么这里把分子相加，而分母仍然是4？' }),
            action('method', '归纳异分母分数加法', '先通分，化为相同分数单位，再把分子相加，分母保持不变。最后检查是否需要约分。', board(['1/2 + 1/4 = 2/4 + 1/4 = 3/4', '识别：异分母分数相加', '路径：通分 → 合并 → 检查约分'], 4, 1, 3, 0, '三格表示 3/4'), { tag: '本题方法' })
        ];
    if (stem.includes('1/4') && stem.includes('3/8') && answer.includes('5/8'))
        return [
            action('whole', '确定整段路程', '上午和下午走的分数都相对于同一段路程。先把整段路程看作单位“1”。', board(['上午：整段的1/4', '下午：整段的3/8'], 8, 1, 0, 0, '同一段路程')),
            action('convert', '只改写需要通分的分数', '四分之一改写成八分之几？三分之八不在本题中，本题下午原来就是八分之三。', board(['1/4 = ？/8', '3/8 保持不变'], 8, 1, 2, 0, '不要误改原有的3/8'), { tag: '敲重点', prompt: '1/4 等于几份 1/8？', options: ['2', '3', '1'], accepted: ['2', '2/8', '两份'], rejected: ['1', '3'], hint: '分母4乘2变成8，分子也乘2。', explanation: '1/4=2/8。通分只改写1/4，下午的3/8保持原值。', followup: '通分时为什么3/8不需要改成2/8？' }),
            action('walked', '先求已经走的部分', '已经走的路程是上午与下午之和。', board(['已经走：2/8 + 3/8 = ？'], 8, 1, 2, 0, '合并相同大小的份'), { prompt: '已经走了整段路程的几分之几？', options: ['5/8', '1/2', '3/8'], accepted: ['5/8', '八分之五', '0.625'], rejected: ['1/2', '3/8'], hint: '合并2份和3份，每份都是1/8。', explanation: '2/8+3/8=5/8。原作答将3/8错写为2/8，这一步应保留下午的三份。', followup: '把下午的3/8写成2/8，会少算哪一份？' }),
            action('left', '再求剩余', '整段路程是1，也就是8/8。减去已经走的5/8，剩下3/8。', board(['已经走：5/8', '还剩：1 − 5/8 = 3/8'], 8, 1, 5, 0, '未填色部分为剩余')),
            action('method', '对照两问检查', '两问相互关联，但要分别判断过程。第一问的错误不能被第二问恰好答对掩盖。', board(['（1）5/8　（2）3/8', '识别：同一整体的部分相加，再求剩余', '检查：已走 + 剩余 = 1']), { tag: '本题方法' })
        ];
    if (stem.includes('24') && stem.includes('4份') && stem.includes('7份') && answer.includes('42'))
        return [
            action('known', '找到已知量对应的份数', '24人对应的是男生的4份，不是全班的7份。先分清数量与份数的对应。', board(['男生：24人 ↔ 4份', '全班：？人 ↔ 7份']), { tag: '敲重点' }),
            action('one', '先求每一份', '已经知道4份一共24人，每份应该怎样求？', board(['4份 = 24人', '1份 = ？人']), { prompt: '每份有多少人？', options: ['6人', '24人', '7人'], accepted: ['6', '6人', '24÷4', '24/4'], rejected: ['24', '24人', '7', '7人'], hint: '24人平均分到4份中。', explanation: '24÷4=6人。先求每份，再求需要的7份，不能直接用24乘7。', followup: '这里为什么先除以4，而不是除以7？' }),
            action('all', '由一份得到七份', '每份6人，全班对应7份。请把数量和份数配起来。', board(['每份：6人', '全班：6 × 7 = ？人']), { prompt: '全班有多少人？', options: ['42人', '28人', '168人'], accepted: ['42', '42人', '6×7'], rejected: ['28', '168', '28人', '168人'], hint: '全班是每份人数的7倍。', explanation: '6×7=42人。检验男生4份就是6×4=24人，与已知一致。', followup: '怎样用已知的男生人数检查每份人数是否正确？' }),
            action('method', '归纳先求一份的方法', '先用已知数量除以对应份数，再乘所求份数。数量与份数始终一一对应。', board(['24 ÷ 4 × 7 = 42（人）', '路径：已知几份 → 每份 → 所求几份']), { tag: '本题方法' })
        ];
    if (stem.includes('78.5') && stem.includes('4x') && answer === '15.7')
        return [
            action('relation', '先找等量关系', '上下两段分别是x和4x，右侧合计78.5，因此把两段相加。', board(['上段：x　下段：4x', '两段合计：78.5']), { tag: '敲重点' }),
            action('equation', '根据合计列方程', '请选出与两段合计相对应的方程。', board(['上段 + 下段 = 78.5']), { prompt: '哪个方程符合题意？', options: ['x + 4x = 78.5', '4x − x = 78.5'], accepted: ['x+4x=78.5', '5x=78.5'], rejected: ['4x−x=78.5', '4x-x=78.5'], hint: '大括号表示合计，应把两段相加。', explanation: 'x+4x=78.5，合并得到5x=78.5。这里是相加关系，不是相差关系。', followup: '大括号表示的是两段合计，还是两段相差？' }),
            action('solve', '求出一份的值', '五份x合计78.5，请算出一份。', board(['5x = 78.5', 'x = 78.5 ÷ 5 = ？']), { prompt: 'x 等于多少？', options: ['15.7', '19.625', '73.5'], accepted: ['15.7'], rejected: ['19.625', '73.5'], hint: '把78.5平均分成5份。', explanation: '78.5÷5=15.7。代回检验：15.7+4×15.7=78.5。', followup: '求出x后，可以怎样代回原等量关系检验？' }),
            action('method', '检查方程与图形一致', '先看图中的合计关系，再列方程、解方程并代回。', board(['x + 4x = 78.5', 'x = 15.7', '检查：15.7 + 62.8 = 78.5']), { tag: '本题方法' })
        ];
    if (stem.includes('合唱队有40') && stem.includes('3/5') && answer.includes('24'))
        return [
            action('whole', '确定单位整体', '40人是合唱队总人数，男生占总人数的五分之三。', board(['合唱队总人数：40人', '男生占总人数的3/5'], 5, 1, 0, 0, '整体是40人')),
            action('part', '先求一份', '40人平均分成5份，每份多少人？', board(['5份 = 40人', '1份 = ？人'], 5, 1, 1, 0, '每份大小相同'), { prompt: '每份有多少人？', options: ['8人', '5人', '3人'], accepted: ['8', '8人', '40÷5'], rejected: ['5', '3', '5人', '3人'], hint: '总人数平均分成5份。', explanation: '40÷5=8人，每份对应总人数的五分之一。', followup: '分母5在这里表示什么？' }),
            action('boys', '再取三份', '男生占其中3份，求3份的人数。', board(['每份8人', '男生：8 × 3 = ？人'], 5, 1, 3, 0, '取其中3份'), { prompt: '男生有多少人？', options: ['24人', '8人', '40人'], accepted: ['24', '24人', '8×3'], rejected: ['8', '40', '8人', '40人'], hint: '男生有3个8人。', explanation: '8×3=24人，也可以直接列40×3/5=24人。', followup: '为什么求男生人数不能只停在每份8人？' }),
            action('method', '归纳求一个量的几分之几', '先确定单位整体，再按分母等分、按分子取份，或使用乘法计算。', board(['40 × 3/5 = 24（人）', '整体 → 等分 → 取份']), { tag: '本题方法' })
        ];
    return [];
}
function tutorKey(source) { return JSON.stringify([source.accountId, source.studentId, source.taskId, source.itemId, source.question.id]); }
function tutorFingerprint(source) { const q = source.question; return JSON.stringify([source.itemId, q.id, source.submissionVersion, q.questionVersion || 1, q.answerVersion || 1, q.stem, q.answer, q.state, q.reviewReason || '', q.correct, q.reviewedAt, q.explanation]); }
function createTutor(source, previous) {
    const key = tutorKey(source), fingerprint = tutorFingerprint(source), plan = tutorPlan(source.question);
    const phases = ['playing', 'waiting', 'feedback', 'remedial', 'paused', 'resume', 'choice', 'aside', 'done', 'unsupported', 'transfer'];
    if (previous?.schema === 1 && previous.key === key && previous.fingerprint === fingerprint && Number.isInteger(previous.epoch) && phases.includes(previous.phase) && phases.includes(previous.returnPhase) && Number.isInteger(previous.cursor) && previous.cursor >= 0 && previous.cursor < plan.length && Array.isArray(previous.evidence) && previous.evidence.every(e => e && typeof e.objective === 'string' && typeof e.status === 'string'))
        return { ...previous, epoch: previous.epoch + 1, originalOpen: false, phase: previous.phase === 'done' ? 'done' : 'resume', returnPhase: previous.phase === 'paused' || previous.phase === 'resume' ? previous.returnPhase : previous.phase, updatedAt: Date.now() };
    return { schema: 1, key, fingerprint, epoch: 1, cursor: 0, phase: plan.length ? 'playing' : 'unsupported', returnPhase: 'playing', draft: '', feedback: previous ? '题目或结果已更新，已按当前版本重新准备。' : '', detail: '', helped: false, rounds: 0, clarifications: 0, evidence: [], silent: true, direct: false, parentMode: false, updatedAt: Date.now(), sourceAnswerSeen: true, originalOpen: false, hold: false };
}
function tutorCurrent(session, plan) { return plan[Math.max(0, Math.min(session.cursor, plan.length - 1))]; }
function tutorText(s, p) {
    const a = tutorCurrent(s, p);
    if (s.phase === 'unsupported')
        return '本题暂未配置可校验的互动讲解。可返回查看已有解析；当前演示不生成未经验证的答案。';
    if (s.phase === 'aside')
        return s.detail;
    if (s.phase === 'transfer' || s.phase === 'paused' && s.returnPhase === 'transfer')
        return s.feedback || '这是独立标记的一道简短变式，可以借助刚才的方法判断，也可以跳过。原题的记录不会被这次结果覆盖。';
    if (s.phase === 'paused' && ['feedback', 'remedial'].includes(s.returnPhase))
        return s.feedback;
    if (s.phase === 'remedial' || s.phase === 'feedback' || s.phase === 'choice')
        return s.feedback;
    if (s.phase === 'done')
        return '本次讲解已结束。回答表现仅记录在本次会话，原作业判分与提交状态保持不变。';
    if (s.phase === 'resume')
        return '上次讲到“' + (a?.title || '当前步骤') + '”，可以继续讲解。';
    return a?.speech || '';
}
function tutorTransfer(p) {
    const scenario = p.find(a => /^scenario-\\d+-read$/.test(a.id));
    if (scenario) {
        const index = Number(scenario.id.split('-')[1]) - 1;
        const cases = [
            ['若小明有20张，小红多5张，小红有多少张？', ['25张', '15张'], '25张', '小红=小明+多出的张数。'],
            ['女生15人是男生的3/5，男生有多少人？', ['25人', '9人'], '25人', '15÷3×5=25人。'],
            ['8×5的长方形挖去2×2，余下面积是多少？', ['36平方厘米', '40平方厘米'], '36平方厘米', '40−4=36。'],
            ['2(y−3)=10，y是多少？', ['8', '5'], '8', '2y−6=10，y=8。'],
            ['两三角形三边对应相等，可以判定什么？', ['全等', '不能判断'], '全等', '用SSS判定全等。'],
            ['人物把座位让给老人，表现什么？', ['关心他人', '跑得快'], '关心他人', '用让座动作支撑判断。'],
            ['Listen! She ___ a song.', ['is singing', 'sings'], 'is singing', 'Listen! 提示现在进行时。'],
            ['−3×−2 的符号是什么？', ['正', '负'], '正', '负负得正。']
        ];
        const c = cases[index];
        return { prompt: c[0], options: c[1], answer: c[2], explanation: c[3] };
    }
    if (p.some(a => a.id === 'area'))
        return { prompt: '变式：求2/3的3/4，这里的3/4从哪里取？', options: ['2/3所表示的部分', '整个长方形'], answer: '2/3所表示的部分', explanation: '先表示整体的2/3，再在这部分里取3/4。整体仍是原长方形。' };
    if (p.some(a => a.id === 'unit'))
        return { prompt: '变式：1/3 + 1/6，先把1/3改写成多少？', options: ['2/6', '1/6', '3/6'], answer: '2/6', explanation: '把1/3的分子、分母同时乘2，得到2/6，再合并同单位的份数。' };
    if (p.some(a => a.id === 'convert'))
        return { prompt: '变式：上午走1/4，下午走1/8，已经走了多少？', options: ['3/8', '2/12', '2/8'], answer: '3/8', explanation: '把1/4改写为2/8，下午的1/8不变，合计3/8。' };
    if (p.some(a => a.id === 'equation'))
        return { prompt: '变式：y + 3y = 20，合并后应是哪个关系？', options: ['4y = 20', '2y = 20', '3y = 20'], answer: '4y = 20', explanation: '一个y加三个y，一共有四个y，因此4y=20。' };
    return { prompt: '变式：5份一共30人，每份有多少人？', options: ['6人', '5人', '30人'], answer: '6人', explanation: '先求每份，用30÷5=6人；份数与人数要对应。' };
}
function tutorReduce(session, plan, event) {
    if (event.epoch !== undefined && event.epoch !== session.epoch)
        return session;
    const s = { ...session, evidence: session.evidence.map(e => ({ ...e })), updatedAt: Date.now() };
    const a = tutorCurrent(s, plan);
    if (!a && event.type !== 'pause')
        return s;
    const saveEvidence = (status) => { const existing = s.evidence.find(e => e.objective === a.id); if (existing) {
        existing.status = status;
        existing.helped = s.helped;
        existing.attempts++;
    }
    else
        s.evidence.push({ objective: a.id, status, helped: s.helped, attempts: 1 }); };
    const next = () => { s.cursor++; s.epoch++; s.draft = ''; s.detail = ''; s.feedback = ''; s.helped = false; s.rounds = 0; s.clarifications = 0; s.phase = s.cursor >= plan.length ? 'done' : 'playing'; if (s.phase === 'done')
        s.cursor = plan.length - 1; };
    const pause = () => { if (s.phase !== 'paused' && s.phase !== 'done' && s.phase !== 'unsupported') {
        if (s.phase !== 'resume')
            s.returnPhase = s.phase;
        s.phase = 'paused';
        s.epoch++;
    } };
    switch (event.type) {
        case 'pause':
            if (!event.input)
                s.hold = true;
            pause();
            break;
        case 'draft':
            s.draft = event.text.slice(0, 500);
            break;
        case 'resume':
            if (s.phase === 'paused' || s.phase === 'resume') {
                s.hold = false;
                s.phase = s.returnPhase === 'resume' ? 'playing' : s.returnPhase;
                s.epoch++;
            }
            break;
        case 'tick':
            if (s.phase === 'playing') {
                if (a.prompt && !s.direct && !s.parentMode)
                    s.phase = 'waiting';
                else
                    next();
            }
            else if (s.phase === 'feedback')
                next();
            else if (s.phase === 'remedial') {
                s.phase = 'waiting';
                s.feedback = '再选一次试试。';
            }
            break;
        case 'skip':
            if (s.phase === 'transfer' || s.phase === 'paused' && s.returnPhase === 'transfer') {
                s.phase = 'done';
                s.transferStatus = s.transferStatus || '迁移未验证';
                s.epoch++;
                s.feedback = '';
                break;
            }
            if (s.phase === 'waiting' || s.phase === 'choice' || s.phase === 'remedial' || s.phase === 'paused' && s.returnPhase === 'waiting') {
                if (!s.evidence.some(e => e.objective === a.id))
                    saveEvidence('未验证');
                next();
            }
            break;
        case 'hint':
            if (s.phase === 'paused' && s.returnPhase === 'waiting')
                s.hold = false;
            if (s.phase === 'transfer' || s.phase === 'paused' && s.returnPhase === 'transfer') {
                s.transferHelped = true;
                s.transferStatus = '迁移仍需帮助';
                s.feedback = tutorTransfer(plan).explanation;
                s.epoch++;
                break;
            }
            if (s.phase === 'done' || s.phase === 'unsupported')
                break;
            s.helped = true;
            s.epoch++;
            if (s.phase !== 'waiting' && !(s.phase === 'paused' && s.returnPhase === 'waiting')) {
                s.asideReturn = s.phase === 'aside' ? s.asideReturn : s.phase;
                s.detail = a.explanation || a.hint || a.speech;
                s.phase = 'aside';
            }
            else {
                s.rounds++;
                s.feedback = s.rounds === 1 ? (a.hint || a.explanation || a.speech) : (a.explanation || a.speech);
                s.phase = 'remedial';
            }
            break;
        case 'answer': {
            if (s.phase === 'transfer' || s.phase === 'paused' && s.returnPhase === 'transfer') {
                const quiz = tutorTransfer(plan);
                s.epoch++;
                s.draft = event.text.slice(0, 500);
                if (clean(event.text) === clean(quiz.answer)) {
                    s.transferStatus = s.transferHelped ? '变式在帮助下完成' : '本次变式判断符合';
                    s.phase = 'done';
                    s.feedback = '';
                }
                else if (quiz.options.some(v => clean(v) === clean(event.text))) {
                    s.transferHelped = true;
                    s.transferStatus = '迁移仍需帮助';
                    s.feedback = quiz.explanation + ' 可以再选一次，或结束变式。';
                }
                else
                    s.feedback = '这段表达暂时不能可靠判断。请选择一个选项或跳过变式，不把你判错。';
                break;
            }
            if (!(s.phase === 'waiting' || s.phase === 'paused' && s.returnPhase === 'waiting'))
                break;
            if (s.phase === 'paused' && s.returnPhase === 'waiting')
                s.hold = false;
            const text = clean(event.text);
            if (!text) {
                s.feedback = '还没有收到回答，请填写或选择一个选项。';
                break;
            }
            s.draft = event.text.slice(0, 500);
            s.epoch++;
            const accepted = (a.accepted || []).some(v => clean(v) === text), wrong = (a.rejected || []).some(v => clean(v) === text);
            if (accepted) {
                saveEvidence(s.helped ? '有帮助完成' : '本次回答符合判据');
                s.feedback = '答对了。';
                s.phase = 'feedback';
            }
            else if (wrong) {
                saveEvidence('仍需巩固');
                s.helped = true;
                s.rounds++;
                s.feedback = a.explanation || '我们把当前关系拆开看。';
                s.phase = 'remedial';
            }
            else {
                s.clarifications++;
                s.feedback = s.clarifications >= 2 ? '当前演示暂时无法可靠判断这段表达。可选择一个选项、看提示或先继续；不会把你判错。' : '这段表达还不能可靠对应当前判据。请用题目里的量简短说明，也可以选择一个选项。';
                s.phase = 'waiting';
            }
            break;
        }
        case 'ask': {
            if (!event.text.trim()) {
                s.feedback = '先写下你想问的问题。';
                break;
            }
            const text = event.text;
            if (/^(先继续|继续讲|跳过)$/.test(text.trim()))
                return tutorReduce(s, plan, { type: 'skip' });
            if (/直接讲|讲完/.test(text))
                return tutorReduce(s, plan, { type: 'direct' });
            if (/回原题|不用讲这个/.test(text) && s.phase === 'aside')
                return tutorReduce(s, plan, { type: 'back' });
            s.asideReturn = s.phase === 'aside' ? s.asideReturn : s.phase === 'paused' && !s.hold ? s.returnPhase : s.phase;
            s.epoch++;
            s.draft = '';
            if (s.asideReturn === 'transfer') {
                s.transferHelped = true;
                s.transferStatus = '迁移仍需帮助';
                s.detail = tutorTransfer(plan).explanation;
            }
            else
                s.detail = /关键|思路|易错|列式|这一步|这步|为什么|怎么|除以|乘以|分母|分子|整体|绿色|蓝紫色|通分|相加|横|份|方程|合计|路程/.test(text) ? (a.explanation || a.speech) + (a.followup ? '\\n' + a.followup : '') : '暂时无法回答这个问题，可以查看当前步骤的讲解。';
            s.phase = 'aside';
            break;
        }
        case 'back':
            if (s.phase === 'aside') {
                s.phase = s.asideReturn || 'paused';
                s.detail = '';
                s.draft = '';
                s.epoch++;
            }
            break;
        case 'restart':
            s.cursor = 0;
            s.phase = 'playing';
            s.returnPhase = 'playing';
            s.epoch++;
            s.draft = '';
            s.feedback = '';
            s.detail = '';
            s.helped = false;
            s.rounds = 0;
            s.clarifications = 0;
            s.hold = false;
            s.transferStatus = '';
            s.transferHelped = false;
            break;
        case 'direct':
            s.direct = !s.direct;
            s.epoch++;
            if (s.direct && ['waiting', 'choice', 'remedial'].includes(s.phase)) {
                if (!s.evidence.some(e => e.objective === a.id))
                    saveEvidence('未验证');
                next();
            }
            break;
        case 'parent':
            s.parentMode = !s.parentMode;
            s.direct = s.parentMode;
            s.epoch++;
            if (s.parentMode && ['waiting', 'choice', 'remedial'].includes(s.phase))
                next();
            break;
        case 'original':
            s.hold = true;
            pause();
            s.originalOpen = true;
            break;
        case 'closeOriginal':
            s.originalOpen = false;
            break;
        case 'transfer':
            if (s.phase === 'done') {
                s.transferStatus = '';
                s.transferHelped = false;
                s.phase = 'transfer';
                s.feedback = '';
                s.draft = '';
                s.hold = false;
                s.epoch++;
            }
            break;
    }
    if (s.hold && ['playing', 'feedback', 'remedial'].includes(s.phase)) {
        s.returnPhase = s.phase;
        s.phase = 'paused';
    }
    return s;
}
function tutorDelay(text) { return Math.max(3500, Math.min(25000, text.length * 250 + 1200)); }
function tutorCells(b) { return Array.from({ length: b.columns * b.rows }, (_, i) => ({ id: i, color: i % b.columns < b.fillColumns ? (b.fillRows && Math.floor(i / b.columns) < b.fillRows ? 'orange' : 'green') : 'empty' })); }
function tutorSummary(s, p) { return p.filter(a => a.prompt).map(a => ({ id: a.id, title: a.title, status: s.evidence.find(e => e.objective === a.id)?.status || '未验证' })); }
`,homeworkWorksheets:`"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getHomeworkWorksheet = exports.HOMEWORK_WORKSHEET_LIBRARY = void 0;
const asset = (name) => \`/assets/homework-worksheets/\${name}\`;
exports.HOMEWORK_WORKSHEET_LIBRARY = [
    {
        id: 'math-basic-grade4', grade: 4, subject: '数学', title: '四年级数学家庭作业',
        description: '完成四则运算、竖式计算和生活应用题，保留完整计算过程。',
        requirement: '下载或查看空白作业纸，完成后拍摄整张 A4 作答页上传。',
        blankPath: asset('math-basic-blank.webp'), answeredPath: asset('math-basic-answered.webp'),
    },
    {
        id: 'chinese-grade4', grade: 4, subject: '语文', title: '四年级语文综合练习',
        description: '完成字词、读音、仿写和短文阅读题。',
        requirement: '完成 A4 练习，保持页面平整清晰，整页拍照上传。',
        blankPath: asset('chinese-grade4-blank.webp'), answeredPath: asset('chinese-grade4-answered.webp'),
    },
    {
        id: 'english-grade4', grade: 4, subject: '英语', title: '四年级英语 Unit 3 练习',
        description: '完成单词补全、图文连线、语法选择和阅读判断。',
        requirement: '在纸上完成练习，提交一张包含整页内容的清晰照片。',
        blankPath: asset('english-grade4-blank.webp'), answeredPath: asset('english-grade4-answered.webp'),
    },
    {
        id: 'science-grade4', grade: 4, subject: '科学', title: '四年级科学探究记录',
        description: '围绕声音的产生完成选择、判断、连线和实验观察记录。',
        requirement: '完成探究记录表后拍摄整张作业纸，确保观察记录可辨认。',
        blankPath: asset('science-grade4-blank.webp'), answeredPath: asset('science-grade4-answered.webp'),
    },
    {
        id: 'math-application-grade4', grade: 4, subject: '数学', title: '四年级数学 · 生活中的应用题',
        description: '完成乘除法、人数统计、平均分配和长方形实践园问题。',
        requirement: '逐题写出列式和答语，完成后上传整张 A4 作答页。',
        blankPath: asset('math-grade4-application-blank.webp'), answeredPath: asset('math-grade4-application-answered.webp'),
    },
    {
        id: 'math-application-grade5', grade: 5, subject: '数学', title: '五年级数学 · 生活情境应用题',
        description: '完成小数运算、多边形面积和列方程解决问题。',
        requirement: '写清思考与列式过程，完成后由家长拍摄整页并提交。',
        blankPath: asset('math-grade5-application-blank.webp'), answeredPath: asset('math-grade5-application-answered.webp'),
    },
    {
        id: 'math-application-grade6', grade: 6, subject: '数学', title: '六年级数学 · 综合应用题',
        description: '完成折扣、按比分配、比例尺和圆周长综合应用题。',
        requirement: '保留完整分析与列式过程，拍摄整张 A4 作答页上传。',
        blankPath: asset('math-grade6-application-blank.webp'), answeredPath: asset('math-grade6-application-answered.webp'),
    },
    {
        id: 'math-application-grade7', grade: 7, subject: '数学', title: '七年级数学 · 综合应用题',
        description: '完成有理数运算、一元一次方程、整式求值和线段关系四道题。',
        requirement: '写清计算或推理过程，完成后由家长拍摄整页并提交。',
        blankPath: asset('math-grade7-application-blank.png'), answeredPath: asset('math-grade7-application-answered.png'),
    },
];
const getHomeworkWorksheet = (id) => exports.HOMEWORK_WORKSHEET_LIBRARY.find(item => item.id === id);
exports.getHomeworkWorksheet = getHomeworkWorksheet;
`},u={};function f(b){if(u[b])return u[b];const q={};return u[b]=q,new Function("require","exports",t[b])(j=>f(j==="./schoolDemoRoster"?"roster":j==="./homeworkGrading"?"grading":j),q),q}window.schoolDemoRoster=f("roster"),window.learningData=f("learning"),window.homeworkGrading=f("grading"),window.homeworkFilters=f("filters"),window.homeworkLearning=f("homeworkLearning"),window.homeworkTutor=f("homeworkTutor"),window.homeworkWorksheets=f("homeworkWorksheets")})();const ze=["语文","数学","英语","物理","化学","生物","道德与法治","历史","地理","科学","体育","音乐","美术","信息科技","劳动"],$e=[{id:"teacher-01",account:"13800000000",password:"12345678",name:"张雨薇",role:"teacher",roleLabel:"教师",schoolId:"luohu-lab",schoolName:"罗湖实验学校",classIds:["c1","c-tianji"],teachingAssignments:[{classId:"c1",subjects:["数学"]},{classId:"c-tianji",subjects:["语文"]}],homeroomClassIds:[],subject:"数学"},{id:"head-01",account:"13800000001",password:"12345678",name:"李老师",role:"class-teacher",roleLabel:"班主任",schoolId:"luohu-lab",schoolName:"罗湖实验学校",classIds:["c1"],teachingAssignments:[{classId:"c1",subjects:["语文"]}],homeroomClassIds:["c1"],subject:"语文"},{id:"school-admin-01",account:"admin@luohu.edu",phone:"13800000002",password:"12345678",name:"学校管理员",role:"school-admin",roleLabel:"学校管理员",schoolId:"luohu-lab",schoolName:"罗湖实验学校",classIds:["c1","c2","c3","c-tianji"],teachingAssignments:[{classId:"c1",subjects:["数学"]},{classId:"c2",subjects:["语文","英语"]},{classId:"c3",subjects:["物理"]}],homeroomClassIds:["c2"]},{id:"legacy-demo",account:"demo@turing.com",password:"12345678",name:"李老师",role:"class-teacher",roleLabel:"班主任",schoolId:"luohu-lab",schoolName:"罗湖实验学校",classIds:["c1"],teachingAssignments:[{classId:"c1",subjects:["语文"]}],homeroomClassIds:["c1"],subject:"语文"}],Ke=[{id:"c1",name:"七年级(2)班",grade:7,alertCount:3},{id:"c2",name:"七年级(4)班",grade:7,alertCount:0},{id:"c3",name:"八年级(1)班",grade:8,alertCount:12}],me=window.schoolDemoRoster,V=me.getDemoStudent(me.GUARDIAN_STUDENT_ID);if(!V)throw Error("演示学生名册不可用，请刷新重试。");const ne={id:V.id,name:V.name,schoolId:"luohu-lab",role:"student"},xe={id:"guardian-demo-001",name:V.name+"家长",schoolId:"luohu-lab",role:"parent"},Fe=$e.filter(t=>t.id!=="legacy-demo"&&t.teachingAssignments.some(u=>u.classId===V.classId)).map(t=>({id:t.id,name:t.name,schoolId:t.schoolId,role:"teacher"})),ce=Fe.flatMap(t=>[{id:"host-teaching:"+t.id,schoolId:t.schoolId,members:[t,ne],active:!0,label:V.className+" · 师生"},{id:"host-guardian:"+t.id,schoolId:t.schoolId,members:[t,xe],active:!0,label:V.name+"家长 · 师家"}]);ce.push({id:"host-family",schoolId:ne.schoolId,members:[ne,xe],active:!0,label:"家人 · 生家"});const Ue=Le({storage:localStorage,relations:()=>ce,student:ne}),He=De({relations:()=>ce,storage:localStorage,allowReference:(t,u,f)=>u.members.every(b=>{var q,j,C;try{const d=Ue.reference(b,f.id);return f.kind===d.kind&&f.title===d.title&&((q=f.resource)==null?void 0:q.resourceId)===((j=d.resource)==null?void 0:j.resourceId)&&((C=f.resource)==null?void 0:C.version)===1&&!f.evidence}catch{return!1}})});export{$e as D,We as L,Ke as P,ze as T,ne as a,Fe as b,Ue as c,xe as d,He as h};
