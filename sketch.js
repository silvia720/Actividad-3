let paletasColores = [
  ["#111827","#2563EB","#10B981","#F59E0B","#EF4444"],
  ["#0F172A","#22D3EE","#A78BFA","#34D399","#F472B6"],
  ["#1F2937","#60A5FA","#FBBF24","#F87171","#34D399"]
];

let indicePaleta = 0;
let diametro = 40;
let borrarEnCadaFrame = true;
let modoMultiplicar = false;
let mic, amp, nivel = 0; // audio

function setup(){
  const contenedor = document.getElementById("contenedor-p5");
  const lienzo = createCanvas(contenedor.clientWidth, 420);
  lienzo.parent("contenedor-p5");
  noStroke();
  background(245);
  // Enllaç dels botons DOM
  document.getElementById("botonCambiarPaleta").addEventListener("click", cambiarPaleta);
  document.getElementById("botonLimpiar").addEventListener("click", limpiarLienzo);
  document.getElementById("botonGuardar").addEventListener("click", guardarPNG);
  document.getElementById("activarsonido").addEventListener("click", async() => {
 await userStartAudio();
 mic = new p5.AudioIn();
 mic.start(() => {
 amp = new p5.Amplitude();
 amp.setInput(mic);
 });
});
}

function windowResized(){
  const contenedor = document.getElementById("contenedor-p5");
  resizeCanvas(contenedor.clientWidth, 420);
  background(245);
}

function draw(){
  // 1) recoger volumen (si no hay amp aún, 0)
  nivel = amp ? amp.getLevel() : 0;

  // 2) convertir volumen → refuerzo visual (más sensible)
  let boost = map(nivel, 0, 0.1, 0, 120);
  boost = constrain(boost, 0, 120);

  if (borrarEnCadaFrame) background(245,245,245,25);

  // cercle principal
  fill(colorFromPalette(1, 0xCC));
  circle(mouseX, mouseY, diametro + boost * 0.3);

  // anells orbitant
  for (let i = 0; i < 8; i++) {
    const angulo = frameCount * 0.02 + i * TAU/8;
    const radio  = 60 + boost + 20 * sin(frameCount * 0.03 + i);
    const x = mouseX + cos(angulo) * radio;
    const y = mouseY + sin(angulo) * radio;
    fill(colorFromPalette((i % (paletasColores[indicePaleta].length-1))+1, 0xCC));
    circle(x, y, 18 + boost * 0.15);
  }
}


function keyPressed(){
  if (key === 'B' || key === 'b') borrarEnCadaFrame = !borrarEnCadaFrame;
  if (key === 'M' || key === 'm') {
    modoMultiplicar = !modoMultiplicar;
    blendMode(modoMultiplicar ? MULTIPLY : BLEND);
  }
  if (key === 'S' || key === 's') guardarPNG();
}

function mouseWheel(e){
  diametro = constrain(diametro + (e.deltaY > 0 ? -4 : 4), 10, 140);
}

function cambiarPaleta(){
  indicePaleta = (indicePaleta + 1) % paletasColores.length;
}
function limpiarLienzo(){ background(245); }

function guardarPNG(){
  const f = new Date();
  const nombre = `poster-${f.getHours()}${f.getMinutes()}${f.getSeconds()}`;
  saveCanvas(nombre,'png');
}

// Utilitat per aplicar alpha a colors hex
function colorFromPalette(idx, alphaHex=0xFF){
  const base = paletasColores[indicePaleta][idx].replace('#','');
  const r = base.slice(0,2), g = base.slice(2,4), b = base.slice(4,6);
  const a = alphaHex.toString(16).padStart(2,'0');
  return "#" + r + g + b + a;
}
