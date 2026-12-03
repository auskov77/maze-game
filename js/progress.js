const Progress={
list(){try{return JSON.parse(localStorage.getItem('mazeProfiles')||'[]')}catch{return []}},
active(){return this.list().find(p=>p.id===localStorage.getItem('mazeActive'))},
save(list){localStorage.setItem('mazeProfiles',JSON.stringify(list))},
select(id){if(this.list().some(p=>p.id===id))localStorage.setItem('mazeActive',id)},
create(name){name=name.trim();if(!name||this.list().some(p=>p.name.toLowerCase()===name.toLowerCase()))throw Error('Введите уникальное имя');const p={id:Date.now().toString(36)+Math.random().toString(36).slice(2),name,results:{}};this.save([...this.list(),p]);this.select(p.id);return p},
get(){const p=this.active();return p?Math.min(5,Object.keys(p.results).length+1):0},
complete(n,score){const p=this.active();if(!p||n>this.get())return;p.results[n]=Math.max(p.results[n]||0,score);this.save(this.list().map(x=>x.id===p.id?p:x))},
reset(){const p=this.active();if(p){p.results={};this.save(this.list().map(x=>x.id===p.id?p:x))}}
};