const Sfx = (() => {
  // All sound starts after a user gesture. The scheduler looks only a little ahead.
  let ac = null, master = null, music = null, effects = null, noise = null;
  let muted = false, song = -2, next = 0, step = 0, lastCaption = '', captionUntil = 0;
  let lastLine = '', lastEvent = '', lastSaidAt = -Infinity, voice = null;
  const AudioCtor = typeof AudioContext !== 'undefined' ? AudioContext :
    (typeof webkitAudioContext !== 'undefined' ? webkitAudioContext : null);
  const speech = typeof speechSynthesis !== 'undefined' ? speechSynthesis : null;

  // Semitone motifs; -1 means a breath. Each tune has its own center, pulse and dance.
  const tunes = [
    {b:108,k:60,w:'triangle',g:'samba',m:[0,-1,4,7,-1,9,7,4,2,-1,4,7,12,9,7,-1],h:[0,5,7,5]}, // Orla
    {b:126,k:62,w:'square',g:'carimbo',m:[0,2,5,-1,7,5,2,0,5,7,9,-1,12,9,7,5],h:[0,5,3,7]}, // Feira
    {b:86,k:57,w:'sine',g:'water',m:[0,-1,-1,7,5,-1,2,-1,0,-1,9,7,-1,5,2,-1],h:[0,5,2,7]}, // Encontro
    {b:124,k:55,w:'triangle',g:'water',m:[0,3,-1,7,10,-1,7,3,5,-1,7,12,-1,10,7,-1],h:[0,3,5,2]}, // Piranhas
    {b:92,k:53,w:'sawtooth',g:'maracatu',m:[0,-1,3,-1,5,6,5,-1,0,3,-1,8,6,-1,3,-1],h:[0,3,6,5]}, // Pantano
    {b:112,k:62,w:'triangle',g:'forest',m:[0,4,7,-1,11,7,4,-1,2,6,9,-1,12,9,6,-1],h:[0,5,2,7]}, // Terra firme
    {b:96,k:65,w:'sine',g:'water',m:[0,-1,4,7,9,-1,7,-1,5,-1,9,12,-1,9,7,4],h:[0,5,4,7]}, // Vitorias
    {b:118,k:59,w:'triangle',g:'carimbo',m:[0,3,7,10,-1,7,3,-1,5,8,12,-1,10,8,5,-1],h:[0,3,8,5]}, // Encantada
    {b:132,k:60,w:'square',g:'toada',m:[0,-1,4,7,9,7,4,-1,5,7,12,9,7,-1,4,7],h:[0,5,7,5]}, // Parintins
    {b:136,k:48,w:'sawtooth',g:'maracatu',m:[0,-1,1,6,-1,7,6,1,0,3,6,-1,10,7,6,-1],h:[0,1,6,3]}, // Covil
    {b:116,k:64,w:'triangle',g:'samba',m:[0,2,4,7,-1,9,7,4,5,7,9,12,-1,9,7,-1],h:[0,5,2,7]}, // Tucumas
    {b:98,k:61,w:'sine',g:'forest',m:[0,-1,3,7,-1,10,7,-1,5,-1,8,12,10,-1,7,-1],h:[0,3,5,8]}, // Cristais
    {b:140,k:48,w:'water',g:'water',m:[0,1,6,-1,7,6,1,-1,0,6,8,7,6,-1,1,-1],h:[0,1,6,1]}, // Pirarucu
    {b:144,k:50,w:'sawtooth',g:'maracatu',m:[0,-1,3,6,0,-1,7,6,3,6,9,-1,7,6,3,-1],h:[0,3,6,3]}, // Jacare
    {b:152,k:53,w:'square',g:'carimbo',m:[0,4,7,8,7,4,0,-1,3,7,10,11,10,7,3,-1],h:[0,4,3,6]}, // Baiacu
    {b:158,k:47,w:'sawtooth',g:'toada',m:[0,1,6,7,0,-1,6,1,3,6,10,11,10,6,3,-1],h:[0,1,6,3]} // Boiunawser
  ];
  const mapTune = {b:102,k:60,w:'triangle',g:'samba',m:[0,-1,4,-1,7,9,-1,7,5,-1,7,12,-1,9,7,-1],h:[0,5,7,5]};
  const homeTune = {b:90,k:60,w:'sine',g:'water',m:[0,-1,-1,4,7,-1,9,-1,7,-1,5,-1,4,-1,2,-1],h:[0,5,7,5]};
  const winTune = {b:122,k:60,w:'triangle',g:'toada',m:[0,4,7,12,9,7,12,16,12,9,7,12,16,19,16,12],h:[0,5,7,0]};

  function unlock() {
    if (!ac && AudioCtor) {
      try {
        ac = new AudioCtor();
        master = ac.createGain(); master.gain.value = muted ? 0 : 0.75;
        music = ac.createGain(); music.gain.value = 0.29;
        effects = ac.createGain(); effects.gain.value = 0.48;
        music.connect(master); effects.connect(master); master.connect(ac.destination);
        noise = ac.createBuffer(1, Math.floor(ac.sampleRate * 0.35), ac.sampleRate);
        const data = noise.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        next = ac.currentTime + 0.025;
      } catch (_) { ac = null; }
    }
    if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
  }
  function mute(value) {
    muted = !!value;
    if (master && ac) master.gain.setTargetAtTime(muted ? 0 : 0.75, ac.currentTime, 0.025);
    if (muted && speech) speech.cancel();
  }
  function track(id) {
    const n = Math.max(-2, Math.min(16, Number(id) || 0));
    if (song === n) return;
    song = n; step = 0;
    if (ac) next = ac.currentTime + 0.035;
  }
  const freq = n => 440 * Math.pow(2, (n - 69) / 12);
  function tone(hz, at, len, vol, type, dest, bend = 1) {
    if (!ac || muted || !dest || at < ac.currentTime - .05) return;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(Math.max(25, hz), at);
    if (bend !== 1) o.frequency.exponentialRampToValueAtTime(Math.max(25, hz * bend), at + len);
    g.gain.setValueAtTime(.0001, at);
    g.gain.exponentialRampToValueAtTime(Math.max(.0002, vol), at + .012);
    g.gain.exponentialRampToValueAtTime(.0001, at + len);
    o.connect(g); g.connect(dest); o.start(at); o.stop(at + len + .012);
  }
  function hiss(at, len, vol, cutoff = 3000, dest = effects) {
    if (!ac || muted || !noise) return;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noise; f.type = 'highpass'; f.frequency.value = cutoff;
    g.gain.setValueAtTime(Math.max(.0001, vol), at);
    g.gain.exponentialRampToValueAtTime(.0001, at + len);
    s.connect(f); f.connect(g); g.connect(dest); s.start(at); s.stop(at + len);
  }
  function drum(kind, at, v = 1, dest = music) {
    if (kind === 'surdo') { tone(84,at,.24,.21*v,'sine',dest,.43); tone(105,at,.08,.07*v,'triangle',dest,.55); }
    if (kind === 'tap') tone(165,at,.11,.09*v,'triangle',dest,.62);
    if (kind === 'clap') hiss(at,.065,.105*v,1500,dest);
    if (kind === 'shaker') hiss(at,.035,.038*v,4300,dest);
    if (kind === 'wood') tone(680,at,.035,.06*v,'square',dest,.74);
  }
  function beat(cfg, at, i, bar) {
    const pos = i % 16, groove = cfg.g;
    if (pos === 0 || pos === 8 || (groove === 'toada' && (pos === 6 || pos === 14))) drum('surdo',at,pos === 0 ? 1 : .65);
    if ((groove === 'samba' || groove === 'carimbo') && (pos === 3 || pos === 10 || pos === 15)) drum('tap',at,.7);
    if (groove === 'maracatu' && (pos === 5 || pos === 11 || pos === 14)) drum('surdo',at,.55);
    if (groove === 'toada' && (pos === 4 || pos === 12)) { drum('clap',at,.9); drum('wood',at,.6); }
    if (groove === 'forest' && (pos === 2 || pos === 7 || pos === 13)) drum('wood',at,.65);
    if (groove === 'water' && (pos === 4 || pos === 12)) drum('tap',at,.38);
    if (groove !== 'water' && groove !== 'forest' && pos % 2 === 0) drum('shaker',at,pos % 4 === 0 ? .85 : .55);
    if ((groove === 'samba' || groove === 'carimbo' || groove === 'maracatu') && (pos === 4 || pos === 12)) drum('clap',at,.72);
    const degree = cfg.m[pos], shift = cfg.h[bar % 4];
    if (degree >= 0) {
      const octave = cfg.k < 55 ? 12 : 0;
      tone(freq(cfg.k + octave + degree + (bar % 4 === 2 ? 2 : 0)),at,60/cfg.b*(pos % 2 ? .25 : .39),.095,cfg.w === 'water' ? 'sine' : cfg.w,music);
      if (pos === 0 || (groove === 'toada' && pos === 8)) tone(freq(cfg.k + octave + degree - 12),at,.18,.034,'sine',music);
    }
    if (pos === 0 || pos === 6 || pos === 8 || pos === 14) {
      tone(freq(cfg.k + shift - 24),at,60/cfg.b*.85,.13,'triangle',music);
    }
  }
  function tick() {
    if (!ac || ac.state !== 'running' || muted) return;
    if (next < ac.currentTime - .25) next = ac.currentTime + .02;
    const cfg = song === -2 ? homeTune : song === -1 ? mapTune : song === 16 ? winTune : tunes[song] || mapTune;
    let budget = 12;
    while (next < ac.currentTime + .11 && budget-- > 0) {
      beat(cfg,next,step,Math.floor(step/16));
      next += 60 / cfg.b / 4; step++;
    }
  }

  const effectsMap = {
    jump:[520,720,.11,'triangle'], double:[630,890,.16,'triangle'], coin:[880,1280,.12,'sine'],
    hurt:[330,110,.24,'sawtooth'], heal:[430,820,.3,'sine'], flag:[520,960,.26,'triangle'],
    secret:[440,1320,.5,'sine'], stomp:[210,78,.16,'square'], attack:[520,220,.12,'sawtooth'],
    power:[370,1050,.32,'triangle'], splash:[230,90,.23,'sine'], win:[520,1040,.42,'triangle'],
    lose:[460,130,.52,'triangle'], click:[760,920,.055,'sine'], checkpoint:[550,970,.24,'sine'],
    boss:[170,70,.4,'sawtooth'], hit:[270,90,.17,'square'], phase:[240,600,.33,'sawtooth'],
    shop:[650,880,.2,'triangle'], air:[450,950,.17,'sine']
  };
  function play(name) {
    if (!ac || ac.state !== 'running' || muted) return;
    if(name==='phone'){for(const wait of [0,.1,.21,.52,.62])tone(830+wait*125,ac.currentTime+wait,.09,.24,'square',effects);return}
    const p = effectsMap[name]; if (!p) return;
    const now = ac.currentTime + .004;
    tone(p[0],now,p[2],.24,p[3],effects,p[1]/p[0]);
    if (name === 'coin' || name === 'flag' || name === 'win' || name === 'power' || name === 'secret')
      tone(p[1]*1.25,now + .095,.13,.115,'sine',effects);
    if (name === 'splash' || name === 'stomp' || name === 'attack' || name === 'hit') hiss(now,.11,.095,1000,effects);
    if (name === 'boss' || name === 'phase') drum('surdo',now,.8,effects);
  }

  const lines = {
    start:['Bora, meu patrão!','A aventura chamou, né?','O rio já tá de olho!','Partiu, meu povo!'],
    idle:['Ei, o tucumã não espera!','Até a preguiça já passou!','Tá admirando a paisagem?','Bora mexer esse pé!'],
    jump:['Pulo de boto, ó!','Voa, caboclo!','Quase encostei na nuvem!','Olha o saltinho!'],
    hurt:['Eita, que pancada!','Doeu até no boné!','Oxente, me acertou!','Minha nossa senhora!'],
    fall:['Fui de arrasta pro igarapé!','Cadê o chão, gente?','Esse tombo foi comprido!','Já volto, já volto!'],
    water:['Tô nadando igual tambaqui!','Esse rio tá geladinho!','Cuidado com a correnteza!','Bora, que eu sou peixe!'],
    air:['Ar fresquinho, ufa!','Respira, caboclo!','Pulmão cheio de aventura!','Bolha salvadora!'],
    kill:['Sai pra lá, bichinho!','Um pra conta do tucumã!','Essa foi bonita!','Vixe, deu certo!'],
    win:['Ganhei, maninho!','Aí sim, meu povo!','É vitória da floresta!','Até o boto aplaudiu!'],
    lose:['Calma, tem mais jogo!','Vou ali tomar um tacacá e já volto.','Vou tentar de novo, já!','Eita, quase deu!'],
    secret:['Ih, achei um segredo!','Não conta pra cobra!','Tava escondido aqui, ó!','Até a mata piscou!'],
    star:['Brilho de estrela, é?','Agora tô iluminado!','Estrela da sorte chegou!'],
    heart:['Coração valente, viu?','Tô cheio de amor!','Coração quentinho!'],
    warana:['Guaraná na veia!','Tô ligeiro demais!','Energia do guaraná!'],
    pepper:['Pimenta, eita fogo!','Agora vai arder!','Quente que só, visse!'],
    boto:['O boto me deu carona!','Charmoso igual boto!','Boto ligeiro passou!'],
    shell:['Casca firme, caboclo!','Tô protegido, ó!','Escudo da beira do rio!'],
    macaw:['Arara, me empresta asa!','Colorido que só!','Até a arara sorriu!'],
    lily:['Vitória-régia, segura eu!','Flor gigante, que beleza!','Pisei leve na folha!'],
    electric:['Choque de energia!','Tô faiscando, é?','Eita, deu curto no rio!'],
    duo:['Agora é em dupla!','Dois tucumãs, por favor!','Juntos a gente vai longe!'],
    fish:['Peixe ligeiro esse!','Quem soltou esse peixe, rapaz?','Olha o cardume vindo!'],
    jacare:['Jacaré, abre caminho!','Esse dentão dá medo!','Tá pensando que eu sou frango assado, é?'],
    baiacu:['Ih, o baiacu inflou!','Não espeta minha camisa!','Esse balão tem espinho!'],
    boss:['Lá vem confusão grande!','Isso aí não cabe numa panela, não!','Agora o bicho pegou!','Tô pronto pra batalha!'],
    shop:['Tem desconto pra caboclo?','Olha a pechincha!','Levo um, embrulha pra viagem!','Moeda suada vale ouro!'],
    checkpoint:['Aqui eu marco presença!','Ponto seguro, beleza!','Daqui ninguém me tira!','Salvei meu lugarzinho!'],
    final:['A floresta tá em festa!','Manaus venceu, meu povo!','Até o rio tá cantando!','Foi uma aventura arretada!']
  };
  function choose(arr) {
    if (!arr || !arr.length) return '';
    const options = arr.filter(s => s !== lastLine);
    const s = (options.length ? options : arr)[Math.floor(Math.random() * (options.length || arr.length))];
    lastLine = s; return s;
  }
  function say(event) {
    if (typeof event !== 'string') return;
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const explicit = event.startsWith('!');
    if (!explicit && event === lastEvent && now - lastSaidAt < (event === 'idle' ? 18000 : 2200)) return;
    if (!explicit && now - lastSaidAt < 900 && event !== 'final' && event !== 'win') return;
    const phrase = explicit ? event.slice(1).trim() : choose(lines[event]);
    if (!phrase) return;
    lastEvent = event; lastSaidAt = now; lastCaption = phrase; captionUntil = now + Math.max(2300, Math.min(4800,phrase.length * 95));
    if (muted || !speech || typeof SpeechSynthesisUtterance === 'undefined') return;
    try {
      // Drop chatter rather than accumulating a delayed speech queue.
      if (speech.speaking || speech.pending) speech.cancel();
      const u = new SpeechSynthesisUtterance(phrase);
      u.lang = 'pt-BR'; u.rate = 1.12; u.pitch = 1.12; u.volume = .72;
      if (!voice) voice = speech.getVoices().find(v => v.lang.toLowerCase().startsWith('pt-br')) || null;
      if (voice) u.voice = voice;
      speech.speak(u);
    } catch (_) { /* captions still work */ }
  }
  function clear(){captionUntil=lastSaidAt=-10000;lastCaption='';if(speech)speech.cancel()}
  function caption() {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    return now < captionUntil ? lastCaption : '';
  }
  return {unlock,mute,track,tick,play,say,caption,clear};
})();
