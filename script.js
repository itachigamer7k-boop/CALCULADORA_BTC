const canvas = document.getElementById("grafico")
const ctx = canvas.getContext("2d")

function ajustarCanvas(){

if(window.innerWidth <= 768){

canvas.width = canvas.offsetWidth
canvas.height = 420

}else{

canvas.width = window.innerWidth - 280
canvas.height = window.innerHeight

}

}

ajustarCanvas()

window.addEventListener("resize",()=>{
ajustarCanvas()
desenhar()
})

let linhas=[]
let dragging=null

canvas.addEventListener("mousedown",e=>{

let y=e.offsetY

for(let l of linhas){

if(Math.abs(y-l.y)<6 && l.drag){

dragging=l

}

}

})

canvas.addEventListener("mouseup",()=>dragging=null)

canvas.addEventListener("mousemove",e=>{

if(!dragging) return

let min=dragging.min
let max=dragging.max

let preco=max-((e.offsetY/canvas.height)*(max-min))

dragging.preco=preco

recalcular()

})

function calcular(){

let tipo=document.getElementById("tipo").value
let entrada=parseFloat(document.getElementById("entrada").value)
let stop=parseFloat(document.getElementById("stop").value)
let rr=parseFloat(document.getElementById("rr").value)
let qtd=parseFloat(document.getElementById("qtd").value)
let parciais=parseInt(document.getElementById("parciais").value)

let risco=Math.abs(entrada-stop)

let tp

if(tipo=="compra"){
tp=entrada+(risco*rr)
}else{
tp=entrada-(risco*rr)
}

document.getElementById("resultadoTP").innerText = tp.toFixed(2)
document.getElementById("resultadoStop").innerText = stop.toFixed(2)

linhas=[]

linhas.push({
nome:"Entrada",
preco:entrada,
cor:"yellow",
info:qtd.toFixed(3)
})

linhas.push({
nome:"Stop",
preco:stop,
cor:"red",
info:"-"+(risco*qtd).toFixed(2)
})

let qtdParcial=qtd/parciais

for(let i=1;i<=parciais;i++){

let preco

if(tipo=="compra"){
preco=entrada+((risco*rr)/parciais)*i
}else{
preco=entrada-((risco*rr)/parciais)*i
}

let lucro=Math.abs(preco-entrada)*qtdParcial

if(i==parciais){

linhas.push({
nome:"Take Profit",
preco:preco,
cor:"lime",
info:"+"+(Math.abs(preco-entrada)*qtd).toFixed(2),
qtd:qtdParcial,
porcentagem:100,
drag:true
})

}else{

linhas.push({
nome:"Alvo "+i,
preco:preco,
cor:"cyan",
info:"+"+lucro.toFixed(2),
qtd:qtdParcial,
porcentagem:(i/parciais)*100,
drag:true
})

}

}

desenhar()

}

function recalcular(){

let entrada=linhas[0].preco
let qtd=parseFloat(document.getElementById("qtd").value)
let parciais=parseInt(document.getElementById("parciais").value)

let qtdParcial=qtd/parciais

for(let l of linhas){

if(l.nome.includes("Alvo")){

let lucro=Math.abs(l.preco-entrada)*qtdParcial

l.info="+"+lucro.toFixed(2)

}

if(l.nome=="Take Profit"){

let lucro=Math.abs(l.preco-entrada)*qtd

l.info="+"+lucro.toFixed(2)

}

}

desenhar()

}

function desenhar(){

ctx.clearRect(0,0,canvas.width,canvas.height)

let precos=linhas.map(l=>l.preco)

let max=Math.max(...precos)
let min=Math.min(...precos)

let margem=500

max+=margem
min-=margem

let escala=canvas.height/(max-min)

for(let p=Math.floor(min/100)*100;p<=max;p+=100){

let y=canvas.height-((p-min)*escala)

ctx.fillStyle="#94a3b8"

ctx.textAlign="right"

ctx.fillText(p,canvas.width-10,y)

}

for(let l of linhas){

let y=canvas.height-((l.preco-min)*escala)

l.y=y
l.min=min
l.max=max

ctx.beginPath()
ctx.moveTo(0,y)
ctx.lineTo(canvas.width,y)

ctx.strokeStyle=l.cor
ctx.lineWidth=2
ctx.stroke()

ctx.fillStyle=l.cor

ctx.textAlign="left"

ctx.fillText(l.nome+" ("+l.info+")",10,y-5)

let direita=""

if(l.qtd){

direita=l.qtd.toFixed(3)+" ("+l.porcentagem+"%) "+l.preco.toFixed(0)

}else{

direita=l.preco.toFixed(0)

}

ctx.textAlign="right"

ctx.fillText(direita,canvas.width-80,y-5)

}

}

calcular()