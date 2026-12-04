/* Browser controller. Translation data and reward labels are supplied by app.js. */
(function(root){
'use strict';
root.startPsychogunUI=function({en,jp,rewardNames}){
  const $=id=>document.getElementById(id), codec=root.psychogun_card;
  let lang='en', nameMode='native', valState=null, genState='ready', message=null, copyState=null, rows=[];
  const drafts={native:'COBRA',hex:''};
  const t=k=>(lang==='ja'?jp:en)[k]||en[k]||k;
  const hex=n=>n.toString(16).toUpperCase().padStart(2,'0');
  const rewardLabel=bit=>rewardNames[lang][Math.log2(bit)]||t('combinedLabel');
  const rawName=()=>codec.parseName($('cardName').value,nameMode);
  const selected=()=>[...$('rewards').querySelectorAll('input:checked')].map(x=>Number(x.value));
  const experimental=()=> $('combined').checked||Number($('key').value)!==0||Number($('version').value)!==0;
  function make(tag,text){const el=document.createElement(tag);if(text!==undefined)el.textContent=text;return el}
  for(let i=0;i<8;i++){
    const label=make('label');label.className='reward';
    const input=make('input');input.type='checkbox';input.checked=true;input.value=1<<i;
    const span=make('span');span.className='reward-text';span.dataset.reward=i;
    label.append(input,span,make('code',hex(1<<i)));$('rewards').append(label);
  }
  const chars=Object.keys(codec.nativeTable);
  const groups=[['latinChars',chars.filter(c=>/^[A-Za-z0-9]$/.test(c))],['hiraganaChars',chars.filter(c=>/^[\u3041-\u3096]$/.test(c))],['katakanaChars',chars.filter(c=>/^[\u30A1-\u30FA]$/.test(c))],['symbolChars',chars.filter(c=>!(/^[A-Za-z0-9\u3041-\u3096\u30A1-\u30FA]$/.test(c)))]];
  for(const [key,values] of groups){
    const group=make('div');group.className='char-group';const heading=make('div');heading.dataset.dynamic=key;group.append(heading);
    const grid=make('div');grid.className='char-grid';
    for(const ch of values){const button=make('button',ch===' '?'␣':ch);button.type='button';button.dataset.char=ch;button.onclick=()=>insertChar(ch);grid.append(button)}
    group.append(grid);$('charPalette').append(group);
  }
  function insertChar(ch){const input=$('cardName');if(nameMode!=='native')return;const start=input.selectionStart??input.value.length,end=input.selectionEnd??start;const value=input.value.slice(0,start)+ch+input.value.slice(end);if([...value].length>9){$('nameError').textContent=t('nameLength');return}input.value=value;input.focus();input.setSelectionRange(start+ch.length,start+ch.length);changedName()}
  function renderStatus(){
    $('genStatus').textContent=t(genState);$('genStatus').classList.toggle('error-text',genState==='invalid');
    $('genMessage').hidden=!message;$('genMessage').textContent=message?t(message):'';
    $('experimentWarning').hidden=!experimental();$('experimentWarning').textContent=t('combinedWarning');
    $('copyStatus').textContent=copyState?t(copyState):'';
  }
  function renderCodes(){
    const list=$('passwordList');list.replaceChildren();
    for(const row of rows){const item=make('div');item.className='password-row';
      const label=make('span',$('combined').checked?t('combinedLabel')+' (0x'+hex(row.mask)+')':rewardLabel(row.mask));
      const code=make('code',row.password),button=make('button',t('copyOne'));button.type='button';button.className='minor';button.onclick=()=>copyText(row.password);
      item.append(label,code,button);list.append(item)}
    $('copy').disabled=!rows.length;renderStatus();
  }
  function generate(explicit=false){
    const bits=selected();$('mask').value='0x'+hex(bits.reduce((a,b)=>a|b,0));$('count').textContent=bits.length+' / 8';
    rows=[];message=null;copyState=null;$('nameError').textContent='';
    try{const name=rawName();$('bytes').value=[...name].map(hex).join(' ');$('bytes').classList.remove('error-text');$('cardName').removeAttribute('aria-invalid');
      try{if($('key').value==='')throw Error('range');rows=codec.generateSelected(name,bits,{combined:$('combined').checked,key:Number($('key').value),version:Number($('version').value)});genState=explicit?'updated':'ready'}catch(e){genState='invalid';message=e.message}
    }catch(e){$('bytes').value='';$('bytes').classList.add('error-text');$('cardName').setAttribute('aria-invalid','true');$('nameError').textContent=t(e.message);genState='invalid';message=e.message}
    renderCodes();
  }
  function renderValidation(){
    const box=$('valResult');box.replaceChildren();box.classList.toggle('error',!!valState?.error);
    $('valStatus').classList.toggle('error-text',!!valState?.error);$('valStatus').textContent=t(!valState?'waiting':valState.stale?'stale':valState.error?'invalid':'valid');
    if(!valState||valState.stale){box.textContent=t('valPlaceholder');return}if(valState.error){box.textContent=t(valState.error);return}
    const r=valState.result;box.append(make('p',t('validDetail')),make('strong',t('mask')+': 0x'+hex(r.mask)+' | '+t('key')+': '+r.key+' | '+t('version')+': '+r.version),make('p',t('flags')+': '+(Array.from({length:8},(_,i)=>1<<i).filter(bit=>r.mask&bit).map(rewardLabel).join(', ')||'—')));
    if(r.mask===0||(r.mask&(r.mask-1))!==0||r.key||r.version)box.append(make('p',t('combinedWarning')));
  }
  function stale(){if(valState){valState={stale:true};renderValidation()}}
  function changedName(){generate();stale()}
  function translate(next){lang=next;document.documentElement.lang=lang;for(const id of ['en','jp'])$(id).setAttribute('aria-pressed',String(id===(lang==='ja'?'jp':'en')));
    document.querySelectorAll('[data-i]').forEach(el=>el.textContent=t(el.dataset.i));document.querySelectorAll('[data-reward]').forEach(el=>el.textContent=rewardNames[lang][Number(el.dataset.reward)]);document.querySelectorAll('[data-dynamic]').forEach(el=>el.textContent=t(el.dataset.dynamic));
    $('nameHelp').textContent=t(nameMode==='native'?'asciiHelp':'hexHelp');generate();renderValidation();
  }
  function setMode(next){
    if(next===nameMode)return;drafts[nameMode]=$('cardName').value;let bytes;
    try{bytes=rawName()}catch{}
    let value=drafts[next];if(bytes){try{value=next==='hex'?[...bytes].map(hex).join(' '):codec.displayName(bytes)}catch(e){$('nameError').textContent=t(e.message);return}}
    nameMode=next;$('nativeMode').setAttribute('aria-pressed',String(next==='native'));$('hexMode').setAttribute('aria-pressed',String(next==='hex'));$('namePicker').hidden=next!=='native';$('cardName').value=value;$('nameHelp').textContent=t(next==='native'?'asciiHelp':'hexHelp');changedName();
  }
  function setView(view){document.querySelectorAll('[data-panel]').forEach(el=>el.hidden=el.dataset.panel!==view);document.querySelectorAll('[data-view]').forEach(el=>{el.classList.toggle('active',el.dataset.view===view);el.setAttribute('aria-pressed',String(el.dataset.view===view))});$('identity').hidden=!['generate','validate'].includes(view)}
  async function copyText(text){
    try{if(!navigator.clipboard)throw Error();await navigator.clipboard.writeText(text);copyState='copied'}catch{const a=make('textarea');a.value=text;document.body.append(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch{}a.remove();copyState=ok?'copied':'copyFail'}renderStatus();
  }
  $('en').onclick=()=>translate('en');$('jp').onclick=()=>translate('ja');$('nativeMode').onclick=()=>setMode('native');$('hexMode').onclick=()=>setMode('hex');
  $('demo').onclick=()=>{$('cardName').value=nameMode==='native'?'COBRA':[...codec.parseName('COBRA')].map(hex).join(' ');changedName()};
  $('cardName').oncompositionstart=()=>{rows=[];genState='ready';message=null;copyState=null;renderCodes();stale()};
  $('cardName').oninput=e=>{if(!e.isComposing)changedName()};$('cardName').oncompositionend=changedName;
  $('rewards').onchange=()=>generate();for(const id of ['all','none'])$(id).onclick=()=>{$('rewards').querySelectorAll('input').forEach(x=>x.checked=id==='all');generate()};
  $('key').oninput=()=>generate();$('version').onchange=()=>generate();$('combined').onchange=()=>generate();$('generate').onclick=()=>generate(true);
  $('passwordInput').oninput=()=>{$('passwordInput').value=$('passwordInput').value.toUpperCase();stale()};
  $('validate').onclick=()=>{try{valState={result:codec.decode($('passwordInput').value,rawName())}}catch(e){valState={error:e.message}}renderValidation()};
  $('copy').onclick=()=>copyText(rows.map(row=>row.password).join('\n'));document.querySelectorAll('[data-view]').forEach(el=>el.onclick=()=>setView(el.dataset.view));
  setView('generate');translate('en');
};
})(globalThis);
