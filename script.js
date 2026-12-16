const badge = document.getElementById("badge"); // le badge de la section contact
const texteBadge = document.getElementById("badgeTexte"); // le texte du badge
const manette = document.getElementById("manette"); // la manette cliquable
const zoneManette = document.querySelector(".manette-zone"); // la zone autour de la manette
const bonus = document.getElementById("bonus"); // le message +100 XP
const couleurs = ["#ff7a6b", "#ffd166", "#7be0ad", "#23304a", "#ffffff"]; // couleurs des confettis
let minuterie; // sert à effacer le message +100 XP

texteBadge.textContent = "🏆 Niveau débloqué : tu as lu tout mon portfolio !"; // on écrit le message du badge
document.body.classList.add("pret"); // dit au CSS que le JavaScript fonctionne


function confettis() { // fonction qui lance des confettis
  for (let i = 0; i < 14; i++) { // on en crée 14
    const c = document.createElement("span"); // un nouveau petit rond
    c.className = "confetti"; // on lui donne son style
    c.setAttribute("aria-hidden", "true"); // il est décoratif
    const angle = (Math.PI * 2 * i) / 14; // chaque confetti part dans une direction différente
    const distance = 70 + Math.random() * 60; // à une distance un peu au hasard
    c.style.setProperty("--dx", Math.cos(angle) * distance + "px"); // déplacement à l'horizontale
    c.style.setProperty("--dy", Math.sin(angle) * distance + "px"); // déplacement à la verticale
    c.style.background = couleurs[i % couleurs.length]; // une couleur à tour de rôle
    zoneManette.appendChild(c); // on l'ajoute à la page
    setTimeout(function () { c.remove(); }, 1000); // on l'enlève après une seconde
  } // fin de la boucle
} // fin de la fonction

manette.addEventListener("click", function () { // quand on clique sur la manette
  bonus.textContent = "+100 XP !"; // on affiche le message
  bonus.classList.remove("pop"); // on enlève l'animation pour pouvoir la relancer
  void bonus.offsetWidth; // astuce : force le navigateur à redémarrer l'animation
  bonus.classList.add("pop"); // on lance l'animation
  confettis(); // on lance les confettis
  clearTimeout(minuterie); // on annule l'ancien effacement du message
  minuterie = setTimeout(function () { bonus.textContent = ""; }, 1000); // on efface le message après une seconde
}); // fin du clic

const aRevele = document.querySelectorAll(".carte, .niveaux li"); // les éléments qui apparaissent en défilant
aRevele.forEach(function (el, i) { // pour chaque élément
  el.classList.add("a-reveler"); // il commence caché
  el.style.setProperty("--retard", (i % 3) * 0.12 + "s"); // petit retard pour arriver l'un après l'autre
}); // fin de la boucle

const obsReveler = new IntersectionObserver(function (entrees) { // surveille quand ils arrivent à l'écran
  entrees.forEach(function (entree) { // pour chaque élément surveillé
    if (!entree.isIntersecting) return; // pas encore visible : on attend
    entree.target.classList.add("revele"); // on le fait apparaître
    obsReveler.unobserve(entree.target); // on arrête de le surveiller
  }); // fin de la boucle
}, { threshold: 0.15 }); // dès qu'on en voit 15 %
aRevele.forEach(function (el) { obsReveler.observe(el); }); // on surveille chaque élément

const obsSections = new IntersectionObserver(function (entrees) { // surveille les grandes sections
  entrees.forEach(function (entree) { // pour chaque section
    if (!entree.isIntersecting) return; // si elle n'est pas visible, on ne fait rien
    if (entree.target.id === "contact") badge.classList.add("visible"); // contact visible : on montre le badge
    if (entree.target.id === "competences") entree.target.classList.add("remplies"); // compétences visibles : les barres se remplissent
  }); // fin de la boucle
}, { threshold: 0.4 }); // il faut voir 40 % de la section
obsSections.observe(document.getElementById("contact")); // on surveille le contact
obsSections.observe(document.getElementById("competences")); // on surveille les compétences

const liens = document.querySelectorAll("nav a"); // tous les liens du menu
const obsMenu = new IntersectionObserver(function (entrees) { // surveille la section au milieu de l'écran
  entrees.forEach(function (entree) { // pour chaque section
    if (!entree.isIntersecting) return; // on ne garde que celle qui est visible
    liens.forEach(function (l) { // on parcourt les liens
      l.classList.toggle("actif", l.getAttribute("href") === "#" + entree.target.id); // le bon lien est surligné
    }); // fin de la boucle des liens
  }); // fin de la boucle des sections
}, { rootMargin: "-30% 0px -65% 0px" }); // on regarde une ligne au milieu de l'écran
document.querySelectorAll("main section").forEach(function (s) { obsMenu.observe(s); }); // on surveille chaque section

// --- galerie de captures ---
const zoom = document.getElementById("zoom"); // fenêtre plein écran
const calme = window.matchMedia("(prefers-reduced-motion: reduce)"); // la personne préfère moins d'animations

document.querySelectorAll(".grille .carte").forEach(function (c, i) { c.style.viewTransitionName = "carte-" + i; }); // un nom par carte

function glisser(changement) { // anime un changement de mise en page
  if (!document.startViewTransition || calme.matches) { changement(); return Promise.resolve(); } // sans animation
  return document.startViewTransition(changement).finished; // les cartes glissent
} // fin de glisser

document.querySelectorAll(".galerie").forEach(function (galerie) { // pour chaque galerie
  const image = galerie.querySelector(".agrandir img"); // la grande image
  const choix = Array.from(galerie.querySelectorAll(".vignette")); // les boutons de choix
  let actuel = 0; // numéro de l'image affichée
  let departX = 0; // début du glissement du doigt

  function disponibles() { return choix.filter(function (b) { return !b.hidden; }); } // images qui existent

  function montrer(n) { // affiche l'image numéro n
    const liste = disponibles(); // les choix valables
    if (!liste.length) return; // aucune image : on arrête
    actuel = (n + liste.length) % liste.length; // on tourne en boucle
    image.src = liste[actuel].dataset.src; // nouvelle image
    image.alt = liste[actuel].dataset.alt; // nouvelle description
    if (!calme.matches) image.animate([{ opacity: 0, transform: "scale(0.97)" }, { opacity: 1, transform: "none" }], { duration: 550, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }); // fondu doux
    choix.forEach(function (b) { b.setAttribute("aria-pressed", b === liste[actuel]); }); // surligne le choix
    galerie.querySelectorAll(".fleche").forEach(function (f) { f.hidden = liste.length < 2; }); // pas de flèches pour 1 image
  } // fin de montrer

  choix.forEach(function (b) { b.addEventListener("click", function () { montrer(disponibles().indexOf(b)); }); }); // clic sur un choix
  galerie.querySelector(".precedent").addEventListener("click", function () { montrer(actuel - 1); }); // flèche gauche
  galerie.querySelector(".suivant").addEventListener("click", function () { montrer(actuel + 1); }); // flèche droite
  galerie.addEventListener("keydown", function (e) { // touches du clavier
    if (e.key === "ArrowLeft") montrer(actuel - 1); // gauche
    if (e.key === "ArrowRight") montrer(actuel + 1); // droite
  }); // fin clavier
  galerie.addEventListener("touchstart", function (e) { departX = e.touches[0].clientX; }, { passive: true }); // doigt posé
  galerie.addEventListener("touchend", function (e) { // doigt levé
    const ecart = e.changedTouches[0].clientX - departX; // distance parcourue
    if (Math.abs(ecart) > 50) montrer(actuel + (ecart < 0 ? 1 : -1)); // glissement = image suivante
  }); // fin tactile
  galerie.querySelector(".agrandir").addEventListener("click", function () { // clic sur la grande image
    zoom.querySelector("img").src = image.src; // même image
    zoom.querySelector("img").alt = image.alt; // même description
    zoom.showModal(); // ouvre en grand
  }); // fin agrandir

  const pli = document.createElement("div"); // zone qui se déplie
  const contenu = document.createElement("div"); // son contenu
  const voir = document.createElement("button"); // le bouton
  pli.className = "pli"; // style de la zone
  contenu.className = "pli-contenu"; // style du contenu
  voir.type = "button"; // simple bouton
  voir.className = "bouton voir"; // même style que les autres boutons
  voir.textContent = "Voir les captures"; // texte du bouton
  voir.setAttribute("aria-expanded", "false"); // fermé au départ
  galerie.before(voir, pli); // on place le bouton puis la zone
  contenu.appendChild(galerie); // la galerie va dans le contenu
  pli.appendChild(contenu); // le contenu va dans la zone
  voir.addEventListener("click", function () { // au clic
    const ouvert = !pli.classList.contains("ouvert") && voir.getAttribute("aria-expanded") !== "true"; // faut-il ouvrir ?
    voir.setAttribute("aria-expanded", ouvert); // indique l'état
    voir.textContent = ouvert ? "Masquer les captures" : "Voir les captures"; // change le texte
    const carte = voir.closest(".vedette"); // la carte du projet
    clearTimeout(carte.minuterie); // annule une ancienne attente
    if (ouvert) { // ouverture
      glisser(function () { carte.classList.add("large"); }).then(function () { // 1. la carte s'élargit
        if (voir.getAttribute("aria-expanded") === "true") pli.classList.add("ouvert"); // 2. les captures se déplient
      }); // fin de l'ouverture
    } else { // fermeture
      pli.classList.remove("ouvert"); // 1. les captures se replient
      carte.minuterie = setTimeout(function () { glisser(function () { carte.classList.remove("large"); }); }, 700); // 2. la carte rétrécit
    } // fin du choix
  }); // fin du clic
  const projet = galerie.closest("#magic"); // est-ce la galerie Magic OS ?
  if (!projet) { montrer(0); return; } // sinon on affiche la première image
  choix.forEach(function (b) { // on vérifie quelles captures existent
    b.hidden = true; // caché par défaut
    const test = new Image(); // image de test
    test.onload = function () { b.hidden = false; projet.hidden = false; montrer(0); }; // trouvée : on l'affiche
    test.src = b.dataset.src; // lance le test
  }); // fin de la vérification
}); // fin des galeries

