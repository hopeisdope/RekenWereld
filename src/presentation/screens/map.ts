import { GETALLENBOS_MAP } from '../../missions/map';
import { getallenbos, missions } from '../../missions/getallenbos';
import type { Progress } from '../../state/progress';
import type { ResumePoint } from '../../state/resume';
import { collection, missionStatus, suggestedMission, toWorld } from '../../state/world';
import type { ArtId } from '../../missions/art';
import { art } from '../art';
import { bigButton, el } from '../dom';
import { mascot, setPose } from '../mascot';
import { playSound } from '../sound';
import { speak } from '../speech';
import { gearSvg, portalButton } from '../portal';
import { PICK_MISSION, TO_START_LABEL } from '../texts';
import { starRow } from '../widgets';
import type { Screen } from './types';

const SVG_NS = 'http://www.w3.org/2000/svg';
const BADGE: Record<string, ArtId | null> = { locked: 'lock', inProgress: 'play', completed: 'check', available: null };

/**
 * Kaart van Het Getallenbos. Eén primaire actie: de missie waar de uil naar
 * wijst (gloed + 👇). Statussen zijn alleen beeld: slotje (dicht), ring die
 * zich vult per ronde (bezig), vinkje (klaar), sterren per ronde. Onderaan de
 * verzameling dieren (gevonden in kleur, nog te vinden als schaduw).
 */
export function mapScreen(
  progress: Progress,
  resume: ResumePoint | null,
  justUnlocked: readonly string[],
  onPick: (missionId: string) => void,
  onHome: () => void,
  onPortal: () => void,
): Screen {
  const order = toWorld(getallenbos.missionIds.map((id) => missions[id]));
  const suggested = suggestedMission(order, progress, resume);
  const map = el('div', { class: 'map', role: 'group', 'aria-label': getallenbos.name });
  map.append(drawBackground(), drawDecor());
  // Versiering schaalt mee met de kaart: --map-w is de breedte van de kaart in px.
  const sizer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(([e]) => map.style.setProperty('--map-w', `${e.contentRect.width}px`));
  sizer?.observe(map);

  const owl = mascot('point', 'map-owl');
  const timers: number[] = [];

  for (const id of getallenbos.missionIds) {
    const m = missions[id];
    const node = GETALLENBOS_MAP.nodes[id];
    const status = missionStatus(order, progress, resume, id);
    const roundsDone = progress[id]?.roundsDone ?? 0;
    const ring = el(
      'span',
      { class: 'node-ring', style: `--done:${roundsDone / m.rounds.length}` },
      el('span', { class: 'node-icon', 'aria-hidden': 'true' }, art(node.icon)),
    );
    const button = el(
      'button',
      {
        type: 'button',
        class: ['mission-tile', 'node', `status-${status}`, id === suggested && 'suggested', justUnlocked.includes(id) && 'unlocking', status === 'completed' && 'done', status === 'locked' && 'locked']
          .filter(Boolean)
          .join(' '),
        style: `left:${node.x}%;top:${node.y}%`,
        'data-mission': id,
        'data-status': status,
        'aria-label': `${m.title}${status === 'locked' ? ' (op slot)' : ''}`,
      },
      ring,
      BADGE[status] ? el('span', { class: `node-badge badge-${status}`, 'aria-hidden': 'true' }, art(BADGE[status])) : null,
      justUnlocked.includes(id) ? el('span', { class: 'unlock-badge', 'aria-hidden': 'true' }, art('unlock')) : null,
      starRow(roundsDone, m.rounds.length),
      id === suggested ? el('span', { class: 'point-down', 'aria-hidden': 'true' }, art('hand-down')) : null,
    );
    button.addEventListener('click', () => {
      if (status === 'locked') {
        // Nog dicht: het slotje schudt en de uil wijst nog eens naar de open missie.
        button.classList.remove('nope');
        void button.offsetWidth;
        button.classList.add('nope');
        playSound('locked');
        setPose(owl, 'wave', owl.classList.contains('flip'));
        timers.push(window.setTimeout(() => setPose(owl, 'point', owl.classList.contains('flip')), 900));
        return;
      }
      playSound('tap');
      speak(m.title);
      onPick(id);
    });
    map.append(button);
  }

  // De uil staat naast de aangewezen missie en wijst ernaar.
  const target = GETALLENBOS_MAP.nodes[suggested];
  const onRight = target.x < 50;
  owl.style.left = `${onRight ? target.x + 19 : target.x - 19}%`;
  owl.style.top = `${target.y - 4}%`;
  setPose(owl, 'point', onRight); // rechts van de missie → spiegelen zodat hij naar links wijst
  map.append(owl);

  if (justUnlocked.length) timers.push(window.setTimeout(() => playSound('unlock'), 500));

  const shelf = el('div', { class: 'collection', 'aria-label': 'Verzameling' });
  let group: HTMLElement | null = null;
  let last = '';
  for (const c of collection(getallenbos.missionIds.map((id) => missions[id]), progress)) {
    if (c.missionId !== last) {
      group = el('span', { class: 'collection-group' });
      shelf.append(group);
      last = c.missionId;
    }
    const animal = el('button', { type: 'button', class: c.found ? 'animal found' : 'animal', disabled: !c.found, 'aria-label': c.found ? 'Gevonden dier' : 'Nog te vinden' }, art(c.reward));
    animal.addEventListener('click', () => {
      animal.classList.remove('jump');
      void animal.offsetWidth;
      animal.classList.add('jump');
      playSound('collect');
    });
    group!.append(animal);
  }

  // Tandwiel = terug naar het beginscherm; het huisje is alleen voor de spelletjesportal.
  const home = bigButton(gearSvg(), onHome, 'icon-button gear-button');
  home.setAttribute('aria-label', TO_START_LABEL);
  const portal = portalButton(onPortal);
  speak(PICK_MISSION);

  return {
    el: el(
      'main',
      { class: 'screen map-screen select' },
      el('header', { class: 'topbar' }, home, el('h1', {}, el('span', { class: 'area-icon', 'aria-hidden': 'true' }, art(getallenbos.icon)), ' ', getallenbos.name), portal),
      map,
      shelf,
    ),
    destroy() {
      timers.forEach((t) => window.clearTimeout(t));
      sizer?.disconnect();
    },
  };
}

/**
 * Versiering (bomen, paddenstoel, …) als HTML-laag op %-posities, net als de missies, zodat er
 * later plaatjes in kunnen. Grootte in % van de kaartbreedte; onderkant op de y-positie.
 */
function drawDecor(): HTMLElement {
  const layer = el('div', { class: 'map-decor', 'aria-hidden': 'true' });
  for (const [id, x, y, size] of GETALLENBOS_MAP.decor) {
    layer.append(el('span', { class: 'decor', style: `left:${x}%;top:${y}%;font-size:calc(var(--map-w, 600px) * ${size} / 100)` }, art(id)));
  }
  return layer;
}

/** Pad en rivier als SVG (schaalt mee met de kaart). */
function drawBackground(): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 100 100');
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('class', 'map-bg');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = `
    <path class="map-river" d="${GETALLENBOS_MAP.river}"/>
    <path class="map-trail-edge" d="${GETALLENBOS_MAP.trail}"/>
    <path class="map-trail" d="${GETALLENBOS_MAP.trail}"/>`;
  return svg;
}
