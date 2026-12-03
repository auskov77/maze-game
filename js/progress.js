const Progress={
 ensureDemo(list){
  if(list.some(p=>p.name.toLowerCase()==='demo'))return list;
  let id='demo';while(list.some(p=>p.id===id))id+='-default';
  return [{id,name:'Demo',registeredAt:null,results:{}},...list];
 },
 list(){
  const raw=localStorage.getItem('mazeProfiles');
  const list=raw?ProfileFile.parse(JSON.stringify({version:1,players:JSON.parse(raw)})):[];
  const profiles=this.ensureDemo(list);
  if(profiles!==list)this.save(profiles);
  return profiles;
 },
 active(){return this.list().find(p=>p.id===localStorage.getItem('mazeActive'))},
 save(list){localStorage.setItem('mazeProfiles',JSON.stringify(this.ensureDemo(list)))},
 select(id){if(this.list().some(p=>p.id===id))localStorage.setItem('mazeActive',id)},
 create(name){name=name.trim();if(!name||name.length>40||this.list().some(p=>p.name.toLowerCase()===name.toLowerCase()))throw Error('Введите уникальное имя до 40 символов');const p={id:Date.now().toString(36)+Math.random().toString(36).slice(2),name,registeredAt:new Date().toISOString(),results:{}};this.save([...this.list(),p]);this.select(p.id);return p},
 get(){const p=this.active();return p?Math.min(5,Object.keys(p.results).length+1):0},
 complete(n,score){const p=this.active();if(!p||!Number.isInteger(n)||n<1||n>this.get()||!Number.isSafeInteger(score)||score<0)throw Error('Некорректный результат');p.results[n]=Math.max(p.results[n]||0,score);this.save(this.list().map(x=>x.id===p.id?p:x));return ProfileFile.sync()},
 reset(){const p=this.active();if(p){p.results={};this.save(this.list().map(x=>x.id===p.id?p:x))}return ProfileFile.sync()}
};