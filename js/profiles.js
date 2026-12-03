const $=id=>document.getElementById(id);
function render(){const list=Progress.options();$('profiles').replaceChildren(...list.map(p=>new Option(p.name,p.id)));if(!Progress.active()&&list.length)Progress.select(list[0].id);if(Progress.active())$('profiles').value=Progress.active().id;$('restart').disabled=Progress.isDemo();$('resume').textContent=Progress.isDemo()?'Играть (Demo)':'Продолжить прохождение';$('resume').disabled=false}
async function status(){try{const h=await ProfileFile.handle();$('file-status').textContent=h?(localStorage.getItem('mazeFilePending')?'JSON не обновлён. Экспортируйте данные или создайте файл заново.':'Подключён: '+h.name):'Сохранение в браузере. Для копии на диске создайте или экспортируйте JSON.'}catch{$('file-status').textContent='Подключение файла недоступно. Используйте импорт и экспорт.'}}
async function action(fn){try{await fn();render();await status()}catch(e){if(e.name!=='AbortError')$('message').textContent=e.message}}
$('profiles').onchange=e=>{Progress.select(e.target.value);render()};
$('register').onsubmit=e=>{e.preventDefault();action(async()=>{Progress.create($('name').value);$('name').value='';$('message').textContent='Профиль создан';await ProfileFile.sync()})};
$('restart').onclick=()=>{if(confirm('Сбросить прогресс выбранного профиля?'))action(async()=>{await Progress.reset();location.href='play.html?level=1'})};
$('resume').onclick=()=>location.href='levels.html';
$('connect-file').onclick=()=>action(()=>ProfileFile.connect());
$('create-file').onclick=()=>action(()=>ProfileFile.create());
$('export-file').onclick=()=>action(()=>ProfileFile.export());
$('import-file').onclick=()=>$('json-input').click();
$('json-input').onchange=()=>action(async()=>{const f=$('json-input').files[0];if(!f)return;const list=ProfileFile.parse(await f.text());if(confirm('Заменить текущие профили данными JSON?')){Progress.save(list);await ProfileFile.sync()}$('json-input').value=''});
render();if(localStorage.getItem('mazeFilePending'))ProfileFile.sync().then(status);else status();