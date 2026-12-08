const $=id=>document.getElementById(id);
function render(){
 const list=Progress.options();
 $('profiles').replaceChildren(...list.map(p=>new Option(p.name,p.id)));
 const active=Progress.active();
 if(active){$('profiles').value=active.id;$('active-profile').textContent='Активный профиль: '+active.name}
 else $('active-profile').textContent='Активный профиль не выбран';
 $('restart').disabled=Progress.isDemo();
 $('resume').textContent=Progress.isDemo()?'Играть (Demo)':'Продолжить прохождение';
 $('resume').disabled=false;
 const selected=list.find(p=>p.id===$('profiles').value);
 $('delete-profile').hidden=!selected||selected.demo;
 $('delete-profile').disabled=!selected||selected.demo;
}
async function status(){
 try{const h=await ProfileFile.handle();$('file-status').textContent=h?(localStorage.getItem('mazeFilePending')?'JSON не обновлён. Экспортируйте данные или создайте файл заново.':'Подключён: '+h.name):'Сохранение в браузере. Для копии на диске создайте или экспортируйте JSON.'}
 catch{$('file-status').textContent='Подключение файла недоступно. Используйте импорт и экспорт.'}
}
async function action(fn){try{await fn();render();await status()}catch(e){if(e.name!=='AbortError')$('message').textContent=e.message}}
$('profiles').onchange=e=>{Progress.select(e.target.value);render();location.href='index.html?menu=1'};
$('register').onsubmit=e=>{e.preventDefault();action(async()=>{Progress.create($('name').value);$('name').value='';$('message').textContent='Профиль создан';await ProfileFile.sync()})};
$('restart').onclick=()=>{if(confirm('Сбросить прогресс выбранного профиля?'))action(async()=>{await Progress.reset();location.href='play.html?level=1'})};
$('delete-profile').onclick=()=>{
 const profile=Progress.options().find(p=>p.id===$('profiles').value);
 if(!profile||profile.demo||profile.id===Progress.demoId||Progress.isDemoName(profile.name)){$('message').textContent='Профиль Demo нельзя удалить';render();return}
 if(!confirm('Удалить профиль «'+profile.name+'»? Все сохранённые результаты этого профиля будут удалены. Отмените действие, чтобы сохранить данные.'))return;
 action(async()=>{
  const activeId=Progress.read('mazeActive');
  Progress.save(Progress.list().filter(p=>p.id!==profile.id));
  if(activeId===profile.id)localStorage.removeItem('mazeActive');
  const handle=await ProfileFile.handle();
  const synced=handle?await ProfileFile.sync():true;
  $('message').textContent=synced?'Профиль «'+profile.name+'» удалён. Данные остальных профилей сохранены.':'Профиль удалён из браузера; подключённый JSON не обновлён. Экспортируйте данные повторно.';
 });
};
$('resume').onclick=()=>location.href='levels.html';
$('connect-file').onclick=()=>action(()=>ProfileFile.connect());
$('create-file').onclick=()=>action(()=>ProfileFile.create());
$('export-file').onclick=()=>action(()=>ProfileFile.export());
$('import-file').onclick=()=>$('json-input').click();
$('json-input').onchange=()=>action(async()=>{const f=$('json-input').files[0];if(!f)return;const list=ProfileFile.parse(await f.text());if(confirm('Заменить текущие профили данными JSON?')){Progress.save(list);await ProfileFile.sync()}$('json-input').value=''});
render();if(Progress.read('mazeFilePending'))ProfileFile.sync().then(status);else status();