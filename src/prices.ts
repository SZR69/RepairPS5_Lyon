export type PriceValue =
  | { kind: "fixed"; amount: number }
  | { kind: "range"; min: number; max: number }
  | { kind: "quote" };

export type PriceItem = {
  id:
    | "ps4-dust"
    | "ps4-thermal"
    | "ps5-dust"
    | "ps5-liquid"
    | "dualsense-drift-hall"
    | "dualsense-drift-tmr"
    | "mouse-buttons"
    | "mouse-complete"
    | "hdmi"
    | "other";
  label: string;
  category: "Console" | "Manette" | "Sur devis";
  visual: "ps4" | "ps5" | "controller" | "hdmi" | "custom";
  photo: string;
  photoPosition?: "left" | "right" | "top";
  photoFit?: "contain";
  price: PriceValue;
  note?: string;
  question: string;
  answer: string;
};

export const PRICES: readonly PriceItem[] = [
  {
    id: "ps4-dust",
    label: "PS4 : dépoussiérage",
    category: "Console",
    visual: "ps4",
    photo: "/assets/repair-ps4-dust-v2.webp",
    price: { kind: "fixed", amount: 20 },
    question: "Votre PS4 devient bruyante ?",
    answer: "Chez Repair PS5 Lyon, je réalise un dépoussiérage complet de la console.",
  },
  {
    id: "ps4-thermal",
    label: "PS4 : dépoussiérage + pâte thermique",
    category: "Console",
    visual: "ps4",
    photo: "/assets/repair-ps4-thermal-v2.webp",
    price: { kind: "fixed", amount: 35 },
    question: "Votre PS4 chauffe ou s’éteint en jeu ?",
    answer: "Chez Repair PS5 Lyon, je réalise un dépoussiérage complet de la console et remplace la pâte thermique sur le processeur.",
  },
  {
    id: "ps5-dust",
    label: "PS5 : dépoussiérage",
    category: "Console",
    visual: "ps5",
    photo: "/assets/repair-ps5-dust-v2.webp",
    price: { kind: "fixed", amount: 20 },
    question: "Votre PS5 souffle plus fort qu’avant ?",
    answer: "Chez Repair PS5 Lyon, je nettoie le ventilateur et réalise un dépoussiérage complet de la console.",
  },
  {
    id: "ps5-liquid",
    label: "PS5 : dépoussiérage + métal liquide",
    category: "Console",
    visual: "ps5",
    photo: "/assets/repair-ps5-liquid-v2.webp",
    photoPosition: "top",
    price: { kind: "fixed", amount: 40 },
    question: "Votre PS5 surchauffe ou s’éteint ?",
    answer: "Chez Repair PS5 Lyon, je dépoussière complètement la console et applique un nouveau métal liquide sur le processeur.",
  },
  {
    id: "dualsense-drift-hall",
    label: "DualSense : drift — module Hall Effect",
    category: "Manette",
    visual: "controller",
    photo: "/assets/repair-hall-effect-v2.webp",
    photoFit: "contain",
    price: { kind: "fixed", amount: 30 },
    note: "Un capteur à effet Hall mesure la position du joystick grâce à un champ magnétique, sans contact mécanique.",
    question: "Votre personnage ou votre caméra bouge sans toucher au joystick ?",
    answer: "Chez Repair PS5 Lyon, je remplace le module usé par un capteur à effet Hall magnétique. Comme il mesure la position du joystick sans frottement mécanique, il corrige le drift lié à l’usure et apporte des mouvements plus réguliers et plus durables.",
  },
  {
    id: "dualsense-drift-tmr",
    label: "DualSense : drift — module TMR",
    category: "Manette",
    visual: "controller",
    photo: "/assets/repair-tmr-v3.webp",
    price: { kind: "fixed", amount: 40 },
    note: "Le TMR détecte de très faibles variations du champ magnétique pour offrir une lecture plus fine du joystick.",
    question: "Votre personnage bouge tout seul et vous voulez corriger ce drift en obtenant plus de précision ?",
    answer: "Chez Repair PS5 Lyon, j’installe un module TMR précis et moins énergivore. Sa technologie magnétique améliore la finesse des mouvements et la stabilité du centrage, tout en limitant son impact sur l’autonomie de la manette.",
  },
  {
    id: "mouse-buttons",
    label: "DualSense : clic souris, boutons",
    category: "Manette",
    visual: "controller",
    photo: "/assets/repair-mouse-buttons-v3.webp",
    photoFit: "contain",
    price: { kind: "fixed", amount: 40 },
    note: "Course réduite à environ 0,2 mm.",
    question: "Vos boutons manquent de réactivité en jeu ?",
    answer: "Chez Repair PS5 Lyon, j’installe des contacts clic souris sur les boutons d’action.",
  },
  {
    id: "mouse-complete",
    label: "DualSense : clic souris, boutons + gâchettes",
    category: "Manette",
    visual: "controller",
    photo: "/assets/repair-mouse-complete-v3.webp",
    photoFit: "contain",
    price: { kind: "fixed", amount: 50 },
    note: "Course réduite à environ 0,2 mm.",
    question: "Vous voulez des boutons et gâchettes plus rapides ?",
    answer: "Chez Repair PS5 Lyon, j’installe un kit clic souris complet avec une course d’environ 0,2 mm.",
  },
  {
    id: "hdmi",
    label: "Port HDMI",
    category: "Console",
    visual: "hdmi",
    photo: "/assets/repair-hdmi-v3.webp",
    price: { kind: "fixed", amount: 80 },
    question: "Votre console n’affiche plus d’image ?",
    answer: "Chez Repair PS5 Lyon, je remplace le port HDMI et vérifie le retour stable de l’image.",
  },
  {
    id: "other",
    label: "DualSense Edge, DualShock 4, autre",
    category: "Sur devis",
    visual: "custom",
    photo: "/assets/repair-edge-v3.webp",
    photoFit: "contain",
    price: { kind: "quote" },
    question: "Votre demande ne figure pas dans la liste ?",
    answer: "Chez Repair PS5 Lyon, j’étudie votre besoin et je confirme le tarif avant toute intervention.",
  },
] as const;

export function formatPrice(price: PriceValue): string {
  if (price.kind === "fixed") return `${price.amount} €`;
  if (price.kind === "range") return `${price.min} à ${price.max} €`;
  return "Sur devis";
}
