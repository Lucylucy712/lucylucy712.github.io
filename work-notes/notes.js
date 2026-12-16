'use strict'
const form=document.querySelector('form'), field=document.querySelector('input')
const unlock=form.querySelector('button'), message=form.querySelector('[role=alert]')
const section=document.querySelector('section'), entries=document.querySelector('#entries')
const decode=value=>Uint8Array.from(atob(value),c=>c.charCodeAt(0))
let generation=0
function lock(){
  generation++
  entries.replaceChildren()
  field.value=''
  message.textContent=''
  section.hidden=true
  form.hidden=false
  unlock.disabled=false
}
section.querySelector('button').onclick=()=>{lock();field.focus()}
window.addEventListener('pagehide',lock)
window.addEventListener('pageshow',lock)
form.onsubmit=async event=>{
  event.preventDefault()
  const request=++generation
  unlock.disabled=true
  message.textContent=''
  const bytes=new TextEncoder().encode(field.value)
  field.value=''
  let loaded=false
  try{
    const response=await fetch('notes.json',{cache:'no-store'})
    if(!response.ok)throw Error()
    const data=await response.json()
    const base=await crypto.subtle.importKey('raw',bytes,'PBKDF2',false,['deriveKey'])
    const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:decode(data.salt),iterations:600000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['decrypt'])
    loaded=true
    const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(data.iv)},key,decode(data.content))
    if(request!==generation)return
    const notes=JSON.parse(new TextDecoder().decode(raw))
    entries.replaceChildren()
    if(!notes.length)entries.append(Object.assign(document.createElement('p'),{textContent:'No notes yet.'}))
    for(const note of notes){
      const article=document.createElement('article')
      for(const [tag,text] of [['h2',note.title],['p',note.body]]){
        const item=document.createElement(tag)
        item.textContent=text
        article.append(item)
      }
      entries.append(article)
    }
    form.hidden=true
    section.hidden=false
    section.querySelector('button').focus()
  }catch{
    if(request!==generation)return
    message.textContent=loaded?'Unable to unlock. Check your password.':'Unable to load notes. Please reload the page.'
    field.focus()
  }finally{
    bytes.fill(0)
    if(request===generation)unlock.disabled=false
  }
}
