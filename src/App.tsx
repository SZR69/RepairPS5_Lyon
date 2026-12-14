import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Cable,
  CircleDot,
  Disc3,
  Clipboard,
  Gamepad2,
  Handshake,
  MapPin,
  MessageCircle,
  Package,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Wrench,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { formatPrice, PRICES, type PriceValue } from "./prices";

type ThemeId = "light" | "dark" | "direct";
type PageId = "home" | "prices" | "quote" | "contact" | "legal";
type RepairType = "Console" | "Manette" | "Les deux";
type ConsoleType = "PS4" | "PS5 Standard" | "PS5 Digital" | "PS5 Slim" | "PS5 Pro";
type ConsoleIssue = "Poussière ou bruit" | "Surchauffe" | "Port HDMI" | "Autre";
type ControllerType = "DualSense" | "DualSense Edge" | "DualShock 4";
type ControllerNeed = "Drift" | "Clic souris boutons" | "Clic souris kit complet" | "Autre";
type Delivery = "Dépôt à Lyon" | "Livraison";
type AnswerKey = "repair" | "console" | "consoleIssue" | "controller" | "controllerNeed" | "delivery";

type Answers = {
  repair?: RepairType;
  console?: ConsoleType;
  consoleIssue?: ConsoleIssue;
  controller?: ControllerType;
  controllerNeed?: ControllerNeed;
  delivery?: Delivery;
};

type Step = {
  key: AnswerKey;
  eyebrow: string;
  title: string;
  options: readonly string[];
};

const THEMES: readonly { id: ThemeId; short: string; label: string }[] = [
  { id: "light", short: "01", label: "Studio clair" },
  { id: "dark", short: "02", label: "Atelier sombre" },
  { id: "direct", short: "03", label: "Questionnaire direct" },
];

const NAV: readonly { id: PageId; label: string }[] = [
  { id: "home", label: "Accueil" },
  { id: "prices", label: "Tarifs" },
  { id: "quote", label: "Devis" },
  { id: "contact", label: "Contact" },
];

const BASE_STEPS: Record<AnswerKey, Step> = {
  repair: {
    key: "repair",
    eyebrow: "Commençons simplement",
    title: "Que faut-il réparer ?",
    options: ["Console", "Manette", "Les deux"] satisfies readonly RepairType[],
  },
  console: {
    key: "console",
    eyebrow: "Votre équipement",
    title: "Quelle console ?",
    options: ["PS4", "PS5 Standard", "PS5 Digital", "PS5 Slim", "PS5 Pro"] satisfies readonly ConsoleType[],
  },
  consoleIssue: {
    key: "consoleIssue",
    eyebrow: "Le diagnostic",
    title: "Quel problème sur la console ?",
    options: ["Poussière ou bruit", "Surchauffe", "Port HDMI", "Autre"] satisfies readonly ConsoleIssue[],
  },
  controller: {
    key: "controller",
    eyebrow: "Votre équipement",
    title: "Quelle manette ?",
    options: ["DualSense", "DualSense Edge", "DualShock 4"] satisfies readonly ControllerType[],
  },
  controllerNeed: {
    key: "controllerNeed",
    eyebrow: "Le diagnostic",
    title: "Quel besoin pour la manette ?",
    options: ["Drift", "Clic souris boutons", "Clic souris kit complet", "Autre"] satisfies readonly ControllerNeed[],
  },
  delivery: {
    key: "delivery",
    eyebrow: "Dernière étape",
    title: "Comment nous confier votre matériel ?",
    options: ["Dépôt à Lyon", "Livraison"] satisfies readonly Delivery[],
  },
};

function getSteps(repair?: RepairType): Step[] {
  const steps = [BASE_STEPS.repair];
  if (repair === "Console" || repair === "Les deux") {
    steps.push(BASE_STEPS.console, BASE_STEPS.consoleIssue);
  }
  if (repair === "Manette" || repair === "Les deux") {
    steps.push(BASE_STEPS.controller, BASE_STEPS.controllerNeed);
  }
  if (repair) steps.push(BASE_STEPS.delivery);
  return steps;
}

function setAnswer(answers: Answers, key: AnswerKey, value: string): Answers {
  if (key === "repair") return { repair: value as RepairType };
  if (key === "console") return { ...answers, console: value as ConsoleType };
  if (key === "consoleIssue") return { ...answers, consoleIssue: value as ConsoleIssue };
  if (key === "controller") return { ...answers, controller: value as ControllerType };
  if (key === "controllerNeed") return { ...answers, controllerNeed: value as ControllerNeed };
  return { ...answers, delivery: value as Delivery };
}

function getAnswer(answers: Answers, key: AnswerKey): string | undefined {
  return answers[key];
}

function DeviceVisual({ kind, compact = false }: { kind: "ps4" | "ps5" | "controller" | "hdmi" | "custom"; compact?: boolean }) {
  const icon =
    kind === "controller" ? <span aria-hidden="true">🎮</span> :
    kind === "hdmi" ? <Cable size={compact ? 16 : 21} /> :
    kind === "custom" ? <Wrench size={compact ? 16 : 21} /> :
    kind === "ps4" ? <Disc3 size={compact ? 16 : 21} /> :
    <CircleDot size={compact ? 16 : 21} />;
  const label = kind === "ps4" ? "PS4" : kind === "ps5" ? "PS5" : kind === "controller" ? "Manette" : kind === "hdmi" ? "HDMI" : "Sur devis";
  return <span className={compact ? "device-visual compact" : "device-visual"}>{icon}<small>{label}</small></span>;
}

type Estimate = { min: number; max: number; quote: boolean };

function getEstimate(answers: Answers): Estimate {
  let min = 0;
  let max = 0;
  let quote = false;

  if (answers.console && answers.consoleIssue) {
    const isPS4 = answers.console === "PS4";
    if (answers.consoleIssue === "Port HDMI") {
      min += 80;
      max += 80;
    } else if (answers.consoleIssue === "Autre") quote = true;
    else if (answers.consoleIssue === "Poussière ou bruit") {
      min += 20;
      max += 20;
    } else {
      min += isPS4 ? 35 : 40;
      max += isPS4 ? 35 : 40;
    }
  }

  if (answers.controller && answers.controllerNeed) {
    if (answers.controller !== "DualSense" || answers.controllerNeed === "Autre") quote = true;
    else if (answers.controllerNeed === "Drift") {
      min += 30;
      max += 40;
    } else if (answers.controllerNeed === "Clic souris boutons") {
      min += 40;
      max += 40;
    } else {
      min += 50;
      max += 50;
    }
  }
  return { min, max, quote };
}

function estimateLabel(estimate: Estimate): string {
  if (estimate.quote && estimate.min === 0) return "Sur devis";
  const amount = estimate.min === estimate.max ? `${estimate.min} €` : `${estimate.min} à ${estimate.max} €`;
  return estimate.quote ? `Dès ${amount} + devis` : amount;
}

function App() {
  const [theme, setTheme] = useState<ThemeId>("direct");
  const [page, setPage] = useState<PageId>("home");
  const [menuOpen, setMenuOpen] = useState(false);
  const reducedMotion = useReducedMotion();

  const navigate = (target: PageId) => {
    setPage(target);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  };

  return (
    <div className={`site theme-${theme}`}>
      <VersionSelector theme={theme} onTheme={setTheme} />
      <Header page={page} navigate={navigate} menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
      <main>
        <AnimatePresence mode="wait">
          <motion.div
            key={`${theme}-${page}`}
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.28 }}
          >
            {page === "home" && <Home theme={theme} navigate={navigate} />}
            {page === "prices" && <PricesPage navigate={navigate} />}
            {page === "quote" && <QuotePage />}
            {page === "contact" && <ContactPage />}
            {page === "legal" && <LegalPage />}
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer navigate={navigate} />
    </div>
  );
}

function VersionSelector({ theme, onTheme }: { theme: ThemeId; onTheme: (theme: ThemeId) => void }) {
  return (
    <div className="version-bar" aria-label="Sélection de la proposition graphique">
      <span className="version-label">Comparer les pistes</span>
      <div className="version-options">
        {THEMES.map((item) => (
          <button
            className={theme === item.id ? "version-button active" : "version-button"}
            key={item.id}
            onClick={() => onTheme(item.id)}
            aria-pressed={theme === item.id}
          >
            <span>{item.short}</span>
            <strong>{item.label}</strong>
          </button>
        ))}
      </div>
    </div>
  );
}

function Header({
  page,
  navigate,
  menuOpen,
  setMenuOpen,
}: {
  page: PageId;
  navigate: (page: PageId) => void;
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
}) {
  return (
    <header className="header">
      <button className="brand" onClick={() => navigate("home")} aria-label="Retour à l’accueil">
        <img className="brand-logo" src="/assets/repair-ps5-logo.svg" alt="" />
        <span><strong>Repair PS5</strong><small>Lyon</small></span>
      </button>
      <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen}>
        <span />
        <span />
        <span />
        <span className="sr-only">Menu</span>
      </button>
      <nav className={menuOpen ? "nav open" : "nav"} aria-label="Navigation principale">
        {NAV.map((item) => (
          <button
            key={item.id}
            className={page === item.id ? "active" : ""}
            onClick={() => navigate(item.id)}
          >
            {item.label}
          </button>
        ))}
      </nav>
      <button className="header-cta" onClick={() => navigate("quote")}>
        Estimer mon devis <ArrowRight size={16} />
      </button>
    </header>
  );
}

function Home({ theme, navigate }: { theme: ThemeId; navigate: (page: PageId) => void }) {
  if (theme === "direct") return <DirectHome navigate={navigate} />;
  if (theme === "dark") return <DarkHome navigate={navigate} />;
  return <LightHome navigate={navigate} />;
}

function LightHome({ navigate }: { navigate: (page: PageId) => void }) {
  return (
    <>
      <section className="light-hero">
        <div className="hero-copy">
          <p className="eyebrow">Réparation indépendante · Lyon</p>
          <motion.h1 initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.38 }}>
            Votre console mérite un travail précis.
          </motion.h1>
          <p className="hero-lead">
            Entretien, drift et modifications de manettes. Un diagnostic clair, un devis gratuit, sans mauvaise surprise.
          </p>
          <div className="hero-actions">
            <button className="primary-button" onClick={() => navigate("quote")}>
              Estimer mon devis <ArrowRight size={18} />
            </button>
            <button className="text-button" onClick={() => navigate("prices")}>Voir les tarifs</button>
          </div>
          <TrustLine />
        </div>
        <div className="controller-photo">
          <img src="/assets/controller-studio.webp" alt="Manette blanche et noire présentée en studio" />
          <span className="photo-caption">Modification clic souris · env. 0,2 mm</span>
        </div>
      </section>
      <ServiceStrip navigate={navigate} />
    </>
  );
}

function DarkHome({ navigate }: { navigate: (page: PageId) => void }) {
  const [position, setPosition] = useState(52);
  return (
    <>
      <section className="dark-hero">
        <div className="dark-heading">
          <p className="eyebrow">L’atelier · Lyon ou livraison</p>
          <motion.h1 initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }}>
            La différence se voit.<br /><span>Et s’entend.</span>
          </motion.h1>
          <p>Redonnez de l’air à votre console avec un entretien soigné et garanti 2 mois.</p>
        </div>
        <div className="compare-wrap">
          <div className="compare" style={{ "--position": `${position}%` } as React.CSSProperties}>
            <img className="compare-image before" src="/assets/fan-before.webp" alt="Ventilateur avant entretien" />
            <div className="after-clip">
              <img className="compare-image after" src="/assets/fan-after.webp" alt="Ventilateur après entretien" />
            </div>
            <span className="compare-tag tag-before">Avant</span>
            <span className="compare-tag tag-after">Après</span>
            <div className="compare-line"><SlidersHorizontal size={17} /></div>
            <input
              aria-label="Comparer avant et après"
              type="range"
              min="10"
              max="90"
              value={position}
              onChange={(event) => setPosition(Number(event.target.value))}
            />
          </div>
          <div className="compare-caption">
            <span>Nettoyage ventilateur</span>
            <strong>À partir de 20 €</strong>
          </div>
        </div>
        <div className="dark-actions">
          <button className="primary-button" onClick={() => navigate("quote")}>Demander un devis <ArrowRight size={18} /></button>
          <TrustLine />
        </div>
      </section>
      <ServiceStrip navigate={navigate} />
    </>
  );
}

function DirectHome({ navigate }: { navigate: (page: PageId) => void }) {
  const choices: readonly { label: RepairType; image: string; detail: string }[] = [
    { label: "Console", image: "/assets/home-console-v5.webp", detail: "Entretien, chauffe, bruit, HDMI" },
    { label: "Manette", image: "/assets/home-controller-v5.webp", detail: "Caméra qui bouge toute seule (joystick drift), clic souris et customisation" },
    { label: "Les deux", image: "/assets/home-bundle-v6.webp", detail: "Tarifs groupés disponibles" },
  ];
  return (
    <section className="direct-hero">
      <div className="direct-intro">
        <div>
          <p className="eyebrow">Devis gratuit · Réponse en message privé</p>
          <motion.h1 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
            Que faut-il réparer ?
          </motion.h1>
        </div>
        <p>Trois minutes suffisent pour préparer une demande précise.</p>
      </div>
      <div className="direct-grid">
        {choices.map((choice) => {
          return (
            <motion.button
              key={choice.label}
              className="direct-card"
              onClick={() => {
                sessionStorage.setItem("repair-start", choice.label);
                navigate("quote");
              }}
              whileHover={{ y: -4 }}
              whileTap={{ scale: 0.985 }}
              transition={{ duration: 0.22 }}
            >
              <img className="card-photo" src={choice.image} alt={`${choice.label} à réparer`} />
              <span className="card-text"><strong>{choice.label}</strong><small>{choice.detail}</small></span>
              <ArrowRight className="card-arrow" size={20} />
            </motion.button>
          );
        })}
      </div>
      <div className="direct-bottom">
        <TrustLine />
        <button className="text-button" onClick={() => navigate("prices")}>Consulter tous les tarifs <ArrowRight size={15} /></button>
      </div>
    </section>
  );
}

function TrustLine() {
  return (
    <div className="trust-line">
      <span><Check size={15} /> Devis gratuit</span>
      <span><ShieldCheck size={15} /> Garantie 2 mois</span>
      <span><Sparkles size={15} /> Travail soigné</span>
    </div>
  );
}

function ServiceStrip({ navigate }: { navigate: (page: PageId) => void }) {
  return (
    <section className="service-strip">
      <div><DeviceVisual kind="ps5" compact /><strong>Entretien console</strong><small>Dépoussiérage et thermique</small></div>
      <div><DeviceVisual kind="controller" compact /><strong>Réparation manette</strong><small>Drift TMR ou Hall Effect</small></div>
      <div><DeviceVisual kind="controller" compact /><strong>Clic souris</strong><small>Course d’environ 0,2 mm</small></div>
      <button onClick={() => navigate("prices")}>Tous les tarifs <ArrowRight size={16} /></button>
    </section>
  );
}

function PricesPage({ navigate }: { navigate: (page: PageId) => void }) {
  return (
    <section className="content-page">
      <PageHeading eyebrow="Prestations" title="Des tarifs simples, annoncés avant intervention." />
      <div className="price-list">
        {PRICES.map((item, index) => (
          <motion.article
            className="price-row"
            key={item.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.035, duration: 0.25 }}
          >
            <span className="price-number">{String(index + 1).padStart(2, "0")}</span>
            <img
              className={`price-photo ${item.photoPosition ? `position-${item.photoPosition}` : ""} ${item.photoFit === "contain" ? "fit-contain" : ""}`}
              src={item.photo}
              alt=""
            />
            <div className="price-copy">
              <small>{item.category}</small>
              <h2>{item.label}</h2>
              {item.note && <p>{item.note}</p>}
              <div className="price-details">
                <p><strong>{item.question}</strong><span>{item.answer}</span></p>
              </div>
            </div>
            <strong className="price-value">{formatPrice(item.price)}</strong>
          </motion.article>
        ))}
      </div>
      <aside className="info-callout">
        <div><Gamepad2 size={25} /><strong>À propos du clic souris</strong></div>
        <p>La course est réduite à environ 0,2 mm pour une réponse plus directe, pensée pour Warzone, Call of Duty, Fortnite et Apex.</p>
      </aside>
      <aside className="info-callout drift-callout">
        <div><SlidersHorizontal size={25} /><strong>Hall Effect ou TMR ?</strong></div>
        <p>
          Les deux technologies utilisent des capteurs magnétiques sans contact pour supprimer le drift. Le module
          <strong> Hall Effect à 30 €</strong> offre une solution fiable et accessible. Le module
          <strong> TMR à 40 €</strong> apporte davantage de précision tout en consommant moins d’énergie, afin de mieux préserver l’autonomie.
        </p>
      </aside>
      <aside className="info-callout grouped-callout">
        <div><Package size={25} /><strong>Plusieurs prestations ?</strong></div>
        <p>
          Des tarifs groupés sont disponibles lorsque plusieurs interventions sont réalisées ensemble.
          Le montant total est alors moins cher que chaque prestation réservée séparément.
        </p>
      </aside>
      <div className="center-cta">
        <button className="primary-button" onClick={() => navigate("quote")}>Estimer mon devis <ArrowRight size={18} /></button>
      </div>
    </section>
  );
}

function QuotePage() {
  const [answers, setAnswers] = useState<Answers>(() => {
    const preset = sessionStorage.getItem("repair-start") as RepairType | null;
    return preset ? { repair: preset } : {};
  });
  const [stepIndex, setStepIndex] = useState(() => (sessionStorage.getItem("repair-start") ? 1 : 0));
  const [complete, setComplete] = useState(false);
  const [direction, setDirection] = useState(1);
  const [copied, setCopied] = useState(false);
  const reducedMotion = useReducedMotion();
  const steps = useMemo(() => getSteps(answers.repair), [answers.repair]);
  const current = steps[stepIndex] ?? steps[steps.length - 1];
  const estimate = getEstimate(answers);

  useEffect(() => {
    sessionStorage.removeItem("repair-start");
  }, []);

  const choose = (value: string) => {
    const nextAnswers = setAnswer(answers, current.key, value);
    setAnswers(nextAnswers);
    setDirection(1);
    const nextSteps = getSteps(nextAnswers.repair);
    if (stepIndex >= nextSteps.length - 1) setComplete(true);
    else setStepIndex(stepIndex + 1);
  };

  const back = () => {
    setDirection(-1);
    if (complete) setComplete(false);
    else if (stepIndex > 0) setStepIndex(stepIndex - 1);
  };

  const reset = () => {
    setAnswers({});
    setStepIndex(0);
    setComplete(false);
    setCopied(false);
  };

  const copyRequest = async () => {
    const lines = [
      "Bonjour Repair PS5 Lyon, je souhaite un devis :",
      answers.repair && `• Matériel : ${answers.repair}`,
      answers.console && `• Console : ${answers.console}`,
      answers.consoleIssue && `• Problème console : ${answers.consoleIssue}`,
      answers.controller && `• Manette : ${answers.controller}`,
      answers.controllerNeed && `• Besoin manette : ${answers.controllerNeed}`,
      answers.delivery && `• Remise : ${answers.delivery}`,
      `• Estimation indicative : ${estimateLabel(estimate)}`,
    ].filter(Boolean);
    await navigator.clipboard.writeText(lines.join("\n"));
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  const progress = complete ? 100 : ((stepIndex + 1) / steps.length) * 100;
  return (
    <section className="quote-page">
      <div className="quote-top">
        <div>
          <p className="eyebrow">Estimation personnalisée</p>
          <span>{complete ? "Votre récapitulatif" : `Étape ${stepIndex + 1} sur ${steps.length}`}</span>
        </div>
        <button onClick={reset}>Recommencer</button>
      </div>
      <div className="progress-track" aria-label={`Progression : ${Math.round(progress)} %`}>
        <motion.div animate={{ width: `${progress}%` }} transition={{ duration: reducedMotion ? 0 : 0.35 }} />
      </div>
      <div className="quote-panel">
        {(stepIndex > 0 || complete) && (
          <button className="back-button" onClick={back}><ArrowLeft size={17} /> Retour</button>
        )}
        <AnimatePresence mode="wait" custom={direction}>
          {!complete ? (
            <motion.div
              className="question"
              key={current.key}
              custom={direction}
              initial={reducedMotion ? false : { opacity: 0, x: direction * 45 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, x: direction * -35 }}
              transition={{ duration: 0.28 }}
            >
              <p className="eyebrow">{current.eyebrow}</p>
              <h1>{current.title}</h1>
              <div className="answer-grid">
                {current.options.map((option) => (
                  <motion.button
                    key={option}
                    className={getAnswer(answers, current.key) === option ? "selected" : ""}
                    onClick={() => choose(option)}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.99 }}
                  >
                    <strong>{option}</strong>
                    <ArrowRight size={18} />
                  </motion.button>
                ))}
              </div>
            </motion.div>
          ) : (
            <Result
              key="result"
              answers={answers}
              estimate={estimate}
              copied={copied}
              copyRequest={copyRequest}
              reducedMotion={Boolean(reducedMotion)}
            />
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

function Result({
  answers,
  estimate,
  copied,
  copyRequest,
  reducedMotion,
}: {
  answers: Answers;
  estimate: Estimate;
  copied: boolean;
  copyRequest: () => void;
  reducedMotion: boolean;
}) {
  const details = [
    ["Matériel", answers.repair],
    ["Console", answers.console],
    ["Problème console", answers.consoleIssue],
    ["Manette", answers.controller],
    ["Besoin manette", answers.controllerNeed],
    ["Remise", answers.delivery],
  ].filter((entry): entry is [string, string] => Boolean(entry[1]));

  return (
    <motion.div
      className="result"
      initial={reducedMotion ? false : { opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="result-heading">
        <div className="success-icon"><CheckCircle2 size={28} /></div>
        <div><p className="eyebrow">Demande prête</p><h1>Voici votre estimation.</h1></div>
      </div>
      <div className="result-grid">
        <div className="summary-list">
          {details.map(([label, value]) => <div key={label}><span>{label}</span><strong>{value}</strong></div>)}
        </div>
        <div className="estimate-card">
          <span>Estimation indicative</span>
          <motion.strong
            key={estimateLabel(estimate)}
            initial={reducedMotion ? false : { opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35 }}
          >
            {estimateLabel(estimate)}
          </motion.strong>
          <small>À confirmer après échange et diagnostic.</small>
        </div>
      </div>
      {answers.controllerNeed === "Drift" && answers.controller === "DualSense" && (
        <p className="notice">
          Hall Effect : 30 €, fiable et accessible. TMR : 40 €, plus précis et plus économe en énergie pour mieux préserver l’autonomie.
        </p>
      )}
      <div className="result-actions">
        <button className="primary-button" onClick={copyRequest}>
          {copied ? <Check size={18} /> : <Clipboard size={18} />}
          {copied ? "Demande copiée" : "Copier ma demande"}
        </button>
        <div className="social-buttons">
          <a href="https://www.tiktok.com/@joystick_drift69" target="_blank" rel="noreferrer">TikTok <span>@joystick_drift69</span></a>
          <a href="mailto:contact@repairps5lyon.com">E-mail <span>contact@repairps5lyon.com</span></a>
        </div>
      </div>
    </motion.div>
  );
}

function ContactPage() {
  return (
    <section className="content-page contact-page">
      <PageHeading eyebrow="Contact" title="Votre demande commence par un message." />
      <div className="contact-grid">
        <div className="contact-copy">
          <p>Envoyez le récapitulatif de votre demande en message privé. Nous confirmerons la prestation, le tarif et les modalités de dépôt ou de livraison.</p>
          <div className="contact-points">
            <span><MapPin size={20} /><span><strong>À Lyon</strong><small>Modalités précisées en message privé</small></span></span>
            <span><Package size={20} /><span><strong>Par livraison</strong><small>Organisation après validation du devis</small></span></span>
            <span><ShieldCheck size={20} /><span><strong>Garantie 2 mois</strong><small>Travail soigné et devis gratuit</small></span></span>
          </div>
        </div>
        <div className="contact-card">
          <MessageCircle size={28} />
          <p>Choisissez votre messagerie</p>
          <a href="https://www.tiktok.com/@joystick_drift69" target="_blank" rel="noreferrer"><strong>TikTok</strong><span>@joystick_drift69</span><ArrowRight size={18} /></a>
          <a href="mailto:contact@repairps5lyon.com"><strong>E-mail</strong><span>contact@repairps5lyon.com</span><ArrowRight size={18} /></a>
        </div>
      </div>
    </section>
  );
}

function LegalPage() {
  return (
    <section className="content-page legal-page">
      <PageHeading eyebrow="Informations légales" title="Mentions légales et confidentialité" />
      <p className="legal-updated">Dernière mise à jour : 14 décembre 2026</p>

      <aside className="legal-warning">
        <strong>À compléter avant la publication définitive</strong>
        <p>
          Le nom et prénom de l’entrepreneur, l’adresse administrative de domiciliation, les coordonnées
          de l’hébergeur et celles du médiateur de la consommation doivent être renseignés avant la mise en ligne.
        </p>
      </aside>

      <div className="legal-sections">
        <article>
          <span>01</span>
          <div>
            <h2>Éditeur du site</h2>
            <p><strong>Nom commercial :</strong> Repair PS5 Lyon</p>
            <p><strong>Statut :</strong> Entrepreneur individuel — micro-entrepreneur</p>
            <p><strong>Entrepreneur :</strong> [Nom et prénom à compléter]</p>
            <p><strong>Adresse de domiciliation :</strong> [Adresse administrative à compléter]</p>
            <p><strong>SIREN :</strong> 131 502 148</p>
            <p><strong>E-mail :</strong> <a href="mailto:contact@repairps5lyon.com">contact@repairps5lyon.com</a></p>
            <p><strong>Direction de la publication :</strong> [Nom et prénom de l’entrepreneur à compléter]</p>
            <p>Service indépendant de réparation, non affilié à Sony Interactive Entertainment.</p>
          </div>
        </article>

        <article>
          <span>02</span>
          <div>
            <h2>Hébergement</h2>
            <p>
              L’hébergeur du site n’est pas encore choisi. Son nom, sa dénomination sociale, son adresse
              et son numéro de téléphone devront être ajoutés dans cette rubrique avant la publication.
            </p>
          </div>
        </article>

        <article>
          <span>03</span>
          <div>
            <h2>Données personnelles</h2>
            <p>
              Le questionnaire de devis fonctionne localement dans votre navigateur. Les réponses ne sont
              ni envoyées automatiquement, ni enregistrées par le site. Le bouton « Copier ma demande »
              place uniquement le récapitulatif dans votre presse-papiers.
            </p>
            <p>
              Lorsque vous contactez Repair PS5 Lyon par e-mail ou TikTok, les informations que vous transmettez
              sont utilisées pour répondre à votre demande, établir un devis et organiser la prestation. La base
              légale est l’exécution de mesures précontractuelles prises à votre demande.
            </p>
            <p>
              Les échanges de prospects peuvent être conservés pendant trois ans à compter du dernier contact.
              Les documents comptables liés à une prestation sont conservés pendant la durée légale applicable.
            </p>
            <p>
              Vous pouvez demander l’accès, la rectification, l’effacement, la limitation ou l’opposition au
              traitement de vos données en écrivant à{" "}
              <a href="mailto:contact@repairps5lyon.com">contact@repairps5lyon.com</a>. Vous pouvez également
              adresser une réclamation à la CNIL.
            </p>
          </div>
        </article>

        <article>
          <span>04</span>
          <div>
            <h2>Cookies</h2>
            <p>
              Le site n’utilise actuellement aucun cookie publicitaire, outil de mesure d’audience ou traceur
              nécessitant un consentement. Si de tels outils sont ajoutés, cette page et le mécanisme de
              consentement seront mis à jour avant leur activation.
            </p>
          </div>
        </article>

        <article>
          <span>05</span>
          <div>
            <h2>Propriété intellectuelle</h2>
            <p>
              Les textes, la présentation, les éléments graphiques et le logo propres à Repair PS5 Lyon sont
              protégés. Toute reproduction ou réutilisation sans autorisation préalable est interdite, sauf
              exception prévue par la loi. Les marques et noms de produits cités appartiennent à leurs
              propriétaires respectifs.
            </p>
          </div>
        </article>

        <article>
          <span>06</span>
          <div>
            <h2>Responsabilité</h2>
            <p>
              Les estimations affichées sont indicatives et doivent être confirmées après échange et diagnostic.
              Repair PS5 Lyon s’efforce de maintenir des informations exactes, mais ne peut garantir l’absence
              totale d’erreur ou l’accès permanent au site. Les liens externes relèvent de la responsabilité
              de leurs éditeurs respectifs.
            </p>
          </div>
        </article>

        <article>
          <span>07</span>
          <div>
            <h2>Médiation de la consommation</h2>
            <p>
              En cas de litige, le client doit d’abord adresser une réclamation écrite à Repair PS5 Lyon.
              Si aucun accord n’est trouvé, il peut recourir gratuitement au médiateur de la consommation
              dont relève l’entreprise.
            </p>
            <p><strong>Médiateur :</strong> [Nom, adresse et site internet à compléter avant publication]</p>
          </div>
        </article>

        <article>
          <span>08</span>
          <div>
            <h2>Droit applicable</h2>
            <p>
              Le site et les prestations sont soumis au droit français. En cas de litige, les règles légales
              de compétence territoriale et de protection du consommateur s’appliquent.
            </p>
          </div>
        </article>
      </div>
    </section>
  );
}

function PageHeading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return <div className="page-heading"><p className="eyebrow">{eyebrow}</p><motion.h1 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>{title}</motion.h1></div>;
}

function Footer({ navigate }: { navigate: (page: PageId) => void }) {
  return (
    <footer className="footer">
      <div className="brand footer-brand">
        <img className="brand-logo" src="/assets/repair-ps5-logo.svg" alt="" />
        <span><strong>Repair PS5</strong><small>Lyon</small></span>
      </div>
      <div className="footer-links">
        <button onClick={() => navigate("prices")}>Tarifs</button>
        <button onClick={() => navigate("quote")}>Devis</button>
        <button onClick={() => navigate("contact")}>Contact</button>
        <button onClick={() => navigate("legal")}>Mentions légales</button>
      </div>
      <p>Service indépendant, non affilié à Sony.</p>
      <p className="footer-note"><Handshake size={15} /> Devis gratuit · Garantie 2 mois · Travail soigné</p>
    </footer>
  );
}

export default App;
