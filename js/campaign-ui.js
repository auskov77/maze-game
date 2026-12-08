(function(){
  const byId=id=>document.getElementById(id);
  const modal=byId('modal');
  const query=new URLSearchParams(location.search);
  const progressApi=typeof Progress!=='undefined'?Progress:null;
  const profileOptions=progressApi?.options?.()||[];
  const requestedProfile=profileOptions.find(item=>item.id===query.get('profile'));
  const sessionProfile=requestedProfile||progressApi?.active?.()||{id:'@demo-mode',name:'Demo',demo:true};
  const demoSession=sessionProfile.demo===true;
  if(requestedProfile&&progressApi)progressApi.select(requestedProfile.id);
  const validLevels=['easy','medium','hard'];
  const requestedLevel=query.get('level');
  const initialLevel=demoSession&&validLevels.includes(requestedLevel)?requestedLevel:(validLevels.includes(requestedLevel)?requestedLevel:'easy');
  const levelNumbers={easy:1,medium:2,hard:3};
  const menuLink=modal.querySelector('a');
  let started=false,finished=false,mode='ready',levelSeconds=0,lives=3,score=0,coinsScored=0,keyScored=false,resultRecorded=false;
  const timeText=seconds=>String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(Math.floor(seconds%60)).padStart(2,'0');
  function syncHud(){
    byId('game-title').textContent='Побег из лабиринта';
    byId('time').textContent=timeText(levelSeconds);
    byId('score').textContent='\u041e\u0447\u043a\u0438: '+score;
    byId('keys').textContent='\u041a\u043b\u044e\u0447\u0438: '+(sandboxKeyCollected?1:0)+' / 1';
    byId('lives').innerHTML=Array.from({length:3},(_,i)=>'<span class="life-heart'+(i>=lives?' spent':'')+'" aria-hidden="true">&#10084;</span>').join('');
  }
  function stopAmbient(){if(typeof stopSandboxWaterAudio==='function')stopSandboxWaterAudio()}
  function resumeAmbient(){if(typeof startSandboxWaterAudio==='function')startSandboxWaterAudio()}
  if(menuLink)menuLink.addEventListener('click',stopAmbient);
  function closeModal(){if(modal.open)modal.close();}
  function modalPortrait(file,accent){
    const effect=byId('effect');effect.replaceChildren();
    if(accent)effect.innerHTML='<span class="trumpet" aria-hidden="true">'+accent+'</span>';
    const img=document.createElement('img');img.src='/assets/hero/'+file+'.webp';img.alt='';
    img.onerror=()=>img.remove();effect.append(img);
  }
  function resultText(){
    const total=activeSandboxLevel?activeSandboxLevel.items.filter(x=>x.kind==='coin').length:0;
    return (demoSession?'Demo · результат этой сессии · ':'')+'\u041e\u0447\u043a\u0438: '+score+' \u00b7 \u041c\u043e\u043d\u0435\u0442\u044b: '+sandboxCoinCount+'/'+total+' \u00b7 \u0412\u0440\u0435\u043c\u044f: '+timeText(levelSeconds);
  }
  function openDialog(type){
    mode=type;
    if(menuLink)menuLink.hidden=type==='win'&&(demoSession||sandboxLevelKey==='hard');
    const title=byId('title'),action=byId('action'),result=byId('result');
    if(type==='pause'){
      title.textContent='\u041f\u0430\u0443\u0437\u0430';modalPortrait('sleeping','&#128164;');
      result.textContent=resultText();action.textContent='\u041f\u0440\u043e\u0434\u043e\u043b\u0436\u0438\u0442\u044c';
      action.onclick=resumeGame;AudioFX.snoreStart();stopAmbient();
    }else if(type==='lose'){
      title.textContent='\u0423\u0440\u043e\u0432\u0435\u043d\u044c \u043d\u0435 \u043f\u0440\u043e\u0439\u0434\u0435\u043d';modalPortrait('sad','');
      result.textContent=resultText();action.textContent='\u041d\u0430\u0447\u0430\u0442\u044c \u0437\u0430\u043d\u043e\u0432\u043e';
      action.onclick=()=>selectSandboxLevel(sandboxLevelKey);AudioFX.lose();stopAmbient();
    }else{
      const final=!demoSession&&sandboxLevelKey==='hard';
      title.textContent=final?'\u041f\u043e\u0437\u0434\u0440\u0430\u0432\u043b\u044f\u044e! \u042d\u043a\u0441\u043f\u0435\u0434\u0438\u0446\u0438\u044f \u043f\u0440\u043e\u0439\u0434\u0435\u043d\u0430':'\u0423\u0440\u043e\u0432\u0435\u043d\u044c \u043f\u0440\u043e\u0439\u0434\u0435\u043d';modalPortrait('happy',final?'&#127942;':'');
      result.textContent=resultText();action.textContent=demoSession||final?'В главное меню':'Следующий уровень';
      action.onclick=()=>{if(demoSession||final){location.href='/index.html?menu=1';return}selectSandboxLevel(sandboxLevelKey==='easy'?'medium':'hard');};
      if(final)AudioFX.finale();else AudioFX.win();stopAmbient();
    }
    if(!modal.open)modal.showModal();
  }
  function resumeGame(){
    closeModal();AudioFX.snoreStop();resumeAmbient();mode='run';finished=false;started=true;sandboxPaused=false;
    byId('pause').disabled=false;syncHud();
  }
  function creditCollectedItems(){
    if(sandboxCoinCount>coinsScored){score+=(sandboxCoinCount-coinsScored)*10;coinsScored=sandboxCoinCount;}
    if(sandboxKeyCollected&&!keyScored){score+=100;keyScored=true;}
  }
  const originalHud=updateSandboxHud;
  updateSandboxHud=function(){originalHud();creditCollectedItems();syncHud();};
  function recordCampaignWin(){
    if(demoSession||resultRecorded||!progressApi)return;
    const number=levelNumbers[sandboxLevelKey];if(!number)return;
    resultRecorded=true;
    try{
      progressApi.select(sessionProfile.id);
      Promise.resolve(progressApi.complete(number,score)).catch(()=>{});
    }catch(error){
      resultRecorded=false;
      const result=byId('result');result.textContent=resultText()+' · Не удалось сохранить результат профиля.';
    }
  }
  const originalSelect=selectSandboxLevel;
  selectSandboxLevel=function(key){
    originalSelect(key);
    started=false;finished=false;mode='ready';levelSeconds=0;lives=3;score=0;coinsScored=0;keyScored=false;resultRecorded=false;
    sandboxPaused=true;closeModal();keys.clear();
    byId('start').disabled=false;byId('pause').disabled=true;
    byId('status').textContent='\u041d\u0430\u0436\u043c\u0438\u0442\u0435 \u00ab\u0421\u0442\u0430\u0440\u0442\u00bb, \u0447\u0442\u043e\u0431\u044b \u043d\u0430\u0447\u0430\u0442\u044c \u0443\u0440\u043e\u0432\u0435\u043d\u044c.';
    syncHud();
  };
  checkSandboxFinish=function(){
    if(!activeSandboxLevel||sandboxPaused||!started||finished||!enabled||hero.dead||hero.inPit){sandboxFlagTouching=false;return}
    const finish=activeSandboxLevel.finish;
    const overlap=hero.onGround&&Math.abs(hero.y-finish.surface)<=6&&hero.x>=finish.x-34&&hero.x<=finish.x+118;
    if(!overlap){sandboxFlagTouching=false;return}
    if(sandboxFlagTouching)return;sandboxFlagTouching=true;
    if(!sandboxKeyCollected){byId('status').textContent='\u041d\u0430\u0439\u0434\u0438\u0442\u0435 \u043a\u043b\u044e\u0447';sandboxHintUntil=clock+1.5;return}
    finished=true;sandboxPaused=true;score+=500;syncHud();recordCampaignWin();openDialog('win');
  };
  const originalUpdate=update;
  update=function(dt){
    if(!started||sandboxPaused||finished)return;
    if(hero.dead){
      hero.t=(hero.t||0)+dt;
      if(!hero.lifeCharged){hero.lifeCharged=true;hero.deathElapsed=0;lives=Math.max(0,lives-1);keys.clear();AudioFX.fall();syncHud();}
      hero.deathElapsed=(hero.deathElapsed||0)+dt;
      if(hero.deathElapsed>=.85){
        if(lives<=0){finished=true;sandboxPaused=true;openDialog('lose');}
        else{
          window.HeroSound?.reset();keys.clear();
          hero={x:100,y:floor,groundY:floor,onGround:true,vy:0,dir:1,pose:'idle',t:0,dead:false};
          enabled=true;byId('status').textContent='\u0413\u0435\u0440\u043e\u0439 \u0432\u0435\u0440\u043d\u0443\u043b\u0441\u044f \u0432 \u0438\u0433\u0440\u0443';syncHud();
        }
      }
      return;
    }
    levelSeconds+=dt;
    originalUpdate(dt);
    if(sandboxCoinCount>coinsScored){score+=(sandboxCoinCount-coinsScored)*10;coinsScored=sandboxCoinCount;}
    if(sandboxKeyCollected&&!keyScored){score+=100;keyScored=true;}
    syncHud();
    if(hero.dead&&!hero.lifeCharged){hero.lifeCharged=true;hero.deathElapsed=0;lives=Math.max(0,lives-1);keys.clear();AudioFX.fall();syncHud();}
  };
  const originalDown=down;
  down=function(key){if(!started||finished||sandboxPaused||hero.dead)return;originalDown(key);};
  function pauseGame(){if(!started||finished||hero.dead)return;sandboxPaused=true;keys.clear();openDialog('pause');}
  function startGame(){
    if(started||finished)return;AudioFX.init();window.GameAudio?.unlock();if(typeof startSandboxWaterAudio==='function')startSandboxWaterAudio();
    started=true;mode='run';sandboxPaused=false;byId('start').disabled=true;byId('pause').disabled=false;
    byId('status').textContent='\u041d\u0430\u0439\u0434\u0438\u0442\u0435 \u043a\u043b\u044e\u0447 \u0438 \u0434\u043e\u0431\u0435\u0440\u0438\u0442\u0435\u0441\u044c \u0434\u043e \u0444\u043b\u0430\u0433\u0430';syncHud();
  }
  byId('start').addEventListener('click',startGame);
  byId('pause').addEventListener('click',pauseGame);
  modal.addEventListener('cancel',e=>{e.preventDefault();if(mode==='pause')resumeGame();});
  addEventListener('keydown',e=>{if(e.code==='Escape'&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();if(mode==='pause')resumeGame();else pauseGame();}},true);
  addEventListener('blur',()=>{if(started&&!sandboxPaused&&!finished)pauseGame();});
  document.querySelectorAll('#level-switcher,#controls,#actors').forEach(el=>el.hidden=true);
  initializeSandbox();
  selectSandboxLevel(initialLevel);
  drawDeathNotice=()=>{};
  sandboxPaused=true;started=false;finished=false;
  byId('status').textContent='Выбран '+activeSandboxLevel.title+' уровень. Нажмите «Старт», чтобы начать.';
  syncHud();
  requestAnimationFrame(loop);
})();
