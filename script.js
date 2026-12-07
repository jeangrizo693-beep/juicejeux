// Lit games.json puis affiche une carte par jeu, avec recherche et filtre par genre.

const grille = document.getElementById("grille");
const filtres = document.getElementById("filtres");
const recherche = document.getElementById("recherche");
const compteur = document.getElementById("compteur");

let jeux = [];
let genreActif = "Tous";

async function charger() {
  try {
    const reponse = await fetch("games.json");
    if (!reponse.ok) throw new Error("HTTP " + reponse.status);
    jeux = await reponse.json();
    creerFiltres();
    afficher();
  } catch (erreur) {
    compteur.textContent =
      "Impossible de charger games.json. En local, ouvrez le site avec l'extension Live Server de VS Code.";
    console.error(erreur);
  }
}

function creerFiltres() {
  const genres = ["Tous", ...new Set(jeux.map((j) => j.genre))];
  filtres.innerHTML = "";
  genres.forEach((genre) => {
    const bouton = document.createElement("button");
    bouton.textContent = genre;
    bouton.setAttribute("aria-pressed", genre === genreActif);
    bouton.addEventListener("click", () => {
      genreActif = genre;
      filtres.querySelectorAll("button").forEach((b) =>
        b.setAttribute("aria-pressed", b === bouton)
      );
      afficher();
    });
    filtres.appendChild(bouton);
  });
}

function afficher() {
  const terme = recherche.value.trim().toLowerCase();
  const resultats = jeux.filter((j) => {
    const bonGenre = genreActif === "Tous" || j.genre === genreActif;
    const texte = (j.titre + " " + j.description).toLowerCase();
    return bonGenre && texte.includes(terme);
  });

  compteur.textContent = resultats.length + " jeu(x) trouvé(s)";
  grille.innerHTML = "";

  if (resultats.length === 0) {
    compteur.textContent = "Aucun jeu trouvé. Essayez un autre mot ou un autre genre.";
    return;
  }

  resultats.forEach((jeu) => grille.appendChild(creerCarte(jeu)));
}

function creerCarte(jeu) {
  const carte = document.createElement("article");
  carte.className = "carte";

  // textContent (et non innerHTML) pour éviter d'injecter du HTML par erreur
  if (jeu.image) {
    const img = document.createElement("img");
    img.src = jeu.image;
    img.alt = "Illustration de " + jeu.titre;
    img.loading = "lazy";
    carte.appendChild(img);
  } else {
    const visuel = document.createElement("div");
    visuel.className = "visuel";
    carte.appendChild(visuel);
  }

  const corps = document.createElement("div");
  corps.className = "corps";

  const titre = document.createElement("h2");
  titre.textContent = jeu.titre;

  const meta = document.createElement("p");
  meta.className = "meta";
  meta.textContent = jeu.genre + " – " + jeu.plateforme + " – " + jeu.licence;

  const desc = document.createElement("p");
  desc.className = "desc";
  desc.textContent = jeu.description;

  const lien = document.createElement("a");
  lien.href = jeu.lien;
  lien.textContent = "Télécharger sur le site officiel";
  lien.target = "_blank";
  lien.rel = "noopener noreferrer";

  corps.append(titre, meta, desc, lien);
  carte.appendChild(corps);
  return carte;
}

recherche.addEventListener("input", afficher);
charger();
