import {useEffect, useState} from 'react';
import {LockKeyhole, Users} from 'lucide-react';
import {readNotes, writeNote, type Seat} from './demo';

type Props = {
  topic: number;
  title: string;
  seat: Seat;
  partner: string;
  onSaved: (message: string) => void;
  onDirty: (dirty: boolean) => void;
};

function Content({body}: {body: string}) {
  return <div className="noteContent">{body.split(/(https?:\/\/[^\s<>"']+)/gi).map((part,index)=>index%2
    ? <a key={index} href={part} target="_blank" rel="noopener noreferrer">{part}</a>
    : part)}</div>;
}

export default function Note({topic,title,seat,partner,onSaved,onDirty}: Props) {
  const [entries] = useState(()=>readNotes(topic,seat));
  const own = entries.find(note=>note.seat===seat);
  const other = entries.find(note=>note.seat!==seat);
  const [body,setBody] = useState(own?.body ?? '');
  const [shared,setShared] = useState(own?.shared ?? false);
  const changed = body!==(own?.body ?? '') || shared!==(own?.shared ?? false);

  useEffect(()=>onDirty(changed),[changed,onDirty]);

  function save(remove=false) {
    if (remove && !window.confirm('Remove this demo note?')) return;
    writeNote(topic,seat,remove ? '' : body,shared);
    onSaved(remove ? 'Note removed.' : 'Note saved in this browser.');
  }

  return <div className="noteEditor">
    <h2>{title}</h2>
    {other&&<section className="sharedNote"><b>{partner}’s note</b><Content body={other.body}/></section>}
    <label htmlFor="noteBody">Your note</label>
    <textarea id="noteBody" placeholder="Paste a video link, write a takeaway or leave a question…" value={body} maxLength={2000} onChange={event=>setBody(event.target.value)}/>
    <div className="noteMeta">
      <small>{shared?<Users size={15}/>:<LockKeyhole size={14}/>}
        {shared?'Visible to '+partner+' in this demo':'Visible to this profile in this demo'}
      </small>
      <small>{body.length} / 2,000</small>
    </div>
    {own?.body&&/https?:\/\//i.test(own.body)&&<details><summary>Open saved links</summary><Content body={own.body}/></details>}
    <label className="shareCheck">
      <input type="checkbox" checked={shared} onChange={event=>setShared(event.target.checked)}/>
      Show this note to {partner}
    </label>
    <div className="noteBar">
      <button className="signin" disabled={!body.trim()||!changed} onClick={()=>save()}>Save note</button>
      {own?.body&&<button className="removeNote" onClick={()=>save(true)}>Remove note</button>}
    </div>
  </div>;
}
