// Compteur de gorgées d'un joueur sur l'écran principal : le total, les chopes vidées et la chope en cours.
import { chopePleineSvg, chopeSvg, compterChopes, niveauBiere } from './chope.js';
import { creer } from './ui.js';

const MAX_MINI_CHOPES = 5;
const DUREE = 900;

function afficherMiniChopes(zone, pleines)
{
    if(zone.dataset.pleines === String(pleines))
    {
        return;
    }
    zone.dataset.pleines = pleines;
    const enResume = pleines > MAX_MINI_CHOPES;
    zone.innerHTML = chopePleineSvg().repeat(enResume ? 1 : pleines);
    if(enResume)
    {
        zone.append(creer('span', '', `×${pleines}`));
    }
}

// gorgees peut être un nombre à virgule pendant l'animation
function remplir({ total, mini, chope }, gorgees)
{
    const { pleines, remplissage } = compterChopes(gorgees);
    total.textContent = Math.floor(gorgees);
    afficherMiniChopes(mini, pleines);
    const { y, height } = niveauBiere(remplissage);
    const biere = chope.querySelector('.biere');
    biere.setAttribute('y', y);
    biere.setAttribute('height', height);
}

// Renvoie les trois éléments à poser dans la ligne du joueur
export function creerCompteur(gorgees)
{
    const parties = {
        total: creer('strong', 'total-gorgees'),
        mini: creer('span', 'mini-chopes'),
        chope: creer('span', 'chope')
    };
    parties.chope.innerHTML = chopeSvg(0);
    remplir(parties, gorgees);
    return parties;
}

// Le chiffre monte et la chope se remplit en douceur
export function animerCompteur(parties, avant, apres)
{
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)
    {
        remplir(parties, apres);
        return Promise.resolve();
    }
    parties.total.classList.add('monte');
    return new Promise(fin => {
        let debut = null;
        const avancer = (maintenant) => {
            debut ??= maintenant;
            const temps = Math.min((maintenant - debut) / DUREE, 1);
            const avancement = 1 - (1 - temps) ** 2;
            remplir(parties, temps === 1 ? apres : avant + (apres - avant) * avancement);
            if(temps < 1)
            {
                requestAnimationFrame(avancer);
                return;
            }
            parties.total.classList.remove('monte');
            fin();
        };
        requestAnimationFrame(avancer);
    });
}
