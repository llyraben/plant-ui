import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
const types = {'/index.html':'text/html','/style.css':'text/css','/main.js':'text/javascript','/core.js':'text/javascript'}
createServer(async (req,res)=>{
  const path = req.url==='/'?'/index.html':req.url
  if (!Object.hasOwn(types,path)) return res.writeHead(404).end()
  res.setHeader('Content-Type',types[path]+'; charset=utf-8')
  res.end(await readFile('src'+path))
}).listen(8080,'0.0.0.0')
