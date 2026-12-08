const $=id=>document.getElementById(id);
const modal=$('modal');
function info(title,html){$('modal-title').textContent=title;$('modal-content').innerHTML=html;modal.showModal()}
function requestExit(){
if(!confirm('Выйти из игры?'))return;
window.close();
document.body.innerHTML='<main class="frame ended"><h1>Игра завершена</h1><p>Если вкладка осталась открытой, закройте её вручную.</p><a class="ornament-button" href="intro.html">Вернуться в игру</a></main>';
}
function showStartProfileChooser(){
 $('modal-close').hidden=true;
 const content=$('modal-content');content.replaceChildren();
 $('modal-title').textContent='Выбор профиля';
 const profiles=Progress.options();
 const label=document.createElement('label');label.htmlFor='start-profile';label.textContent='Профиль для новой игры';
 const select=document.createElement('select');select.id='start-profile';
 for(const profile of profiles)select.add(new Option(profile.name,profile.id));
 const active=Progress.active();if(active)select.value=active.id;
 const note=document.createElement('p');note.textContent=active?'Текущий активный профиль: '+active.name+'. Подтвердите выбор или выберите другой.':'Выберите профиль и подтвердите запуск.';
 const actions=document.createElement('div');actions.className='game-actions';
 const confirmButton=document.createElement('button');confirmButton.type='button';confirmButton.textContent='Продолжить игру';
 confirmButton.onclick=()=>{
  const profile=profiles.find(item=>item.id===select.value);if(!profile)return;
  try{Progress.select(profile.id)}catch(error){note.textContent=error.message;return}
  const query=new URLSearchParams({profile:profile.id});
  if(profile.demo){location.href='levels.html?'+query.toString();return}
  query.set('level','easy');location.href='play.html?'+query.toString();
 };
 const cancelButton=document.createElement('button');cancelButton.type='button';cancelButton.textContent='Отмена';cancelButton.onclick=()=>modal.close();
 actions.append(confirmButton,cancelButton);content.append(label,select,note,actions);modal.showModal();
}
$('start').onclick=showStartProfileChooser;
$('profile').onclick=()=>location.href='profiles.html';
$('about').onclick=()=>location.href='about.html';
$('settings').onclick=()=>location.href='settings.html';
$('results').onclick=()=>location.href='results.html';
$('contacts').onclick=e=>{e.preventDefault();info('Контакты','<p>Контактные данные разработчика будут добавлены перед публикацией.</p>')};
$('privacy').onclick=e=>{e.preventDefault();info('Конфиденциальность','<p>Данные прогресса и настройки сохраняются локально в браузере. Полная политика будет добавлена перед публичным запуском.</p>')};
$('modal-close').onclick=()=>modal.close();
modal.addEventListener('close',()=>{$('modal-close').hidden=false});
$('exit').onclick=requestExit;
