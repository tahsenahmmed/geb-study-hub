(() => {
const KEY="gebHubV2";
const getState=()=>{try{return JSON.parse(localStorage.getItem(KEY)||"{}")}catch{return {}}};
const putState=s=>{try{localStorage.setItem(KEY,JSON.stringify(s));if(typeof state!=="undefined")Object.assign(state,s);return true}catch(err){alert("Unable to save progress. Check available browser storage and try again.");return false}};
const localDateKey=(date=new Date())=>{const y=date.getFullYear(),m=String(date.getMonth()+1).padStart(2,"0"),d=String(date.getDate()).padStart(2,"0");return `${y}-${m}-${d}`};
const $=s=>document.querySelector(s);
const make=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
const links=[["home","Dashboard","index.html"],["courses","Courses","courses.html"],["notes","Notes","notes.html"],["flashcards","Cards","flashcards.html"],["quiz","Quiz","quiz.html"],["planner","Planner","planner.html"]];
const initTheme=()=>{
 const s=getState(),saved=s.theme;
 const system=matchMedia("(prefers-color-scheme: dark)");
 document.documentElement.dataset.theme=saved||(system.matches?"dark":"light");
 const b=$("#themeBtn");
 if(b){b.setAttribute("aria-label","Toggle color theme");b.title="Toggle color theme";b.onclick=()=>{const next=document.documentElement.dataset.theme==="dark"?"light":"dark";document.documentElement.dataset.theme=next;const x=getState();x.theme=next;putState(x)}}
 if(!saved)system.addEventListener?.("change",e=>{if(!getState().theme)document.documentElement.dataset.theme=e.matches?"dark":"light"});
};
const addNavigation=()=>{
 const nav=make("nav","mobile-tabs");nav.setAttribute("aria-label","Primary navigation");
 links.forEach(([id,label,url])=>{const a=make("a",document.body.dataset.page===id?"active":"",label);a.href=url;a.setAttribute("aria-label",label);nav.append(a)});
 document.body.append(nav);
 const tools=make("div","global-tools");
 const search=make("button","tool-button","⌕ Search");search.type="button";search.onclick=openSearch;
 const exp=make("button","tool-button","Backup");exp.type="button";exp.onclick=exportData;
 tools.append(search,exp);
 const header=$(".topbar");if(header)header.append(tools);
};
function exportData(){
 const data={app:"GEB Study Hub",format:1,exportedAt:new Date().toISOString(),storage:{}};
 for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);data.storage[k]=localStorage.getItem(k)}
 const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});
 const url=URL.createObjectURL(blob),a=make("a");a.href=url;a.download="geb-study-hub-backup-"+localDateKey()+".json";a.click();URL.revokeObjectURL(url);
}
function importData(file){
 const reader=new FileReader();reader.onload=()=>{try{const data=JSON.parse(reader.result);if(!data||data.app!=="GEB Study Hub"||data.format!==1||!data.storage||typeof data.storage!=="object"||Array.isArray(data.storage))throw Error("Invalid backup");const raw=data.storage[KEY];if(typeof raw!=="string")throw Error("Missing app state");const parsed=JSON.parse(raw);if(!parsed||typeof parsed!=="object"||Array.isArray(parsed))throw Error("Invalid app state");if(!confirm("Restore this GEB Study Hub backup? Current progress on this device will be replaced."))return;localStorage.setItem(KEY,JSON.stringify(parsed));alert("Backup restored. The page will reload.");location.reload()}catch(e){alert("That file is not a valid GEB Study Hub backup. No data was changed.")}};reader.readAsText(file)
}
function addBackup(){
 const input=make("input");input.type="file";input.accept=".json,application/json";input.hidden=true;input.onchange=()=>{if(input.files[0])importData(input.files[0])};document.body.append(input);
 const b=make("button","tool-button","Import");b.onclick=()=>input.click();$(".global-tools")?.append(b);
}
function openSearch(){
 let modal=$("#searchModal");if(!modal){modal=make("div","search-modal");modal.id="searchModal";modal.innerHTML='<div class="search-dialog" role="dialog" aria-modal="true" aria-label="Search study hub"><div class="search-top"><input id="globalSearchInput" type="search" placeholder="Search courses, notes, flashcards…" autocomplete="off"><button id="closeSearch" class="iconbtn" aria-label="Close search">×</button></div><div id="globalSearchResults" class="search-results"></div><p class="muted search-hint">Press Ctrl + K or Esc to close</p></div>';document.body.append(modal);
 const inp=$("#globalSearchInput");inp.oninput=()=>renderSearch(inp.value);$("#closeSearch").onclick=()=>modal.classList.remove("open");modal.onclick=e=>{if(e.target===modal)modal.classList.remove("open")};}
 modal.classList.add("open");$("#globalSearchInput").value="";renderSearch("");$("#globalSearchInput").focus();
}
function renderSearch(q){
 const out=$("#globalSearchResults");if(!out)return;out.textContent="";
 const term=q.trim().toLowerCase();if(!term){out.append(make("p","muted","Start typing to search your learning library."));return}
 const items=[];
 DATA.forEach(d=>{
  if((d.name+" "+d.desc+" "+d.topics.join(" ")).toLowerCase().includes(term))items.push({type:"Course",title:d.name,detail:d.desc,url:"courses.html#"+d.id});
  d.notes.forEach(([h,b])=>{if((h+" "+b+" "+d.name).toLowerCase().includes(term))items.push({type:"Note",title:h,detail:d.name+" · "+b,url:"notes.html"})});
  d.cards.forEach(([f,b])=>{if((f+" "+b+" "+d.name).toLowerCase().includes(term))items.push({type:"Flashcard",title:f,detail:d.name+" · "+b,url:"flashcards.html"})});
 });
 items.slice(0,18).forEach(it=>{const a=make("a","search-result");a.href=it.url;a.append(make("span","search-type",it.type),make("strong","",it.title),make("small","muted",it.detail));out.append(a)});
 if(!items.length)out.append(make("p","empty","No matching courses, notes, or flashcards."));
}
function streakCount(s){
 const days=Array.isArray(s.studyDays)?s.studyDays:[];const set=new Set(days);
 let n=0,d=new Date();d.setHours(0,0,0,0);
 while(set.has(d.toISOString().slice(0,10))){n++;d.setDate(d.getDate()-1)}
 return n;
}
function dueCount(s){
 const reviews=s.cardReviews||{},today=localDateKey();
 return allCards.filter(c=>!reviews[c.q]||!reviews[c.q].due||reviews[c.q].due<=today).length;
}
function markStudyDay(s){s.studyDays=s.studyDays||[];const today=localDateKey();if(!s.studyDays.includes(today))s.studyDays.push(today)}
function dashboard(){
 if(document.body.dataset.page!=="home")return;
 const s=getState(),total=DATA.reduce((n,d)=>n+d.topics.length,0),done=DATA.reduce((n,d)=>n+(s.done?.[d.id]||[]).filter(Boolean).length,0);
 const percent=total?Math.round(done/total*100):0,mastered=(s.mastered||[]).length,quiz=s.quizResults||[],quizCorrect=quiz.reduce((n,x)=>n+(Number(x.score)||0),0),quizQuestions=quiz.reduce((n,x)=>n+(Number(x.total)||0),0),accuracy=quizQuestions?Math.round(quizCorrect/quizQuestions*100):null,due=dueCount(s),streak=streakCount(s);
 const host=$("#homeStats");if(host){host.textContent="";[[percent+"%","Overall progress"],[due+"","Due flashcards"],[accuracy===null?"—":accuracy+"%","Quiz accuracy"],[streak+" days","Study streak"]].forEach(([v,l])=>{const c=make("article","card stat-card");c.append(make("div","stat",v),make("div","label",l));host.append(c)})}
 const hero=$(".dashboard-hero");if(hero&& (done>0||mastered>0||quiz.length>0)){hero.classList.add("compact-returning");const h=hero.querySelector("h1");if(h)h.innerHTML='Welcome back. <span style="color:var(--olive)">Keep going.</span>';const p=hero.querySelector("p");if(p)p.textContent="Your next step is ready. Continue a topic, clear today's reviews, or test your recall."}
 const actions=$("#homeActions");if(actions&&done===0&&mastered===0&&quiz.length===0){actions.textContent="";const c=make("article","card action-card");c.append(make("div","eyebrow","First session"),make("h3","","Start your first topic"),make("p","muted","Choose a course and mark topics as you work through them. Your progress stays on this device."));const a=make("a","btn primary","Explore courses →");a.href="courses.html";c.append(a);const q=make("a","btn","Try a 5-question sample quiz →");q.href="quiz.html?sample=5";c.append(q);actions.append(c)}
 const courses=$("#homeCourses");if(courses&&done===0){courses.textContent="";const c=make("article","card empty-state");c.append(make("h3","","Your subject progress will appear here"),make("p","muted","Complete your first topic to see progress bars and identify subjects that need attention."));const a=make("a","btn primary","Start a topic →");a.href="courses.html";c.append(a);courses.prepend(c)}
 installAttentionFilter();
 const dueBadge=make("span","due-badge",String(due));dueBadge.setAttribute("aria-label",due+" flashcards due");document.querySelectorAll('.mobile-tabs a[href="flashcards.html"], .topbar .nav a[href="flashcards.html"]').forEach(a=>{if(!a.querySelector(".due-badge"))a.append(dueBadge.cloneNode(true))});
}

function installAttentionFilter(){
 const filters=$("#courseFilters"),grid=$("#homeCourses");if(!filters||!grid)return;
 filters.querySelectorAll("button").forEach(old=>{
  const b=old.cloneNode(true);old.replaceWith(b);
  b.addEventListener("click",()=>{
   filters.querySelectorAll("button").forEach(x=>x.classList.toggle("active",x===b));
   const s=getState(),mode=b.dataset.filter;grid.textContent="";
   const results=s.quizResults||[];
   const visible=DATA.filter(d=>{
    const completed=(s.done?.[d.id]||[]).filter(Boolean).length;
    const attempts=results.filter(x=>x.subject===d.id);
    const avg=attempts.length?attempts.reduce((n,x)=>n+x.pct,0)/attempts.length:null;
    return mode==="all"||(mode==="complete"&&completed===d.topics.length)||(mode==="attention"&&(completed<d.topics.length||(avg!==null&&avg<60)));
   });
   visible.forEach(d=>{
    const completed=(s.done?.[d.id]||[]).filter(Boolean).length,pct=Math.round(completed/d.topics.length*100);
    const attempts=results.filter(x=>x.subject===d.id),avg=attempts.length?Math.round(attempts.reduce((n,x)=>n+x.pct,0)/attempts.length):null;
    const card=make("article","card course-progress-card"),head=make("div","course-card-head");
    head.append(make("span","course-icon",d.icon),make("span","tag",pct+"% complete"));card.append(head,make("h3","",d.name),make("p","muted",completed+" of "+d.topics.length+" topics complete"+(avg===null?"":" · Quiz average "+avg+"%")));
    const bar=make("div","progress"),fill=make("i");fill.style.width=pct+"%";bar.append(fill);card.append(bar);
    const row=make("div","row");const n=make("a","text-link","Review notes →");n.href="notes.html";const fc=make("a","text-link","Review flashcards →");fc.href="flashcards.html";row.append(n,fc);card.append(row);grid.append(card);
   });
   if(!visible.length)grid.append(make("div","empty","No subjects match this filter."));
  });
 });
}

function addReviewControls(){
 if(document.body.dataset.page!=="flashcards")return;
 const area=$("#markMastered")?.closest(".row");if(!area||$("#reviewControls"))return;
 const wrap=make("div","review-controls");wrap.id="reviewControls";wrap.append(make("p","muted","How well did you recall this? Rate after revealing the answer."));
 [["Again",0],["Hard",1],["Good",2],["Easy",3]].forEach(([label,r])=>{const b=make("button","btn review-rate",label);b.onclick=()=>rateCard(r);wrap.append(b)});
 area.insertAdjacentElement("afterend",wrap);updateDueLabels();
}
function rateCard(r){
 const box=$("#flashcard"),question=box?.querySelector(".question")?.textContent;if(!question)return;
 const s=getState();s.cardReviews=s.cardReviews||{};const old=s.cardReviews[question]||{interval:0};
 const days=[0,1,3,7][r];const next=r===0?0:(r===1?Math.max(1,Math.round((old.interval||1)*1.2)):r===2?Math.max(3,Math.round((old.interval||1)*2.5)):Math.max(7,Math.round((old.interval||1)*4)));
 const due=new Date();due.setDate(due.getDate()+ (r===0?0:next));
 s.cardReviews[question]={interval:next,due:localDateKey(due),lastReviewed:new Date().toISOString(),rating:["Again","Hard","Good","Easy"][r]};if(r===3){s.mastered=s.mastered||[];if(!s.mastered.includes(question))s.mastered.push(question)}else if(r===0){s.mastered=(s.mastered||[]).filter(q=>q!==question)}
 markStudyDay(s);putState(s);updateDueLabels();dashboard();alert(r===0?"Card scheduled to review again today.":"Next review in "+next+" day"+(next===1?"":"s")+".");
}
function updateDueLabels(){const s=getState(),n=dueCount(s);const elx=$("#masteredCount");if(elx)elx.textContent=(s.mastered||[]).length+" mastered · "+n+" due today";document.querySelectorAll('.mobile-tabs a[href="flashcards.html"], .topbar .nav a[href="flashcards.html"]').forEach(nav=>{if(!nav.querySelector(".due-badge"))nav.append(make("span","due-badge",String(n)));else nav.querySelector(".due-badge").textContent=String(n)})}
function trackQuiz(){
 if(document.body.dataset.page!=="quiz")return;
 const next=$("#quizNext");if(!next)return;
 next.addEventListener("click",()=>{setTimeout(()=>{const result=$("#quizResult");if(result&&!result.classList.contains("hide")){const m=$("#finalScore").textContent.match(/(\d+)\s*\/\s*(\d+)/);if(m){const s=getState();s.quizResults=s.quizResults||[];s.quizResults.push({score:+m[1],total:+m[2],pct:Math.round(+m[1]/+m[2]*100),subject:$("#quizSubject").value,date:new Date().toISOString()});markStudyDay(s);putState(s)}}},0)});
}
function installPwa(){
 if("serviceWorker" in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
}
function addKeyboard(){
 document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();openSearch()}if(e.key==="Escape")$("#searchModal")?.classList.remove("open")});
}
function run(){initTheme();addNavigation();addBackup();addKeyboard();dashboard();addReviewControls();trackQuiz();installPwa();if(!document.querySelector(".search-modal")){} }
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",run);else run();
})();