export function address(input) {
  const raw = input.trim()
  const url = new URL(raw.includes('://') ? raw : 'http://' + raw)
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password ||
      url.pathname !== '/' || url.search || url.hash) throw Error('Укажите адрес без пути и пароля')
  return url.origin
}
export function iso(d) {
  return [d.getFullYear(), d.getMonth()+1, d.getDate()].map(n=>String(n).padStart(2,'0')).join('-')
}
export function month(d, shift=0) {
  return new Date(d.getFullYear(), d.getMonth()+shift, 1)
}
export function days(d) {
  const offset = (month(d).getDay()+6)%7
  return Array.from({length:42},(_,i)=>new Date(d.getFullYear(),d.getMonth(),1-offset+i))
}
export function daily(tasks,d) {
  return tasks.filter(t=>t.day===iso(d))
}
