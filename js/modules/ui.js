// Crée un élément. Le texte passe toujours par textContent : un pseudo ne peut pas injecter de HTML.
export function creer(balise, classe = '', texte = '')
{
    const element = document.createElement(balise);
    element.className = classe;
    element.textContent = texte;
    return element;
}

export function creerBouton(classe, texte, action)
{
    const bouton = creer('button', classe, texte);
    bouton.type = 'button';
    bouton.addEventListener('click', action);
    return bouton;
}

export function creerBoutonIcone(icone, libelle, action)
{
    const bouton = creerBouton('btn-icone', '', action);
    bouton.setAttribute('aria-label', libelle);
    const image = creer('img');
    image.src = `img/${icone}.svg`;
    image.alt = '';
    bouton.append(image);
    return bouton;
}

export const UI = {
    minuteur: null,

    init()
    {
        document.querySelectorAll('dialog').forEach(dialog => {
            // Le contenu remplit le dialog : un clic sur le dialog lui-même est un clic sur le fond
            dialog.addEventListener('click', (e) => {
                if(e.target === dialog && dialog.getAttribute('closedby') !== 'none')
                {
                    dialog.close();
                }
            });
            dialog.querySelectorAll('[data-fermer]').forEach(bouton => {
                bouton.addEventListener('click', () => dialog.close());
            });
        });

        // Garde le tiroir au-dessus du clavier (surtout utile sur iPhone)
        const vue = window.visualViewport;
        if(vue)
        {
            const ajuster = () => {
                const cache = window.innerHeight - vue.height - vue.offsetTop;
                // Sous 100px c'est la barre du navigateur, pas le clavier
                const clavier = cache > 100 && vue.scale === 1 ? cache : 0;
                document.documentElement.style.setProperty('--clavier', `${clavier}px`);
            };
            vue.addEventListener('resize', ajuster);
            vue.addEventListener('scroll', ajuster);
        }
    },

    ouvrir(id)
    {
        const dialog = document.getElementById(id);
        if(!dialog.open)
        {
            dialog.showModal();
            dialog.scrollTop = 0;
        }
    },

    fermer(id)
    {
        document.getElementById(id).close();
    },

    notifier(message, duree = 3000)
    {
        const notification = document.getElementById('notification');
        notification.textContent = message;
        notification.classList.add('visible');

        // Le popover repasse devant les dialogs déjà ouverts
        if(notification.showPopover)
        {
            if(notification.matches(':popover-open'))
            {
                notification.hidePopover();
            }
            notification.showPopover();
        }

        clearTimeout(this.minuteur);
        this.minuteur = setTimeout(() => {
            notification.classList.remove('visible');
            notification.hidePopover?.();
        }, duree);
    }
};
