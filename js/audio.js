// Синтез звуков без внешних аудиофайлов.
const AudioFX={
  ctx:null,snoreTimer:null,
  init(){
    const C=window.AudioContext||window.webkitAudioContext;
    if(!C)return;
    try{if(!this.ctx)this.ctx=new C();if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});}catch(e){console.warn('Аудио недоступно',e)}
  },
  tone(freq,duration=.15,delay=0,kind='triangle'){
    if(!this.ctx||localStorage.getItem('sound')==='false')return;
    const c=this.ctx,osc=c.createOscillator(),volume=c.createGain(),t=c.currentTime+delay;
    osc.type=kind;osc.frequency.setValueAtTime(freq,t);
    volume.gain.setValueAtTime(.001,t);
    volume.gain.linearRampToValueAtTime(.085,t+.025);
    volume.gain.exponentialRampToValueAtTime(.001,t+duration);
    osc.connect(volume).connect(c.destination);osc.start(t);osc.stop(t+duration+.02);
  },
  win(){this.init();[262,330,392,523,659].forEach((f,i)=>this.tone(f,.32,i*.17,'sawtooth'))},
  lose(){this.init();[260,206,163].forEach((f,i)=>this.tone(f,.35,i*.3))},
  snoreStart(){
    this.init();this.snoreStop();
    if(localStorage.getItem('sound')==='false')return;
    const snore=()=>{this.tone(88,.55,0,'sine');this.tone(110,.5,.5,'sine')};
    snore();this.snoreTimer=setInterval(snore,1900);
  },
  snoreStop(){if(this.snoreTimer){clearInterval(this.snoreTimer);this.snoreTimer=null}}
};