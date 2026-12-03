const Progress={
 read(key){try{return localStorage.getItem(key)}catch{return null}},
 isDemoName(name){return name.trim().toLowerCase()==='demo'},
 demoId:'@demo-mode',
 list(){
  const raw=this.read('mazeProfiles');
  let list;try{list=raw?ProfileFile.parse(JSON.stringify({version:1,players:JSON.parse(raw)})):[]}catch{return []}
  const clean=list.filter(p=>!this.isDemoName(p.name));
  if(clean.length!==list.length){
   if(list.some(p=>this.isDemoName(p.name)&&p.id===this.read('mazeActive')))localStorage.removeItem('mazeActive');
   this.save(clean);
   localStorage.setItem('mazeFilePending','1');
  }
  return clean;
 },
 options(){return [{id:this.demoId,name:'Demo',demo:true,results:{}},...this.list()]},
 active(){const id=this.read('mazeActive');return this.options().find(p=>p.id===id)||this.options()[0]},
 isDemo(){return this.active().demo===true},
 save(list){localStorage.setItem('mazeProfiles',JSON.stringify(list.filter(p=>!this.isDemoName(p.name))))},
 select(id){if(this.options().some(p=>p.id===id)){try{localStorage.setItem('mazeActive',id)}catch(e){if(id!==this.demoId)throw Error('Браузер блокирует сохранение профилей')}}},
 create(name){name=name.trim();if(!name||name.length>40||this.isDemoName(name)||this.list().some(p=>p.name.toLowerCase()===name.toLowerCase()))throw Error('Введите уникальное имя до 40 символов (Demo зарезервировано)');const p={id:Date.now().toString(36)+Math.random().toString(36).slice(2),name,registeredAt:new Date().toISOString(),results:{}};this.save([...this.list(),p]);this.select(p.id);return p},
 get(){const p=this.active();return p.demo?1:Math.min(5,Object.keys(p.results).length+1)},
 complete(n,score){const p=this.active();if(!Number.isInteger(n)||n<1||n>this.get()||!Number.isSafeInteger(score)||score<0)throw Error('Некорректный результат');if(p.demo)return Promise.resolve(true);p.results[n]=Math.max(p.results[n]||0,score);this.save(this.list().map(x=>x.id===p.id?p:x));return ProfileFile.sync()},
 reset(){const p=this.active();if(p.demo)return Promise.resolve(true);p.results={};this.save(this.list().map(x=>x.id===p.id?p:x));return ProfileFile.sync()}
};