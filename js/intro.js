const chapters=[
['Маленький путешественник','Наш герой — отважный искатель приключений, привыкший к опасным путешествиям и древним загадкам. Однажды он узнал о легендарном Лабиринте, где, по преданиям, скрыт артефакт, исполняющий желания.'],
['Таинственная находка','После долгого пути среди гор путешественник обнаружил древние каменные ворота. Загадочные знаки на стенах указывали на вход в легендарный Лабиринт.'],
['Ловушка','Стоило герою переступить порог, как тяжёлые ворота захлопнулись. Обратного пути больше не было. Теперь ему предстояло найти другой выход.'],
['Путь к свободе','Внутри его ожидали пропасти, острые шипы и коварные ловушки. Чтобы открыть путь дальше, путешественнику придётся отыскать спрятанные ключи.'],
['Начало приключения','Вдалеке показался клетчатый финишный флаг. Герой поправил свой красный шарф и решительно шагнул вперёд. Теперь судьба путешественника в твоих руках!']
];
let current=0;
const $=id=>document.getElementById(id);
const dots=chapters.map((_,i)=>{
const b=document.createElement('button');
b.type='button';b.className='dot';b.setAttribute('aria-label','Показать кадр '+(i+1));
b.onclick=()=>show(i);$('dots').append(b);return b;
});
function show(i){
current=Math.max(0,Math.min(4,i));
$('story-image').src='assets/intro/slide-'+(current+1)+'.webp';
$('story-image').alt=chapters[current][0];
$('chapter-number').textContent=(current+1)+' из 5';
$('chapter-title').textContent=chapters[current][0];
$('chapter-description').textContent=chapters[current][1];
$('previous').disabled=current===0;
$('next').disabled=current===4;
dots.forEach((b,j)=>b.setAttribute('aria-current',String(j===current)));
}
$('previous').onclick=()=>show(current-1);
$('next').onclick=()=>show(current+1);
$('exit').onclick=()=>{
if(!confirm('Выйти из игры?'))return;
window.close();
document.body.innerHTML='<main class="frame ended"><h1>Игра завершена</h1><p>Если вкладка осталась открытой, закройте её вручную.</p><a class="ornament-button" href="intro.html">Вернуться к истории</a></main>';
};
document.addEventListener('keydown',e=>{
if(e.key==='ArrowLeft'){e.preventDefault();show(current-1)}
if(e.key==='ArrowRight'){e.preventDefault();show(current+1)}
});
show(0);
