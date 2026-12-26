const STORAGE_KEY = 'december-book-personal-notes-v1';
const papers = [
  {id:'cream', label:'奶油横线纸', base:'#f4e8c9', edge:'#d9cba7', ink:'#463c35', rule:'#9faaa0', stamp:'#935746'},
  {id:'rose', label:'莓粉点阵纸', base:'#eed0c8', edge:'#d7aca4', ink:'#513939', rule:'#aa8984', stamp:'#904e54'},
  {id:'pine', label:'灰绿便笺纸', base:'#d3d8c8', edge:'#b6bfac', ink:'#34483b', rule:'#8d9b87', stamp:'#596d59'}
];
const paperFor = id => papers.find(p => p.id === id);
const dayOf = value => String(Math.max(1, Math.min(31, Number.parseInt(value,10) || 1))).padStart(2,'0');
const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter(undefined,{granularity:'grapheme'}) : null;
const characters = str => segmenter ? Array.from(segmenter.segment(str), item=>item.segment) : Array.from(str);
const limitedText = str => characters(str.replace(/\r\n?/g,'\n')).slice(0,80).join('');

function wrapText(g, text, width) {
  const lines=[];
  for (const paragraph of text.split('\n')) {
    let line='';
    // Latin words stay together. CJK characters and unusually long words
    // can still break within a line without losing a typed character.
    const tokens=paragraph.match(/[A-Za-z0-9]+(?:['’\-][A-Za-z0-9]+)*|[ \t]+|[^\x00-\x7F]+|./gu) || [];
    for (const token of tokens) {
      if (/^[A-Za-z0-9]/.test(token) && g.measureText(token).width<=width) {
        if (line && g.measureText(line+token).width>width) {lines.push(line.trimEnd());line=''}
        line+=token;
      } else {
        for (const c of characters(token)) {
          if (line && g.measureText(line+c).width>width) {lines.push(line.trimEnd());line=''}
          if (line || c.trim()) line+=c;
        }
      }
    }
    lines.push(line.trimEnd());
  }
  return lines;
}

function renderNote(canvas, entry) {
  const paper=paperFor(entry.paper), w=648, inset=45, lineHeight=46;
  const surface=canvas(w,300), g=surface.getContext('2d');
  const hand='32px "KaiTi", "STKaiti", "Kaiti SC", "Segoe Print", "Noto Serif CJK SC", Georgia, serif';
  g.font=hand;
  const longList=entry.text.split('\n').length>12;
  const columns=longList?2:1, gutter=22, columnW=(w-2*inset-(columns-1)*gutter)/columns;
  const lines=wrapText(g,entry.text,columnW), rows=Math.max(3,Math.ceil(lines.length/columns));
  const h=114+rows*lineHeight;
  surface.height=h;
  let seed=entry.time>>>0;
  function next(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
  // A torn lower edge and softly rounded upper corners leave real alpha
  // around the paper so hit testing and the page's contact shadow match.
  g.save();g.beginPath();
  g.moveTo(8,5);g.quadraticCurveTo(4,5,4,9);g.lineTo(5,h-9);
  for(let x=5;x<w-11;x+=6)g.lineTo(x,h-7-next()*4);
  g.lineTo(w-5,h-9);g.lineTo(w-5,10);g.quadraticCurveTo(w-5,5,w-12,5);g.closePath();g.clip();
  const wash=g.createLinearGradient(0,0,w*.75,h);
  wash.addColorStop(0,paper.base);wash.addColorStop(.8,paper.base);wash.addColorStop(1,paper.edge);
  g.fillStyle=wash;g.fillRect(0,0,w,h);
  for (let i=0;i<w*h/47;i++) {
    g.fillStyle=i%3?'rgba(98,75,49,.08)':'rgba(255,255,246,.40)';
    g.fillRect(next()*w,next()*h,1+next()*2,.55+next()*.85);
  }
  g.globalAlpha=.50;g.fillStyle=paper.rule;g.strokeStyle=paper.rule;g.lineWidth=1;
  if (paper.id==='rose') {
    for(let y=99;y<h-19;y+=18)for(let x=inset;x<w-inset;x+=18){g.beginPath();g.arc(x,y,1.05,0,Math.PI*2);g.fill()}
  } else {
    g.beginPath();
    for (let r=0;r<rows;r++) {const y=122+r*lineHeight;g.moveTo(inset-6,y+.5);g.lineTo(w-inset+4,y+.5)}
    g.stroke();
  }
  g.globalAlpha=1;
  if (paper.id==='cream') {
    g.strokeStyle='rgba(161,75,65,.36)';g.beginPath();g.moveTo(30,16);g.lineTo(30,h-12);g.stroke();
  }
  g.fillStyle=paper.stamp;g.font='bold 17px "Courier New", monospace';
  g.fillText('DEC  /  '+entry.day,inset,56);
  g.globalAlpha=.7;g.strokeStyle=paper.stamp;g.lineWidth=1.2;g.beginPath();
  g.moveTo(inset,66);g.lineTo(inset+109,66);g.stroke();g.globalAlpha=1;
  // A little four-point stamp, pressed at a slight angle by hand.
  g.save();g.translate(w-54,49);g.rotate(-.11);g.lineWidth=1.35;
  g.strokeRect(-11,-11,22,22);g.beginPath();
  g.moveTo(0,-7);g.quadraticCurveTo(1,-1,7,0);g.quadraticCurveTo(1,1,0,7);
  g.quadraticCurveTo(-1,1,-7,0);g.quadraticCurveTo(-1,-1,0,-7);g.stroke();g.restore();
  g.font=hand;g.fillStyle=paper.ink;
  for (let i=0;i<lines.length;i++) {
    const col=Math.floor(i/rows), row=i%rows;
    g.save();g.translate(inset+col*(columnW+gutter)+(next()-.5)*2,115+row*lineHeight);
    g.rotate((next()-.5)*.004);g.fillText(lines[i],0,0,columnW);g.restore();
  }
  g.restore();return surface;
}

function savedNotes() {
  const raw=localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  const stored=JSON.parse(raw);
  if (stored?.version!==1 || !Array.isArray(stored.notes)) throw new Error('Unrecognised notes');
  return stored.notes.filter(note=>
    note && typeof note.name==='string' && note.name.startsWith('dec-note-') &&
    typeof note.text==='string' && note.text.trim() && paperFor(note.paper) &&
    typeof note.day==='string' && /^\d\d$/.test(note.day) &&
    Number.isFinite(note.time)
  ).map(note=>({...note,text:limitedText(note.text)}));
}

export function createNoteEditor({register,canvas,onPlace,onError}) {
  const dialog=document.querySelector('#note-dialog'), form=document.querySelector('#note-form');
  const input=document.querySelector('#note-text'), date=document.querySelector('#note-date');
  const sheet=form.querySelector('.note-sheet'), submit=form.querySelector('.note-submit');
  const swatches=form.querySelector('#paper-colors'), seen=new Set();
  let day='01', chosen=papers[0], composing=false;
  // The native maxlength counts UTF-16 units. Limit the actual displayed
  // characters, and let IME composition finish before touching the value.
  input.removeAttribute('maxlength');
  input.setAttribute('aria-description','最多八十个字。Ctrl 或 Command 加回车可贴到书页。');
  function syncInput() {
    if (!composing) {
      const text=limitedText(input.value);
      if (text!==input.value) input.value=text;
    }
    input.setCustomValidity('');
    submit.disabled=!input.value.trim()||composing;
  }
  function choose(paper) {
    chosen=paper;sheet.style.setProperty('--note-paper',paper.base);
    input.style.color=paper.ink;date.style.color=paper.stamp;
    input.style.backgroundImage=paper.id==='rose'
      ? 'radial-gradient(circle,'+paper.rule+'80 .7px, transparent .9px)'
      : 'repeating-linear-gradient(transparent 0 28px,'+paper.rule+'80 28px 29px)';
    input.style.backgroundSize=paper.id==='rose'?'12px 12px':'auto';
    for (const b of swatches.children) b.setAttribute('aria-pressed',String(b.dataset.paper===paper.id));
  }
  swatches.replaceChildren();
  for (const paper of papers) {
    const button=document.createElement('button');button.type='button';
    button.setAttribute('aria-label',paper.label);button.title=paper.label;button.dataset.paper=paper.id;
    button.style.setProperty('--color',paper.base);button.addEventListener('click',()=>choose(paper));
    swatches.append(button);
  }
  choose(chosen);
  function addToTray(note) {
    if (seen.has(note.name)) return;
    const short=characters(note.text.replace(/\s+/g,' ')).slice(0,16).join('');
    register(note.name,{category:'prints',size:.55,label:'我的便笺 · '+short,own:true,time:note.time},renderNote(canvas,note));
    seen.add(note.name);
  }
  input.addEventListener('input',syncInput);
  input.addEventListener('compositionstart',()=>{composing=true;submit.disabled=true});
  input.addEventListener('compositionend',()=>{composing=false;syncInput()});
  dialog.addEventListener('keydown',e=>{
    e.stopPropagation();
    if (!e.isComposing && !composing && e.key==='Enter' && (e.ctrlKey||e.metaKey)) {
      e.preventDefault();if (!submit.disabled) form.requestSubmit();
    }
  });
  dialog.addEventListener('close',()=>{composing=false});
  form.querySelector('#cancel-note').addEventListener('click',()=>dialog.close());
  form.addEventListener('submit',e=>{
    e.preventDefault();if (composing) return;
    const text=limitedText(input.value).trim();
    if (!text) {syncInput();input.focus();return}
    const time=Date.now(), id=crypto.randomUUID();
    const note={name:'dec-note-'+id,text,paper:chosen.id,day,time};
    addToTray(note);
    let persisted=true;
    try {
      const entries=savedNotes();entries.push(note);
      localStorage.setItem(STORAGE_KEY,JSON.stringify({version:1,notes:entries}));
    } catch {persisted=false}
    dialog.close();onPlace(note.name);
    if (!persisted) onError?.('便笺已贴上。本次浏览器未能保存它，刷新后可能丢失。');
  });
  return {
    open(value) {
      if (dialog.open) {input.focus();return}
      day=dayOf(value);date.textContent='DECEMBER  '+day;date.removeAttribute('datetime');
      input.value='';composing=false;syncInput();dialog.showModal();input.focus({preventScroll:true});
    },
    restore() {
      try {const entries=savedNotes();entries.forEach(addToTray);return entries.length}
      catch {onError?.('暂时无法读取以前的便笺，仍可继续写。');return 0}
    }
  };
}
