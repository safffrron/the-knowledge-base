import {useState,useEffect,useRef,useMemo} from 'react';
import {ListOrdered, NotebookPen, Check, CircleCheck, Copy, Search, Shuffle, ChevronDown, MessageCircle, X, Play, Circle, BookOpen, CheckCheck} from 'lucide-react';
import curriculum from './curriculum.json';
import catalog from './catalog.json';
import Knot from './knot';
import Note from './note';
import {markDiscussed, markLearned, names, readDemo, selectProfile, type Seat} from './demo';
import Practice, {quantPractice} from './practice';
const topics=catalog.map(([id,title,area])=>({id,n:Number(id),title,area}));
const byId=new Map(topics.map(t=>[t.n,t]));
const pathway=curriculum.flat().map(n=>byId.get(n)!);
const rank=new Map(pathway.map((t,i)=>[t.n,i]));
const areas=[...new Set(topics.map(t=>t.area))].sort();
const tabs=['All topics','To learn','Learned','To discuss','Discussed','Notes'];
type Topic=typeof topics[number];
const youtube=(t:Topic)=>'https://www.youtube.com/results?search_query='+encodeURIComponent(t.title+(t.area==='Puzzles'?' quant interview puzzle solution':' lecture')+(t.title.split(' ').length<4?' '+t.area:''));
const normalize=(s:string)=>s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f’']/g,'').replace(/[–—-]/g,' ').trim();
function Video({topic,small=false}:{topic:Topic,small?:boolean}){
  return <a className={small?'videoIcon':'watch'} href={youtube(topic)} rel="noreferrer" target="_blank" aria-label={'Search YouTube for '+topic.title} title="Search YouTube"><span className="video"><Play size={11} fill="currentColor"/></span>{!small&&'YouTube'}</a>;
}
export default function Study(){
  const [state,setState]=useState(readDemo);
  const [noteTopic,setNoteTopic]=useState<Topic|null>(null);
  const [noteDirty,setNoteDirty]=useState(false);
  const [justLearned,setJustLearned]=useState<Topic|null>(null);
  const [msg,setMsg]=useState('');
  const [modal,setModal]=useState('');
  const [copyText,setCopyText]=useState('');
  const [tab,setTab]=useState(0);
  const [ordered,setOrdered]=useState(()=>{
    try{return localStorage.getItem('kb-showcase-order')==='curriculum'}catch{return false}
  });
  const [area,setArea]=useState('');
  const [search,setSearch]=useState('');
  const [limit,setLimit]=useState(35);
  const [current,setCurrent]=useState(byId.get(932)!);
  const [picked,setPicked]=useState(false);
  const drawn=useRef(new Set<number>());
  const popup=useRef<HTMLDialogElement>(null);
  const me=state.seat;
  const partner=me===0?1:0;
  const completed=useMemo(()=>{
    const sets=[new Set<number>(),new Set<number>()];
    for(const it of state.items)sets[it.seat].add(it.topic);
    return sets;
  },[state]);
  const mine=completed[me];
  const other=completed[partner];
  const discussed=new Set(state.talks);
  const both=(n:number)=>mine.has(n)&&other.has(n);
  const pending=topics.filter(t=>both(t.n)&&!discussed.has(t.n));
  const visibleNotes=state.notes.filter(note=>note.seat===me||note.shared);
  const noted=new Set(visibleNotes.map(note=>note.topic));
  const fromPartner=new Set(visibleNotes.filter(note=>note.seat!==me).map(note=>note.topic));
  function openNote(t:Topic){
    setNoteDirty(false);setMsg('');setNoteTopic(t);setModal('note');
  }
  function closeDialog(){
    if(modal==='note' && noteDirty && !window.confirm('Discard your unsaved note changes?'))return;
    setNoteDirty(false);setModal('');
  }
  function noteButton(t:Topic,hero=false){
    const label=fromPartner.has(t.n)?names[partner]+'’s note':noted.has(t.n)?'Edit note':'Add note';
    return <button className={'noteLink'+(hero?' heroNote':'')+(noted.has(t.n)?' hasNote':'')} onClick={()=>openNote(t)} aria-label={label+' for '+t.title}><NotebookPen size={16}/>{label}</button>
  }
  const activeCount=(seat:number)=>completed[seat].size;
  const status=[topics.length,topics.length-activeCount(me),mine.size,pending.length,discussed.size,noted.size];

  useEffect(()=>{
    const refresh=()=>setState(readDemo());
    window.addEventListener('storage',refresh);
    return ()=>window.removeEventListener('storage',refresh);
  },[]);
  useEffect(()=>{
    if(modal)popup.current?.showModal(); else popup.current?.close();
  },[modal]);
  useEffect(()=>{
    if(!msg)return;
    const t=setTimeout(()=>setMsg(''),5500);return ()=>clearTimeout(t);
  },[msg]);
  useEffect(()=>{
    if(!picked){
      const pool=(ordered?pathway:topics).filter(t=>!mine.has(t.n));
      const pick=(ordered?pool[0]:pool[Math.floor(Math.random()*pool.length)])||topics[0];
      drawn.current.add(pick.n);
      setCurrent(pick);setPicked(true);
    }
  },[picked,mine,ordered]);
  useEffect(()=>{setLimit(35)},[search,area,tab,ordered]);
  function switchProfile(seat: Seat){
    setState(selectProfile(seat));
    drawn.current.clear();
    setJustLearned(null);
    setMsg('');
    setPicked(false);
  }
  function toggle(topic: number){
    const active=!mine.has(topic);
    const updated=markLearned(topic,active);
    setState(updated);
    setJustLearned(active?byId.get(topic)!:null);
    const matched=updated.items.filter(item=>item.topic===topic).length===2;
    setMsg(active?(matched?'You both got it! Ready to discuss.':'Added to your learned topics.'):'Topic returned to your study list.');
  }
  function discuss(topic: number, active: boolean){
    const updated=markDiscussed(topic,active);
    setState(updated);
    setMsg(active&&updated.talks.includes(topic)?'Marked as discussed.':'Back on the discussion list.');
  }
  function nextLesson(filter=area,restart=false){
    const pool=pathway.filter(t=>(!filter||t.area===filter)&&!mine.has(t.n));
    if(!pool.length){setMsg('All caught up here. Try a different subject.');return}
    const next=restart?pool[0]:pool.find(t=>rank.get(t.n)!>(rank.get(current.n)??-1))||pool[0];
    setPicked(true);setCurrent(next);
  }
  function changeOrder(mode:string){
    const sequential=mode==='curriculum';
    setOrdered(sequential);
    try{localStorage.setItem('kb-showcase-order',mode)}catch{}
    if(sequential)nextLesson(area,true);else shuffle(area);
  }
  function shuffle(filter=area){
    const eligible=topics.filter(t=>(!filter||t.area===filter)&&!mine.has(t.n));
    if(!eligible.length){setMsg('All caught up here. Try a different subject.');return}
    let pool=eligible.filter(t=>!drawn.current.has(t.n));
    if(!pool.length){
      eligible.forEach(t=>drawn.current.delete(t.n));
      pool=eligible.filter(t=>t.n!==current.n);
      if(!pool.length)pool=eligible;
    }
    const t=pool[Math.floor(Math.random()*pool.length)];
    drawn.current.add(t.n);setCurrent(t);setPicked(true);
  }
  async function copy(value:string,notice:string){
    try{await navigator.clipboard.writeText(value);setMsg(notice)}
    catch{setCopyText(value);setModal('copy')}
  }
  function update(){
    const latest=state.items.filter(i=>i.seat===me).slice(0,5).map(i=>'• '+byId.get(i.topic)!.title);
    const report=[names[me]+' · '+activeCount(me)+' / '+topics.length+' topics learned',...latest,pending.length+' ready to discuss together · '+discussed.size+' discussed'];
    copy(report.join('\n'),'Progress copied. Paste it into your group chat.');
  }
  function changeTab(i:number){
    setTab(i);if(!ordered)setArea('');setSearch('');
  }
  const query=normalize(search).replace(/^#/,'');
  const shown=topics.filter(t=>{
    if(area&&t.area!==area)return false;
    const text=normalize(t.title+' '+t.area);
    if(query&&(/^\d{1,3}$/.test(query)?Number(query)!==t.n:!query.split(/\s+/).every(w=>text.includes(w))))return false;
    return [true,!mine.has(t.n),mine.has(t.n),both(t.n)&&!discussed.has(t.n),discussed.has(t.n),noted.has(t.n)][tab];
  });
  if(ordered)shown.sort((a,b)=>(rank.get(a.n)??Infinity)-(rank.get(b.n)??Infinity));
  else if(tab>=2){
    const order=new Map<number,number>();
    for(const i of state.items)if(tab!==2||i.seat===me)order.set(i.topic,Math.max(i.completed,order.get(i.topic)||0));
    shown.sort((a,b)=>(order.get(b.n)||0)-(order.get(a.n)||0));
  }
  const isDone=mine.has(current.n);
  const practice=quantPractice[current.id];
  return <main>
    <header>
      <div className="brand"><img src="./favicon.svg" width="37" height="37" alt=""/>The Knowledge Base</div>
      <label className="select demoProfile">
        <select value={me} onChange={event=>switchProfile(Number(event.target.value) as Seat)} aria-label="Demo profile">
          {names.map((name,seat)=><option key={name} value={seat}>{name}</option>)}
        </select>
        <ChevronDown size={16}/>
      </label>
    </header>
    <p className="demoNotice">Interactive demo. Switch profiles to try both sides. Progress and notes are saved in this browser.</p>
    <section className="hero">
      <Knot/>
      <div className="feature">
        <div className="eyebrow"><span>№ {current.id}</span><span className="sep"/> {current.area}</div>
        <h1 aria-live="polite">{current.title}</h1>
        {practice&&<p className="puzzlePrompt">{practice.goal}</p>}
        <div className="actions">
          <button className="yellow" onClick={()=>ordered?nextLesson():shuffle()}>{ordered?<><ListOrdered size={18}/>Next topic</>:<><Shuffle size={18}/>Pick another</>}</button>
          {practice?<a className="watch" href="#practice-set"><BookOpen size={17}/>Practice set</a>:<Video topic={current}/>}
          <button className={'learn '+(isDone?'done':'')} onClick={()=>toggle(current.n)}>{isDone?<CircleCheck size={19}/>:<Circle size={19}/>}{isDone?'Learned':'Mark learned'}</button>
        </div>
        {(isDone||noted.has(current.n))&&noteButton(current,true)}
      </div>
    </section>
    <section className="scores" aria-label="Study progress">
      {names.map((name,i)=><button key={i} className="score" onClick={()=>setModal('progress'+i)}>
        <span className={'avatar p'+i}>{i+1}</span>
        <span className="stat"><span className="label">{name}{me===i&&<small>you</small>}<b>{activeCount(i)} <em>/ {topics.length}</em></b></span>
        <span className="track"><span className={'fill c'+i} style={{width:(activeCount(i)*100/topics.length)+'%'}}/></span></span>
      </button>)}
      <button className="joint" onClick={()=>changeTab(3)}><span className="avatar talk"><MessageCircle size={20}/></span><span>Ready to discuss</span><b>{pending.length}</b></button>
    </section>
    {practice&&<Practice key={current.id} topicId={current.id} module={practice}/>}
    <section className="library">
      <div className="head"><h2>Topic library</h2><button className="subtle" onClick={update}><Copy size={16}/>Copy update</button></div>
      <div className="filters">
        <label className="search"><Search size={19}/><input value={search} type="search" placeholder="Search topics or numbers" aria-label="Search topics or numbers" onChange={e=>setSearch(e.target.value)}/></label>
        <label className="select"><select value={area} aria-label="Filter topics and picks by subject" onChange={e=>{const val=e.target.value;setArea(val);if(ordered)nextLesson(val,true);else if(val)shuffle(val)}}><option value="">All {areas.length} subjects</option>{areas.map(s=><option key={s}>{s}</option>)}</select><ChevronDown size={17}/></label>
        <label className="select sorting"><select aria-label="Sort topics" value={ordered?'curriculum':'shuffle'} onChange={e=>changeOrder(e.target.value)}><option value="shuffle">Shuffled</option><option value="curriculum">Curriculum</option></select><ChevronDown size={17}/></label>
      </div>
      <nav>{tabs.map((s,i)=><button key={s} aria-pressed={tab===i} onClick={()=>{changeTab(i)}}>{s}<span>{status[i]}</span></button>)}</nav>
      {!shown.length?<div className="empty"><BookOpen size={25}/><p>{search||area?'No topics match these filters.':tab===3?'When you both mark a topic learned, it will appear here.':tab===4?'Topics you finish discussing together will appear here.':tab===2?'Mark your first topic learned to see it here.':tab===5?'Your notes and notes shared with you will appear here.':'You’ve completed all '+topics.length+' topics!'}</p></div>:
      <ul>{shown.slice(0,limit).map(t=><li key={t.id}>
        <button className={'tick '+(mine.has(t.n)?'checked':'')} aria-label={'Learned '+t.title} aria-pressed={mine.has(t.n)} onClick={()=>toggle(t.n)}><span>{mine.has(t.n)&&<Check size={15}/>}</span></button>
        <span className="number">{t.id}</span>
        <button className="rowtitle" onClick={()=>{setCurrent(t);drawn.current.add(t.n);window.scrollTo({top:0,behavior:'smooth'})}}>{t.title}</button>
        <span className="area">{t.area}</span>
        {(mine.has(t.n)||noted.has(t.n))&&noteButton(t)}
        {both(t.n)?<button className="talkbtn" onClick={()=>discuss(t.n,!discussed.has(t.n))}>{discussed.has(t.n)?<CheckCheck size={16}/>:<MessageCircle size={15}/>}{discussed.has(t.n)?'Discussed':'Mark discussed'}</button>:other.has(t.n)?<span className={'mini p'+partner}>{names[partner]} ✓</span>:null}
        {quantPractice[t.id]?<button className="practiceShortcut" title="Open practice set" aria-label={'Open practice set for '+t.title} onClick={()=>{setCurrent(t);requestAnimationFrame(()=>document.getElementById('practice-set')?.scrollIntoView())}}><BookOpen size={17}/></button>:<Video topic={t} small/>}
      </li>)}</ul>}
      {shown.length>limit&&<button className="more" onClick={()=>setLimit(limit+50)}>Show more · {shown.length-limit} remaining</button>}
    </section>
    <dialog ref={popup} onCancel={e=>{e.preventDefault();closeDialog()}} aria-label={modal==='note'?'Topic notes':'Demo progress'}>
      <button className="close" aria-label="Close" onClick={closeDialog}><X size={21}/></button>
      {modal==='note'&&noteTopic&&<Note key={noteTopic.id} topic={noteTopic.n} title={noteTopic.title} seat={me} partner={names[partner]} onDirty={setNoteDirty} onSaved={notice=>{setModal('');setNoteDirty(false);setMsg(notice);setState(readDemo())}}/>}
      {modal.startsWith('progress')&&<><h2>{names[+modal.slice(-1)]}’s topics</h2><p>{activeCount(+modal.slice(-1))} of {topics.length} learned</p>{state.items.filter(it=>it.seat===+modal.slice(-1)).map(it=><div className="recent" key={it.topic}><span>{byId.get(it.topic)!.id} · {byId.get(it.topic)!.title}</span><Video topic={byId.get(it.topic)!} small/></div>)}</>}
      {modal==='copy'&&<><h2>Copy to share</h2><textarea readOnly onFocus={e=>e.target.select()} value={copyText}/></>}
      {msg&&<p role="status">{msg}</p>}
    </dialog>
    {msg&&!modal&&<div role="status" className="notice">{msg}{justLearned&&(msg.startsWith('Added to')||msg.startsWith('You both'))&&<button onClick={()=>openNote(justLearned)}><NotebookPen size={16}/>Add note</button>}</div>}
  </main>;
}
