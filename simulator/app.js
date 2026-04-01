'use strict';

const canvas = document.getElementById('renderCanvas');
const engine = new BABYLON.Engine(canvas, true);
const scene = new BABYLON.Scene(engine);

const camera = new BABYLON.ArcRotateCamera(
  'camera',
  -Math.PI / 4,
  Math.PI / 3,
  80,
  BABYLON.Vector3.Zero(),
  scene
);
camera.attachControl(canvas, true);
new BABYLON.HemisphericLight('light', new BABYLON.Vector3(0,1,0), scene);

let ball = null;
let trajectory = null;
let points = [];
let index = 0;

document.getElementById('btnRun').onclick = run;
document.getElementById('btnClear').onclick = clearScene;

function run() {
  clearScene();

  const error = document.getElementById('errorMsg');

  const x0 = +document.getElementById('x0').value;
  const y0 = +document.getElementById('y0').value;
  const z0 = +document.getElementById('z0').value;

  const v0 = +document.getElementById('v0').value;
  const a  = +document.getElementById('accel').value;

  const theta = +document.getElementById('theta').value;
  const phi   = +document.getElementById('phi').value;

  const T  = +document.getElementById('T').value;
  const dt = +document.getElementById('dt').value;

  const color = document.getElementById('trajColor').value;

  if (T <= 0 || dt <= 0) {
    error.textContent = "Неправильний час";
    return;
  }

  error.textContent = "";

  const th = theta * Math.PI / 180;
  const ph = phi   * Math.PI / 180;

  const v0x = v0 * Math.cos(th) * Math.cos(ph);
  const v0y = v0 * Math.sin(th);
  const v0z = v0 * Math.cos(th) * Math.sin(ph);

  const ax = a * Math.cos(th) * Math.cos(ph);
  const ay = a * Math.sin(th);
  const az = a * Math.cos(th) * Math.sin(ph);

  points = [];

  for (let t = 0; t <= T; t += dt) {
    const x = x0 + v0x * t + (ax * t * t) / 2;
    const y = y0 + v0y * t + (ay * t * t) / 2;
    const z = z0 + v0z * t + (az * t * t) / 2;

    points.push(new BABYLON.Vector3(x, y, z));
  }

  trajectory = BABYLON.MeshBuilder.CreateLines('traj', { points }, scene);
  trajectory.color = BABYLON.Color3.FromHexString(color);

  ball = BABYLON.MeshBuilder.CreateSphere('ball', {diameter: 2}, scene);

  index = 0;
}

function clearScene() {
  if (ball) ball.dispose();
  if (trajectory) trajectory.dispose();
  points = [];
  index = 0;
}

engine.runRenderLoop(() => {

  if (points.length > 0 && index < points.length) {
    ball.position = points[index];
    index++;
  }

  scene.render();
});