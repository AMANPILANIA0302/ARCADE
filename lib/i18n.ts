import { Language } from "./types";

export const LANGUAGE_OPTIONS: { code: Language; label: string; native: string }[] = [
  { code: "en", label: "English", native: "English" },
  { code: "es", label: "Spanish", native: "Español" },
  { code: "fr", label: "French", native: "Français" },
  { code: "de", label: "German", native: "Deutsch" },
];

type Dictionary = {
  navHome: string;
  navCategories: string;
  navSearchPlaceholder: string;
  navLogin: string;
  navSettings: string;
  navProfile: string;
  playNow: string;
  suggestedTitle: string;
  suggestedSubtitle: string;
  newTitle: string;
  newSubtitle: string;
  popularTitle: string;
  popularSubtitle: string;
  exploreCategories: string;
  exploreCategoriesSubtitle: string;
  exploreWorld: string;
  viewAll: string;
  gamesCount: string;
  footerAbout: string;
  footerContact: string;
  footerPrivacy: string;
  footerTerms: string;
  settingsTitle: string;
  settingsSubtitle: string;
  noGamesFound: string;
};

const dictionaries: Record<Language, Dictionary> = {
  en: {
    navHome: "Home",
    navCategories: "Categories",
    navSearchPlaceholder: "Search games by name...",
    navLogin: "Login",
    navSettings: "Settings",
    navProfile: "Profile",
    playNow: "Play Now",
    suggestedTitle: "Suggested For You",
    suggestedSubtitle: "Handpicked picks tuned to your play style and favorites",
    newTitle: "New Games",
    newSubtitle: "Freshly added arcade experiences ready to play instantly",
    popularTitle: "Popular Games",
    popularSubtitle: "Most-played hits ranked by live community & local plays",
    exploreCategories: "Explore Gaming Worlds",
    exploreCategoriesSubtitle: "Six unique universes under one retro-modern roof",
    exploreWorld: "Explore",
    viewAll: "View all",
    gamesCount: "playable games",
    footerAbout: "About ArcadeHub",
    footerContact: "Contact",
    footerPrivacy: "Privacy Policy",
    footerTerms: "Terms & Conditions",
    settingsTitle: "Settings",
    settingsSubtitle: "Customize how ArcadeHub looks, sounds, and behaves",
    noGamesFound: "No games match your search",
  },
  es: {
    navHome: "Inicio",
    navCategories: "Categorías",
    navSearchPlaceholder: "Buscar juegos por nombre...",
    navLogin: "Iniciar sesión",
    navSettings: "Ajustes",
    navProfile: "Perfil",
    playNow: "Jugar ahora",
    suggestedTitle: "Sugeridos para ti",
    suggestedSubtitle: "Selecciones adaptadas a tu estilo y favoritos",
    newTitle: "Juegos nuevos",
    newSubtitle: "Recién añadidos y listos para jugar al instante",
    popularTitle: "Juegos populares",
    popularSubtitle: "Los títulos más jugados del momento",
    exploreCategories: "Explorar mundos",
    exploreCategoriesSubtitle: "Seis universos únicos en una sola plataforma",
    exploreWorld: "Explorar",
    viewAll: "Ver todo",
    gamesCount: "juegos jugables",
    footerAbout: "Acerca de ArcadeHub",
    footerContact: "Contacto",
    footerPrivacy: "Privacidad",
    footerTerms: "Términos",
    settingsTitle: "Ajustes",
    settingsSubtitle: "Personaliza la apariencia, sonido y preferencias",
    noGamesFound: "No hay juegos que coincidan",
  },
  fr: {
    navHome: "Accueil",
    navCategories: "Catégories",
    navSearchPlaceholder: "Rechercher un jeu...",
    navLogin: "Connexion",
    navSettings: "Paramètres",
    navProfile: "Profil",
    playNow: "Jouer",
    suggestedTitle: "Recommandés pour vous",
    suggestedSubtitle: "Une sélection adaptée à vos jeux préférés",
    newTitle: "Nouveaux jeux",
    newSubtitle: "Nouveautés jouables immédiatement sans téléchargement",
    popularTitle: "Jeux populaires",
    popularSubtitle: "Les jeux les plus lancés sur ArcadeHub",
    exploreCategories: "Explorer les mondes",
    exploreCategoriesSubtitle: "Six univers rétro-modernes distincts",
    exploreWorld: "Explorer",
    viewAll: "Tout voir",
    gamesCount: "jeux jouables",
    footerAbout: "À propos",
    footerContact: "Contact",
    footerPrivacy: "Confidentialité",
    footerTerms: "Conditions",
    settingsTitle: "Paramètres",
    settingsSubtitle: "Personnalisez l'apparence, l'audio et la langue",
    noGamesFound: "Aucun jeu trouvé",
  },
  de: {
    navHome: "Start",
    navCategories: "Kategorien",
    navSearchPlaceholder: "Spiele nach Namen suchen...",
    navLogin: "Anmelden",
    navSettings: "Einstellungen",
    navProfile: "Profil",
    playNow: "Jetzt spielen",
    suggestedTitle: "Für dich empfohlen",
    suggestedSubtitle: "Passend zu deinen Favoriten und deinem Stil",
    newTitle: "Neue Spiele",
    newSubtitle: "Frisch hinzugefügt und sofort spielbar",
    popularTitle: "Beliebte Spiele",
    popularSubtitle: "Die meistgespielten Hits auf ArcadeHub",
    exploreCategories: "Spielwelten entdecken",
    exploreCategoriesSubtitle: "Sechs einzigartige Welten unter einem Dach",
    exploreWorld: "Entdecken",
    viewAll: "Alle ansehen",
    gamesCount: "spielbare Spiele",
    footerAbout: "Über ArcadeHub",
    footerContact: "Kontakt",
    footerPrivacy: "Datenschutz",
    footerTerms: "Nutzungsbedingungen",
    settingsTitle: "Einstellungen",
    settingsSubtitle: "Passe Design, Sound und Sprache an",
    noGamesFound: "Keine Spiele gefunden",
  },
};

export function t(lang: Language): Dictionary {
  return dictionaries[lang] ?? dictionaries.en;
}
