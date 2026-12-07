var KEY="schoolDiary1",DN=["Пн","Вт","Ср","Чт","Пт","Сб"],DF=["Понедельник","Вторник","Среда","Четверг","Пятница","Суббота"];
var $=function(i){return document.getElementById(i)};
function demo(){return{sch:{0:[["Математика","214","08:30","09:15"],["Русский язык","108","09:25","10:10"],["Физика","305","10:30","11:15"]],1:[["История","201","08:30","09:15"],["Английский","112","09:25","10:10"]],2:[["Биология","310","08:30","09:15"],["Математика","214","09:25","10:10"]],3:[["Литература","108","08:30","09:15"],["Физкультура","Зал","09:25","10:10"]],4:[["Химия","306","08:30","09:15"],["География","203","09:25","10:10"]],5:[]},
gr:[["Математика",5,"2026-11-20"],["Математика",4,"2026-11-27"],["Русский язык",4,"2026-11-25"],["Физика",5,"2026-12-01"],["История",3,"2026-11-30"]],ex:[],at:[],rem:10}}
var S;try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){S=null}
if(!S||!S.sch)S=demo();
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
var today=new Date(),dayIdx=(today.getDay()+6)%7;if(dayIdx>5)dayIdx=0;var cur=dayIdx;
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function subjects(){var m={};for(var d in S.sch)S.sch[d].forEach(function(l){m[l[0]]=1});S.gr.forEach(function(g){m[g[0]]=1});return Object.keys(m).sort()}
function fillSel(){["gs","es","as","cs"].forEach(function(id){var v=$(id).value;$(id).innerHTML=subjects().map(function(s){return"<option>"+esc(s)+"</option>"}).join("");if(v)$(id).value=v})}
function mins(t){var p=t.split(":");return+p[0]*60+ +p[1]}
function iso(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function fmt(s){var p=s.split("-");return p[2]+"."+p[1]+"."+p[0]}
function gc(v){return"g"+Math.round(v)}
function avgOf(a){return a.length?a.reduce(function(x,y){return x+y},0)/a.length:0}
function bySub(){var m={};S.gr.forEach(function(g,i){(m[g[0]]=m[g[0]]||[]).push({v:g[1],d:g[2],i:i})});return m}

function rSch(){
 $("days").innerHTML=DN.map(function(n,i){return'<button data-d="'+i+'" class="'+(i==cur?"on":"")+'">'+n+"</button>"}).join("");
 $("dtitle").textContent=DF[cur];
 var L=(S.sch[cur]||[]).map(function(l,i){return[l,i]}).sort(function(a,b){return mins(a[0][2])-mins(b[0][2])});
 $("lessons").innerHTML=L.length?L.map(function(p){var l=p[0];return'<div class="les"><div class="tm">'+l[2]+"<br><small style=\"color:var(--mu);font-weight:400\">"+l[3]+'</small></div><div class="nm">'+esc(l[0])+"<small>Кабинет: "+esc(l[1]||"–")+'</small></div><button class="x" data-del="'+p[1]+'" aria-label="Удалить">✕</button></div>'}).join(""):'<div class="empty">В этот день уроков нет 🎉</div>';
 $("rem").value=S.rem
}
function rGr(){
 var m=bySub(),names=Object.keys(m).sort(),avgs=names.map(function(n){return avgOf(m[n].map(function(x){return x.v}))});
 $("avg").textContent=names.length?avgOf(avgs).toFixed(2):"–";$("cnt").textContent=S.gr.length;
 var bi=-1;avgs.forEach(function(a,i){if(bi<0||a>avgs[bi])bi=i});$("best").textContent=bi<0?"–":names[bi].slice(0,9);
 $("grades").innerHTML=names.length?names.map(function(n,i){var a=avgs[i],col=a>=4.5?"var(--ok)":a>=3.5?"#65a30d":a>=2.5?"var(--warn)":"var(--bad)";
  return'<div class="card"><div class="sj"><h3 style="margin:0">'+esc(n)+'</h3><span class="pill" style="background:'+col+'">'+a.toFixed(2)+'</span></div><div class="bar"><i style="width:'+(a/5*100)+"%;background:"+col+'"></i></div>'+m[n].map(function(x){return'<span class="chip '+gc(x.v)+'" title="'+fmt(x.d)+'">'+x.v+"</span>"}).join("")+'<button class="x" data-undo="'+n.replace(/"/g,"&quot;")+'" title="Удалить последнюю">↶</button></div>'}).join(""):'<div class="empty">Пока нет оценок</div>'
}
function rEx(){
 var E=S.ex.map(function(e,i){return{e:e,i:i}}).sort(function(a,b){return a.e[1]<b.e[1]?-1:1});
 $("exams").innerHTML=E.length?E.map(function(o){var e=o.e,d=Math.ceil((new Date(e[1]+"T00:00:00")-new Date(iso(new Date())+"T00:00:00"))/864e5);
  var t=d<0?"прошёл":d==0?"сегодня!":d==1?"завтра":"через "+d+" дн.",c=d<0?"var(--mu)":d<=3?"var(--bad)":d<=7?"var(--warn)":"var(--ok)";
  return'<div class="card sj"><div><h3 style="margin:0">'+esc(e[0])+'</h3><small style="color:var(--mu)">'+fmt(e[1])+(e[2]?" · "+esc(e[2]):"")+'</small></div><span><span class="pill" style="background:'+c+'">'+t+'</span><button class="x" data-dex="'+o.i+'">✕</button></span></div>'}).join(""):'<div class="empty">Экзаменов нет. Добавь первый 📝</div>'
}
function rAt(){
 var n=S.at.length,p=S.at.filter(function(x){return x[2]=="p"}).length,l=S.at.filter(function(x){return x[2]=="l"}).length,a=S.at.filter(function(x){return x[2]=="a"}).length;
 $("apc").textContent=n?Math.round((p+l)/n*100)+"%":"–";$("aab").textContent=a;$("alt").textContent=l;
 var nm={p:"Был",l:"Опоздал",a:"Пропустил"},cl={p:"var(--ok)",l:"var(--warn)",a:"var(--bad)"};
 var A=S.at.map(function(x,i){return{x:x,i:i}}).sort(function(a,b){return a.x[1]<b.x[1]?1:-1}).slice(0,30);
 $("alog").innerHTML=A.length?A.map(function(o){return'<div class="les"><div class="tm" style="min-width:84px">'+fmt(o.x[1])+'</div><div class="nm">'+esc(o.x[0])+'</div><span class="pill" style="background:'+cl[o.x[2]]+'">'+nm[o.x[2]]+'</span><button class="x" data-dat="'+o.i+'">✕</button></div>'}).join(""):'<div class="empty">Записей пока нет</div>'
}
function all(){fillSel();rSch();rGr();rEx();rAt();tick()}

function tick(){
 var d=new Date(),di=(d.getDay()+6)%7,nm=d.getHours()*60+d.getMinutes();
 $("date").textContent=d.toLocaleDateString("ru-RU",{weekday:"long",day:"numeric",month:"long"});
 var L=(di<6?S.sch[di]||[]:[]).slice().sort(function(a,b){return mins(a[2])-mins(b[2])}),h="";
 var run=L.filter(function(l){return nm>=mins(l[2])&&nm<mins(l[3])})[0],nx=L.filter(function(l){return mins(l[2])>nm})[0];
 if(run)h="Сейчас: <b>"+esc(run[0])+"</b> до "+run[3]+" (каб. "+esc(run[1]||"–")+")";
 else if(nx){var w=mins(nx[2])-nm;h="Дальше: <b>"+esc(nx[0])+"</b> в "+nx[2]+" — через "+(w>=60?Math.floor(w/60)+" ч ":"")+w%60+" мин";
  if(S.rem>0&&w<=S.rem&&w>0){var k=nx[0]+nx[2]+iso(d);if(window._lk!==k){window._lk=k;toast("🔔 Через "+w+" мин урок: "+nx[0]+", каб. "+(nx[1]||"–"))}}}
 else h=di<6?"На сегодня уроки закончились 🌙":"Сегодня выходной ☀️";
 $("now").innerHTML=h
}
function toast(t){$("toast").innerHTML='<div class="toast"><span>'+esc(t)+'</span><button id="tx" aria-label="Закрыть">✕</button></div>';$("tx").onclick=function(){$("toast").innerHTML=""}}

$("nav").onclick=function(e){var b=e.target.closest("button");if(!b)return;["sch","gr","ex","at","hp"].forEach(function(p){$("p-"+p).classList.toggle("hid",p!=b.dataset.p)});[].forEach.call($("nav").children,function(x){x.classList.toggle("on",x==b)});window.scrollTo(0,0)};
$("days").onclick=function(e){var b=e.target.closest("button");if(b){cur=+b.dataset.d;rSch()}};
$("lessons").onclick=function(e){var b=e.target.closest("[data-del]");if(b){S.sch[cur].splice(+b.dataset.del,1);save();all()}};
$("addL").onclick=function(){var s=$("ls").value.trim();if(!s){$("ls").focus();return}(S.sch[cur]=S.sch[cur]||[]).push([s,$("lr").value.trim(),$("lt").value,$("le").value]);$("ls").value="";$("lr").value="";save();all()};
$("rem").onchange=function(){S.rem=+$("rem").value;window._lk=null;save();tick()};
$("addG").onclick=function(){if(!$("gs").value)return;S.gr.push([$("gs").value,+$("gv").value,iso(new Date())]);save();all()};
$("grades").onclick=function(e){var b=e.target.closest("[data-undo]");if(!b)return;var n=b.dataset.undo;for(var i=S.gr.length-1;i>=0;i--)if(S.gr[i][0]==n){S.gr.splice(i,1);break}save();all()};
$("addE").onclick=function(){if(!$("es").value||!$("ed").value){$("ed").focus();return}S.ex.push([$("es").value,$("ed").value,$("en").value.trim()]);$("en").value="";save();all()};
$("exams").onclick=function(e){var b=e.target.closest("[data-dex]");if(b){S.ex.splice(+b.dataset.dex,1);save();all()}};
$("addA").onclick=function(){if(!$("as").value)return;S.at.push([$("as").value,$("ad").value||iso(new Date()),$("av").value]);save();all()};
$("alog").onclick=function(e){var b=e.target.closest("[data-dat]");if(b){S.at.splice(+b.dataset.dat,1);save();all()}};
$("calc").onclick=function(){var s=$("cs").value,t=parseFloat($("ct").value),n=parseInt($("cn").value),r=$("cres");r.classList.remove("hid");
 if(!s||isNaN(t)||isNaN(n)||n<1||t<2||t>5){r.textContent="Заполни предмет, цель (от 2 до 5) и число оценок.";return}
 var a=(bySub()[s]||[]).map(function(x){return x.v}),sum=a.reduce(function(x,y){return x+y},0),need=(t*(a.length+n)-sum)/n;
 r.textContent=need>5?"Увы, цель "+t+" недостижима за "+n+" оценок: нужно больше оценок.":need<=2?"Цель уже почти у тебя в кармане! Достаточно и двоек, но лучше не рисковать 😉":"Нужно получать в среднем "+need.toFixed(2)+" за каждую из следующих "+n+" оценок (например, "+Math.ceil(need)+")."};
$("reset").onclick=function(){$("rq").classList.remove("hid")};
$("ryes").onclick=function(){S=demo();S.sch={0:[],1:[],2:[],3:[],4:[],5:[]};S.gr=[];save();$("rq").classList.add("hid");all()};
$("theme").onclick=function(){var r=document.documentElement,d=r.dataset.theme?r.dataset.theme=="dark":matchMedia("(prefers-color-scheme:dark)").matches;r.dataset.theme=d?"light":"dark"};
$("ad").value=iso(new Date());
all();setInterval(tick,30000);
