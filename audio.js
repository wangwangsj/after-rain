// Original recordings and licenses: sfx/CREDITS.txt
export function makeAudio() {
  const clips = new Map(), active = new Set();
  const names = ('Rain Keyring GhostCry HeroStartle HeroBreath GhostLament HeroEffort HeroHurt GhostCatch ' +
    'Torch HandWood Roller Rack Cans Latch Cloth ThunderFar').split(' ');
  for(let i=1;i<=8;i++) names.push('WetStep0'+i);
  let pan, ctx, output, haunt, voice, rain, music, walls, reverb;
  let paused=false, step=0, thunder=3, beat=0, breath=0, lastScare=-9;
  const clamp = n=>Math.max(0,Math.min(1,n));
  const rand = ()=>.96+Math.random()*.08;
  const smooth = (param,v,k=.08)=>param.setTargetAtTime(v,ctx.currentTime,k);
  function gain(dest,v=1) {
    const node=ctx.createGain();
    node.gain.value=v;
    node.connect(dest);
    return node;
  }
  function play(id,level,rate=1,delay=0,dest=output,loop=false) {
    if(!clips.has(id)) return;
    const src=ctx.createBufferSource(), vol=gain(dest,level);
    src.buffer=clips.get(id);
    src.playbackRate.value=rate;
    src.loop=loop;
    src.connect(vol);
    src.start(ctx.currentTime+delay);
    if(!loop) {
      active.add(src);
      src.onended=()=>{active.delete(src);vol.disconnect()};
    }
    return vol;
  }
  function note(hz,vol,life,delay) {
    const osc=ctx.createOscillator(), g=gain(music,0);
    const when=ctx.currentTime+delay;
    osc.frequency.value=hz;
    g.gain.setValueAtTime(0,when);
    g.gain.linearRampToValueAtTime(vol,when+.045);
    g.gain.exponentialRampToValueAtTime(.0001,when+life);
    osc.connect(g);
    osc.start(when);
    osc.stop(when+life);
    osc.onended=()=>g.disconnect();
  }
  async function load(id) {
    try {
      const res=await fetch(new URL('./sfx/'+id+'.ogg', import.meta.url));
      if(!res.ok) throw Error(res.status);
      clips.set(id,await ctx.decodeAudioData(await res.arrayBuffer()));
      if(id==='Rain') {
        play(id,1,1,0,rain,true);
        const side=ctx.createStereoPanner();
        side.pan.value=-.7;
        side.connect(rain);
        play(id,.42,.91,.16,side,true);
      }
      if(id==='HeroBreath') play(id,1,1,0,voice,true);
      if(id==='GhostLament') play(id,1,1,0,haunt,true);
    } catch(e) { console.warn('Audio unavailable:',id,e); }
  }
  function start() {
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC) return;
    if(ctx) return pause(false);
    ctx=new AC();
    ctx.resume();
    const limiter=ctx.createDynamicsCompressor();
    limiter.threshold.value=-9;
    limiter.ratio.value=5;
    limiter.knee.value=8;
    limiter.connect(ctx.destination);
    output=gain(limiter,.85);
    voice=gain(output,0);
    rain=gain(output,.38);
    music=gain(output,.5);
    // A diffuse stereo return; leave the near-field hero dry.
    const ir=ctx.createBuffer(2,Math.round(ctx.sampleRate*.78),ctx.sampleRate);
    for(let c=0;c<2;c++) {
      const a=ir.getChannelData(c);
      for(let i=Math.floor(ctx.sampleRate*.017);i<a.length;i++)
        a[i]=(Math.random()*2-1)*Math.pow(1-i/a.length,4);
    }
    reverb=ctx.createConvolver();
    reverb.buffer=ir;
    reverb.connect(gain(output,.34));
    walls=ctx.createBiquadFilter();
    walls.frequency.value=7200;
    walls.Q.value=-3;
    pan=ctx.createStereoPanner();
    walls.connect(pan);
    pan.connect(output);
    pan.connect(reverb);
    haunt=gain(walls,0);
    names.forEach(load);
  }
  function pause(on) {
    paused=on;
    if(ctx) on?ctx.suspend():ctx.resume();
  }
  function event(name) {
    if(!ctx||paused) return;
    const now=ctx.currentTime;
    switch(name) {
      case 'start':
        for(const s of active) s.stop();
        breath=0; beat=now+.25; thunder=now+3; lastScare=-9;
        break;
      case 'key': play('Keyring',.7);play('HeroStartle',.31,1,.15);break;
      case 'scare':
        if(now-lastScare<.9) break;
        lastScare=now;
        play('GhostCry',.54,rand(),0,walls);
        play('HeroStartle',.36,rand(),.11);break;
      case 'catch':
        play('GhostCatch',.68,.98);play('HeroHurt',.44,1,.12);break;
      case 'vault': play('HeroEffort',.54);play('HandWood',.68,rand(),.15);play('Cloth',.38,1,.21);break;
      case 'shove': play('HeroEffort',.55,.91);play('Rack',.8,1,.2);play('Cans',.47,1,.43);break;
      case 'block':play('Cans',.46,.73,0,walls);break;
      case 'gate':play('Latch',.75);play('Roller',.68,.98,.19);break;
      case 'win':note(220,.07,2,0);note(329.63,.04,2.3,.25);break;
      case 'step':case 'run':
        play('WetStep0'+(1+(step++%4)+(name==='run'?4:0)),name==='run'?.78:.55,rand());
        break;
      case 'torch':play('Torch',.55,rand());break;
    }
  }
  function tick(player,ghost,t,dt) {
    if(!ctx||paused) return;
    const now=ctx.currentTime, chase=player.phase==='chase', safe=player.phase==='safe';
    const dead=player.phase==='dead', near=chase?clamp(1-ghost.gap/16):0;
    const dx=ghost.x-player.x, dz=ghost.z-player.z;
    const right=(dx*Math.cos(player.yaw)+dz*Math.sin(player.yaw))/Math.max(.01,Math.hypot(dx,dz));
    const occluded=ghost.corner||ghost.blocked;
    smooth(pan.pan,right*.87);
    smooth(walls.frequency,occluded?1060:2900+near*8000);
    smooth(haunt.gain,chase?(.13+.76*near*near)*(occluded?.54:1):0);
    const exertion=dead||safe?0:clamp(player.speed/6)*(chase?1:.52);
    breath+=(exertion-breath)*(1-Math.exp(-dt*(exertion>breath?1.4:.5)));
    smooth(voice.gain,dead?0:.42*breath);
    smooth(rain.gain,safe?.13:dead?.075:chase?.32:.46+.04*Math.sin(t*.53),.3);
    smooth(music.gain,dead?.04:chase?.85:.55,.3);
    if(now>=thunder&&!dead&&!safe) {
      play('ThunderFar',.29,rand()); thunder=now+14+Math.random()*18;
    }
    if(now>=beat&&!dead&&!safe) {
      if(chase) {
        note(65.41,.096,.49,0); note(98,.052,.48,.17);
        note(130.81+near*4,.032,.83,.04);
        beat=now+.78-.33*near;
      } else {
        note(73.42,.065,4,0); note(110,.031,3.5,.27);note(155.56,.013,3.9,1.25);
        beat=now+3.4;
      }
    }
  }
  return {start,pause,event,tick};
}
