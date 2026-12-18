import { DES_SVG } from './desSvg.js';

const VITESSE_FACES = 90;
const SECURITE = 2500;

const attendre = (duree) => new Promise(fin => setTimeout(fin, duree));

// Attend la vraie fin des animations CSS en cours sur ces éléments.
// Le délai de sécurité évite de bloquer la partie si le navigateur les met en pause.
function finAnimations(elements)
{
    const animations = elements.flatMap(element => element.getAnimations());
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

// Fait rouler les dés puis les arrête sur le résultat.
// valeurBonus : la face à mettre en valeur (0 s'il n'y a pas de double ou de brelan)
export async function animerDes(zone, valeurs, valeurBonus)
{
    const des = [...zone.querySelectorAll('.de')];
    const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
    des.forEach(de => de.classList.remove('gagnant'));

    // Sur iPhone, vibrate n'existe pas
    navigator.vibrate?.(reduit ? 40 : [40, 60, 40, 60, 80]);

    const defilement = reduit ? null : setInterval(() => {
        des.forEach(de => {
            de.innerHTML = DES_SVG[Math.floor(Math.random() * 6) + 1];
        });
    }, VITESSE_FACES);
    await jouer(des, 'roule');
    clearInterval(defilement);

    des.forEach((de, index) => {
        de.innerHTML = DES_SVG[valeurs[index]];
    });
    await jouer(des, 'rebond');

    // On laisse le temps de voir les dés avant d'afficher le résultat
    const gagnants = des.filter((de, index) => valeurs[index] === valeurBonus);
    gagnants.forEach(de => de.classList.add('gagnant'));
    await Promise.all([jouer(gagnants, 'fete'), attendre(600)]);
}
