const {useState,useEffect,useRef}=React;
const html=htm.bind(React.createElement);

/* ---------- helpers ---------- */
const rnd=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
const pick=a=>a[rnd(0,a.length-1)];
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
const CATS={mixed:'Mixed',add:'Addition',sub:'Subtraction',mul:'Multiplication',div:'Division',tables:'Tables',mental:'Mental Maths',pct:'Percentage',frac:'Fractions',nseries:'Number Series',g_reasoning:'Reasoning Mix',g_gk:'GK Mix',g_english:'English Mix'};
const DIFFS={easy:'Easy',medium:'Medium',hard:'Hard'};
const DEF={players:2,duration:2,rounds:3,diff:'easy',cat:'mixed',blue:'Team Blue',red:'Team Red',sound:true,mode:'turn',limit:5,opp:'friend',robot:'medium'};
const STEP=100/7, BLUE='#2563eb', RED='#e11d48';

/* ---------- question engine ---------- */
function mental(d){
  const E=d==='easy',M=d==='medium';
  const g=E?[
    ()=>{const x=rnd(2,9),y=rnd(2,9),z=rnd(2,9);return[`${x} + ${y} + ${z}`,x+y+z]},
    ()=>{const n=rnd(5,50);return[`Double ${n}`,n*2]},
    ()=>{const n=rnd(2,25)*2;return[`Half of ${n}`,n/2]}
  ]:M?[
    ()=>{const x=rnd(3,12),y=rnd(3,9),z=rnd(1,20);return[`${x} × ${y} − ${z}`,x*y-z]},
    ()=>{const x=rnd(20,90),y=rnd(10,40),z=rnd(5,30);return[`${x} + ${y} − ${z}`,x+y-z]},
    ()=>{const x=rnd(2,12);return[`${x}²`,x*x]},
    ()=>{const n=rnd(10,100)*2;return[`Half of ${n}`,n/2]}
  ]:[
    ()=>{const x=rnd(10,50),y=rnd(10,50),z=rnd(2,9);return[`(${x} + ${y}) × ${z}`,(x+y)*z]},
    ()=>{const x=rnd(11,25);return[`${x}²`,x*x]},
    ()=>{const x=rnd(3,12),y=rnd(3,12),z=rnd(3,12),w=rnd(3,12);return[`${x} × ${y} + ${z} × ${w}`,x*y+z*w]},
    ()=>{const k=rnd(2,20);return[`15% of ${k*20}`,k*3]}
  ];
  return pick(g)();
}
function makeQuestion(cat,d){
  if(cat==='mixed')cat=pick(['add','sub','mul','div','tables','mental']);
  const E=d==='easy',M=d==='medium';let q,ans;
  if(cat==='add'){const[lo,hi]=E?[1,20]:M?[10,99]:[100,999];const x=rnd(lo,hi),y=rnd(lo,hi);q=`${x} + ${y}`;ans=x+y}
  else if(cat==='sub'){const[lo,hi]=E?[1,20]:M?[10,99]:[100,999];const x=rnd(lo,hi),y=rnd(lo,x);q=`${x} − ${y}`;ans=x-y}
  else if(cat==='mul'){const[a,b,c,e]=E?[2,9,2,9]:M?[6,15,3,12]:[12,35,6,19];const x=rnd(a,b),y=rnd(c,e);q=`${x} × ${y}`;ans=x*y}
  else if(cat==='div'){const[a,b,c,e]=E?[2,9,2,9]:M?[3,12,5,20]:[6,25,10,40];const y=rnd(a,b),z=rnd(c,e);q=`${y*z} ÷ ${y}`;ans=z}
  else if(cat==='tables'){const[a,b,c,e]=E?[2,5,1,10]:M?[2,12,1,12]:[11,20,6,20];const x=rnd(a,b),y=rnd(c,e);q=`${x} × ${y}`;ans=x*y}
  else{[q,ans]=mental(d)}
  const o=new Set([ans]);let g=0;const t=Math.max(1,Math.round(ans*.1));
  while(o.size<4&&g++<60){const v=ans+pick([1,2,3,5,10,-1,-2,-3,-5,-10,t,-t]);if(v>=0)o.add(v)}
  while(o.size<4)o.add(ans+o.size+10);
  return{q,ans,opts:shuffle([...o])};
}

/* ---------- sound ---------- */
let AC;
function sfx(k){
  if(!window.__snd)return;
  try{
    AC=AC||new(window.AudioContext||window.webkitAudioContext)();
    const seq={ok:[[660,0,.1],[880,.1,.18]],bad:[[190,0,.28]],round:[[523,0,.15],[659,.15,.15],[784,.3,.3]],win:[[523,0,.15],[659,.15,.15],[784,.3,.15],[1047,.45,.5]]}[k];
    seq.forEach(([f,s,d])=>{const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime+s;
      o.type=k==='bad'?'sawtooth':'triangle';o.frequency.value=f;g.gain.setValueAtTime(.14,n);
      g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g);g.connect(AC.destination);o.start(n);o.stop(n+d+.02)});
  }catch(e){}
}

const correctAudio=new Audio('correct.mp3');correctAudio.preload='auto';
function playCorrect(){
  if(!window.__snd)return;
  try{correctAudio.currentTime=0;const p=correctAudio.play();if(p&&p.catch)p.catch(()=>sfx('ok'))}catch(e){sfx('ok')}
}

/* ---------- small UI parts ---------- */
const Chips=({v,opts,on,lab})=>html`<div className="flex flex-wrap gap-2">${opts.map(o=>html`
  <button key=${o} onClick=${()=>on(o)} className=${'px-5 py-2 rounded-full font-bold text-lg min-w-[56px] '+(v===o?'btn-gold scale-105':'btn-glass')}>${lab?lab(o):o}</button>`)}</div>`;
const Field=({label,children})=>html`<div className="mb-5"><div className="mb-2 text-lg text-violet-200">${label}</div>${children}</div>`;
const Brand=()=>html`<div className="text-center text-sm text-violet-200 py-4">Developed by <b className="text-yellow-300">APEX DIGITAL SOLUTIONS</b></div>`;
const Btn=({c='btn-gold',...p})=>html`<button ...${p} className=${'rounded-full px-7 py-3 sm:px-9 sm:py-4 text-xl sm:text-2xl font-bold '+c+' '+(p.className||'')}/>`;

function Char({c,x,flip,pull,d,h=34,b=10,L='B'}){
  return html`<div className="absolute" style=${{left:x+'%',bottom:b+'%',height:h+'%',aspectRatio:'60/100',transform:'translateX(-50%) '+(flip?'scaleX(-1)':'')}}>
    <svg viewBox="0 0 60 100" className=${'w-full h-full '+(pull?'pull':'bob')} style=${{animationDelay:d+'s'}}>
      <path d="M24 64L18 92M36 64L44 92" stroke="#334155" strokeWidth="9" strokeLinecap="round"/>
      <ellipse cx="17" cy="95" rx="9" ry="4" fill="#111827"/><ellipse cx="45" cy="95" rx="9" ry="4" fill="#111827"/>
      <rect x="16" y="30" width="28" height="36" rx="10" fill=${c}/><text x="30" y="55" textAnchor="middle" fontSize="18" fontWeight="700" fill="#fff" transform=${flip?'translate(60,0) scale(-1,1)':''}>${L}</text>
      <path d="M38 40L62 48" stroke="#fcd9b0" strokeWidth="8" strokeLinecap="round"/>
      <circle cx="30" cy="17" r="15" fill="#fcd9b0"/>
      <path d="M14 15a16 15 0 0132 0q-8-7-16-3q-8-4-16 3z" fill="#5b3a29"/><rect x="14" y="11" width="32" height="5" rx="2.5" fill=${c}/>
      <circle cx="36" cy="19" r="3.4" fill="#fff"/><circle cx="37" cy="19" r="2" fill="#111"/><path d="M33 24q4 4 9 0" stroke="#111" fill="none" strokeWidth="2" strokeLinecap="round"/>
    </svg></div>`;
}

function Scene({rope,players,pull,msg}){
  const n=Math.min(players,3), bx=[24,33,42].slice(0,n), rx=[76,67,58].slice(0,n);
  return html`<div className="relative w-full overflow-hidden rounded-3xl border-4 border-white/70 shadow-2xl" style=${{aspectRatio:'2/1',background:'linear-gradient(#60a5fa,#c4b5fd 55%,#fdba74)'}}>
    <div className="absolute left-0 top-0 h-full w-1/4" style=${{background:'linear-gradient(90deg,rgba(37,99,235,.55),rgba(37,99,235,.1))'}}><span className="absolute top-2 left-3 text-xs sm:text-sm font-bold text-white">BLUE ZONE</span></div>
    <div className="absolute right-0 top-0 h-full w-1/4" style=${{background:'linear-gradient(270deg,rgba(225,29,72,.55),rgba(225,29,72,.1))'}}><span className="absolute top-2 right-3 text-xs sm:text-sm font-bold text-white">RED ZONE</span></div>
    <div className="absolute left-1/2 top-0 h-full border-l-2 border-dashed border-white/60"></div>
    <div className="absolute bottom-0 left-0 w-full h-[16%]" style=${{background:'linear-gradient(#4ade80,#16a34a)'}}></div>
    <div className="absolute inset-0" style=${{transform:`translateX(${rope*.25}%)`,transition:'transform .55s cubic-bezier(.34,1.4,.5,1)'}}>
      <div className="absolute rope rounded-full" style=${{left:'6%',right:'6%',bottom:'27%',height:'2.2%',minHeight:6}}></div>
      <div className="absolute" style=${{left:'50%',bottom:'27%',transform:'translateX(-50%)'}}>
        <div className="w-1 h-10 sm:h-14 bg-slate-700 mx-auto"></div>
        <div className="absolute top-0 left-1 w-6 sm:w-9 h-4 sm:h-6 bg-yellow-300" style=${{clipPath:'polygon(0 0,100% 50%,0 100%)'}}></div>
      </div>
      ${bx.map((x,i)=>html`<${Char} key=${'b'+i} c=${BLUE} L="B" x=${x} pull=${pull.b} d=${i*.15}/>`)}
      ${rx.map((x,i)=>html`<${Char} key=${'r'+i} c=${RED} L="R" x=${x} flip=${true} pull=${pull.r} d=${i*.15}/>`)}
    </div>
    ${msg&&html`<div className="absolute inset-0 grid place-items-center bg-black/50"><div className="popin text-center text-2xl sm:text-4xl font-bold px-4">${msg}</div></div>`}
  </div>`;
}

function Panel({name,col,q,fb,onAns,player,ok,disabled,go,tl,lim,hide,bot}){
  return html`<div className=${'rounded-3xl p-3 sm:p-4 shadow-xl border-4 '+(go?'border-yellow-300 ring-4 ring-yellow-300/60':'border-white/30')+(disabled&&!go&&!bot?' opacity-60':'')} style=${{background:col}}>
    <div className="flex justify-between items-center font-bold text-lg sm:text-xl"><span className="truncate">${name}</span><span className="bg-black/25 rounded-full px-3 py-1 text-base">${bot?'🤖 AI':'Player '+player}${go?(bot?' · Thinking…':' · Your turn!'):''}</span></div>
    <div className="mt-2 flex items-center gap-2"><div className="flex-1 h-3 rounded-full bg-black/30 overflow-hidden"><div className=${'h-full '+(tl<=2?'bg-rose-300':'bg-yellow-300')} style=${{width:(tl/lim*100)+'%'}}></div></div><span className="font-bold w-8 text-right">${Math.ceil(tl)}s</span></div>
    <div className=${'my-3 sm:my-4 rounded-2xl bg-white text-slate-900 text-center font-bold py-4 sm:py-6 px-2 '+(q.text&&q.q.length>28?'text-lg sm:text-2xl':'text-3xl sm:text-5xl')}>${hide?'⏳ Get ready…':fb&&fb.foul?'⏰ FOUL!':(q.text?q.q:q.q+' = ?')}</div>
    <div className="grid grid-cols-2 gap-2 sm:gap-3">${q.opts.map((o,i)=>{
      const mine=fb&&fb.i===i, show=fb&&o===q.ans;
      const cls=mine?(fb.ok?'bg-green-400 text-slate-900':'bg-slate-900 text-white shake'):show?'bg-green-400/80 text-slate-900':'bg-white/90 text-slate-900 hover:bg-yellow-200';
      return html`<button key=${i} disabled=${disabled} onClick=${()=>onAns(i)} className=${'rounded-2xl min-h-[4rem] sm:min-h-[6rem] px-2 font-bold relative '+(String(o).length>8?'text-base sm:text-xl ':'text-2xl sm:text-4xl ')+cls}>
        <span className="absolute left-2 top-1 text-xs sm:text-sm opacity-60">${i+1}</span>${hide?'?':o}</button>`})}</div>
  </div>`;
}

function Confetti(){
  const c=useRef(Array.from({length:70},(_,i)=>({l:Math.random()*100,d:Math.random()*2.5,t:2.5+Math.random()*3,col:pick(['#facc15','#f472b6','#38bdf8','#4ade80','#fb923c','#a78bfa']),s:6+Math.random()*8}))).current;
  return html`<div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden="true">${c.map((p,i)=>html`<i key=${i} style=${{position:'absolute',top:-20,left:p.l+'%',width:p.s,height:p.s*1.6,background:p.col,animation:`fall ${p.t}s linear ${p.d}s infinite`}}></i>`)}</div>`;
}

/* ---------- screens ---------- */
function Home({s,up,go,fs}){
  return html`<main className="relative min-h-screen flex flex-col items-center justify-center px-4 text-center">
    <div className="hidden md:block absolute left-4 bottom-8 w-56 h-[60vh] pointer-events-none"><${Char} c=${BLUE} L="B" x=${50} h=${100} b=${0}/></div><div className="hidden md:block absolute right-4 bottom-8 w-56 h-[60vh] pointer-events-none"><${Char} c=${RED} L="R" x=${50} h=${100} b=${0} flip=${true}/></div>
    <div className="text-6xl sm:text-7xl mb-2 glow" aria-hidden="true">🏆</div>
    <h1 className="title text-5xl sm:text-7xl md:text-8xl leading-none"><span className="gold">MATHROPE</span><br/><span className="ice">ARENA</span></h1>
    <p className="ribbon mt-4 text-lg sm:text-2xl">Think Fast. Answer Smart. Pull Together.</p>
    <div className="mt-6 w-full max-w-xl card p-5 text-left">
      <${Field} label="Play with"><${Chips} v=${s.opp} opts=${['friend','robot']} on=${v=>up('opp',v)} lab=${k=>k==='friend'?'👫 Friend':'🤖 RoboMate (AI)'}/><//>
      ${s.opp==='robot'&&html`<${Field} label="RoboMate level"><${Chips} v=${s.robot} opts=${Object.keys(DIFFS)} on=${v=>up('robot',v)} lab=${k=>DIFFS[k]}/><//>`}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <label className="block"><span className="text-sm text-blue-300">Team on the left</span>
          <input value=${s.blue} maxLength=${16} onChange=${e=>up('blue',e.target.value)} className="mt-1 w-full rounded-xl bg-blue-600 px-3 py-3 text-lg font-bold"/></label>
        <label className="block"><span className="text-sm text-rose-300">Team on the right</span>
          <input value=${s.red} maxLength=${16} onChange=${e=>up('red',e.target.value)} className="mt-1 w-full rounded-xl bg-rose-600 px-3 py-3 text-lg font-bold"/></label>
      </div>
      <${Field} label="Difficulty"><${Chips} v=${s.diff} opts=${Object.keys(DIFFS)} on=${v=>up('diff',v)} lab=${k=>DIFFS[k]}/><//>
    </div>
    <div className="mt-6 flex flex-wrap gap-3 justify-center">
      <${Btn} onClick=${()=>go('game')}>▶ Start Game<//>
      <${Btn} c="btn-glass" onClick=${()=>go('settings')}>⚙ Settings<//><${Btn} c="btn-glass" onClick=${()=>go('hub')}>⌂ Dashboard<//>
      <${Btn} c="btn-glass" onClick=${()=>up('sound',!s.sound)}>${s.sound?'🔊 Sound On':'🔇 Sound Off'}<//>
      <${Btn} c="btn-glass" onClick=${fs}>⛶ Fullscreen<//>
    </div>
    <${Brand}/>
  </main>`;
}

function Settings({s,up,go}){
  const nm=(k,c)=>html`<input value=${s[k]} maxLength=${16} onChange=${e=>up(k,e.target.value)} className=${'w-full rounded-xl px-3 py-3 text-lg font-bold '+c}/>`;
  return html`<main className="max-w-3xl mx-auto px-4 py-6">
    <h2 className="title gold text-4xl mb-5">⚙ Game Settings</h2>
    <div className="card p-5">
      <${Field} label="Team names"><div className="grid grid-cols-2 gap-3">${nm('blue','bg-blue-600')}${nm('red','bg-rose-600')}</div><//>
      <${Field} label="Play mode"><${Chips} v=${s.mode} opts=${['turn','both']} on=${v=>up('mode',v)} lab=${k=>k==='turn'?'Turn by turn (mouse / one device)':'Both together (touchscreen / keyboard)'}/><//>
      <${Field} label="Category"><${Chips} v=${s.cat} opts=${Object.keys(CATS)} on=${v=>up('cat',v)} lab=${k=>CATS[k]}/><//>
      <${Field} label="Difficulty"><${Chips} v=${s.diff} opts=${Object.keys(DIFFS)} on=${v=>up('diff',v)} lab=${k=>DIFFS[k]}/><//>
      <${Field} label="Players per team"><${Chips} v=${s.players} opts=${[1,2,3,4,5]} on=${v=>up('players',v)}/><//>
      <${Field} label="Time limit per question"><${Chips} v=${s.limit} opts=${[5,8]} on=${v=>up('limit',v)} lab=${v=>v+' seconds'}/><//>
      <${Field} label="Time per round (minutes)"><${Chips} v=${s.duration} opts=${[1,2,3,5]} on=${v=>up('duration',v)}/><//>
      <${Field} label="Number of rounds"><${Chips} v=${s.rounds} opts=${[1,2,3,5]} on=${v=>up('rounds',v)}/><//>
      <${Field} label="Sound effects"><${Chips} v=${s.sound} opts=${[true,false]} on=${v=>up('sound',v)} lab=${v=>v?'On':'Off'}/><//>
    </div>
    <div className="mt-6 flex gap-3 flex-wrap justify-center"><${Btn} onClick=${()=>go('game')}>▶ Start Game<//><${Btn} c="btn-glass" onClick=${()=>go('home')}>← Back to Home<//></div>
    <${Brand}/>
  </main>`;
}

function Game({s,onEnd,onExit,fs,toggleSound}){
  const mk=()=>getQ(s.cat,s.diff);
  const [round,setRound]=useState(1),[rope,setRope]=useState(0),[time,setTime]=useState(s.duration*60);
  const [rc,setRc]=useState({b:0,r:0}),[tot,setTot]=useState({b:0,r:0}),[wrong,setWrong]=useState({b:0,r:0}),[wins,setWins]=useState({b:0,r:0});
  const [q,setQ]=useState(()=>({b:mk(),r:mk()})),[fb,setFb]=useState({b:null,r:null}),[turn,setTurn]=useState({b:0,r:0}),[pull,setPull]=useState({b:false,r:false});
  const [phase,setPhase]=useState('play'),[rw,setRw]=useState(null),[active,setActive]=useState('b'),[qt,setQt]=useState({b:s.limit,r:s.limit});
  const askExit=()=>{if(phase==='play')setPhase('paused');else if(phase==='over')onExit()};
  const lock=useRef({b:false,r:false}),ansRef=useRef(),qtR=useRef({b:s.limit,r:s.limit}),activeR=useRef('b');
  const names=teamNames(s);

  const endRound=w=>{setPhase('over');setRw(w||'draw');if(w)setWins(x=>({...x,[w]:x[w]+1}));sfx('round')};
  const answer=(t,i,bot)=>{
    if(phase!=='play'||lock.current[t]||(s.mode==='turn'&&t!==active)||(s.opp==='robot'&&t==='r'&&!bot))return;
    lock.current[t]=true;
    const ok=i>=0&&q[t].opts[i]===q[t].ans;
    ok?playCorrect():i<0?playFoul():sfx('bad');
    setFb(f=>({...f,[t]:{i,ok,foul:i<0}}));
    if(ok){
      setRc(x=>({...x,[t]:x[t]+1}));setTot(x=>({...x,[t]:x[t]+1}));
      setRope(r=>Math.max(-100,Math.min(100,r+(t==='b'?-STEP:STEP))));
      setPull(p=>({...p,[t]:true}));setTimeout(()=>setPull(p=>({...p,[t]:false})),480);
    }else setWrong(x=>({...x,[t]:x[t]+1}));
    setTimeout(()=>{
      setQ(x=>({...x,[t]:mk(),...(s.mode==='turn'?{[t==='b'?'r':'b']:mk()}:{})}));setFb(f=>({...f,[t]:null}));
      setTurn(x=>({...x,[t]:(x[t]+1)%s.players}));setActive(t==='b'?'r':'b');qtR.current[t]=s.limit;if(s.mode==='turn')qtR.current[t==='b'?'r':'b']=s.limit;lock.current[t]=false;
    },ok?450:750);
  };
  ansRef.current=answer;activeR.current=active;

  useEffect(()=>{if(phase!=='play')return;const t=setInterval(()=>setTime(x=>x-1),1000);return()=>clearInterval(t)},[phase,round]);
  useEffect(()=>{if(phase!=='play')return;const id=setInterval(()=>{['b','r'].forEach(t=>{if(lock.current[t]||(s.mode==='turn'&&t!==activeR.current))return;qtR.current[t]=Math.max(0,qtR.current[t]-.1);if(qtR.current[t]<=0)ansRef.current(t,-1,true)});setQt({...qtR.current})},100);return()=>clearInterval(id)},[phase,round]);
  useEffect(()=>{
    if(s.opp!=='robot'||phase!=='play'||fb.r||(s.mode==='turn'&&active!=='r'))return;
    const L={easy:[.6,.55,.9],medium:[.78,.35,.7],hard:[.92,.2,.45]}[s.robot||'medium'];
    const t=setTimeout(()=>{const qq=q.r,ci=qq.opts.indexOf(qq.ans);let idx=ci;if(Math.random()>L[0])idx=pick([0,1,2,3].filter(x=>x!==ci));ansRef.current('r',idx,true)},s.limit*1000*(L[1]+Math.random()*(L[2]-L[1])));
    return()=>clearTimeout(t);
  },[q.r,phase,active,round]);
  useEffect(()=>{if(phase==='play'&&time<=0)endRound(rope<-1?'b':rope>1?'r':rc.b>rc.r?'b':rc.r>rc.b?'r':null)},[time]);
  useEffect(()=>{if(phase==='play'&&Math.abs(rope)>=99.9)endRound(rope<0?'b':'r')},[rope]);
  useEffect(()=>{
    if(phase!=='over')return;
    const t=setTimeout(()=>{
      if(round>=s.rounds){onEnd({wins,tot,wrong});return}
      setRound(r=>r+1);setRope(0);qtR.current={b:s.limit,r:s.limit};setQt({b:s.limit,r:s.limit});setTime(s.duration*60);setRc({b:0,r:0});setQ({b:mk(),r:mk()});
      setFb({b:null,r:null});lock.current={b:false,r:false};setRw(null);setPhase('play');
    },2600);
    return()=>clearTimeout(t);
  },[phase]);
  useEffect(()=>{
    const k=e=>{const bi='1234'.indexOf(e.key),ri='7890'.indexOf(e.key);
      if(bi>=0)ansRef.current('b',bi);else if(ri>=0)ansRef.current('r',ri)};
    window.addEventListener('keydown',k);return()=>window.removeEventListener('keydown',k);
  },[]);

  const mm=String(Math.floor(Math.max(time,0)/60)).padStart(1,'0'),ss=String(Math.max(time,0)%60).padStart(2,'0');
  const msg=phase==='over'?(rw==='draw'?`Round ${round} is a draw!`:`🎉 ${names[rw]} wins round ${round}!`):null;
  return html`<main className="min-h-screen max-w-[1500px] mx-auto px-2 sm:px-4 py-3">
    ${phase==='paused'&&html`<div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4"><div className="card p-6 text-center popin max-w-sm w-full"><div className="text-5xl">⏸</div><h3 className="text-3xl font-bold my-2">Game Paused</h3><p className="text-violet-200 mb-5">Leave the match and go back home?</p><div className="flex flex-col gap-3"><${Btn} onClick=${()=>setPhase('play')}>▶ Resume<//><${Btn} c="btn-glass" onClick=${onExit}>⌂ Exit to Home<//></div></div></div>`}
    <div className="flex items-center justify-between gap-2 mb-3">
      <div className="flex items-center gap-2"><button onClick=${askExit} aria-label="Back" className="btn-glass rounded-full px-4 py-2 text-lg font-bold">← Back</button><div className="badge truncate max-w-[34vw]" style=${{background:'linear-gradient(#3b82f6,#1d4ed8)'}}>🛡️ ${names.b}<b className="block text-sm sm:text-base">${tot.b} correct</b></div></div>
      <div className="text-center">
        <div className=${'pill text-3xl sm:text-5xl font-bold '+(time<=10?'text-rose-400':'text-yellow-300')} aria-live="off">⏱ ${mm}:${ss}</div>
        <div className="text-sm sm:text-lg text-violet-200">Round ${round} of ${s.rounds} · ${wins.b} – ${wins.r}</div>
      </div>
      <div className="badge truncate max-w-[34vw] text-right" style=${{background:'linear-gradient(#fb7185,#be123c)'}}>${names.r} 👑<b className="block text-sm sm:text-base">${tot.r} correct</b></div>
    </div>
    <div className="grid grid-cols-2 lg:grid-cols-[1fr_1.6fr_1fr] gap-3 items-start">
      <${Panel} name=${names.b} col=${BLUE} q=${q.b} fb=${fb.b} onAns=${i=>answer('b',i)} hide=${s.mode==='turn'&&phase==='play'&&active!=='b'} lim=${s.limit} tl=${qt.b} player=${turn.b+1} disabled=${phase!=='play'||(s.mode==='turn'&&active!=='b')} go=${s.mode==='turn'&&phase==='play'&&active==='b'}/>
      <div className="col-span-2 lg:col-span-1 order-first lg:order-none">
        <${Scene} rope=${rope} players=${s.players} pull=${pull} msg=${msg}/>
        <div className="mt-3 relative h-6 rounded-full overflow-hidden border-2 border-white/60" style=${{background:`linear-gradient(90deg,${BLUE},#a78bfa,${RED})`}} role="progressbar" aria-label="Rope position">
          <div className="absolute top-0 h-full w-2 bg-yellow-300 shadow" style=${{left:`calc(${50+rope/2}% - 4px)`,transition:'left .55s'}}></div>
        </div>
        <div className="flex justify-between text-xs sm:text-sm mt-1 text-violet-200"><span>◀ ${names.b} wins</span><span>${names.r} wins ▶</span></div>
        <div className="mt-2 flex justify-center gap-2">
          <button onClick=${toggleSound} className="rounded-xl bg-white/15 px-3 py-2">${s.sound?'🔊':'🔇'}</button>
          <button onClick=${fs} className="rounded-xl bg-white/15 px-3 py-2">⛶</button>
        </div>
      </div>
      <${Panel} name=${names.r} col=${RED} q=${q.r} fb=${fb.r} onAns=${i=>answer('r',i)} hide=${s.mode==='turn'&&phase==='play'&&active!=='r'} lim=${s.limit} tl=${qt.r} player=${turn.r+1} bot=${s.opp==='robot'} disabled=${phase!=='play'||s.opp==='robot'||(s.mode==='turn'&&active!=='r')} go=${s.mode==='turn'&&phase==='play'&&active==='r'}/>
    </div>
    <${Brand}/>
  </main>`;
}

function Results({s,r,go}){
  const names=teamNames(s);
  const w=r.wins.b!==r.wins.r?(r.wins.b>r.wins.r?'b':'r'):r.tot.b!==r.tot.r?(r.tot.b>r.tot.r?'b':'r'):null;
  useEffect(()=>{sfx('win')},[]);
  const Row=({t,col})=>html`<div className=${'rounded-3xl p-4 text-center border-4 '+(w===t?'border-yellow-300':'border-transparent')} style=${{background:col}}>
    <div className="text-xl font-bold truncate">${names[t]}</div>
    <div className="text-6xl font-bold my-1">${r.wins[t]}</div><div className="text-sm opacity-80 mb-2">rounds won</div>
    <div className="text-lg">✅ ${r.tot[t]} correct</div><div className="text-lg">❌ ${r.wrong[t]} incorrect</div></div>`;
  return html`<main className="relative min-h-screen flex flex-col items-center justify-center px-4 text-center">
    ${w&&html`<${Confetti}/>`}
    <div className="hidden md:block absolute left-4 bottom-8 w-56 h-[60vh] pointer-events-none"><${Char} c=${BLUE} L="B" x=${50} h=${100} b=${0}/></div><div className="hidden md:block absolute right-4 bottom-8 w-56 h-[60vh] pointer-events-none"><${Char} c=${RED} L="R" x=${50} h=${100} b=${0} flip=${true}/></div>
    <div className="text-7xl popin" aria-hidden="true">🏆</div>
    <h2 className="title gold popin text-4xl sm:text-6xl mt-2">${w?names[w]+' wins!':'It’s a draw!'}</h2>
    <p className="mt-2 text-lg text-violet-100">Final score ${r.wins.b} – ${r.wins.r} · Total correct ${r.tot.b+r.tot.r} · Total incorrect ${r.wrong.b+r.wrong.r}</p>
    <div className="grid grid-cols-2 gap-4 mt-6 w-full max-w-xl"><${Row} t="b" col=${BLUE}/><${Row} t="r" col=${RED}/></div>
    <div className="mt-8 flex flex-wrap gap-3 justify-center"><${Btn} onClick=${()=>go('game')}>↻ Play Again<//><${Btn} c="btn-glass" onClick=${()=>go('home')}>⌂ Back to Home<//></div>
    <${Brand}/>
  </main>`;
}

/* ---------- platform: audio, stats, question sets ---------- */
const GROUPS=QB.GROUPS,LIM={easy:20,medium:25,hard:30},PTS={easy:10,medium:15,hard:20};
const foulAudio=new Audio('foul.mp3');foulAudio.preload='auto';
function playFoul(){if(!window.__snd)return;try{foulAudio.currentTime=0;const p=foulAudio.play();if(p&&p.catch)p.catch(()=>sfx('bad'))}catch(e){sfx('bad')}}
const teamNames=s=>({b:s.blue||'Team Blue',r:s.opp==='robot'?'RoboMate \U0001F916':(s.red||'Team Red')});
const OLD=['mixed','add','sub','mul','div','tables','mental'];
function getQ(cat,d){
  if(OLD.includes(cat))return makeQuestion(cat,d);
  if(cat.startsWith('g_'))return getQ(pick(Object.keys(GROUPS[cat.slice(2)].cats)),d);
  return QB.make(cat,d);
}
function buildSet(cats,d,n){
  const out=[],seen=new Set();let g=0,dup=0;
  while(out.length<n&&g++<n*25){const c=cats[(out.length+dup)%cats.length],q={...getQ(c,d),cat:c},k=q.q+'|'+q.ans;
    if(seen.has(k))dup++;else{seen.add(k);out.push(q)}}
  return out;
}
function withSeed(seed,fn){
  let h=1779033703^seed.length;for(let i=0;i<seed.length;i++){h=Math.imul(h^seed.charCodeAt(i),3432918353);h=h<<13|h>>>19}
  let a=h>>>0;const old=Math.random;
  Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  try{return fn()}finally{Math.random=old}
}
const today=()=>new Date().toLocaleDateString('en-CA');
const SK='mathrope-stats',blankSt=()=>({n:0,c:0,w:0,pts:0,cats:{},daily:{}});
const loadSt=()=>{try{return{...blankSt(),...JSON.parse(localStorage.getItem(SK)||'{}')}}catch(e){return blankSt()}};
const saveSt=st=>{try{localStorage.setItem(SK,JSON.stringify(st))}catch(e){}};
function record(cat,ok,pts){const st=loadSt();st.n++;ok?st.c++:st.w++;st.pts+=pts;const c=st.cats[cat]||(st.cats[cat]={n:0,c:0});c.n++;if(ok)c.c++;saveSt(st)}
function tugRecord(r,s){const bot=s.opp==='robot',c=bot?r.tot.b:r.tot.b+r.tot.r,w=bot?r.wrong.b:r.wrong.b+r.wrong.r,st=loadSt();
  st.n+=c+w;st.c+=c;st.w+=w;st.pts+=c*5;const k=st.cats.tug||(st.cats.tug={n:0,c:0});k.n+=c+w;k.c+=c;saveSt(st)}
function streak(st){let k=0;const d=new Date();if(!st.daily[today()])d.setDate(d.getDate()-1);
  while(st.daily[d.toLocaleDateString('en-CA')]){k++;d.setDate(d.getDate()-1)}return k}
const catLabel=k=>{if(k==='tug')return '\U0001F9AA Tug of War'.replace('\U0001F9AA','\U0001FAA2');for(const g of Object.values(GROUPS))if(g.cats[k])return g.icon+' '+g.cats[k];return k};

/* ---------- platform: screens ---------- */
const Top=({title,go,to='hub'})=>html`<div className="flex items-center gap-3 mb-4"><button className="btn-glass rounded-full px-4 py-2 font-bold" onClick=${()=>go(to)}>\u2190 Back</button><h2 className="title gold text-3xl sm:text-4xl">${title}</h2></div>`;

function Hub({go,s,up,fs}){
  const st=loadSt(),done=st.daily[today()];
  const tiles=[
    ['home','\U0001FAA2','Tug of War Arena','Play with a friend or RoboMate (AI)','from-violet-500 to-fuchsia-500'],
    ...Object.entries(GROUPS).map(([k,g])=>[k,g.icon,g.name,g.desc,g.grad]),
    ['daily','\U0001F4C5','Daily Brain Challenge',done?'\u2705 Done today \u2013 '+done.c+'/'+done.n:'10 new questions every day','from-amber-400 to-orange-600'],
    ['perf','\U0001F4CA','My Performance',st.pts+' points earned','from-cyan-400 to-blue-600']];
  return html`<main className="max-w-5xl mx-auto px-4 py-5 text-center">
    <div className="flex justify-end gap-2"><button onClick=${()=>up('sound',!s.sound)} className="btn-glass rounded-full px-4 py-2">${s.sound?'\U0001F50A':'\U0001F507'}</button><button onClick=${fs} className="btn-glass rounded-full px-4 py-2">\u26F6</button></div>
    <div className="text-5xl glow" aria-hidden="true">\U0001F3C6</div>
    <h1 className="title text-4xl sm:text-6xl leading-none"><span className="gold">MATHROPE</span> <span className="ice">ARENA</span></h1>
    <p className="ribbon mt-3 text-base sm:text-xl">Learn \u2022 Think \u2022 Play \u2022 Improve</p>
    <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5 mt-6">${tiles.map(([k,ic,t,d,gr])=>html`
      <button key=${k} onClick=${()=>GROUPS[k]?go('pick',{group:k}):go(k)} className=${'rounded-3xl p-4 sm:p-6 text-left border-4 border-white/40 shadow-xl hover:-translate-y-1 bg-gradient-to-br '+gr}>
        <div className="text-4xl sm:text-5xl">${ic}</div><div className="mt-2 text-lg sm:text-2xl font-bold leading-tight">${t}</div><div className="text-xs sm:text-sm opacity-90 mt-1">${d}</div></button>`)}</div>
    <${Brand}/></main>`;
}

function Pick({g,go}){
  const G=GROUPS[g],[cat,setCat]=useState('mix'),[d,setD]=useState('easy');
  return html`<main className="max-w-3xl mx-auto px-4 py-6"><${Top} title=${G.icon+' '+G.name} go=${go}/>
    <div className="card p-5"><${Field} label="Topic"><${Chips} v=${cat} opts=${['mix',...Object.keys(G.cats)]} on=${setCat} lab=${k=>k==='mix'?'\U0001F3B2 Mixed':G.cats[k]}/><//>
    <${Field} label="Difficulty"><${Chips} v=${d} opts=${Object.keys(DIFFS)} on=${setD} lab=${k=>DIFFS[k]}/><//>
    <p className="text-sm text-violet-200">Up to 10 questions \u00b7 ${LIM[d]} seconds each \u00b7 ${PTS[d]} points per correct answer + speed bonus</p></div>
    <div className="mt-6 flex justify-center"><${Btn} onClick=${()=>go('quiz',{group:g,cat,diff:d})}>\u25B6 Start Quiz<//></div><${Brand}/></main>`;
}

function Quiz({cfg,go}){
  const G=GROUPS[cfg.group],d=cfg.daily?'medium':cfg.diff,lim=LIM[d];
  const [qs]=useState(()=>cfg.daily
    ?withSeed('daily-'+today(),()=>{const cats=[];[['math',3],['reasoning',3],['gk',2],['english',2]].forEach(([g,n])=>{for(let i=0;i<n;i++)cats.push(pick(Object.keys(GROUPS[g].cats)))});return buildSet(cats,'medium',10)})
    :buildSet(cfg.cat==='mix'?shuffle(Object.keys(G.cats)):[cfg.cat],d,10));
  const [i,setI]=useState(0),[sel,setSel]=useState(null),[left,setLeft]=useState(lim),[log,setLog]=useState([]),[pts,setPts]=useState(0),[ask,setAsk]=useState(false);
  const q=qs[i],last=log[log.length-1];
  const choose=idx=>{
    if(sel!==null)return;
    const ok=idx>=0&&q.opts[idx]===q.ans,p=ok?PTS[d]+Math.round(left/lim*5):0;
    setSel(idx);setPts(x=>x+p);setLog(l=>[...l,{q:q.q,text:q.text,ans:q.ans,pick:idx>=0?q.opts[idx]:null,ok,p}]);
    ok?playCorrect():idx<0?playFoul():sfx('bad');record(q.cat,ok,p);
  };
  useEffect(()=>{if(sel!==null||ask)return;const t=setInterval(()=>setLeft(x=>x-1),1000);return()=>clearInterval(t)},[i,sel,ask]);
  useEffect(()=>{if(left<=0&&sel===null)choose(-1)},[left]);
  const next=()=>{
    if(i+1>=qs.length){const c=log.filter(x=>x.ok).length;
      if(cfg.daily){const st=loadSt();st.daily[today()]={n:qs.length,c,pts};saveSt(st)}
      go('qres',{group:cfg.group,cat:cfg.cat,diff:cfg.diff,daily:cfg.daily,log,pts,n:qs.length});return}
    setI(i+1);setSel(null);setLeft(lim);
  };
  const cls=(o,k)=>sel===null?'bg-white/95 text-slate-900 hover:bg-sky-200':o===q.ans?'bg-green-400 text-slate-900':sel===k?'bg-rose-500 text-white shake':'bg-white/40 text-slate-700';
  return html`<main className="max-w-3xl mx-auto px-3 sm:px-4 py-3 min-h-screen">
    ${ask&&html`<div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4"><div className="card p-6 text-center popin max-w-sm w-full"><div className="text-5xl">\u23F8</div><h3 className="text-3xl font-bold my-2">Quiz Paused</h3><p className="text-violet-200 mb-5">Your answers so far are saved.</p><div className="flex flex-col gap-3"><${Btn} onClick=${()=>setAsk(false)}>\u25B6 Resume<//><${Btn} c="btn-glass" onClick=${()=>go('hub')}>\u2302 Exit to Dashboard<//></div></div></div>`}
    <div className="flex items-center justify-between gap-2 mb-3">
      <button onClick=${()=>setAsk(true)} className="btn-glass rounded-full px-4 py-2 font-bold">\u2190 Back</button>
      <div className="font-bold text-lg">Q ${i+1}/${qs.length}</div>
      <div className="badge" style=${{background:'linear-gradient(#a855f7,#6d28d9)'}}>\u2B50 ${pts}</div>
      <div className=${'pill text-2xl font-bold '+(left<=5&&sel===null?'text-rose-400':'text-yellow-300')}>\u23F1 ${left}s</div></div>
    <div className="h-4 rounded-full bg-black/30 overflow-hidden border-2 border-white/40 mb-4"><div className="h-full bg-gradient-to-r from-yellow-300 to-orange-400" style=${{width:((i+(sel!==null?1:0))/qs.length*100)+'%',transition:'width .4s'}}></div></div>
    <div className="card p-4 sm:p-6 text-center"><div className="text-sm text-violet-200 mb-2">${catLabel(q.cat)}</div>
      <div className=${'font-bold '+(q.text&&q.q.length>40?'text-xl sm:text-2xl':'text-3xl sm:text-5xl')}>${q.text?q.q:q.q+' = ?'}</div></div>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">${q.opts.map((o,k)=>html`
      <button key=${k} disabled=${sel!==null} onClick=${()=>choose(k)} className=${'rounded-2xl min-h-[4rem] px-3 py-2 text-lg sm:text-2xl font-bold text-left flex items-center gap-3 '+cls(o,k)}>
        <span className="w-9 h-9 shrink-0 rounded-full bg-black/15 grid place-items-center text-base">${'ABCD'[k]}</span>${o}</button>`)}</div>
    ${sel!==null&&last&&html`<div className="mt-4 card p-4 text-center popin">
      <div className="text-xl sm:text-2xl font-bold">${last.ok?'\u2705 Correct! +'+last.p+' points':sel<0?'\u23F0 FOUL! Time\u2019s up. Correct answer: '+q.ans:'\u274C Not quite. Correct answer: '+q.ans}</div>
      ${q.exp&&html`<div className="text-violet-200 mt-1">${q.exp}</div>`}
      <div className="mt-3"><${Btn} onClick=${next}>${i+1>=qs.length?'See Results':'Next Question \u2192'}<//></div></div>`}
  </main>`;
}

function QRes({r,go}){
  const n=r.log.length,c=r.log.filter(x=>x.ok).length,acc=Math.round(c/n*100);
  useEffect(()=>{sfx(acc>=60?'win':'round')},[]);
  return html`<main className="max-w-3xl mx-auto px-4 py-6 text-center">
    ${acc>=60&&html`<${Confetti}/>`}
    <div className="text-6xl popin" aria-hidden="true">${acc>=80?'\U0001F3C6':acc>=50?'\U0001F44F':'\U0001F4AA'}</div>
    <h2 className="title gold popin text-4xl sm:text-5xl mt-2">${c} / ${n} Correct</h2>
    <p className="text-lg text-violet-100 mt-1">\u2B50 ${r.pts} points \u00b7 Accuracy ${acc}%</p>
    <div className="grid grid-cols-2 gap-3 mt-5"><div className="rounded-3xl bg-green-500 p-4"><div className="text-4xl font-bold">${c}</div>\u2705 Correct</div><div className="rounded-3xl bg-rose-500 p-4"><div className="text-4xl font-bold">${n-c}</div>\u274C Incorrect</div></div>
    <div className="card p-4 mt-5 text-left max-h-[40vh] overflow-y-auto">${r.log.map((x,k)=>html`<div key=${k} className="py-2 border-b border-white/15 last:border-0">
      <div className="font-bold">${x.ok?'\u2705':'\u274C'} ${k+1}. ${x.text?x.q:x.q+' = ?'}</div>
      ${!x.ok&&html`<div className="text-sm text-violet-200">Your answer: ${x.pick===null?'No answer (foul)':x.pick} \u00b7 Correct: <b className="text-green-300">${x.ans}</b></div>`}</div>`)}</div>
    <div className="mt-6 flex flex-wrap gap-3 justify-center">
      ${!r.daily&&html`<${Btn} onClick=${()=>go('quiz',{group:r.group,cat:r.cat,diff:r.diff})}>\u21BB Play Again<//>`}
      <${Btn} c="btn-glass" onClick=${()=>go('hub')}>\u2302 Dashboard<//></div><${Brand}/></main>`;
}

function Daily({go}){
  const st=loadSt(),t=today(),done=st.daily[t],k=streak(st);
  const days=Array.from({length:7},(_,j)=>{const x=new Date();x.setDate(x.getDate()-6+j);return{l:x.toLocaleDateString('en-US',{weekday:'short'}),r:st.daily[x.toLocaleDateString('en-CA')]}});
  return html`<main className="max-w-3xl mx-auto px-4 py-6"><${Top} title="\U0001F4C5 Daily Brain Challenge" go=${go}/>
    <div className="card p-5 text-center">
      <div className="text-5xl">\U0001F525</div><div className="text-2xl font-bold">${k} day streak</div>
      <p className="text-violet-200 mt-1">10 fresh questions every day: 3 Math, 3 Reasoning, 2 GK, 2 English</p>
      ${done?html`<div className="mt-4 rounded-2xl bg-white/10 p-4"><div className="text-2xl font-bold">Today: ${done.c}/${done.n} correct \u00b7 \u2B50 ${done.pts}</div><div className="text-violet-200">\u2705 Completed! Come back tomorrow for a new set.</div></div>`
        :html`<div className="mt-5"><${Btn} onClick=${()=>go('quiz',{group:'math',daily:true})}>\u25B6 Start Today\u2019s Challenge<//></div>`}</div>
    <div className="card p-5 mt-5"><div className="font-bold mb-3">Last 7 days</div><div className="flex items-end justify-between gap-2 h-32">${days.map((x,j)=>html`<div key=${j} className="flex-1 text-center">
      <div className="mx-auto w-full max-w-[40px] rounded-t-xl bg-gradient-to-t from-amber-500 to-yellow-300" style=${{height:x.r?Math.max(8,x.r.c/x.r.n*100)+'px':'4px',opacity:x.r?1:.3}}></div><div className="text-xs mt-1">${x.l}</div></div>`)}</div></div><${Brand}/></main>`;
}

function Perf({go}){
  const [st,setSt]=useState(loadSt),acc=st.n?Math.round(st.c/st.n*100):0,rows=Object.entries(st.cats).sort((a,b)=>b[1].n-a[1].n);
  const cards=[['\U0001F4DD','Attempted',st.n],['\u2705','Correct',st.c],['\u274C','Incorrect',st.w],['\u2B50','Points',st.pts],['\U0001F3AF','Accuracy',acc+'%'],['\U0001F525','Daily streak',streak(st)]];
  return html`<main className="max-w-3xl mx-auto px-4 py-6"><${Top} title="\U0001F4CA My Performance" go=${go}/>
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">${cards.map(([ic,l,v])=>html`<div key=${l} className="card p-4 text-center"><div className="text-3xl">${ic}</div><div className="text-3xl font-bold">${v}</div><div className="text-sm text-violet-200">${l}</div></div>`)}</div>
    <div className="card p-5 mt-5"><div className="font-bold text-xl mb-3">Category-wise performance</div>
      ${rows.length?rows.map(([k,v])=>html`<div key=${k} className="mb-3"><div className="flex justify-between text-sm"><span>${catLabel(k)}</span><span>${v.c}/${v.n} \u00b7 ${Math.round(v.c/v.n*100)}%</span></div>
        <div className="h-3 rounded-full bg-black/30 overflow-hidden"><div className="h-full bg-gradient-to-r from-emerald-400 to-lime-300" style=${{width:(v.c/v.n*100)+'%'}}></div></div></div>`):html`<p className="text-violet-200">Play a quiz to see your progress here.</p>`}</div>
    <div className="mt-5 text-center"><${Btn} c="btn-glass" onClick=${()=>{if(confirm('Reset all progress?')){saveSt(blankSt());setSt(loadSt())}}}>\u21BA Reset Progress<//></div><${Brand}/></main>`;
}

function App(){
  const [scr,setScr]=useState('hub'),[gk,setGk]=useState(0),[res,setRes]=useState(null),[par,setPar]=useState({});
  const [s,setS]=useState(()=>{try{return{...DEF,...JSON.parse(localStorage.getItem('mathrope-arena')||'{}')}}catch(e){return DEF}});
  window.__snd=s.sound;
  const up=(k,v)=>setS(p=>{const n={...p,[k]:v};try{localStorage.setItem('mathrope-arena',JSON.stringify(n))}catch(e){}return n});
  const go=(x,p)=>{if(x==='game'||x==='quiz')setGk(k=>k+1);if(p)setPar(p);setScr(x)};
  const fs=()=>{try{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()}catch(e){}};
  if(scr==='hub')return html`<${Hub} go=${go} s=${s} up=${up} fs=${fs}/>`;
  if(scr==='pick')return html`<${Pick} g=${par.group} go=${go}/>`;
  if(scr==='quiz')return html`<${Quiz} key=${gk} cfg=${par} go=${go}/>`;
  if(scr==='qres')return html`<${QRes} r=${par} go=${go}/>`;
  if(scr==='daily')return html`<${Daily} go=${go}/>`;
  if(scr==='perf')return html`<${Perf} go=${go}/>`;
  if(scr==='settings')return html`<${Settings} s=${s} up=${up} go=${go}/>`;
  if(scr==='game')return html`<${Game} key=${gk} s=${s} fs=${fs} toggleSound=${()=>up('sound',!s.sound)} onExit=${()=>setScr('home')} onEnd=${r=>{tugRecord(r,s);setRes(r);setScr('result')}}/>`;
  if(scr==='result'&&res)return html`<${Results} s=${s} r=${res} go=${go}/>`;
  return html`<${Home} s=${s} up=${up} go=${go} fs=${fs}/>`;
}
ReactDOM.createRoot(document.getElementById('root')).render(html`<${App}/>`);
