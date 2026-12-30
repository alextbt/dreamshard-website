/* Le seul fichier à modifier pour ouvrir la bêta ou ajouter un lien.
   Une adresse vide ("") reste cachée sur le site. */
const SITE = {
  contact: "frameperfectstudio.dev@gmail.com",   // adresse du formulaire de contact
  betaOpen: false,          // true : le bouton « bientôt » laisse place aux téléchargements
  version: "",              // par exemple "0.1"
  sha256: "",               // empreinte du fichier, pour que chacun puisse vérifier son téléchargement
  downloads: {              // nom affiché : adresse du fichier ou de la page de téléchargement
    "Windows": "",
    "Linux": "",
    "macOS": ""
  },
  links: {                  // affichés sous le bouton de la bêta
    "Steam": "",
    "Discord": "",
    "YouTube": ""
  }
};
