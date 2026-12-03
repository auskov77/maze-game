// Local SQLite API. Synchronous requests keep existing game flow intact.
const Progress={
 request(path,data){
  if(location.protocol==='file:')throw Error('Запустите игру через py server.py и откройте http://127.0.0.1:8000');
  const xhr=new XMLHttpRequest();
  xhr.open(data===undefined?'GET':'POST','/api/'+path,false);
  if(data!==undefined)xhr.setRequestHeader('Content-Type','application/json');
  xhr.send(data===undefined?null:JSON.stringify(data));
  const result=JSON.parse(xhr.responseText);
  if(xhr.status!==200)throw Error(result.error||'Ошибка сохранения');
  return result;
 },
 list(){return this.request('players')},
 active(){return this.list().find(p=>p.id===localStorage.getItem('mazeActive'))},
 select(id){if(this.list().some(p=>p.id===id))localStorage.setItem('mazeActive',id)},
 create(name){const p=this.request('players',{name:name.trim()});this.select(p.id);return p},
 get(){const p=this.active();return p?Math.min(5,Object.keys(p.results).length+1):0},
 complete(n,score){const id=localStorage.getItem('mazeActive');return this.request('complete',{id,level:n,score})},
 reset(){return this.request('reset',{id:localStorage.getItem('mazeActive')})}
};
if(location.protocol==='file:'){alert('Для сохранения профилей запустите py server.py в папке игры.');location.replace('http://127.0.0.1:8000/')}
