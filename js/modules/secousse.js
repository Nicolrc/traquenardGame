// Secouer le téléphone pour lancer les dés.

const GRAVITE = 9.81;
// En m/s² : bien au-dessus d'un téléphone qu'on passe au voisin ou qu'on pose sur la table
const SEUIL = 15;
// Une secousse, c'est au moins deux coups rapprochés
const ECART_MIN = 80;
const ECART_MAX = 800;
// Après une secousse, on ignore la suite du mouvement
const DELAI_REBOND = 1500;

// Force du mouvement sans la gravité, ou null si le téléphone n'a pas de capteur
export function mesurerForce({ acceleration, accelerationIncludingGravity })
{
    const norme = ({ x, y, z }) => Math.hypot(x, y, z);
    if(acceleration && acceleration.x !== null)
    {
        return norme(acceleration);
    }
    if(accelerationIncludingGravity && accelerationIncludingGravity.x !== null)
    {
        return Math.abs(norme(accelerationIncludingGravity) - GRAVITE);
    }
    return null;
}

// Renvoie une fonction (force, instant en ms) → true une seule fois par secousse
export function creerDetecteur()
{
    let dernierCoup = -Infinity;
    let derniereSecousse = -Infinity;

    return (force, instant) => {
        if(force < SEUIL || instant - derniereSecousse < DELAI_REBOND)
        {
            return false;
        }
        const ecart = instant - dernierCoup;
        // Plusieurs mesures du même coup ne comptent que pour un
        if(ecart < ECART_MIN)
        {
            return false;
        }
        dernierCoup = instant;
        if(ecart > ECART_MAX)
        {
            return false;
        }
        derniereSecousse = instant;
        dernierCoup = -Infinity;
        return true;
    };
}

// Sur iPhone, il faut demander l'autorisation, à chaque ouverture du jeu et après un toucher.
// Chrome a aussi cette fonction, mais il envoie les mouvements sans attendre la demande.
const demandeNecessaire = () => typeof globalThis.DeviceMotionEvent?.requestPermission === 'function';

export const Secousse =
{
    // Le téléphone envoie vraiment des mouvements (toujours faux sur un ordinateur)
    disponible: false,
    autorise: false,
    actif: false,
    reactions: null,

    // peutLancer() dit si c'est le moment, lancer() lance les dés,
    // trembler() est appelé à chaque coup, quandDisponible() au premier mouvement reçu
    init(reactions)
    {
        this.reactions = reactions;
        this.autorise = 'DeviceMotionEvent' in globalThis && !demandeNecessaire();
        this.surMouvement = this.surMouvement.bind(this);
    },

    regler(actif)
    {
        this.actif = actif;
        window.removeEventListener('devicemotion', this.surMouvement);
        if(actif)
        {
            this.detecter = creerDetecteur();
            window.addEventListener('devicemotion', this.surMouvement);
        }
        else
        {
            this.disponible = false;
        }
    },

    // À appeler directement après un toucher.
    // Renvoie 'oui', 'non' (refusé) ou 'impossible' (le navigateur n'a pas pu demander)
    async demander()
    {
        if(!this.autorise && demandeNecessaire())
        {
            try
            {
                if(await DeviceMotionEvent.requestPermission() !== 'granted')
                {
                    return 'non';
                }
                this.autorise = true;
                // On se réabonne : l'iPhone n'envoyait rien avant l'accord
                this.regler(this.actif);
            }
            catch
            {
                return 'impossible';
            }
        }
        return this.autorise ? 'oui' : 'impossible';
    },

    surMouvement(evenement)
    {
        const force = mesurerForce(evenement);
        if(force === null)
        {
            return;
        }
        if(!this.disponible)
        {
            this.disponible = true;
            this.autorise = true;
            this.reactions.quandDisponible();
        }
        if(force >= SEUIL)
        {
            this.reactions.trembler();
        }
        if(!this.reactions.peutLancer())
        {
            // Un coup donné avant le bon moment ne compte pas
            this.detecter = creerDetecteur();
        }
        else if(this.detecter(force, performance.now()))
        {
            this.reactions.lancer();
        }
    }
};
