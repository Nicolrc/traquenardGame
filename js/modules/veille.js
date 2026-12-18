// Garde l'écran allumé pendant la partie, quand le téléphone le permet
let verrou = null;
let demande = false;

async function verrouiller()
{
    if(!demande || verrou || document.visibilityState !== 'visible' || !('wakeLock' in navigator))
    {
        return;
    }
    try
    {
        verrou = await navigator.wakeLock.request('screen');
        verrou.addEventListener('release', () => {
            verrou = null;
        });
    }
    catch
    {
        // Batterie faible ou refus du navigateur : on joue quand même
    }
}

export function garderEcranAllume()
{
    demande = true;
    verrouiller();
}

// Le navigateur libère l'écran quand on change d'appli : on le redemande au retour
document.addEventListener('visibilitychange', verrouiller);
