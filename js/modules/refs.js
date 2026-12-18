// Les refs du groupe. Pour en ajouter une : une ligne de plus dans le tableau.
//  - nom       : version courte pour la fiche de stats
//  - priorite  : 1 = la plus importante (elle devient le titre du résultat)
//  - message   : un texte, ou une fonction qui reçoit la manche
//  - condition : la manche déclenche-t-elle la ref ?
//  - concernes : les joueurs à qui on compte la ref dans les stats
//  - surNom    : true = étiquette à côté du nom du joueur, jamais en titre
const joueursDe = (m) => Object.keys(m.gorgees);
const pireEcart = (m) => Math.max(0, ...m.perdants.map(j => m.ecarts[j]));
const plafonnes = (m) => joueursDe(m).filter(j => m.gorgees[j].brut > m.gorgees[j].bu);
const septGorgees = (m) => joueursDe(m).filter(j => m.gorgees[j].bu === 7);

export const MESSAGE_PAR_DEFAUT = "Jusqu'ici tout va bien !";

export const REFS = [
    {
        id: 'traquenard',
        nom: 'Traquenard',
        priorite: 1,
        // En petite caisse, le multiplicateur est limité à ×2
        message: (m) => `Aïe aïe aïe, traquenard ! ×${m.multiplicateur}`,
        condition: (m) => m.mode === 'classique' && m.bonusDes.actif && m.exacts.length > 0,
        concernes: (m) => m.perdants
    },
    {
        id: 'bourses',
        nom: 'Coup dans les bourses',
        priorite: 1,
        message: 'Le coup dans les bourses !',
        condition: (m) => m.mode === 'donne' && m.bonusDes.actif && m.exacts.length > 0,
        concernes: (m) => m.exacts
    },
    {
        id: 'barrez-vous',
        nom: 'Barrez-vous',
        priorite: 2,
        message: 'Barrez-vous !',
        condition: (m) => m.mode === 'donne' && m.bonusDes.actif && m.exacts.length === 0,
        concernes: joueursDe
    },
    {
        id: 'double-impact',
        nom: 'Double impact',
        priorite: 2,
        message: 'Double impact ! ×2',
        condition: (m) => m.mode === 'classique' && m.bonusDes.actif && m.exacts.length === 0,
        concernes: (m) => m.perdants
    },
    {
        id: 'lumieres',
        nom: 'Lumières du chemin de fer',
        priorite: 3,
        message: 'Les lumières du chemin de fer !',
        condition: (m) => m.exacts.length > 0 && !m.bonusDes.actif,
        concernes: (m) => m.exacts
    },
    {
        id: 'vodka-chantilly',
        nom: 'Vodka chantilly',
        priorite: 4,
        message: 'Vodka chantilly !',
        condition: (m) => m.perdants.length > 1,
        concernes: (m) => m.perdants
    },
    {
        id: 'assis',
        nom: 'Assis, je tiens debout',
        priorite: 5,
        message: 'Assis, je tiens debout !',
        condition: (m) => plafonnes(m).length > 0,
        concernes: plafonnes
    },
    {
        id: 'portail',
        nom: 'Portail pour la lune',
        priorite: 6,
        message: 'Un bon portail pour la lune !',
        condition: (m) => pireEcart(m) >= (m.nbDes <= 2 ? 5 : 7),
        concernes: (m) => m.perdants
    },
    {
        id: 'toboggan',
        nom: 'Toboggan',
        priorite: 7,
        message: 'La chute du toboggan !',
        condition: (m) => pireEcart(m) === 1,
        concernes: (m) => m.perdants
    },
    {
        id: 'russie',
        nom: 'Bons baisers de Russie',
        priorite: 8,
        message: 'Bons baisers de Russie !',
        condition: (m) => septGorgees(m).length > 0,
        concernes: septGorgees,
        surNom: true
    }
];

// Les ids des refs déclenchées, de la plus à la moins prioritaire
export function trouverRefs(manche)
{
    return REFS
        .filter(ref => ref.condition(manche))
        .sort((a, b) => a.priorite - b.priorite)
        .map(ref => ref.id);
}

export function getRef(id)
{
    return REFS.find(ref => ref.id === id);
}

export function messageRef(ref, manche)
{
    return typeof ref.message === 'function' ? ref.message(manche) : ref.message;
}
