const Notebook={editing:null,fields:['Type','Title','Body','Assume','Gaps'],
init(){const $=id=>document.getElementById(id),list=()=>Store.get('proofs',[]);
const clear=()=>{this.editing=null;this.fields.slice(1).forEach(f=>$('p'+f).value='')};
const render=()=>{$('entries').replaceChildren(...list().map(e=>{const a=document.createElement('article'),t=document.createElement('p');t.textContent=`${e.Type}: ${e.Title}`;a.append(t);
for(const[label,fn]of[['Edit',()=>{this.editing=e.id;this.fields.forEach(f=>$('p'+f).value=e[f])}],['Delete',()=>{if(confirm('Delete this entry?')){Store.set('proofs',list().filter(x=>x.id!==e.id));if(this.editing===e.id)clear();render()}}]]){const b=document.createElement('button');b.textContent=label;b.onclick=fn;a.append(b)}return a}))};
$('pSave').onclick=()=>{if(!$('pTitle').value.trim())return alert('Add a title first.');const e={id:this.editing??Date.now()};this.fields.forEach(f=>e[f]=$('p'+f).value);Store.set('proofs',[e,...list().filter(x=>x.id!==e.id)]);this.editing=e.id;render()};
$('pNew').onclick=clear;
$('pExp').onclick=()=>download('pioneer-notes.md','# PIONEER research notes (unverified)\n\n'+Store.get('notes','')+'\n\n'+list().map(e=>`## ${e.Type}: ${e.Title}\n\n${e.Body}\n\n**Assumptions:** ${e.Assume}\n\n**Unresolved gaps:** ${e.Gaps}\n`).join('\n'));
render()}};
