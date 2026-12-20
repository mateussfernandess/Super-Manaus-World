const LEVELS = (() => {
  // Fixed, authored rhythms: broad landings, changing elevations and optional balconies.
  const P = (x,y,w,kind='grass',h=72,extra={}) => ({x,y,w,h,kind,...extra});
  const I = (x,y,kind) => ({x,y,kind});
  const E = (x,y,type,range=70,speed=45) => ({x,y,type,range,speed});
  const stages = [
    [0,'Orla de Manaus','O rio trouxe um chamado. A aventura começa na orla!','Salte outra vez no ar. Explore os mirantes para encontrar tucumãs.','#68c7b2',9000,false,null],
    [1,'Feira da Manaus Moderna','Entre bancas e barcos, o Pirarucu guarda a passagem.','A pimenta abre caminho. Guarde a chave dourada da feira!','#e9aa54',10200,false,'pirarucu'],
    [2,'Encontro das Águas','Dois rios, duas cores e um segredo entre as correntezas.','Há um farol secreto no alto. Uma chave revela seu destino.','#639cbd',11100,false,null],
    [3,'Igarapé das Piranhas','Mergulhe entre raízes, bolhas e cardumes curiosos.','Nade em todas as direções. As bolhas de ar renovam seu fôlego.','#38b8bc',10400,true,null],
    [4,'Pântano do Jacaré','O pântano desperta sob seus passos. Algo enorme espera.','O casco protege. Use os troncos largos para observar o próximo salto.','#7da361',11600,false,'jacare'],
    [5,'Floresta de Terra Firme','Suba pelos galhos onde as araras pintam o céu.','A arara ajuda na travessia. Uma chave brilha junto às copas.','#60aa64',12300,false,null],
    [6,'Reino das Vitórias-Régias','Folhas gigantes guardam um reino de flores e mistérios.','Procure o farol entre as folhas altas e leve sua chave.','#9bc56d',12100,false,null],
    [7,'Cidade Encantada','Sob o rio, ruas de luz escondem um guardião espinhoso.','Busque ar nas praças. A eletricidade ajuda contra os habitantes do fundo.','#7878cb',12900,true,'baiacu'],
    [8,'Festival de Parintins','Azul e vermelho convidam você para dançar nos telhados.','Escolha a avenida ou os telhados; as duas rotas se encontram nas bandeiras.','#b65ec5',13400,false,null],
    [9,'Covil da Boiunawser','No coração da tempestade, o Amazonas precisa de você.','Reúna as bandeiras e os poderes antes do último confronto.','#9b687b',14500,false,'boiunawser'],
    [10,'Ilha dos Tucumãs','Uma ilha dourada recompensa quem seguiu a luz secreta.','Siga os arcos de frutas e explore os pequenos mirantes.','#e9c25b',7800,false,null],
    [11,'Gruta dos Cristais','Cristais cantam sob a floresta: cada brilho aponta um caminho.','As plataformas claras formam a rota. Os cristais altos guardam um tesouro.','#8e9ddb',8700,false,null]
  ];
  const motifs = {
    0: [[460,105,580,'dock'],[380,120,535,'grass'],[450,135,580,'dock'],[360,145,500,'grass'],[460,120,560,'dock'],[390,150,580,'grass']],
    1: [[350,140,570,'dock'],[320,160,475,'box'],[420,150,535,'roof'],[330,170,420,'roof'],[400,145,520,'box'],[470,155,580,'dock']],
    2: [[410,165,560,'dock'],[330,185,455,'stone'],[380,175,510,'log'],[340,200,400,'stone'],[390,160,505,'dock'],[450,185,580,'log']],
    4: [[390,160,570,'log'],[340,180,490,'grass'],[390,185,565,'log'],[330,175,435,'stone'],[370,195,505,'grass'],[420,180,580,'log']],
    5: [[350,175,565,'grass'],[330,175,455,'log'],[350,185,350,'grass'],[360,185,430,'log'],[390,190,525,'grass'],[370,180,580,'log']],
    6: [[390,175,560,'leaf'],[340,190,455,'leaf'],[370,195,520,'leaf'],[330,200,400,'leaf'],[390,180,495,'leaf'],[420,180,575,'leaf']],
    9: [[390,170,575,'stone'],[350,195,465,'stone'],[350,210,355,'stone'],[370,195,440,'stone'],[380,205,540,'stone'],[400,200,580,'stone']],
    10:[[430,130,570,'grass'],[360,145,475,'leaf'],[390,160,390,'grass'],[370,150,470,'leaf'],[450,155,570,'grass']],
    11:[[380,170,570,'stone'],[350,180,465,'ice'],[380,185,365,'stone'],[360,175,450,'ice'],[420,185,560,'stone']]
  };
  const rosters = {
    0:['crab','cat','crab','vulture'], 1:['cart','cat','crab','vulture'],
    2:['turtle','frog','vulture','crab'],4:['snake','frog','mosquito','turtle'],
    5:['monkey','ant','toucan','spider','armadillo'],6:['frog','wasp','turtle','mosquito'],
    8:['cat','cart','vulture','beetle'],9:['lizard','bat','beetle','ghost','snake'],
    10:['crab','toucan','monkey'],11:['bat','spider','beetle','ghost']
  };
  const flying = new Set(['vulture','mosquito','wasp','bat','toucan','ghost']);
  const mainRoutes = [];
  const levels = stages.map(s => {
    const [id,name,intro,hint,color,width,water,boss]=s;
    return {id,name,intro,hint,color,width,water,boss,platforms:[],enemies:[],items:[]};
  });
  function fruits(l,x,y,count=5,step=32) {
    for(let n=0;n<count;n++) l.items.push(I(x+n*step,y-Math.sin(n/(count-1)*Math.PI)*25,'fruit'));
  }
  function nearest(l,x) {
    return mainRoutes[l.id].reduce((a,b)=>Math.abs(a.x+a.w/2-x)<Math.abs(b.x+b.w/2-x)?a:b);
  }
  function onRoute(l,x,kind,offset=58) {
    const p=nearest(l,x); l.items.push(I(p.x+p.w/2,p.y-offset,kind)); return p;
  }
  function land(l) {
    const route = [P(0,590,620,l.id===11?'stone':'dock',130)];
    const pattern=motifs[l.id];
    const stop=l.boss?l.width-1470:l.width-700;
    let x=740,n=0;
    while(x<stop-230) {
      const m=pattern[n%pattern.length],w=Math.min(m[0],stop-x);
      if(w<220) break;
      const p=P(x,m[2],w,m[3]); route.push(p);
      // Moving pieces are extra rewards only; the main route always stays predictable.
      if(n%5===3 && l.id>0) {
        const oy=Math.max(215,p.y-155);
        l.platforms.push(P(x+85,oy,210,l.id===6?'leaf':l.id===8?'drum':'cloud',28,{move:'y',amp:18,speed:0.8,phase:n}));
        fruits(l,x+112,oy-55,5);
      }
      if(n%6===2 && l.id!==5) l.platforms.push(P(x+w+20,655,Math.max(190,m[1]+60),l.id===6?'leaf':'log',55));
      fruits(l,x+65,p.y-65,Math.max(4,Math.floor((w-100)/44)),44);
      if(n>0 && n%3!==0) {
        const types=rosters[l.id],type=types[n%types.length];
        const airborne=flying.has(type);
        l.enemies.push(E(x+w*.62,p.y-(airborne?130:0),type,Math.min(80,w*.22),l.id===0?35:42+(n%3)*7));
      }
      x+=w+m[1];n++;
    }
    // The final bridge always overlaps or is within one comfortable jump of the route.
    const last=route[route.length-1];
    const endX=l.boss?l.width-1280:l.width-650;
    if(endX-last.x-last.w>215) route.push(P(last.x+last.w+145,560,Math.max(260,endX-last.x-last.w-110),'stone'));
    route.push(P(endX,585,l.width-endX,l.id===6?'leaf':l.id===11?'stone':'dock',135));
    l.platforms.push(...route); mainRoutes[l.id]=route;
  }
  function underwater(l) {
    const route=[P(0,590,650,'dock',130)];
    const stop=l.boss?l.width-1280:l.width-650;
    for(let x=850,n=0;x<stop-300;x+=650,n++) {
      const y=[540,390,580,310,470,590][n%6];
      const p=P(x,y,330,n%3===0?'coral':l.id===7?'stone':'log',45);route.push(p);
      fruits(l,x+35,y-85,6,43);
      const lane=[250,475,330,555,215,425][n%6];
      const type=(l.id===3?['piranha','shrimp','ray','candiru','fish']:['eel','jelly','puffer','ghost','shark'])[n%5];
      l.enemies.push(E(x+160,lane,type,100,n%3===0?48:35));
      if(n%3===2) {
        const other=lane>390?230:535;
        l.enemies.push(E(x+420,other,l.id===7?'jelly':'piranha',65,30));
      }
      if(n%4===2) l.platforms.push(P(x+290,650,260,'coral',55));
    }
    route.push(P(stop,585,l.width-stop,'stone',135));
    l.platforms.push(...route);mainRoutes[l.id]=route;
    // A visible serpentine bubble trail gives both a route and safe breathing intervals.
    for(let x=650,n=0;x<l.width-150;x+=900,n++) {
      const y=[400,270,450,310][n%4];l.items.push(I(x,y,'air'));
      fruits(l,x-85,y+50,5,34);
    }
  }
  function festival(l) {
    const route=[P(0,590,650,'dock',130),P(790,520,420,'drum'),P(1340,450,450,'roof')];
    const starts=[1910,5510,9110];
    starts.forEach((start,section)=> {
      // A broad meeting plaza joins two complete, independently traversable routes.
      for(let n=0;n<6;n++) {
        const x=start+n*530;
        const low=P(x,570+(n%2)*20,380,'drum'); route.push(low);
        const high=P(x,325+(n%2)*35,380,'roof');l.platforms.push(high);
        fruits(l,x+65,low.y-60,6,40);fruits(l,x+65,high.y-60,6,40);
        if(n===1||n===4) l.enemies.push(E(x+245,low.y,'cart',65,55));
        if(n===2||n===5) l.enemies.push(E(x+245,high.y,'cat',65,42));
        if(n===0||n===3) l.platforms.push(P(x+40,450,230,'drum',38));
      }
      const plaza=P(start+3180,450,430,'roof');route.push(plaza);
      l.items.push(I(plaza.x+215,390,'flag'));
      l.items.push(I(plaza.x+300,390,'heal'));
    });
    route.push(P(12860,560,540,'dock',160));
    l.platforms.push(...route);mainRoutes[l.id]=route;
    l.items.push(I(9700,260,'relic'));
    l.items.push(I(1450,385,'duo'),I(5900,500,'duo'),I(10700,500,'duo'));
  }
  levels.forEach(l=>l.water?underwater(l):l.id===8?festival(l):land(l));
  levels.forEach(l=> {
    const playable=l.boss?l.width-1400:l.width-550;
    if(l.id!==8) {
      [0.24,0.50,0.77].forEach(r=>onRoute(l,playable*r,'flag',l.water?120:60));
      const p=nearest(l,playable*.62);
      if(l.water) l.items.push(I(p.x+180,205,'relic'));
      else {
        const y=Math.max(215,p.y-145);
        l.platforms.push(P(p.x+45,y,230,l.id===6?'leaf':'stone',32));
        l.items.push(I(p.x+160,y-60,'relic'));
      }
    }
    [0.32,0.66,0.90].forEach(r=>onRoute(l,playable*r,'heal',l.water?95:55));
    // Land-stage bubbles are useful after powers or a boss transition as well.
    if(!l.water) for(let x=950;x<l.width-140;x+=950) onRoute(l,x,'air',65);
    if(l.boss) {
      l.items.push(I(l.width-1470,480,'heal'),I(l.width-1180,470,'air'));
      // No holes or decorative hazards under a boss, including the water bosses.
      l.platforms.push(P(l.width-1280,585,1280,'stone',135));
    }
  });
  // Powers arrive one at a time, then recur often enough to invite experimentation.
  const gifts={0:[[950,'star'],[2400,'heart'],[3900,'warana'],[6600,'star']],
    1:[[1000,'pepper'],[3900,'pepper'],[6800,'pepper']],
    2:[[1100,'warana'],[4200,'pepper'],[7500,'heart']],
    3:[[500,'boto'],[3000,'boto'],[5700,'boto'],[8300,'boto']],
    4:[[1100,'shell'],[4200,'shell'],[7600,'shell']],
    5:[[1000,'macaw'],[3900,'macaw'],[7200,'macaw'],[10300,'macaw']],
    6:[[900,'lily'],[3900,'lily'],[7400,'lily'],[10300,'lily']],
    7:[[500,'electric'],[3400,'electric'],[6500,'electric'],[9600,'electric']],
    9:[[850,'duo'],[3400,'shell'],[5900,'macaw'],[8200,'electric'],[11000,'duo'],[13000,'heart']],
    10:[[900,'warana'],[3200,'pepper'],[5900,'heart']],
    11:[[900,'star'],[3400,'warana'],[6200,'shell']]};
  Object.entries(gifts).forEach(([id,list])=>list.forEach(([x,k])=>onRoute(levels[id],x,k,levels[id].water?130:80)));
  [1,5].forEach(id=>onRoute(levels[id],levels[id].width*.36,'key',95));
  [2,6].forEach(id=> {
    const l=levels[id],p=nearest(l,l.width*.82),y=Math.max(220,p.y-155);
    l.platforms.push(P(p.x+65,y,255,id===6?'leaf':'stone',38));
    l.items.push(I(p.x+190,y-65,'secret'));
    fruits(l,p.x+80,y-45,3,42);
  });
  // Stable ordering makes checkpoints and editor inspection deterministic.
  levels.forEach(l=> {l.platforms.sort((a,b)=>a.x-b.x||a.y-b.y);l.items.sort((a,b)=>a.x-b.x||a.y-b.y);});
  return levels;
})();
