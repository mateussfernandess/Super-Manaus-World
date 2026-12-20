const fs=require('fs')
const body=['levels','art','scene','sprites','audio','boss','journal','atlas','bonus','story','main','view','input'].map(id=>'\n// '+id+'\n'+fs.readFileSync('game/'+id+'.js','utf8')).join('\n;\n')
new Function(body)
const html=`<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<meta name="theme-color" content="#062e41"><meta name="description" content="Uma aventura pelo Amazonas. Explore 12 fases, nade entre piranhas e encare a Boiunawser ao som dos bois de Parintins.">
<title>Super Manaus World • A Fúria da Boiunawser</title>
<style>
*{box-sizing:border-box;touch-action:none;user-select:none;-webkit-tap-highlight-color:transparent}
body{margin:0;display:grid;place-items:center;background:#031c2a;overflow:hidden;height:100vh;height:100dvh}
canvas{display:block;width:min(100vw,177.77778vh);width:min(100vw,177.77778dvh);aspect-ratio:16/9}
aside{display:none}@media(orientation:portrait) and (max-width:1000px){aside{display:block;position:fixed;top:13%;font:bold 16px system-ui;color:#fff4cd}}
</style></head>
<body><aside>Gire a tela para jogar na horizontal</aside>
<canvas width="1280" height="720" aria-label="Super Manaus World. Enter para começar, setas para andar, Espaço para pular, X para atacar, Esc para pausar.">Ative o JavaScript para jogar.</canvas>
<script>${body}</script></body></html>`
fs.writeFileSync('index.html',html);console.log(html.length)

