const $=id=>document.getElementById(id);
const modal=$('modal');
function info(title,html){$('modal-title').textContent=title;$('modal-content').innerHTML=html;modal.showModal()}
function requestExit(){
if(!confirm('Выйти из игры?'))return;
window.close();
document.body.innerHTML='<main class="frame ended"><h1>Игра завершена</h1><p>Если вкладка осталась открытой, закройте её вручную.</p><a class="ornament-button" href="intro.html">Вернуться в игру</a></main>';
}
$('start').onclick=()=>location.href='play.html?level=1';
$('levels').onclick=()=>location.href='levels.html';
$('about').onclick=()=>location.href='about.html';
$('close').onclick=requestExit;
$('settings').onclick=()=>{
const sound=localStorage.getItem('sound')!=='false';
const music=localStorage.getItem('music')!=='false';
info('Настройки', '<label><input id="setting-sound" type="checkbox" '+(sound?'checked':'')+'> Звуковые эффекты</label><label><input id="setting-music" type="checkbox" '+(music?'checked':'')+'> Музыка (планируется)</label>');
for(const [id,key] of [['setting-sound','sound'],['setting-music','music']]){
$(id).onchange=e=>localStorage.setItem(key,String(e.target.checked));
}
};
$('contacts').onclick=e=>{e.preventDefault();info('Контакты','<p>Контактные данные разработчика будут добавлены перед публикацией.</p>')};
$('privacy').onclick=e=>{e.preventDefault();info('Конфиденциальность','<p>Данные прогресса и настройки сохраняются локально в браузере. Полная политика будет добавлена перед публичным запуском.</p>')};
$('modal-close').onclick=()=>modal.close();
