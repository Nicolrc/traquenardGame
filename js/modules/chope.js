// Chope et couronne en pixel art : module pur, qui renvoie du SVG en texte.
export const GORGEES_PAR_CHOPE = 10;

const COULEURS = { o: '#400101', j: '#ffc50f', r: '#f25430', b: '#fff' };

// L'intérieur de la chope fait 10 pixels de haut : un pixel par gorgée
const FOND = 14;
const CHOPE = [
    '..............',
    '..............',
    '..............',
    'o........o....',
    'o........o....',
    'o.b......oooo.',
    'o.b......o..oo',
    'o.b......o...o',
    'o.b......o...o',
    'o.b......o...o',
    'o........o..oo',
    'o........oooo.',
    'o........o....',
    'o........o....',
    'oooooooooo....'
];

const MOUSSE = [
    '..............',
    '.oooooooo.....',
    'obbbbbbbbo....',
    'obbbbbbbbo....',
    '.bb..bbb......'
];

const COURONNE = [
    '.o...o...o.',
    'ojo.ojo.ojo',
    'ojjojjjojjo',
    'ojjjjjjjjjo',
    'ojjrjjjrjjo',
    'ooooooooooo'
];

// Chaque lettre du dessin devient un pixel de sa couleur
function dessiner(lignes)
{
    return lignes.flatMap((ligne, y) => [...ligne].map((lettre, x) =>
        COULEURS[lettre] ? `<rect x="${x}" y="${y}" width="1" height="1" fill="${COULEURS[lettre]}"/>` : '')).join('');
}

function creerSvg(largeur, hauteur, contenu)
{
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${largeur} ${hauteur}" shape-rendering="crispEdges" aria-hidden="true">${contenu}</svg>`;
}

// Hauteur de bière pour un remplissage de 0 à 1
export function niveauBiere(remplissage)
{
    const hauteur = remplissage * GORGEES_PAR_CHOPE;
    return { y: FOND - hauteur, height: hauteur };
}

export function chopeSvg(remplissage)
{
    const { y, height } = niveauBiere(remplissage);
    return creerSvg(14, 15, '<rect x="1" y="4" width="8" height="10" fill="#fff"/>'
        + `<rect class="biere" x="1" y="${y}" width="8" height="${height}" fill="${COULEURS.j}"/>`
        + dessiner(CHOPE));
}

export function chopePleineSvg()
{
    return creerSvg(14, 15, `<rect x="1" y="3" width="8" height="11" fill="${COULEURS.j}"/>${dessiner(CHOPE)}${dessiner(MOUSSE)}`);
}

export function couronneSvg()
{
    return creerSvg(11, 6, dessiner(COURONNE));
}

// 23 gorgées : 2 chopes pleines et une chope remplie à 30 %
export function compterChopes(gorgees)
{
    return {
        pleines: Math.floor(gorgees / GORGEES_PAR_CHOPE),
        remplissage: gorgees % GORGEES_PAR_CHOPE / GORGEES_PAR_CHOPE
    };
}
