import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js';
import { PointerLockControls } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/PointerLockControls.js';

// BASIC SETUP
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x020824, 15, 180);

const camera = new THREE.PerspectiveCamera(75, innerWidth/innerHeight, 0.1, 500);
camera.position.set(0,5,15);

const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(devicePixelRatio);
document.body.appendChild(renderer.domElement);

// LIGHTING
scene.add(new THREE.AmbientLight(0x404040, 1.5));
const dir = new THREE.DirectionalLight(0x88ffff, 1);
dir.position.set(10,20,10);
scene.add(dir);

// SKY
const sky = new THREE.Mesh(
  new THREE.SphereGeometry(300,32,32),
  new THREE.MeshBasicMaterial({color:0x020824,side:THREE.BackSide})
);
scene.add(sky);

// GROUND
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(300,300),
  new THREE.MeshStandardMaterial({color:0x050505})
);
ground.rotation.x = -Math.PI/2;
scene.add(ground);

// BUILDINGS
for(let i=0;i<60;i++){
  const h = Math.random()*40+10;
  const b = new THREE.Mesh(
    new THREE.BoxGeometry(6,h,6),
    new THREE.MeshStandardMaterial({
      color:0x111111,
      emissive:0x00ffff,
      emissiveIntensity:0.15
    })
  );
  b.position.set((Math.random()-0.5)*200,h/2,(Math.random()-0.5)*200);
  scene.add(b);
}

// CONTROLS
const controls = new PointerLockControls(camera, document.body);
document.body.addEventListener('click',()=>controls.lock());
scene.add(controls.getObject());

const move={f:0,b:0,l:0,r:0};
onkeydown=e=>{if(e.code==='KeyW')move.f=1;if(e.code==='KeyS')move.b=1;if(e.code==='KeyA')move.l=1;if(e.code==='KeyD')move.r=1;}
onkeyup=e=>{if(e.code==='KeyW')move.f=0;if(e.code==='KeyS')move.b=0;if(e.code==='KeyA')move.l=0;if(e.code==='KeyD')move.r=0;}

// FLYING CARS
const flyers=[];
for(let i=0;i<10;i++){
  const car = new THREE.Mesh(
    new THREE.BoxGeometry(2,1,4),
    new THREE.MeshStandardMaterial({color:0x00ffff,emissive:0x00ffff,emissiveIntensity:0.6})
  );
  car.position.set((Math.random()-0.5)*100,Math.random()*15+10,(Math.random()-0.5)*100);
  scene.add(car);
  flyers.push(car);
}

// TRAIN (PLACEHOLDER – replace with GLB)
const train = new THREE.Mesh(
  new THREE.BoxGeometry(12,3,3),
  new THREE.MeshStandardMaterial({color:0xff00ff,emissive:0xff00ff,emissiveIntensity:0.6})
);
train.position.set(-100,1.5,-20);
scene.add(train);

// OPTIONAL: REAL MODELS
const loader = new GLTFLoader();
let mixers=[];

// Uncomment when you add assets:
// loader.load('./assets/human_walking.glb',g=>{
//   const human=g.scene;
//   human.position.set(0,0,0);
//   scene.add(human);
//   const mx=new THREE.AnimationMixer(human);
//   g.animations.forEach(a=>mx.clipAction(a).play());
//   mixers.push(mx);
// });

// RAIN
const rainGeo=new THREE.BufferGeometry();
const rainCount=800;
const rainPos=[];
for(let i=0;i<rainCount;i++){
  rainPos.push((Math.random()-0.5)*200,Math.random()*100,(Math.random()-0.5)*200);
}
rainGeo.setAttribute('position',new THREE.Float32BufferAttribute(rainPos,3));
const rain=new THREE.Points(rainGeo,new THREE.PointsMaterial({color:0x00ffff,size:0.15}));
scene.add(rain);

// CLOCK
const clock=new THREE.Clock();

function animate(){
  requestAnimationFrame(animate);
  const d=clock.getDelta();

  if(move.f)controls.moveForward(20*d);
  if(move.b)controls.moveForward(-20*d);
  if(move.l)controls.moveRight(-20*d);
  if(move.r)controls.moveRight(20*d);

  train.position.x+=20*d;
  if(train.position.x>120)train.position.x=-120;

  flyers.forEach((c,i)=>{
    c.position.x+=Math.sin(clock.elapsedTime+i)*0.05;
    c.position.z+=Math.cos(clock.elapsedTime+i)*0.05;
  });

  const p=rain.geometry.attributes.position.array;
  for(let i=1;i<p.length;i+=3){
    p[i]-=50*d;
    if(p[i]<0)p[i]=80;
  }
  rain.geometry.attributes.position.needsUpdate=true;

  mixers.forEach(m=>m.update(d));

  renderer.render(scene,camera);
}
animate();

onresize=()=>{
  camera.aspect=innerWidth/innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);
};
