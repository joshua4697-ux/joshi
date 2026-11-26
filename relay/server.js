import {createServer} from 'node:http';
import {WebSocketServer} from 'ws';

const port=Number(process.env.PORT||process.env.RELAY_PORT||8787);
const server=createServer((req,res)=>{
  res.writeHead(200,{'content-type':'application/json'});
  res.end(JSON.stringify({service:'PartyBrett Relay',status:'online'}));
});
const wss=new WebSocketServer({server}), rooms=new Map();
function members(room){if(!rooms.has(room))rooms.set(room,new Set());return rooms.get(room)}
wss.on('connection',ws=>{let current='';ws.on('message',raw=>{let m;try{m=JSON.parse(raw)}catch{return}if(!/^[A-Z0-9]{6}$/.test(m.room||''))return;if(current!==m.room){if(current)members(current).delete(ws);current=m.room;members(current).add(ws)}for(const peer of members(current))if(peer!==ws&&peer.readyState===1)peer.send(JSON.stringify(m))});ws.on('close',()=>{if(current){members(current).delete(ws);if(!members(current).size)rooms.delete(current)}})});
server.listen(port,()=>console.log(`PartyBrett relay listening on ${port}`));
