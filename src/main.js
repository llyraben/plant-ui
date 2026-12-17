import {address, iso, days, month, daily} from './core.js'
const $ = id=>document.getElementById(id)
const form = $('editor')
let selected = new Date(), tasks = [], server, editing
const format = (d,opts)=>d.toLocaleDateString('ru-RU',opts)
function element(tag,text) {
  const el=document.createElement(tag)
  el.textContent=text
  return el
}
function button(text,action) {
  const b=element('button',text)
  b.onclick=action
  return b
}
async function request(base,path='',method='GET',data) {
  const res=await fetch(base+'/tasks'+path,{
    method, signal:AbortSignal.timeout(8000),
    headers:data?{'Content-Type':'application/json'}:{}, body:JSON.stringify(data)
  })
  if (!res.ok) throw Error((await res.json()).error || 'Ошибка сервера')
  if(res.status!==204) return res.json()
}
function edit(task) {
  editing=task?.id
  form.reset()
  for(const key of ['plant','day','kind','note']) {
    if(task) form.elements[key].value=task[key]
  }
  if(!task) form.elements.day.value=iso(selected)
  $('cancel').hidden=!task
  form.querySelector('legend').textContent=task?'Изменить задачу':'Запланировать уход'
}
function select(d) {
  selected=d
  edit()
  render()
}
function render() {
  $('title').textContent=format(selected,{month:'long',year:'numeric'})
  $('date').textContent=format(selected,{day:'numeric',month:'long'})
  $('calendar').replaceChildren(...days(selected).map(d=>{
    const b=button(d.getDate(),()=>select(d))
    b.title=iso(d)
    if(d.getMonth()!==selected.getMonth()) b.className='muted'
    if(iso(d)===iso(selected)) b.className='active'
    const items=daily(tasks,d)
    if(items.length) b.append(element('small',items.every(t=>t.done)?'🟢':'🟠'))
    return b
  }))
  const list=$('list')
  list.replaceChildren()
  for(const t of daily(tasks,selected)){
    const card=element('article','')
    const name=element(t.done?'s':'b',t.plant+' · '+t.kind)
    card.append(name,element('p',t.note),
      button(t.done?'Вернуть':'Готово',()=>save('/'+t.id,'PATCH',{done:!t.done})),
      button('Изменить',()=>edit(t)),
      button('Удалить',()=>{if(confirm('Удалить задачу?')) save('/'+t.id,'DELETE')}))
    list.append(card)
  }
  if(!list.children.length) list.textContent=server?'На этот день задач нет':'Нет подключения'
  form.querySelector('fieldset').disabled=!server
}
async function connect(e){
  e?.preventDefault()
  try {
    const base=address($('host').value)
    const result=await request(base)
    if(!Array.isArray(result)) throw Error('Неверный ответ')
    localStorage.setItem('server',base)
    server=base
    tasks=result
    $('status').textContent='Подключено к '+base
  } catch {
    server=null
    tasks=[]
    $('status').textContent='Не удалось подключиться. Проверьте адрес и запуск сервера.'
  }
  select(selected)
}
async function save(path,method,data){
  try {
    const result=await request(server,path,method,data)
    tasks=await request(server)
    select(result?new Date(result.day+'T12:00:00'):selected)
    $('status').textContent='Изменения сохранены · '+server
  } catch(err){ $('status').textContent='Проверьте данные и подключение. '+err.message }
}
form.onsubmit=e=>{
  e.preventDefault()
  save(editing?'/'+editing:'',editing?'PATCH':'POST',Object.fromEntries(new FormData(form)))
}
$('cancel').onclick=()=>edit()
$('connect').onsubmit=connect
$('prev').onclick=()=>select(month(selected,-1))
$('next').onclick=()=>select(month(selected,1))
$('today').onclick=()=>select(new Date())
$('week').append(...'Пн Вт Ср Чт Пт Сб Вс'.split(' ').map(s=>element('span',s)))
select(selected)
$('host').value=localStorage.getItem('server')||'localhost:5000'
if(localStorage.getItem('server')) connect()
