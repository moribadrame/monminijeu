 // ─────────────────────────────────────────────────────────────
  // 1. VARIABLES D'ÉTAT DU JEU
  // ─────────────────────────────────────────────────────────────

  let score = 0;                 // Score du joueur pour la partie en cours (commence à 0)
  let record = 0;                // Meilleur score enregistré depuis le chargement de la page
  let tempsRestant = 60;         // Secondes restantes dans le compte à rebours (60 au départ)
  let nombreCourant = null;      // Nombre actuellement affiché à l'écran, sert à vérifier le clic du joueur
  let minuterie = null;          // Référence à l'intervalle du compte à rebours (pour pouvoir l'arrêter)
  let defilementNombres = null;  // Référence à l'intervalle d'affichage des nombres (pour pouvoir l'arrêter)
  let partieEnCours = false;     // Indique si une partie est active : true pendant le jeu, false sinon
  let dernierBouton = null;      // Référence au dernier bouton cliqué (pour effacer sa couleur au prochain clic)

  // ─────────────────────────────────────────────────────────────
  // 2. SÉLECTION DES ÉLÉMENTS DU DOM
  // ─────────────────────────────────────────────────────────────

  const zoneNombre        = document.getElementById('nombre-courant');    // Div qui affiche le nombre aléatoire
  const zoneScore         = document.getElementById('affichage-score');   // Div qui affiche le score actuel
  const zoneTemps         = document.getElementById('affichage-temps');   // Div qui affiche le temps restant
  const zoneRecord        = document.getElementById('affichage-record');  // Div qui affiche le meilleur score
  const zoneGrille        = document.getElementById('grilleNombres');     // Div qui contient tous les boutons
  const ecranAccueil      = document.getElementById('ecranAccueil');      // Div de l'overlay (accueil et fin)
  const titreOverlay      = document.getElementById('titreOverlay');      // Titre affiché dans l'overlay
  const scoreFinal        = document.getElementById('scoreFinal');        // Div du score final dans l'overlay
  const messagePerformance = document.getElementById('messagePerformance'); // Message de performance dans l'overlay
  const messageRetour     = document.getElementById('messageRetour');     // Div du message flottant (+1 / X)

  // ─────────────────────────────────────────────────────────────
  // 3. GÉNÉRATION DYNAMIQUE DE LA GRILLE DE BOUTONS (1 à 10)
  // ─────────────────────────────────────────────────────────────

  for (let i = 1; i <= 10; i++) {                                  // Boucle de 1 à 10 inclus
    const bouton = document.createElement('button');                // Crée un élément <button> pour chaque chiffre
    bouton.className = 'bouton-chiffre';                            // Attribue la classe CSS du bouton
    bouton.textContent = i;                                         // Écrit le chiffre à l'intérieur du bouton
    bouton.dataset.valeur = i;                                      // Stocke la valeur dans l'attribut data-valeur
    bouton.disabled = true;                                         // Désactive le bouton avant le démarrage
    bouton.addEventListener('click', () => gererClic(i, bouton));   // Écoute les clics et appelle gererClic
    zoneGrille.appendChild(bouton);                                 // Insère le bouton dans la grille du DOM
  }

  // ─────────────────────────────────────────────────────────────
  // 4. FONCTION obtenirBoutons() — Récupère tous les boutons de la grille
  // ─────────────────────────────────────────────────────────────

  function obtenirBoutons() {
    return document.querySelectorAll('.bouton-chiffre'); // Retourne la liste de tous les boutons de la grille
  }

  // ─────────────────────────────────────────────────────────────
  // 5. FONCTION afficherNombre() — Génère et affiche un nombre aléatoire
  // ─────────────────────────────────────────────────────────────

  function afficherNombre() {
    const n = Math.floor(Math.random() * 10) + 1;  // Génère un entier aléatoire entre 1 et 10 inclus
    nombreCourant = n;                               // Mémorise ce nombre pour le comparer au clic du joueur

    zoneNombre.classList.remove('apparition', 'bonne-reponse', 'mauvaise-reponse'); // Supprime les animations précédentes
    void zoneNombre.offsetWidth;                     // Force le navigateur à recalculer le rendu (reflow) pour relancer l'animation
    zoneNombre.textContent = n;                      // Affiche le nouveau nombre dans la zone d'affichage
    zoneNombre.classList.add('apparition');           // Déclenche l'animation d'apparition (effet pop/zoom)
  }

  // ─────────────────────────────────────────────────────────────
  // 6. FONCTION gererClic(n, bouton) — Traite le clic sur un bouton
  // ─────────────────────────────────────────────────────────────

  function gererClic(n, bouton) {
    if (!partieEnCours) return; // Bloque tout clic si la partie n'est pas active

    if (dernierBouton && dernierBouton !== bouton) {             // Si un autre bouton était encore coloré…
      dernierBouton.classList.remove('correct', 'incorrect');    // …efface immédiatement sa couleur résiduelle
    }

    bouton.classList.remove('correct', 'incorrect'); // Supprime les couleurs du bouton actuel avant de le recolorer
    void bouton.offsetWidth;                         // Force le reflow pour permettre de relancer l'animation CSS

    dernierBouton = bouton;                          // Mémorise ce bouton comme dernier cliqué

    if (n === nombreCourant) {                       // Si le chiffre cliqué correspond au nombre affiché…
      score++;                                       // Incrémente le score de 1 point
      zoneScore.textContent = score;                 // Met à jour l'affichage du score à l'écran

      bouton.classList.add('correct');               // Applique le flash vert sur le bouton cliqué

      zoneNombre.classList.remove('apparition', 'bonne-reponse', 'mauvaise-reponse'); // Supprime les anciens états
      void zoneNombre.offsetWidth;                   // Force le reflow avant la nouvelle animation
      zoneNombre.classList.add('bonne-reponse');     // Applique le flash vert sur le nombre affiché

      afficherRetourVisuel(true);                    // Affiche le message flottant de succès (+1)

    } else {                                         // Sinon, le chiffre est incorrect…
      bouton.classList.add('incorrect');             // Applique le flash rouge sur le bouton cliqué

      zoneNombre.classList.remove('apparition', 'bonne-reponse', 'mauvaise-reponse'); // Supprime les anciens états
      void zoneNombre.offsetWidth;                   // Force le reflow
      zoneNombre.classList.add('mauvaise-reponse');  // Applique la secousse rouge sur le nombre affiché

      afficherRetourVisuel(false);                   // Affiche le message flottant d'erreur (X)
    }
  }

  
  // 7. FONCTION afficherRetourVisuel(succes) — Affiche le message flottant
  

  function afficherRetourVisuel(succes) {
    messageRetour.className = '';                        // Réinitialise toutes les classes CSS du message
    void messageRetour.offsetWidth;                      // Force le reflow pour relancer l'animation à chaque appel
    messageRetour.textContent = succes ? '+1' : 'X';     // Écrit "+1" si succès, "X" si erreur
    messageRetour.className = succes                     // Applique la classe de couleur et d'animation selon le résultat :
      ? 'afficher-succes'                                // Classe verte si bonne réponse
      : 'afficher-echec';                                // Classe rouge si mauvaise réponse
  }

 
  // 8. FONCTION demarrerPartie() — Lance ou relance une partie

  function demarrerPartie() {
    ecranAccueil.style.display = 'none'; // Cache l'overlay pour afficher le jeu

    score = 0;                           // Réinitialise le score à zéro
    tempsRestant = 60;                   // Réinitialise le compte à rebours à 60 secondes
    partieEnCours = true;                // Active le drapeau indiquant qu'une partie est en cours
    dernierBouton = null;                // Efface la référence au dernier bouton cliqué

    zoneScore.textContent = '0';         // Affiche "0" dans la boite score
    zoneTemps.textContent = '60';        // Affiche "60" dans la boite temps
    zoneTemps.style.color = '';          // Réinitialise la couleur du temps (était peut-être rouge à la fin)
    zoneNombre.textContent = '-';        // Réinitialise la zone d'affichage du nombre

    obtenirBoutons().forEach(b => b.disabled = false); // Active tous les boutons de la grille

    afficherNombre();                                       // Affiche immédiatement un premier nombre aléatoire
    defilementNombres = setInterval(afficherNombre, 500);   // Lance le changement de nombre toutes les 500ms

    minuterie = setInterval(() => {                         // Lance le compte à rebours, exécuté toutes les 1000ms
      tempsRestant--;                                       // Décrémente le temps restant de 1 seconde
      zoneTemps.textContent = tempsRestant;                 // Met à jour l'affichage du temps restant

      if (tempsRestant <= 15) {                             // Si moins de 15 secondes restantes…
        zoneTemps.style.color = 'var(--rouge)';             // Passe le chiffre du timer en rouge (urgence critique)
      } else if (tempsRestant <= 30) {                      // Si entre 16 et 30 secondes restantes…
        zoneTemps.style.color = 'var(--jaune)';             // Passe le chiffre du timer en jaune (avertissement)
      }

      if (tempsRestant <= 0) terminerPartie();              // Si le temps est écoulé, termine la partie

    }, 1000); // Intervalle de 1000 millisecondes = 1 seconde
  }

 
  // 9. FONCTION terminerPartie() — Arrête le jeu et affiche les résultats
  

  function terminerPartie() {
    partieEnCours = false;             // Désactive le drapeau de partie (bloque les clics dans gererClic)

    clearInterval(minuterie);          // Arrête définitivement le compte à rebours
    clearInterval(defilementNombres);  // Arrête définitivement le défilement des nombres

    obtenirBoutons().forEach(b => b.disabled = true); // Désactive tous les boutons de la grille

    dernierBouton = null;              // Efface la référence au dernier bouton (supprime toute couleur résiduelle)

    zoneNombre.textContent = '-';      // Remet le tiret dans la zone d'affichage du nombre
    zoneTemps.style.color = 'var(--cyan)'; // Réinitialise la couleur du timer pour la prochaine partie

    if (score > record) record = score; // Si le score actuel bat le record, met à jour le record
    zoneRecord.textContent = record;    // Affiche le meilleur score dans la boite record

    titreOverlay.textContent = 'PARTIE TERMINEE';  // Change le titre de l'overlay en fin de partie
    scoreFinal.style.display = 'block';            // Rend visible le bloc du score final
    scoreFinal.textContent = score;                // Affiche le score obtenu dans l'overlay

    messagePerformance.textContent = score >= 40   // Choisit le message selon la performance du joueur :
      ? 'REFLEXES DE NINJA !'                      // Score supérieur ou égal à 40 : excellent
      : score >= 20                                // Score entre 20 et 39 : correct
        ? 'PAS MAL DU TOUT !'
        : 'CONTINUE A PRATIQUER !';                // Score inférieur à 20 : encouragement

    document.getElementById('boutonDemarrer').textContent = 'REJOUER'; // Change le texte du bouton en "REJOUER"
    ecranAccueil.style.display = 'flex';           // Affiche l'overlay de fin de partie
  }