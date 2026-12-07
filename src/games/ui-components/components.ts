import type { Language } from "../../lib/language";

type Words = Record<Language, string>;

/** A UI component the game asks about. */
export interface UiComponent {
  id: string;
  /** Others it is easily mistaken for: one of them is always among the wrong answers. */
  near: readonly string[];
  name: Words;
  /** The question that asks for it: "What's a bottom sheet?" */
  question: Words;
  /** What it is and what it is for, shown once the question is answered. */
  about: Words;
  /** What its preview shows, for a screen reader, without naming it. */
  looks: Words;
}

/**
 * Every component, as a block of five lines, its fields split by " | ":
 * its id and the ids of those it is easily mistaken for; its name; its
 * question; what it is; what its preview shows. Each in English, then
 * French. A blank line between components.
 */
const TEXT = `
bottom-sheet | drawer modal-dialog toast
Bottom sheet | Panneau inférieur (bottom sheet)
What's a bottom sheet? | Qu’est-ce qu’un panneau inférieur (bottom sheet) ?
A panel that slides up from the bottom of the screen, over the page, for more options or details. Common on phones. | Un panneau qui monte du bas de l’écran, par-dessus la page, pour plus d’options ou de détails. Courant sur téléphone.
A panel with a small handle rising from the bottom edge over a dimmed page | Un panneau avec une petite poignée, qui monte du bord inférieur sur une page assombrie

drawer | bottom-sheet hamburger-menu mega-menu
Drawer | Tiroir (drawer)
What's a drawer? | Qu’est-ce qu’un tiroir (drawer) ?
A panel that slides in from the side of the screen, often holding the site's navigation. | Un panneau qui glisse depuis le côté de l’écran, et contient souvent la navigation du site.
A tall panel with a list of links, slid in from the left over a dimmed page | Un grand panneau avec une liste de liens, glissé depuis la gauche sur une page assombrie

modal-dialog | popover bottom-sheet alert-banner
Modal dialog | Boîte de dialogue modale
What's a modal dialog? | Qu’est-ce qu’une boîte de dialogue modale ?
A box in the middle of the screen that blocks the page behind it until you answer or close it. | Une boîte au milieu de l’écran qui bloque la page derrière jusqu’à ce qu’on réponde ou la ferme.
A box with a title and two buttons in the middle of a dimmed page | Une boîte avec un titre et deux boutons au milieu d’une page assombrie

toast | tooltip alert-banner badge
Toast notification | Notification toast
What's a toast notification? | Qu’est-ce qu’une notification toast ?
A short message that pops up at the edge of the screen, then goes away on its own. | Un court message qui apparaît au bord de l’écran, puis disparaît tout seul.
A small dark pill with a line of text near the bottom of the page | Une petite pastille sombre avec une ligne de texte en bas de la page

mega-menu | dropdown drawer hamburger-menu
Mega menu | Méga-menu
What's a mega menu? | Qu’est-ce qu’un méga-menu ?
A large panel that drops down from the main navigation, showing many links at once in columns. | Un grand panneau qui descend de la navigation principale et montre beaucoup de liens à la fois, en colonnes.
A wide panel under the top bar with several columns of links | Un large panneau sous la barre du haut, avec plusieurs colonnes de liens

popover | tooltip modal-dialog dropdown
Popover | Popover (fenêtre contextuelle)
What's a popover? | Qu’est-ce qu’un popover ?
A small floating box attached to the thing you clicked, with content or actions, closed by clicking elsewhere. | Une petite boîte flottante accrochée à l’élément cliqué, avec du contenu ou des actions, qui se ferme en cliquant ailleurs.
A box with a pointer and a small button, floating over the page from a highlighted button | Une boîte avec une pointe et un petit bouton, qui flotte sur la page depuis un bouton en évidence

tooltip | popover toast badge
Tooltip | Infobulle
What's a tooltip? | Qu’est-ce qu’une infobulle ?
A tiny label that appears when you hover over or focus something, saying what it is. | Une toute petite étiquette qui apparaît au survol ou au focus d’un élément, pour dire ce que c’est.
A tiny dark label with a pointer, just above a round info icon | Une toute petite étiquette sombre avec une pointe, juste au-dessus d’une icône d’info ronde

hamburger-menu | kebab-menu drawer mega-menu
Hamburger menu | Menu hamburger
What's a hamburger menu? | Qu’est-ce qu’un menu hamburger ?
A button of three stacked lines that opens the site's navigation. Also called a burger menu. | Un bouton de trois traits empilés qui ouvre la navigation du site. On dit aussi menu burger.
Three stacked horizontal lines at the left of a top bar, highlighted | Trois traits horizontaux empilés à gauche d’une barre du haut, mis en évidence

kebab-menu | hamburger-menu dropdown fab
Kebab menu | Menu kebab
What's a kebab menu? | Qu’est-ce qu’un menu kebab ?
A button of three vertical dots that opens more actions for one item. | Un bouton de trois points verticaux qui ouvre plus d’actions pour un élément.
Three vertical dots in the corner of a card, highlighted | Trois points verticaux dans le coin d’une carte, mis en évidence

accordion | tabs stepper card
Accordion | Accordéon
What's an accordion? | Qu’est-ce qu’un accordéon ?
A list of headings that each open to show their content underneath, and close again. | Une liste de titres qui s’ouvrent chacun pour montrer leur contenu en dessous, et se referment.
Three stacked rows with arrows, the middle one open with text inside | Trois rangées empilées avec des flèches, celle du milieu ouverte avec du texte

stepper | pagination progress-bar breadcrumbs
Stepper | Indicateur d’étapes (stepper)
What's a stepper? | Qu’est-ce qu’un indicateur d’étapes (stepper) ?
Numbered steps joined by a line, showing where you are in a process that takes several steps. | Des étapes numérotées reliées par un trait, qui montrent où l’on en est dans un parcours en plusieurs étapes.
Four circles joined by a line, the first two ticked and the third outlined | Quatre cercles reliés par un trait, les deux premiers cochés et le troisième entouré

segmented-control | tabs toggle-switch radio-buttons
Segmented control | Contrôle segmenté
What's a segmented control? | Qu’est-ce qu’un contrôle segmenté ?
A row of joined buttons where exactly one is chosen, to switch between a few options or views. | Une rangée de boutons collés dont un seul est choisi, pour passer d’une option ou d’une vue à l’autre.
A long pill split into three parts, the first one filled | Une longue pastille coupée en trois parties, la première remplie

toggle-switch | checkbox segmented-control range-slider
Toggle switch | Interrupteur (toggle)
What's a toggle switch? | Qu’est-ce qu’un interrupteur (toggle) ?
A switch that turns one setting on or off at once, like a light switch. | Un bouton qui allume ou éteint un réglage d’un coup, comme un interrupteur.
Settings rows each with a small pill and a knob, the first slid on | Des lignes de réglages avec chacune une petite pastille et un bouton rond, la première allumée

carousel | pagination card tabs
Carousel | Carrousel
What's a carousel? | Qu’est-ce qu’un carrousel ?
A row of slides shown one at a time, with arrows or dots to move between them. | Une rangée de diapositives montrées une à une, avec des flèches ou des points pour passer de l’une à l’autre.
A picture in the middle with the edges of others beside it, arrows on each side and dots below | Une image au milieu avec le bord des autres à côté, des flèches de chaque côté et des points dessous

range-slider | progress-bar toggle-switch stepper
Range slider | Curseur de plage (slider)
What's a range slider? | Qu’est-ce qu’un curseur de plage (slider) ?
A track with handles you drag to pick a value, or two handles to pick a range, like a price range. | Une piste avec des poignées qu’on fait glisser pour choisir une valeur, ou deux pour choisir une plage, comme une fourchette de prix.
A line with two round handles and the part between them filled | Une ligne avec deux poignées rondes et la partie entre les deux remplie

chips | badge tabs segmented-control
Chips | Puces (chips)
What are chips? | Que sont les puces (chips) ?
Small rounded labels for tags, filters or choices, which you can often tap or remove. | De petites étiquettes arrondies pour des tags, des filtres ou des choix, qu’on peut souvent toucher ou retirer.
Several small rounded labels in rows, one filled with a cross to remove it | Plusieurs petites étiquettes arrondies en rangées, dont une remplie avec une croix pour la retirer

breadcrumbs | stepper pagination tabs
Breadcrumbs | Fil d’Ariane
What are breadcrumbs? | Qu’est-ce qu’un fil d’Ariane ?
A row of links showing the way from the home page to the page you're on, each step separated by an arrow. | Une rangée de liens qui montre le chemin de l’accueil jusqu’à la page actuelle, chaque étape séparée par une flèche.
A short row of words separated by small arrows above a page heading | Une courte rangée de mots séparés par de petites flèches, au-dessus du titre d’une page

skeleton-screen | empty-state spinner card
Skeleton screen | Écran squelette
What's a skeleton screen? | Qu’est-ce qu’un écran squelette ?
Grey shapes where the content will be, shown while the page loads so it doesn't jump around. | Des formes grises à la place du contenu, montrées pendant le chargement pour que la page ne saute pas.
Grey blocks, bars and a circle in the shape of a page, with no content yet | Des blocs, des barres et un cercle gris en forme de page, sans contenu encore

pagination | carousel stepper breadcrumbs
Pagination | Pagination
What's pagination? | Qu’est-ce que la pagination ?
Numbered buttons that split a long list into pages, with arrows to the previous and next page. | Des boutons numérotés qui coupent une longue liste en pages, avec des flèches vers la page précédente et la suivante.
A row of small numbered squares under a list, one filled, with arrows at each end | Une rangée de petits carrés numérotés sous une liste, dont un rempli, avec des flèches aux deux bouts

badge | chips avatar tooltip
Badge | Badge
What's a badge? | Qu’est-ce qu’un badge ?
A small dot or count on an icon, telling you something new is waiting, like unread messages. | Un petit point ou un chiffre sur une icône, qui signale qu’il y a du nouveau, comme des messages non lus.
A bell with a small round number on its corner | Une cloche avec un petit chiffre rond dans son coin

empty-state | skeleton-screen dropzone card
Empty state | État vide
What's an empty state? | Qu’est-ce qu’un état vide ?
What a screen shows when there's nothing in it yet: a picture, a few words, and often a button to get started. | Ce qu’un écran montre quand il n’y a encore rien : une image, quelques mots, et souvent un bouton pour commencer.
A simple drawing of an open box, a heading and a button in the middle of a blank page | Un dessin simple de boîte ouverte, un titre et un bouton au milieu d’une page blanche

tabs | segmented-control accordion chips
Tabs | Onglets
What are tabs? | Que sont les onglets ?
Labels along the top of a section, each showing its own content in the same place, one at a time. | Des intitulés en haut d’une section, chacun affichant son propre contenu au même endroit, un à la fois.
A row of labels, the first underlined, above a box of text | Une rangée d’intitulés, le premier souligné, au-dessus d’une boîte de texte

dropdown | mega-menu popover search-bar
Dropdown list | Liste déroulante
What's a dropdown list? | Qu’est-ce qu’une liste déroulante ?
A field that opens a list of options to pick one from. | Un champ qui ouvre une liste d’options pour en choisir une.
A field with a downward arrow and an open list of options under it, one highlighted | Un champ avec une flèche vers le bas et une liste d’options ouverte dessous, dont une en évidence

checkbox | radio-buttons toggle-switch chips
Checkboxes | Cases à cocher
What are checkboxes? | Que sont les cases à cocher ?
Little squares you tick, each on its own: pick none, one or as many as you like. | De petits carrés qu’on coche, chacun pour soi : aucun, un ou autant qu’on veut.
Small squares beside lines of text, two of them ticked | De petits carrés à côté de lignes de texte, dont deux cochés

radio-buttons | checkbox segmented-control dropdown
Radio buttons | Boutons radio
What are radio buttons? | Que sont les boutons radio ?
Little circles where picking one unpicks the others: exactly one choice. | De petits cercles où en choisir un retire les autres : un seul choix.
Small circles beside lines of text, one with a dot in it | De petits cercles à côté de lignes de texte, dont un avec un point dedans

progress-bar | range-slider spinner stepper
Progress bar | Barre de progression
What's a progress bar? | Qu’est-ce qu’une barre de progression ?
A bar that fills up as a task gets done, like an upload. | Une barre qui se remplit à mesure qu’une tâche avance, comme un envoi de fichier.
A long rounded bar two thirds filled, with a percentage above it | Une longue barre arrondie remplie aux deux tiers, avec un pourcentage au-dessus

spinner | progress-bar skeleton-screen avatar
Spinner | Indicateur de chargement (spinner)
What's a spinner? | Qu’est-ce qu’un indicateur de chargement (spinner) ?
A turning circle that says something is loading, without saying how long it will take. | Un cercle qui tourne pour dire que quelque chose charge, sans dire combien de temps ça prendra.
A circle three quarters drawn in the middle of a faded page | Un cercle tracé aux trois quarts au milieu d’une page estompée

avatar | badge chips spinner
Avatar | Avatar
What's an avatar? | Qu’est-ce qu’un avatar ?
A small round picture or initials that stands for a person. | Une petite image ronde ou des initiales qui représentent une personne.
Three overlapping circles, each with the outline of a head and shoulders | Trois cercles qui se chevauchent, chacun avec la silhouette d’une tête et d’épaules

card | carousel accordion modal-dialog
Card | Carte
What's a card? | Qu’est-ce qu’une carte ?
A box that groups a picture, a title, a little text and an action about one thing. | Une boîte qui regroupe une image, un titre, un peu de texte et une action sur un même sujet.
A box with a picture at the top, a title, lines of text and a button | Une boîte avec une image en haut, un titre, des lignes de texte et un bouton

fab | kebab-menu badge toast
Floating action button | Bouton d’action flottant
What's a floating action button? | Qu’est-ce qu’un bouton d’action flottant ?
A round button floating over the bottom corner of the screen for the main thing to do, like writing a new message. | Un bouton rond qui flotte dans un coin bas de l’écran pour l’action principale, comme écrire un nouveau message.
A round button with a plus sign floating over the bottom corner of a list | Un bouton rond avec un plus, qui flotte dans le coin bas d’une liste

search-bar | dropdown chips breadcrumbs
Search bar | Barre de recherche
What's a search bar? | Qu’est-ce qu’une barre de recherche ?
A field with a magnifying glass, for typing what you're looking for. | Un champ avec une loupe, pour taper ce qu’on cherche.
A rounded field with a magnifying glass at the top of a list of results | Un champ arrondi avec une loupe en haut d’une liste de résultats

alert-banner | toast modal-dialog empty-state
Alert banner | Bannière d’alerte
What's an alert banner? | Qu’est-ce qu’une bannière d’alerte ?
A strip across the top of a page with an important message, which stays until you close it. | Une bande en haut de la page avec un message important, qui reste jusqu’à ce qu’on la ferme.
A coloured strip across the page under the top bar, with an exclamation mark and a cross | Une bande colorée en travers de la page sous la barre du haut, avec un point d’exclamation et une croix

date-picker | dropdown popover pagination
Date picker | Sélecteur de date
What's a date picker? | Qu’est-ce qu’un sélecteur de date ?
A small calendar that opens from a date field, to pick a day by clicking it. | Un petit calendrier qui s’ouvre depuis un champ de date, pour choisir un jour en cliquant dessus.
A field with a calendar icon and a grid of days under it, one day filled | Un champ avec une icône de calendrier et une grille de jours dessous, dont un jour rempli

star-rating | range-slider badge segmented-control
Star rating | Notation par étoiles
What's a star rating? | Qu’est-ce qu’une notation par étoiles ?
A row of stars to give or show a score, like three and a half out of five. | Une rangée d’étoiles pour donner ou montrer une note, comme trois et demi sur cinq.
Five stars in a row, three and a half filled | Cinq étoiles en rangée, dont trois et demie remplies

dropzone | empty-state card modal-dialog
File drop zone | Zone de dépôt de fichiers
What's a file drop zone? | Qu’est-ce qu’une zone de dépôt de fichiers ?
An area with a dashed border where you drop files to upload them, or click to choose them. | Une zone à bordure en pointillés où l’on dépose des fichiers pour les envoyer, ou qu’on clique pour les choisir.
A box with a dashed border and an upward arrow in the middle | Une boîte à bordure en pointillés avec une flèche vers le haut au milieu
`;

const pair = (line: string): Words => {
  const [en = "", fr = ""] = line.split(" | ");

  return { en, fr };
};

/** One component, from its block of five lines. */
const componentOf = (block: string): UiComponent => {
  const [head = "", name = "", question = "", about = "", looks = ""] = block
    .trim()
    .split("\n");

  const [id = "", near = ""] = head.split(" | ");

  return {
    about: pair(about),
    id,
    looks: pair(looks),
    name: pair(name),
    near: near.split(" ").filter(Boolean),
    question: pair(question),
  };
};

/** Every component the game can ask about. */
export const COMPONENTS: readonly UiComponent[] = TEXT.trim()
  .split(/\n\s*\n/u)
  .map(componentOf);
