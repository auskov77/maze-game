const $=id=>document.getElementById(id);
const modal=$('modal');
function info(title,html){$('modal-title').textContent=title;$('modal-content').innerHTML=html;modal.showModal()}
function requestExit(){
if(!confirm('Выйти из игры?'))return;
window.close();
document.body.innerHTML='<main class="frame ended"><h1>Игра завершена</h1><p>Если вкладка осталась открытой, закройте её вручную.</p><a class="ornament-button" href="intro.html">Вернуться в игру</a></main>';
}
$('start').onclick=()=>location.href='profiles.html';
$('levels').onclick=()=>location.href='profiles.html';
$('about').onclick=()=>location.href='about.html';

$('settings').onclick=()=>location.href='settings.html';
$('results').onclick=()=>location.href='results.html';
$('contacts').onclick=e=>{e.preventDefault();info('Контакты','<p>Контактные данные разработчика будут добавлены перед публикацией.</p>')};
$('privacy').onclick=e=>{e.preventDefault();info('Конфиденциальность','<p>Данные прогресса и настройки сохраняются локально в браузере. Полная политика будет добавлена перед публичным запуском.</p>')};
$('modal-close').onclick=()=>modal.close();

$('exit').onclick=requestExit;
