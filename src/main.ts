import './style.css';
import { startApp } from './presentation/app';
import { drawForest } from './presentation/world/forest';
import { playSound, unlockAudio } from './presentation/sound';
import { setupPwa } from './pwa';
import { createLocalStorage } from './storage/storage';
import { startPlayStats } from './presentation/playStats';

const canvas = document.querySelector<HTMLCanvasElement>('#world')!;
const ui = document.querySelector<HTMLDivElement>('#ui')!;

drawForest(canvas);
window.addEventListener('resize', () => drawForest(canvas));

// iOS staat geluid pas toe na een aanraking.
window.addEventListener('pointerdown', unlockAudio, { capture: true });

// Speelstatistiek voor de ouder; doet niets buiten de live site (en nooit in tests).
startApp(ui, createLocalStorage(), Math.random, playSound, startPlayStats('rekenwereld', 'rekenwereld:playstats'));
setupPwa();
