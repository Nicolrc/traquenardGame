import { DES_SVG } from './desSvg.js';
import { creer } from './ui.js';

const SECURITE = 2500;

// Rotation du cube (en degrés) qui amène chaque face devant.
// Comme sur un vrai dé, deux faces opposées font toujours 7.
const ORIENTATIONS = {
    1: { x: 0, y: 0 },
    2: { x: 0, y: -90 },
    3: { x: -90, y: 0 },
    4: { x: 90, y: 0 },
    5: { x: 0, y: 90 },
    6: { x: 0, y: 180 }
};

const attendre = (duree) => new Promise(fin => setTimeout(fin, duree));

// Attend la vraie fin des animations CSS en cours sur ces éléments et leur contenu.
// Le délai de sécurité évite de bloquer la partie si le navigateur les met en pause.
function finAnimations(elements)
{
    const animations = elements.flatMap(element => element.getAnimations({ subtree: true }));
    return Promise.race([
        Promise.allSettled(animations.map(animation => animation.finished)),
        attendre(SECURITE)
    ]);
}

async function jouer(elements, classe)
{
    elements.forEach(element => element.classList.add(classe));
    await finAnimations(elements);
    elements.forEach(element => element.classList.remove(classe));
}

// À l'arrêt, un dé est une simple image à plat
export function poserFace(de, face)
{
    de.dataset.face = face;
    de.innerHTML = DES_SVG[face];
}

// Le temps du lancer, le dé devient un cube qui part de sa face actuelle et s'arrête sur la nouvelle
function mettreEnCube(de, arrivee, index)
{
    const debut = ORIENTATIONS[de.dataset.face];
    const fin = ORIENTATIONS[arrivee];
    // Un dé sur deux roule dans l'autre sens
    const tour = index % 2 === 0 ? 360 : -360;

    const cube = creer('div', 'cube');
    cube.style.setProperty('--debut-x', `${debut.x}deg`);
    cube.style.setProperty('--debut-y', `${debut.y}deg`);
    cube.style.setProperty('--fin-x', `${fin.x + 2 * tour}deg`);
    cube.style.setProperty('--fin-y', `${fin.y + tour}deg`);
    cube.append(...Object.entries(ORIENTATIONS).map(([valeur, { x, y }]) => {
        const face = creer('div', 'face');
        face.innerHTML = DES_SVG[valeur];
        // Chaque face est posée à l'inverse de la rotation qui la ramène devant
        face.style.setProperty('--x', `${-x}deg`);
        face.style.setProperty('--y', `${-y}deg`);
        return face;
    }));
    de.replaceChildren(cube);
}

// Fait rouler les dés puis les arrête sur le résultat.
// valeurBonus : la face à mettre en valeur (0 s'il n'y a pas de double ou de brelan)
export async function animerDes(zone, valeurs, valeurBonus)
{
    const des = [...zone.querySelectorAll('.de')];
    const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
    des.forEach(de => de.classList.remove('gagnant'));

    // Sur iPhone, vibrate n'existe pas
    navigator.vibrate?.(reduit ? 40 : [40, 60, 40, 60, 80]);

    if(!reduit)
    {
        des.forEach((de, index) => mettreEnCube(de, valeurs[index], index));
    }
    await jouer(des, 'roule');

    des.forEach((de, index) => poserFace(de, valeurs[index]));
    await jouer(des, 'rebond');

    // On laisse le temps de voir les dés avant d'afficher le résultat
    const gagnants = des.filter((de, index) => valeurs[index] === valeurBonus);
    gagnants.forEach(de => de.classList.add('gagnant'));
    await Promise.all([jouer(gagnants, 'fete'), attendre(600)]);
}
