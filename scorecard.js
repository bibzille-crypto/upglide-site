const CHANNEL_OPTIONS = [
  { value: "word_of_mouth", label: "Bouche-à-oreille / recommandations" },
  { value: "google_search", label: "Recherches Google" },
  { value: "social", label: "Réseaux sociaux" },
  { value: "ads", label: "Publicités Google / Meta" },
  { value: "marketplace", label: "Marketplace" },
  { value: "email_sms", label: "Email / SMS" },
  { value: "influence", label: "Influence / créateurs de contenu" },
  { value: "partners", label: "Revendeurs / partenaires" },
  { value: "other", label: "Autre" },
];

const QUESTIONS = [
  {
    id: "revenue",
    section: "Contexte",
    type: "single",
    text: "Quel est votre chiffre d'affaires annuel e-commerce ?",
    helper: "Une fourchette suffit. Elle sert à interpréter le niveau de complexité, pas à vous comparer à un benchmark.",
    options: [
      { value: "under_300", label: "Moins de 300 k€" },
      { value: "300_750", label: "300 k€ à 750 k€" },
      { value: "750_1500", label: "750 k€ à 1,5 M€" },
      { value: "1500_5000", label: "1,5 M€ à 5 M€" },
      { value: "over_5000", label: "Plus de 5 M€" },
      { value: "prefer_not", label: "Je préfère ne pas répondre" },
    ],
  },
  {
    id: "sector",
    section: "Contexte",
    type: "single",
    text: "Dans quel secteur vendez-vous principalement ?",
    helper: "Cela permet seulement de mieux lire vos réponses, sans appliquer de benchmark sectoriel.",
    options: [
      { value: "beauty", label: "Cosmétique / beauté" },
      { value: "fashion", label: "Mode / accessoires" },
      { value: "home", label: "Maison / décoration" },
      { value: "food", label: "Alimentation / boissons" },
      { value: "wellness", label: "Santé / bien-être" },
      { value: "electronics", label: "Électronique" },
      { value: "leisure", label: "Loisirs" },
      { value: "other", label: "Autre" },
    ],
  },
  {
    id: "repurchase_cycle",
    section: "Rachat",
    type: "single",
    text: "À quelle fréquence un client peut-il naturellement racheter chez vous ?",
    helper: "Un achat durable n'est pas un mauvais signal. Il change simplement les leviers à regarder.",
    options: [
      { value: "several_year", label: "Plusieurs fois par an" },
      { value: "annual", label: "Environ une fois par an" },
      { value: "two_three", label: "Tous les 2 à 3 ans" },
      { value: "durable", label: "C'est plutôt un achat durable" },
      { value: "wide_range", label: "Cela dépend beaucoup des produits / la gamme est large" },
      { value: "unknown", label: "Je ne sais pas" },
    ],
  },
  {
    id: "channels",
    section: "Canaux",
    type: "multi",
    min: 1,
    text: "Par quels canaux vos clients achètent-ils ou vous découvrent-ils aujourd'hui ?",
    helper: "Sélectionnez tous les canaux significatifs. Si vous vendez uniquement sur marketplace, les questions liées à votre propre site seront retirées.",
    options: CHANNEL_OPTIONS,
  },
  {
    id: "channel_concentration",
    section: "Canaux",
    type: "single",
    text: "Quelle part de vos commandes vient de votre canal principal ?",
    helper: "Une forte concentration peut rendre la croissance plus fragile, surtout si ce canal devient plus cher ou moins maîtrisable.",
    options: [
      { value: "under_40", label: "Moins de 40 %" },
      { value: "40_60", label: "Entre 40 et 60 %" },
      { value: "60_80", label: "Entre 60 et 80 %" },
      { value: "over_80", label: "Plus de 80 %" },
      { value: "unknown", label: "Je ne sais pas" },
    ],
  },
  {
    id: "main_channel",
    section: "Canaux",
    type: "single",
    text: "Quel est ce canal principal ?",
    helper: "Cette question apparaît seulement quand le poids du canal principal semble élevé.",
    showIf: (answers) => ["60_80", "over_80"].includes(answers.channel_concentration),
    options: CHANNEL_OPTIONS,
  },
  {
    id: "acquisition_profitability",
    section: "Acquisition",
    type: "single",
    text: "Quand vous investissez davantage pour attirer des clients, que se passe-t-il ?",
    helper: "L'objectif est de distinguer croissance des commandes et croissance réellement profitable.",
    options: [
      { value: "orders_up_profit_stable", label: "Les commandes augmentent et leur rentabilité reste globalement stable" },
      { value: "orders_up_less_profit", label: "Les commandes augmentent mais elles deviennent un peu moins rentables" },
      { value: "profit_degrades_fast", label: "La rentabilité se dégrade rapidement" },
      { value: "orders_up_unknown_profit", label: "Les commandes augmentent mais nous ne savons pas si elles restent rentables" },
      { value: "few_more_orders", label: "Nous augmentons nos efforts mais obtenons peu de commandes supplémentaires" },
      { value: "never_tested", label: "Nous n'avons jamais vraiment testé" },
      { value: "unknown", label: "Je ne sais pas" },
    ],
  },
  {
    id: "site_conversion",
    section: "Conversion",
    type: "single",
    text: "Sur 100 visiteurs de votre propre site e-commerce, environ combien passent commande ?",
    helper: "À renseigner seulement pour votre site à vous, que vous contrôlez directement. Ce taux se lit généralement dans Shopify, WooCommerce, Prestashop ou Google Analytics. Si vous vendez uniquement sur marketplace, cette question est automatiquement ignorée.",
    showIf: (answers) => !sellsOnlyOnMarketplace(answers),
    options: [
      { value: "under_1", label: "Moins de 1" },
      { value: "one_two", label: "1 à 2" },
      { value: "two_three", label: "2 à 3" },
      { value: "three_five", label: "3 à 5" },
      { value: "over_five", label: "Plus de 5" },
      { value: "unknown", label: "Je ne sais pas" },
    ],
  },
  {
    id: "site_abandon",
    section: "Conversion",
    type: "single",
    text: "Sur votre propre site e-commerce, où les visiteurs se bloquent-ils le plus avant l'achat ?",
    helper: "Cette question sert uniquement si vous avez un parcours de vente que vous contrôlez. Elle aide à situer le problème sans le réduire à un détail de tunnel.",
    showIf: (answers) => !sellsOnlyOnMarketplace(answers),
    options: [
      { value: "before_cart", label: "Avant l'ajout au panier" },
      { value: "after_cart", label: "Après l'ajout au panier, avant le paiement" },
      { value: "payment", label: "Pendant le paiement" },
      { value: "all_steps", label: "À plusieurs étapes, sans point unique évident" },
      { value: "unknown", label: "Je ne sais pas" },
    ],
  },
  {
    id: "costs_deducted",
    section: "Marge",
    type: "multi",
    min: 1,
    text: "Quels coûts déduisez-vous vraiment pour savoir ce qu'une commande rapporte ?",
    helper: "Sélectionnez ce qui est intégré de façon régulière dans votre lecture de rentabilité.",
    options: [
      { value: "product", label: "Coût produit / fabrication" },
      { value: "payment", label: "Frais de paiement" },
      { value: "marketplace_commission", label: "Commissions marketplace" },
      { value: "acquisition", label: "Acquisition / publicité" },
      { value: "prep_packaging", label: "Préparation / packaging" },
      { value: "shipping", label: "Livraison supportée par l'entreprise" },
      { value: "returns", label: "Retours / remboursements / casse" },
      { value: "other_variable", label: "Autres coûts variables" },
      { value: "no_calculation", label: "Nous ne le calculons pas vraiment" },
      { value: "unknown", label: "Je ne sais pas" },
    ],
  },
  {
    id: "shipping_policy",
    section: "Marge",
    type: "single",
    text: "Comment décidez-vous vos frais de livraison et seuils de gratuité ?",
    helper: "La livraison peut soutenir le panier moyen, mais elle peut aussi absorber une partie de la marge.",
    options: [
      { value: "feeling", label: "Plutôt au ressenti" },
      { value: "competitors", label: "En regardant les concurrents" },
      { value: "cover_costs", label: "En couvrant les coûts de livraison" },
      { value: "increase_order", label: "Pour encourager les clients à commander plus" },
      { value: "unknown", label: "Je ne sais pas" },
    ],
  },
  {
    id: "aov_trend",
    section: "Panier",
    type: "single",
    text: "Comment a évolué votre panier moyen récemment ?",
    helper: "Un panier stable n'est pas forcément positif ou négatif. Il devient intéressant quand on le relie aux coûts et à la contribution réelle.",
    options: [
      { value: "strong_down", label: "Il a nettement baissé" },
      { value: "slight_down", label: "Il a légèrement baissé" },
      { value: "stable_not_worked", label: "Il est stable et nous ne l'avons pas vraiment travaillé" },
      { value: "stable_despite_tests", label: "Il est stable malgré plusieurs tests" },
      { value: "slight_up", label: "Il a légèrement augmenté" },
      { value: "strong_up", label: "Il a nettement augmenté" },
      { value: "unknown", label: "Je ne sais pas" },
    ],
  },
  {
    id: "repeat_rate",
    section: "Réachat",
    type: "single",
    text: "Sur 10 clients existants, combien rachètent au moins une fois ?",
    helper: "Répondez selon votre meilleure estimation. Pour un produit durable, un faible réachat peut être normal.",
    options: [
      { value: "none", label: "Aucun ou presque aucun" },
      { value: "small", label: "Une petite partie" },
      { value: "half", label: "Environ la moitié" },
      { value: "majority", label: "La majorité" },
      { value: "almost_all", label: "Presque tous" },
      { value: "unknown", label: "Je ne sais pas" },
    ],
  },
  {
    id: "retention_actions",
    section: "Réachat",
    type: "multi",
    min: 1,
    text: "Que faites-vous pour faire revenir les clients après un achat ?",
    helper: "Cette question apparaît quand le réachat semble possible ou déjà présent.",
    showIf: (answers) => canNaturallyRepurchase(answers) || hasSomeRepeat(answers),
    options: [
      { value: "nothing", label: "Rien de structuré pour l'instant" },
      { value: "email_sms", label: "Emails / SMS" },
      { value: "offers", label: "Promotions / offres anciens clients" },
      { value: "loyalty", label: "Programme de fidélité" },
      { value: "subscription", label: "Abonnement / réapprovisionnement" },
      { value: "complementary", label: "Recommandations de produits complémentaires" },
      { value: "several", label: "Plusieurs actions déjà en place" },
      { value: "other", label: "Autre" },
    ],
  },
  {
    id: "capacity_blockers",
    section: "Scale",
    type: "multi",
    min: 1,
    max: 2,
    text: "Si vos commandes doublaient, quels seraient les deux premiers points de tension ?",
    helper: "Choisissez au maximum deux sujets. Cela évite de transformer le diagnostic en liste de problèmes.",
    options: [
      { value: "stock", label: "Stock / approvisionnement" },
      { value: "prep_shipping", label: "Préparation / expédition" },
      { value: "delivery_delays", label: "Délais de livraison" },
      { value: "support", label: "Service client" },
      { value: "returns", label: "Retours / remboursements" },
      { value: "team", label: "Équipe" },
      { value: "tools_process", label: "Outils / process" },
      { value: "treasury", label: "Trésorerie" },
      { value: "nothing_major", label: "Rien de majeur" },
      { value: "unknown", label: "Je ne sais pas" },
    ],
  },
  {
    id: "founder_dependency",
    section: "Organisation",
    type: "single",
    text: "Si vous vous absentez une semaine, que se passe-t-il ?",
    helper: "La dépendance opérationnelle peut devenir un plafond de croissance, même quand la demande existe.",
    options: [
      { value: "most_stops", label: "La plupart des choses s'arrêtent" },
      { value: "big_difficulties", label: "L'activité continue avec de grosses difficultés" },
      { value: "several_blocked", label: "Plusieurs sujets restent bloqués" },
      { value: "almost_normal", label: "L'activité tourne presque normalement" },
      { value: "normal", label: "Tout continue normalement" },
      { value: "low_involvement", label: "Je suis déjà peu impliqué(e) dans l'opérationnel" },
    ],
  },
  {
    id: "cash_growth",
    section: "Cash",
    type: "single",
    text: "Quand les ventes augmentent, que se passe-t-il côté trésorerie ?",
    helper: "Une croissance rentable sur le papier peut consommer du cash avant d'en produire.",
    options: [
      { value: "improves", label: "Elle s'améliore et permet de réinvestir" },
      { value: "advance_absorbable", label: "Nous devons avancer davantage, mais c'est absorbable" },
      { value: "regular_tension", label: "La croissance crée régulièrement une tension avant que l'argent ne rentre" },
      { value: "slows_projects", label: "Il nous arrive de ralentir le stock, l'acquisition ou des projets à cause du cash" },
      { value: "financing_needed", label: "Nous avons régulièrement besoin de découvert ou financement court terme" },
      { value: "unknown", label: "Je ne sais pas" },
    ],
  },
  {
    id: "growth_blocker",
    section: "Synthèse",
    type: "text",
    text: "Selon vous, quel est le principal frein à votre croissance rentable aujourd'hui ?",
    helper: "Répondez en une phrase. Le diagnostic comparera votre ressenti avec les signaux de vos réponses.",
    placeholder: "Exemple : trop de dépendance à la publicité, marge floue, manque de cash, équipe saturée...",
  },
];

const PRIORITIES = {
  conversion: {
    label: "Conversion du site",
    versus: "un manque de trafic",
    description: "Avant d'ajouter du trafic, il faut comprendre pourquoi une partie des visiteurs ne va pas jusqu'à la commande.",
  },
  margin: {
    label: "Marge et coûts variables",
    versus: "un manque de chiffre d'affaires",
    description: "Le sujet prioritaire est de vérifier ce que les commandes laissent vraiment après les coûts, remises, retours et commissions.",
  },
  traffic: {
    label: "Qualité et dépendance du trafic",
    versus: "une simple optimisation de tunnel",
    description: "La croissance peut dépendre d'un canal trop concentré, trop cher ou insuffisamment piloté par la rentabilité.",
  },
  cash: {
    label: "Trésorerie de croissance",
    versus: "un problème de demande",
    description: "Le modèle peut vendre, mais la croissance risque de consommer du cash avant d'en produire assez.",
  },
  operations: {
    label: "Capacité opérationnelle",
    versus: "une question d'acquisition",
    description: "Le frein semble venir de la capacité à absorber plus de commandes sans créer de blocages internes.",
  },
  retention: {
    label: "Réachat et valeur client",
    versus: "une acquisition plus forte",
    description: "Le potentiel peut se situer dans la valeur après le premier achat plutôt que dans l'ajout immédiat de nouveaux clients.",
  },
  offer: {
    label: "Offre et panier moyen",
    versus: "un volume de trafic plus élevé",
    description: "La priorité est peut-être de créer plus de valeur par commande, sans supposer que le panier moyen stable est une bonne nouvelle.",
  },
  measurement: {
    label: "Mesure fiable de la rentabilité",
    versus: "une décision d'accélération",
    description: "Avant d'arbitrer, il manque des informations fiables pour savoir ce qui rapporte vraiment.",
  },
};

const CONFIDENCE_LABELS = {
  confirmed: "Diagnostic confirmé",
  probable: "Diagnostic probable",
  verify: "Hypothèse à vérifier",
};

const CONFIDENCE_RANK = {
  confirmed: 3,
  probable: 2,
  verify: 1,
};

const quiz = document.querySelector("[data-quiz]");
const result = document.querySelector("[data-result]");
const questionNode = document.querySelector("[data-question]");
const helperNode = document.querySelector("[data-helper]");
const answersNode = document.querySelector("[data-answers]");
const countNode = document.querySelector("[data-count]");
const progressNode = document.querySelector("[data-progress]");
const confidenceNode = document.querySelector("[data-confidence]");
const resultTitle = document.querySelector("[data-result-title]");
const resultCopy = document.querySelector("[data-result-copy]");
const primaryLeverNode = document.querySelector("[data-primary-lever]");
const primaryDetailNode = document.querySelector("[data-primary-detail]");
const evidenceNode = document.querySelector("[data-evidence]");
const missingNode = document.querySelector("[data-missing]");
const actionsNode = document.querySelector("[data-actions]");
const secondaryWrap = document.querySelector("[data-secondary-wrap]");
const secondaryLeversNode = document.querySelector("[data-secondary-levers]");
const restartButton = document.querySelector("[data-restart]");

let answers = {};
let currentQuestionId = QUESTIONS[0].id;

function sellsOnlyOnMarketplace(currentAnswers) {
  const channels = currentAnswers.channels || [];
  return channels.length === 1 && channels.includes("marketplace");
}

function canNaturallyRepurchase(currentAnswers) {
  return ["several_year", "annual", "wide_range"].includes(currentAnswers.repurchase_cycle);
}

function hasSomeRepeat(currentAnswers) {
  return ["small", "half", "majority", "almost_all"].includes(currentAnswers.repeat_rate);
}

function visibleQuestions() {
  return QUESTIONS.filter((question) => !question.showIf || question.showIf(answers));
}

function findQuestion(id) {
  return QUESTIONS.find((question) => question.id === id);
}

function optionLabel(questionId, value) {
  const question = findQuestion(questionId);
  const option = question?.options?.find((item) => item.value === value);
  return option?.label || value;
}

function selectedLabels(questionId) {
  const value = answers[questionId];
  if (Array.isArray(value)) {
    return value.map((item) => optionLabel(questionId, item));
  }
  return value ? [optionLabel(questionId, value)] : [];
}

function uniqueList(items) {
  return [...new Set(items.filter(Boolean))];
}

function renderList(node, items, fallback) {
  node.innerHTML = "";
  const values = items.length ? items : [fallback];
  values.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    node.appendChild(li);
  });
}

function nextLabel(question, isLast) {
  if (question.type === "text") {
    return isLast ? "Voir mon diagnostic" : "Continuer";
  }
  return isLast ? "Voir mon diagnostic" : "Continuer";
}

function goToNextQuestion() {
  const questions = visibleQuestions();
  const currentIndex = questions.findIndex((question) => question.id === currentQuestionId);

  if (currentIndex >= questions.length - 1) {
    showResult();
    return;
  }

  currentQuestionId = questions[currentIndex + 1].id;
  renderQuestion();
}

function renderQuestion() {
  const questions = visibleQuestions();
  const currentQuestion = questions.find((question) => question.id === currentQuestionId) || questions[0];
  const currentIndex = questions.findIndex((question) => question.id === currentQuestion.id);
  const isLast = currentIndex === questions.length - 1;

  currentQuestionId = currentQuestion.id;
  countNode.textContent = `Question ${currentIndex + 1} sur ${questions.length} · ${currentQuestion.section}`;
  progressNode.style.width = `${((currentIndex + 1) / questions.length) * 100}%`;
  questionNode.textContent = currentQuestion.text;
  helperNode.textContent = currentQuestion.helper || "";
  helperNode.hidden = !currentQuestion.helper;
  answersNode.innerHTML = "";

  if (currentQuestion.type === "text") {
    renderTextQuestion(currentQuestion, isLast);
    return;
  }

  if (currentQuestion.type === "multi") {
    renderMultiQuestion(currentQuestion, isLast);
    return;
  }

  currentQuestion.options.forEach((answer) => {
    const button = document.createElement("button");
    button.className = "answer-button";
    button.type = "button";
    button.textContent = answer.label;
    button.addEventListener("click", () => {
      answers[currentQuestion.id] = answer.value;
      removeInvalidConditionalAnswers();
      goToNextQuestion();
    });
    answersNode.appendChild(button);
  });
}

function renderMultiQuestion(question, isLast) {
  const selected = new Set(answers[question.id] || []);
  const selectedCount = document.createElement("p");
  selectedCount.className = "selection-count";

  const continueButton = document.createElement("button");
  continueButton.className = "button button-primary quiz-next";
  continueButton.type = "button";
  continueButton.textContent = nextLabel(question, isLast);
  continueButton.disabled = selected.size < (question.min || 0);
  continueButton.addEventListener("click", goToNextQuestion);

  const updateSelectedCount = () => {
    const min = question.min || 0;
    const max = question.max;
    if (max) {
      selectedCount.textContent = `${selected.size}/${max} choix sélectionnés`;
    } else if (min > 0) {
      selectedCount.textContent = selected.size ? `${selected.size} choix sélectionné${selected.size > 1 ? "s" : ""}` : "Sélectionnez au moins une réponse";
    } else {
      selectedCount.textContent = "Sélection facultative";
    }
  };

  question.options.forEach((answer) => {
    const button = document.createElement("button");
    button.className = `answer-button${selected.has(answer.value) ? " is-selected" : ""}`;
    button.type = "button";
    button.setAttribute("aria-pressed", selected.has(answer.value) ? "true" : "false");
    button.textContent = answer.label;
    button.addEventListener("click", () => {
      if (selected.has(answer.value)) {
        selected.delete(answer.value);
      } else if (!question.max || selected.size < question.max) {
        selected.add(answer.value);
      }

      answers[question.id] = [...selected];
      removeInvalidConditionalAnswers();
      button.classList.toggle("is-selected", selected.has(answer.value));
      button.setAttribute("aria-pressed", selected.has(answer.value) ? "true" : "false");
      updateSelectedCount();
      continueButton.disabled = selected.size < (question.min || 0);
    });
    answersNode.appendChild(button);
  });

  updateSelectedCount();
  answersNode.appendChild(selectedCount);
  answersNode.appendChild(continueButton);
}

function renderTextQuestion(question, isLast) {
  const textarea = document.createElement("textarea");
  textarea.className = "text-answer";
  textarea.rows = 4;
  textarea.placeholder = question.placeholder || "";
  textarea.value = answers[question.id] || "";
  textarea.addEventListener("input", () => {
    answers[question.id] = textarea.value.trim();
  });

  const continueButton = document.createElement("button");
  continueButton.className = "button button-primary quiz-next";
  continueButton.type = "button";
  continueButton.textContent = nextLabel(question, isLast);
  continueButton.addEventListener("click", () => {
    answers[question.id] = textarea.value.trim();
    goToNextQuestion();
  });

  answersNode.appendChild(textarea);
  answersNode.appendChild(continueButton);
  textarea.focus({ preventScroll: true });
}

function removeInvalidConditionalAnswers() {
  QUESTIONS.forEach((question) => {
    if (question.showIf && !question.showIf(answers)) {
      delete answers[question.id];
    }
  });
}

function addSignal(list, signal) {
  list.push({
    confidence: "probable",
    evidence: [],
    actions: [],
    missing: [],
    ...signal,
  });
}

function mergeSignals(signals) {
  const map = new Map();

  signals.forEach((signal) => {
    const current = map.get(signal.priority);
    if (!current) {
      map.set(signal.priority, signal);
      return;
    }

    const signalRank = signal.severity * 10 + CONFIDENCE_RANK[signal.confidence];
    const currentRank = current.severity * 10 + CONFIDENCE_RANK[current.confidence];
    const winner = signalRank > currentRank ? signal : current;
    const merged = {
      ...winner,
      evidence: uniqueList([...(current.evidence || []), ...(signal.evidence || [])]).slice(0, 4),
      actions: uniqueList([...(current.actions || []), ...(signal.actions || [])]).slice(0, 4),
      missing: uniqueList([...(current.missing || []), ...(signal.missing || [])]).slice(0, 3),
    };

    map.set(signal.priority, merged);
  });

  return [...map.values()].sort((a, b) => {
    if (b.severity !== a.severity) return b.severity - a.severity;
    return CONFIDENCE_RANK[b.confidence] - CONFIDENCE_RANK[a.confidence];
  });
}

function analyzeAnswers() {
  const signals = [];
  const costItems = answers.costs_deducted || [];
  const capacity = answers.capacity_blockers || [];
  const hasOwnedSite = !sellsOnlyOnMarketplace(answers);
  const lowConversion = ["under_1", "one_two"].includes(answers.site_conversion);
  const unknownConversion = answers.site_conversion === "unknown";
  const acquisitionWeak = ["few_more_orders", "profit_degrades_fast", "never_tested"].includes(answers.acquisition_profitability);
  const acquisitionMarginRisk = ["orders_up_less_profit", "profit_degrades_fast", "orders_up_unknown_profit"].includes(answers.acquisition_profitability);
  const costsIncomplete = costItems.includes("no_calculation") || costItems.includes("unknown") || costItems.length < 4;
  const cashTense = ["regular_tension", "slows_projects", "financing_needed"].includes(answers.cash_growth) || capacity.includes("treasury");
  const opsTense = capacity.some((item) => ["stock", "prep_shipping", "delivery_delays", "support", "returns", "team", "tools_process"].includes(item));
  const founderDependent = ["most_stops", "big_difficulties", "several_blocked"].includes(answers.founder_dependency);
  const highChannelConcentration = ["60_80", "over_80"].includes(answers.channel_concentration);
  const durableProduct = ["two_three", "durable"].includes(answers.repurchase_cycle);
  const repeatLow = ["none", "small"].includes(answers.repeat_rate);
  const repeatUnknown = answers.repeat_rate === "unknown";
  const retentionActions = answers.retention_actions || [];

  if (hasOwnedSite && lowConversion && acquisitionWeak) {
    addSignal(signals, {
      priority: "conversion",
      severity: 5,
      confidence: "confirmed",
      title: "Conversion avant acquisition",
      summary: "Votre principal frein semble aujourd'hui être la transformation des visiteurs en commandes, plus qu'un manque immédiat de trafic.",
      detail: "Vos réponses indiquent à la fois un taux de commande faible sur votre propre site et des efforts d'acquisition qui ne créent pas assez de commandes supplémentaires. Ajouter du trafic maintenant risquerait surtout d'amplifier une fuite déjà présente.",
      evidence: [
        `Conversion indiquée : ${optionLabel("site_conversion", answers.site_conversion)} commande(s) pour 100 visiteurs sur votre propre site.`,
        `Acquisition : ${optionLabel("acquisition_profitability", answers.acquisition_profitability)}.`,
      ],
      actions: [
        "Identifier si le blocage vient de la compréhension de l'offre, du panier, du paiement ou de la confiance avant d'augmenter les budgets.",
        "Relier chaque action de conversion à la marge laissée par les commandes, pas seulement au taux de transformation.",
      ],
      missing: selectedLabels("site_abandon").length ? [] : ["Le point exact du parcours où les visiteurs se bloquent reste à préciser."],
    });
  }

  if (hasOwnedSite && (lowConversion || unknownConversion || ["before_cart", "after_cart", "all_steps"].includes(answers.site_abandon))) {
    addSignal(signals, {
      priority: "conversion",
      severity: lowConversion ? 4 : 3,
      confidence: lowConversion ? "probable" : "verify",
      title: "Conversion du site",
      summary: "Votre site mérite d'être lu avant de supposer que le problème vient seulement du trafic.",
      detail: PRIORITIES.conversion.description,
      evidence: [
        answers.site_conversion ? `Taux de commande déclaré : ${optionLabel("site_conversion", answers.site_conversion)} pour 100 visiteurs de votre propre site.` : "",
        answers.site_abandon ? `Blocage perçu : ${optionLabel("site_abandon", answers.site_abandon)}.` : "",
      ],
      actions: [
        "Regarder le parcours avec les données de votre propre site, puis prioriser un test court sur l'étape la plus fragile.",
      ],
      missing: unknownConversion ? ["Le taux de commande du site n'est pas encore connu avec fiabilité."] : [],
    });
  }

  if (costsIncomplete && acquisitionMarginRisk) {
    addSignal(signals, {
      priority: "margin",
      severity: 5,
      confidence: "confirmed",
      title: "Marge avant trafic",
      summary: "Votre principal frein semble aujourd'hui être la marge réelle, plus qu'un manque de chiffre d'affaires.",
      detail: "Vos réponses suggèrent que les commandes peuvent augmenter sans que leur contribution au profit soit suffisamment lisible. Accélérer l'acquisition sans lecture fiable des coûts peut créer plus de volume, mais pas forcément plus de résultat.",
      evidence: [
        `Coûts suivis : ${selectedLabels("costs_deducted").join(", ")}.`,
        `Acquisition : ${optionLabel("acquisition_profitability", answers.acquisition_profitability)}.`,
      ],
      actions: [
        "Reconstituer la contribution d'une commande type par canal avant d'augmenter les budgets.",
        "Séparer les produits ou canaux qui vendent beaucoup de ceux qui laissent vraiment de la marge.",
      ],
      missing: ["La contribution réelle après coûts variables mérite d'être confirmée sur vos données."],
    });
  }

  if (costsIncomplete || ["feeling", "competitors", "unknown"].includes(answers.shipping_policy)) {
    addSignal(signals, {
      priority: costsIncomplete ? "measurement" : "margin",
      severity: costsIncomplete ? 4 : 2,
      confidence: costsIncomplete ? "probable" : "verify",
      title: "Rentabilité à mesurer plus finement",
      summary: "La priorité est probablement de rendre la rentabilité plus lisible avant de décider quel levier accélérer.",
      detail: PRIORITIES.measurement.description,
      evidence: [
        costItems.length ? `Coûts pris en compte : ${selectedLabels("costs_deducted").join(", ")}.` : "",
        answers.shipping_policy ? `Livraison : ${optionLabel("shipping_policy", answers.shipping_policy)}.` : "",
      ],
      actions: [
        "Lister les coûts réellement variables par commande et par canal.",
        "Vérifier si les seuils de livraison soutiennent le panier moyen sans absorber la contribution.",
      ],
      missing: ["La marge après acquisition, livraison, commissions et retours doit être consolidée."],
    });
  }

  if (cashTense) {
    addSignal(signals, {
      priority: "cash",
      severity: ["financing_needed", "slows_projects"].includes(answers.cash_growth) ? 5 : 4,
      confidence: answers.cash_growth === "unknown" ? "verify" : "confirmed",
      title: "Cash comme plafond de croissance",
      summary: "Votre principal frein semble aujourd'hui être la trésorerie de croissance, plus qu'une absence de demande.",
      detail: "Vos réponses indiquent que la hausse des ventes peut créer une tension avant que l'argent ne rentre. Dans ce cas, scaler stock ou acquisition sans sécuriser le cash peut fragiliser l'activité.",
      evidence: [
        `Trésorerie quand les ventes augmentent : ${optionLabel("cash_growth", answers.cash_growth)}.`,
        capacity.includes("treasury") ? "La trésorerie fait partie des premiers points de tension si les commandes doublent." : "",
      ],
      actions: [
        "Identifier les décisions qui consomment du cash avant de produire du profit : stock, acquisition, délais d'encaissement, retours.",
        "Sécuriser le scénario de croissance avant d'engager des dépenses qui augmentent le besoin de financement.",
      ],
      missing: ["Le délai entre dépense, vente et encaissement reste à chiffrer précisément."],
    });
  }

  if (opsTense || founderDependent) {
    addSignal(signals, {
      priority: "operations",
      severity: opsTense && founderDependent ? 4 : 3,
      confidence: opsTense || founderDependent ? "probable" : "verify",
      title: "Capacité opérationnelle",
      summary: "Le frein peut venir de la capacité à absorber la croissance sans créer de dette opérationnelle.",
      detail: PRIORITIES.operations.description,
      evidence: [
        capacity.length ? `Points de tension si les commandes doublent : ${selectedLabels("capacity_blockers").join(", ")}.` : "",
        answers.founder_dependency ? `Absence d'une semaine : ${optionLabel("founder_dependency", answers.founder_dependency)}.` : "",
      ],
      actions: [
        "Clarifier les deux blocages qui limiteraient le plus vite la qualité de service ou la vitesse d'exécution.",
        "Documenter ou déléguer les décisions récurrentes avant d'augmenter le volume.",
      ],
      missing: [],
    });
  }

  if (highChannelConcentration) {
    addSignal(signals, {
      priority: "traffic",
      severity: answers.channel_concentration === "over_80" ? 4 : 3,
      confidence: answers.main_channel ? "probable" : "verify",
      title: "Dépendance à un canal",
      summary: "Votre croissance peut être fragilisée par le poids d'un canal principal.",
      detail: "Quand une part élevée des commandes dépend d'un seul canal, la priorité n'est pas toujours d'en ajouter plus. Il faut vérifier sa contribution réelle, son niveau de maîtrise et le risque si ses coûts ou règles changent.",
      evidence: [
        `Part du canal principal : ${optionLabel("channel_concentration", answers.channel_concentration)}.`,
        answers.main_channel ? `Canal principal : ${optionLabel("main_channel", answers.main_channel)}.` : "",
      ],
      actions: [
        "Lire le canal principal avec sa marge nette, pas uniquement son volume de commandes.",
        "Identifier un levier complémentaire avant que la dépendance ne devienne une contrainte.",
      ],
      missing: answers.main_channel ? [] : ["Le canal dominant doit être identifié pour qualifier le risque."],
    });
  }

  if (repeatLow && durableProduct) {
    addSignal(signals, {
      priority: "offer",
      severity: 3,
      confidence: "probable",
      title: "Valeur après premier achat",
      summary: "Le faible réachat n'est pas automatiquement une faiblesse dans votre modèle.",
      detail: "Votre produit semble naturellement peu fréquent. Le sujet n'est donc pas de forcer un réachat mensuel, mais d'explorer la valeur après la première commande : accessoires, complément, montée en gamme, recommandation ou panier moyen.",
      evidence: [
        `Cycle de rachat : ${optionLabel("repurchase_cycle", answers.repurchase_cycle)}.`,
        `Réachat observé : ${optionLabel("repeat_rate", answers.repeat_rate)}.`,
      ],
      actions: [
        "Chercher des offres complémentaires cohérentes avec le cycle réel du produit.",
        "Tester la valeur par commande plutôt qu'un objectif de réachat trop fréquent.",
      ],
      missing: ["La contribution des produits complémentaires ou bundles reste à vérifier."],
    });
  } else if ((repeatLow || repeatUnknown) && canNaturallyRepurchase(answers)) {
    addSignal(signals, {
      priority: "retention",
      severity: repeatLow ? 4 : 3,
      confidence: retentionActions.includes("nothing") || repeatLow ? "probable" : "verify",
      title: "Réachat et valeur client",
      summary: "Une partie du potentiel peut se trouver après le premier achat.",
      detail: PRIORITIES.retention.description,
      evidence: [
        `Cycle de rachat naturel : ${optionLabel("repurchase_cycle", answers.repurchase_cycle)}.`,
        answers.repeat_rate ? `Réachat estimé : ${optionLabel("repeat_rate", answers.repeat_rate)}.` : "",
        retentionActions.length ? `Actions de fidélisation : ${selectedLabels("retention_actions").join(", ")}.` : "",
      ],
      actions: [
        "Vérifier pourquoi les clients satisfaits ne reviennent pas plus naturellement.",
        "Prioriser un scénario simple de deuxième achat avant d'acheter toujours plus de nouveaux clients.",
      ],
      missing: repeatUnknown ? ["Le taux de réachat réel est à mesurer avant de conclure."] : [],
    });
  }

  if (["strong_down", "slight_down", "stable_not_worked", "stable_despite_tests"].includes(answers.aov_trend)) {
    addSignal(signals, {
      priority: "offer",
      severity: ["strong_down", "stable_despite_tests"].includes(answers.aov_trend) ? 3 : 2,
      confidence: "probable",
      title: "Panier moyen à relier à la marge",
      summary: "Le panier moyen mérite d'être relié à la contribution par commande.",
      detail: "Un panier stable n'est pas une preuve de bonne santé. S'il baisse ou résiste aux tests, l'enjeu est de comprendre l'offre, les seuils, les bundles et la valeur perçue en même temps que les coûts.",
      evidence: [`Évolution du panier moyen : ${optionLabel("aov_trend", answers.aov_trend)}.`],
      actions: [
        "Tester les offres qui augmentent la valeur par commande sans dégrader la contribution.",
        "Lire panier moyen et marge ensemble, pas séparément.",
      ],
      missing: costsIncomplete ? ["La marge par commande doit être connue pour interpréter le panier moyen."] : [],
    });
  }

  if (answers.acquisition_profitability === "orders_up_profit_stable" && ["three_five", "over_five"].includes(answers.site_conversion) && !costsIncomplete) {
    addSignal(signals, {
      priority: "offer",
      severity: 3,
      confidence: "probable",
      title: "Potentiel d'offre ou de prix",
      summary: "Votre modèle semble déjà transformer une partie du trafic. Le prochain levier n'est peut-être pas seulement la conversion.",
      detail: "Si la conversion est solide et que la contribution est vérifiée, la piste utile peut être de tester la valeur par commande, la structure d'offre ou la sensibilité prix.",
      evidence: [
        `Conversion site : ${optionLabel("site_conversion", answers.site_conversion)} pour 100 visiteurs.`,
        `Acquisition : ${optionLabel("acquisition_profitability", answers.acquisition_profitability)}.`,
      ],
      actions: [
        "Tester une évolution d'offre ou de prix sur un périmètre limité.",
        "Mesurer l'effet sur contribution, conversion et panier moyen ensemble.",
      ],
      missing: [],
    });
  }

  return mergeSignals(signals);
}

function classifyFreeText(text) {
  const value = text.toLowerCase();
  if (/(cash|trésorer|tresorer|financement|stock)/.test(value)) return "cash";
  if (/(marge|co[uû]t|cout|rentab|profit|commission|livraison|retour)/.test(value)) return "margin";
  if (/(trafic|publicit|acquisition|meta|google|ads|client)/.test(value)) return "traffic";
  if (/(conversion|panier|paiement|tunnel|site)/.test(value)) return "conversion";
  if (/(fid[eé]lis|rachat|repeat|client existant)/.test(value)) return "retention";
  if (/(process|[eé]quipe|organisation|sav|op[eé]ration)/.test(value)) return "operations";
  return "";
}

function showResult() {
  const signals = analyzeAnswers();
  const fallback = {
    priority: "measurement",
    severity: 2,
    confidence: "verify",
    title: "Clarifier les données clés",
    summary: "Vos réponses ne font pas ressortir un frein unique suffisamment net.",
    detail: "La bonne prochaine étape est de vérifier les données qui relient acquisition, commandes, marge, cash et capacité opérationnelle avant de décider où accélérer.",
    evidence: ["Plusieurs réponses restent neutres ou insuffisantes pour conclure avec confiance."],
    actions: ["Rassembler les données de marge, acquisition, panier, réachat et trésorerie sur une même période."],
    missing: ["Les données réelles permettront de transformer cette hypothèse en priorité confirmée."],
  };
  const primary = signals[0] || fallback;
  const secondaries = signals.slice(1, 3);
  const priorityInfo = PRIORITIES[primary.priority] || PRIORITIES.measurement;
  const freeText = (answers.growth_blocker || "").trim();
  const freeTextPriority = freeText ? classifyFreeText(freeText) : "";
  const missing = [...(primary.missing || [])];

  if (freeText && freeTextPriority && freeTextPriority !== primary.priority) {
    const declared = PRIORITIES[freeTextPriority]?.label || "un autre sujet";
    missing.push(`Votre frein exprimé pointe vers ${declared}, tandis que vos réponses convergent plutôt vers ${priorityInfo.label}. Cet écart mérite d'être vérifié.`);
  }

  confidenceNode.textContent = CONFIDENCE_LABELS[primary.confidence] || CONFIDENCE_LABELS.probable;
  confidenceNode.className = `result-kicker is-${primary.confidence}`;
  resultTitle.textContent = primary.summary || `Votre priorité semble être ${priorityInfo.label}.`;
  resultCopy.textContent = `Priorité : ${priorityInfo.label}. À ce stade, ce diagnostic est à lire comme une direction de travail, pas comme une vérité chiffrée.`;
  primaryLeverNode.textContent = primary.title || priorityInfo.label;
  primaryDetailNode.textContent = primary.detail || priorityInfo.description;

  const evidence = [...(primary.evidence || [])];
  if (freeText) {
    evidence.push(`Votre frein déclaré : "${freeText}".`);
  }

  renderList(evidenceNode, uniqueList(evidence).slice(0, 5), "Les réponses ne convergent pas encore assez pour isoler un signal principal.");
  renderList(missingNode, uniqueList(missing).slice(0, 4), "Rien de critique à ajouter dans cette première lecture, mais les données réelles restent nécessaires.");
  renderList(actionsNode, uniqueList(primary.actions || []).slice(0, 4), "Vérifier cette hypothèse sur vos données réelles avant de lancer un chantier.");

  secondaryLeversNode.innerHTML = "";
  secondaryWrap.hidden = !secondaries.length;
  secondaries.forEach((signal) => {
    const article = document.createElement("article");
    const label = document.createElement("span");
    const title = document.createElement("strong");
    const copy = document.createElement("p");
    label.textContent = CONFIDENCE_LABELS[signal.confidence] || "Signal";
    title.textContent = signal.title || PRIORITIES[signal.priority]?.label || "Sujet à surveiller";
    copy.textContent = signal.summary || PRIORITIES[signal.priority]?.description || "";
    article.append(label, title, copy);
    secondaryLeversNode.appendChild(article);
  });

  quiz.hidden = true;
  result.hidden = false;
  window.scrollTo({
    top: Math.max(result.offsetTop - 150, 0),
    behavior: "smooth",
  });
  result.focus?.({ preventScroll: true });
}

function restart() {
  answers = {};
  currentQuestionId = QUESTIONS[0].id;
  result.hidden = true;
  quiz.hidden = false;
  renderQuestion();
}

if (
  quiz &&
  result &&
  questionNode &&
  helperNode &&
  answersNode &&
  countNode &&
  progressNode &&
  confidenceNode &&
  resultTitle &&
  resultCopy &&
  primaryLeverNode &&
  primaryDetailNode &&
  evidenceNode &&
  missingNode &&
  actionsNode &&
  secondaryWrap &&
  secondaryLeversNode
) {
  restartButton?.addEventListener("click", restart);
  renderQuestion();
}
