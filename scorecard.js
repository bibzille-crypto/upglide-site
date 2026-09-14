// ─── QUESTIONS ────────────────────────────────────────────────────────────────

const QUESTIONS = [
  {
    id: 'context_revenue',
    type: 'single',
    category: 'Contexte',
    label: 'Votre chiffre d\'affaires annuel',
    options: [
      { label: 'Moins de 300 k€', val: 'lt300k' },
      { label: '300 k€ à 750 k€', val: '300k_750k' },
      { label: '750 k€ à 1,5 M€', val: '750k_1500k' },
      { label: '1,5 M€ à 5 M€', val: '1500k_5m' },
      { label: 'Plus de 5 M€', val: 'gt5m' },
      { label: 'Je préfère ne pas répondre', val: 'no_answer' },
    ],
  },
  {
    id: 'context_sector',
    type: 'single',
    category: 'Contexte',
    label: 'Votre secteur d\'activité',
    options: [
      { label: 'Cosmétique / beauté', val: 'beauty' },
      { label: 'Mode / accessoires', val: 'fashion' },
      { label: 'Maison / décoration', val: 'home' },
      { label: 'Alimentation / boissons', val: 'food' },
      { label: 'Santé / bien-être', val: 'health' },
      { label: 'Électronique', val: 'electronics' },
      { label: 'Loisirs', val: 'leisure' },
      { label: 'Autre', val: 'other' },
    ],
  },
  {
    id: 'q1',
    type: 'single',
    category: 'Fréquence',
    label: 'Votre produit principal, un client a besoin de le racheter :',
    options: [
      { label: 'Plusieurs fois par an', val: 'frequent' },
      { label: 'Environ une fois par an', val: 'annual' },
      { label: 'Tous les 2 à 3 ans', val: 'rare' },
      { label: 'C\'est plutôt un achat durable', val: 'durable' },
      { label: 'Cela dépend beaucoup des produits / la gamme est large', val: 'mixed' },
      { label: 'Je ne sais pas', val: 'unknown' },
    ],
  },
  {
    id: 'q2a',
    type: 'multiple',
    category: 'Sources',
    label: 'D\'où viennent vos commandes aujourd\'hui ?',
    helper: 'Plusieurs réponses possibles',
    options: [
      { label: 'Bouche-à-oreille / recommandations', val: 'wom' },
      { label: 'Recherches Google', val: 'google' },
      { label: 'Réseaux sociaux', val: 'social' },
      { label: 'Publicités Google / Meta', val: 'paid' },
      { label: 'Marketplace', val: 'marketplace' },
      { label: 'Email / SMS', val: 'email' },
      { label: 'Influence / créateurs de contenu', val: 'influence' },
      { label: 'Revendeurs / partenaires', val: 'reseller' },
      { label: 'Autre', val: 'other' },
    ],
    continueBtnLabel: 'Continuer',
  },
  {
    id: 'q2b',
    type: 'single',
    category: 'Concentration',
    label: 'Votre canal principal représente quelle part de vos commandes ?',
    options: [
      { label: 'Moins de 40 %', val: 'lt40' },
      { label: 'Entre 40 et 60 %', val: '40_60' },
      { label: 'Entre 60 et 80 %', val: '60_80' },
      { label: 'Plus de 80 %', val: 'gt80' },
      { label: 'Je ne sais pas', val: 'unknown' },
    ],
  },
  {
    id: 'q2c',
    type: 'single',
    category: 'Canal principal',
    label: 'Quel est votre principal canal de vente ?',
    condition: (answers) => ['60_80', 'gt80'].includes(answers.q2b),
    options: [
      { label: 'Bouche-à-oreille / recommandations', val: 'wom' },
      { label: 'Recherches Google', val: 'google' },
      { label: 'Réseaux sociaux', val: 'social' },
      { label: 'Publicités Google / Meta', val: 'paid' },
      { label: 'Marketplace', val: 'marketplace' },
      { label: 'Email / SMS', val: 'email' },
      { label: 'Influence / créateurs de contenu', val: 'influence' },
      { label: 'Revendeurs / partenaires', val: 'reseller' },
    ],
  },
  {
    id: 'q3',
    type: 'single',
    category: 'Acquisition',
    label: 'Quand vous augmentez vos efforts d\'acquisition, que constatez-vous sur les commandes et leur rentabilité ?',
    options: [
      { label: 'Les commandes augmentent et la rentabilité reste stable', val: 'scalable' },
      { label: 'Les commandes augmentent mais sont un peu moins rentables', val: 'slight_drop' },
      { label: 'La rentabilité se dégrade rapidement', val: 'fast_drop' },
      { label: 'Les commandes augmentent mais nous ne savons pas si elles sont rentables', val: 'unknown_margin' },
      { label: 'Plus d\'efforts mais peu de commandes supplémentaires', val: 'low_return' },
      { label: 'Nous n\'avons jamais vraiment testé', val: 'never_tested' },
      { label: 'Je ne sais pas', val: 'unknown' },
    ],
  },
  {
    id: 'q4',
    type: 'single',
    category: 'Conversion',
    label: 'Sur 100 visiteurs de votre site e-commerce, environ combien passent commande ?',
    condition: (answers) => {
      const q2a = answers.q2a || [];
      if (q2a.length === 1 && q2a[0] === 'marketplace') return false;
      return true;
    },
    options: [
      { label: 'Moins de 1', val: 'lt1' },
      { label: 'Entre 1 et 2', val: '1_2' },
      { label: 'Entre 2 et 3', val: '2_3' },
      { label: 'Entre 3 et 5', val: '3_5' },
      { label: 'Plus de 5', val: 'gt5' },
      { label: 'Je ne sais pas', val: 'unknown' },
    ],
  },
  {
    id: 'q5',
    type: 'single',
    category: 'Abandon',
    label: 'Sur votre site e-commerce, à quelle étape perdez-vous le plus de visiteurs avant l\'achat ?',
    condition: (answers) => {
      const q2a = answers.q2a || [];
      if (q2a.length === 1 && q2a[0] === 'marketplace') return false;
      return true;
    },
    options: [
      { label: 'Avant qu\'ils ajoutent un produit au panier', val: 'before_cart' },
      { label: 'Après l\'ajout au panier', val: 'after_cart' },
      { label: 'Au moment du paiement', val: 'payment' },
      { label: 'Un peu à toutes les étapes', val: 'everywhere' },
      { label: 'Je ne sais pas', val: 'unknown' },
    ],
  },
  {
    id: 'q6',
    type: 'multiple',
    category: 'Rentabilité commande',
    label: 'Quand vous calculez ce que vous rapporte réellement une commande, quels coûts déduisez-vous ?',
    options: [
      { label: 'Coût du produit / fabrication', val: 'cogs' },
      { label: 'Frais de paiement', val: 'payment_fees' },
      { label: 'Commissions marketplace', val: 'marketplace_fees' },
      { label: 'Coût d\'acquisition / publicité', val: 'acq_cost' },
      { label: 'Préparation / emballage', val: 'packaging' },
      { label: 'Livraison réellement supportée', val: 'delivery' },
      { label: 'Retours / remboursements / casse', val: 'returns' },
      { label: 'Autres coûts variables', val: 'other_variable' },
      { label: 'Nous ne faisons pas réellement ce calcul', val: 'no_calc' },
      { label: 'Je ne sais pas', val: 'unknown' },
    ],
    continueBtnLabel: 'Continuer',
  },
  {
    id: 'q7',
    type: 'single',
    category: 'Livraison',
    label: 'Comment avez-vous choisi vos frais de livraison ou le montant à partir duquel la livraison est offerte ?',
    options: [
      { label: 'Au feeling', val: 'feeling' },
      { label: 'En regardant ce que font les concurrents', val: 'competitors' },
      { label: 'Pour couvrir au mieux nos frais de livraison', val: 'cost_cover' },
      { label: 'Pour encourager les clients à commander davantage', val: 'basket_lever' },
      { label: 'Je ne sais pas', val: 'unknown' },
    ],
  },
  {
    id: 'q8',
    type: 'single',
    category: 'Panier moyen',
    label: 'Sur les 12 derniers mois, votre panier moyen a-t-il :',
    options: [
      { label: 'Nettement baissé', val: 'dropped_hard' },
      { label: 'Légèrement baissé', val: 'dropped_slight' },
      { label: 'Stagné et nous n\'avons pas vraiment travaillé ce levier', val: 'stable_untested' },
      { label: 'Stagné malgré plusieurs tests / optimisations', val: 'stable_tested' },
      { label: 'Légèrement augmenté', val: 'grew_slight' },
      { label: 'Nettement augmenté', val: 'grew_hard' },
      { label: 'Je ne sais pas', val: 'unknown' },
    ],
  },
  {
    id: 'q9',
    type: 'single',
    category: 'Réachat',
    label: 'Sur 10 clients ayant déjà acheté chez vous, combien reviennent acheter au moins une fois ?',
    options: [
      { label: 'Aucun ou presque aucun', val: 'none' },
      { label: 'Une petite partie', val: 'few' },
      { label: 'Environ la moitié', val: 'half' },
      { label: 'Une majorité', val: 'majority' },
      { label: 'Presque tous', val: 'almost_all' },
      { label: 'Je ne sais pas', val: 'unknown' },
    ],
  },
  {
    id: 'q10',
    type: 'multiple',
    category: 'Fidélisation',
    label: 'Qu\'avez-vous mis en place pour donner envie à vos clients de revenir ?',
    condition: (answers) => {
      const q1 = answers.q1;
      const q9 = answers.q9;
      const q1Match = ['frequent', 'annual', 'mixed'].includes(q1);
      const q9Match = ['few', 'half', 'majority', 'almost_all'].includes(q9);
      return q1Match || q9Match;
    },
    options: [
      { label: 'Rien de particulier', val: 'nothing' },
      { label: 'Emails / SMS', val: 'email_sms' },
      { label: 'Promotions ou offres réservées aux anciens clients', val: 'promo' },
      { label: 'Programme de fidélité', val: 'loyalty' },
      { label: 'Abonnement ou réapprovisionnement automatique', val: 'subscription' },
      { label: 'Recommandations de produits complémentaires', val: 'cross_sell' },
      { label: 'Plusieurs de ces actions', val: 'multiple' },
      { label: 'Autre', val: 'other' },
    ],
    continueBtnLabel: 'Continuer',
  },
  {
    id: 'q11',
    type: 'multiple',
    maxSelect: 2,
    category: 'Capacité à scaler',
    label: 'Si les commandes doublaient demain, quels sont les 2 points qui risqueraient le plus de ne pas suivre ?',
    options: [
      { label: 'Stock / approvisionnement', val: 'stock' },
      { label: 'Préparation / expédition', val: 'shipping' },
      { label: 'Délais de livraison', val: 'delivery_time' },
      { label: 'SAV / service client', val: 'cs' },
      { label: 'Retours / remboursements', val: 'returns' },
      { label: 'Équipe', val: 'team' },
      { label: 'Outils / process', val: 'tools' },
      { label: 'Trésorerie', val: 'cash' },
      { label: 'Rien de majeur', val: 'nothing' },
      { label: 'Je ne sais pas', val: 'unknown' },
    ],
    continueBtnLabel: 'Continuer',
  },
  {
    id: 'q12',
    type: 'single',
    category: 'Dépendance dirigeant',
    label: 'Si vous vous absentez une semaine, les commandes et le service client continuent-ils normalement ?',
    options: [
      { label: 'Une grande partie s\'arrête', val: 'stops' },
      { label: 'L\'activité continue mais avec de grosses difficultés', val: 'hard' },
      { label: 'Plusieurs choses restent bloquées', val: 'partial' },
      { label: 'L\'activité fonctionne presque normalement', val: 'mostly_ok' },
      { label: 'Tout fonctionne normalement', val: 'ok' },
      { label: 'Je suis déjà peu impliqué(e) dans l\'opérationnel', val: 'autonomous' },
    ],
  },
  {
    id: 'q13',
    type: 'single',
    category: 'Trésorerie',
    label: 'Quand vos ventes augmentent, que se passe-t-il généralement côté trésorerie ?',
    options: [
      { label: 'La trésorerie s\'améliore et nous pouvons réinvestir sans difficulté', val: 'healthy' },
      { label: 'Nous devons avancer davantage d\'argent, mais cela reste facilement absorbable', val: 'manageable' },
      { label: 'La croissance crée régulièrement une tension de trésorerie avant que l\'argent revienne', val: 'tension' },
      { label: 'Nous devons parfois ralentir les achats de stock, l\'acquisition ou certains projets par manque de trésorerie', val: 'slowdown' },
      { label: 'Nous avons régulièrement besoin d\'un découvert ou d\'un financement court terme pour accompagner l\'activité', val: 'overdraft' },
      { label: 'Je ne sais pas réellement', val: 'unknown' },
    ],
  },
  {
    id: 'free_text',
    type: 'textarea',
    category: 'Question libre',
    label: 'Qu\'est-ce qui vous freine le plus aujourd\'hui dans votre croissance ?',
    helper: 'Répondez librement, en quelques mots. Votre réponse est prise en compte dans le diagnostic.',
    continueBtnLabel: 'Obtenir mon diagnostic',
  },
];

// ─── STATE ────────────────────────────────────────────────────────────────────

let currentIndex = 0;
let answers = {};

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function isQuestionActive(q, ans) {
  if (!q.condition) return true;
  return q.condition(ans);
}

function getActiveQuestions(ans) {
  return QUESTIONS.filter((q) => isQuestionActive(q, ans));
}

function intersects(arr, vals) {
  if (!Array.isArray(arr)) return false;
  return arr.some((v) => vals.includes(v));
}

// ─── SIGNALS ─────────────────────────────────────────────────────────────────

function generateSignals(ans) {
  const q3 = ans.q3;
  const q4 = ans.q4;
  const q5 = ans.q5;
  const q6 = ans.q6 || [];
  const q7 = ans.q7;
  const q8 = ans.q8;
  const q9 = ans.q9;
  const q1 = ans.q1;
  const q11 = ans.q11 || [];
  const q12 = ans.q12;
  const q13 = ans.q13;

  const margin_unmeasured =
    q6.includes('no_calc') || q6.includes('unknown') || q6.length === 0;

  const conversion_weak = ['lt1', '1_2'].includes(q4);
  const conversion_medium = q4 === '2_3';
  const conversion_strong = ['3_5', 'gt5'].includes(q4);
  const conversion_unknown = q4 === 'unknown' || q4 == null;

  const acquisition_scalable = q3 === 'scalable';
  const acquisition_dropping = ['slight_drop', 'fast_drop'].includes(q3);
  const acquisition_low_return = q3 === 'low_return';
  const acquisition_unknown = ['unknown_margin', 'never_tested', 'unknown'].includes(q3);

  const cash_tension = ['tension', 'slowdown', 'overdraft'].includes(q13);
  const cash_healthy = ['healthy', 'manageable'].includes(q13);

  const OPS_VALS = ['stock', 'shipping', 'delivery_time', 'cs', 'returns', 'team', 'tools', 'cash'];
  const ops_bottleneck = intersects(q11, OPS_VALS);
  const ops_cash_bottle = q11.includes('cash');
  const founder_dependent = ['stops', 'hard'].includes(q12);

  const retention_potential = ['frequent', 'annual', 'mixed'].includes(q1);
  const retention_low = ['none', 'few'].includes(q9);
  const retention_opportunity = retention_potential && retention_low;
  const retention_active = ['half', 'majority', 'almost_all'].includes(q9);

  return {
    margin_unmeasured,
    conversion_weak,
    conversion_medium,
    conversion_strong,
    conversion_unknown,
    acquisition_scalable,
    acquisition_dropping,
    acquisition_low_return,
    acquisition_unknown,
    cash_tension,
    cash_healthy,
    ops_bottleneck,
    ops_cash_bottle,
    founder_dependent,
    retention_potential,
    retention_low,
    retention_opportunity,
    retention_active,
    q4,
    q5,
    q7,
    q8,
    q9,
    q1,
    q11,
    q12,
    q13,
  };
}

// ─── DIAGNOSIS ────────────────────────────────────────────────────────────────

function generateDiagnosis(ans, sig) {
  let priority = 'MARGE';
  let confidence = 'PROBABLE';
  let evidence = [];
  let leverTitle = '';
  let diagnosisText = '';
  let meaningText = '';
  let priorityText = '';

  // PRIORITY 1 — CONVERSION
  if (sig.conversion_weak) {
    priority = 'CONVERSION';
    evidence = ['Votre taux de conversion déclaré est faible'];
    if (sig.acquisition_low_return) {
      evidence.push('Vos efforts d\'acquisition supplémentaires génèrent peu de commandes');
      confidence = 'CONFIRMÉ';
    } else if (sig.q5 === 'before_cart') {
      evidence.push('Vos visiteurs quittent le site avant d\'ajouter un produit au panier');
      confidence = 'CONFIRMÉ';
    } else {
      confidence = 'PROBABLE';
    }

    leverTitle = 'Convertir mieux avant d\'acquérir davantage';
    diagnosisText =
      'Votre diagnostic fait ressortir un problème de rentabilisation du trafic existant avant un problème de volume.' +
      (sig.acquisition_low_return
        ? ' Vous indiquez que vos efforts d\'acquisition supplémentaires génèrent peu de commandes supplémentaires, ce qui confirme que la contrainte est en amont de l\'acquisition.'
        : '') +
      ' Ces signaux convergent : acheter davantage de trafic maintenant risque surtout d\'amplifier le problème actuel.';
    meaningText =
      'Tant que davantage de visiteurs quittent le site avant d\'acheter, augmenter les budgets d\'acquisition risque surtout d\'acheter plus de visiteurs qui ne convertissent pas. La priorité est de comprendre pourquoi les visiteurs n\'avancent pas jusqu\'à la commande.';

    let priorityAction = 'Analyser à quelle étape vous perdez le plus de visiteurs';
    if (sig.q5 === 'before_cart') {
      priorityAction += ' — vos visiteurs partent avant même d\'ajouter un produit, travaillez les pages produits et la proposition de valeur';
    } else if (sig.q5 === 'after_cart') {
      priorityAction += ' — vos visiteurs abandonnent après l\'ajout au panier, travaillez les relances et la page de récapitulatif';
    } else if (sig.q5 === 'payment') {
      priorityAction += ' — vos visiteurs abandonnent au moment du paiement, travaillez la friction checkout et les options de paiement';
    } else if (sig.q5 === 'everywhere') {
      priorityAction += ' — les pertes se répartissent sur toutes les étapes, priorisez la page produit puis le checkout';
    }
    priorityText = priorityAction + ', améliorer l\'offre, la page produit ou la friction checkout, puis réévaluer l\'acquisition.';

  // PRIORITY 2 — MARGE (fall back)
  } else if (sig.margin_unmeasured && (sig.conversion_medium || sig.conversion_unknown || sig.conversion_strong)) {
    priority = 'MARGE';
    evidence = ['La contribution réelle par commande n\'est pas encore mesurée précisément'];
    if (sig.acquisition_dropping) {
      evidence.push('L\'acquisition devient moins rentable à mesure que vous augmentez les budgets');
    }
    if (['feeling', 'competitors'].includes(sig.q7)) {
      evidence.push('La politique de livraison n\'est pas fondée sur votre économie réelle');
    }
    confidence = 'À_VÉRIFIER';

    leverTitle = 'Fiabiliser la rentabilité par commande avant d\'accélérer';
    diagnosisText =
      'Votre site semble savoir transformer les visiteurs en commandes, mais vos réponses ne permettent pas de confirmer que ces commandes créent suffisamment de profit. La conversion n\'est donc pas le signal prioritaire ; le sujet est d\'abord de fiabiliser la contribution par commande et d\'identifier quels coûts absorbent la marge.' +
      (sig.acquisition_dropping
        ? ' Augmenter le trafic avant cette étape pourrait faire progresser le chiffre d\'affaires sans améliorer le résultat.'
        : '');
    meaningText =
      'Sans lecture fiable de ce que rapporte réellement une commande — après déduction de tous les coûts variables — il est difficile de savoir quel levier travailler en premier, ni si une action d\'acquisition ou de panier crée vraiment du profit.';
    priorityText =
      'Calculer la contribution réelle par commande en déduisant tous les coûts variables, identifier les postes qui absorbent le plus, puis prioriser acquisition, panier ou marge selon ce que les données révèlent.';

  // PRIORITY 3 — ACQUISITION
  } else if (sig.conversion_strong || sig.conversion_medium) {
    if (!sig.margin_unmeasured && sig.acquisition_scalable) {
      priority = 'ACQUISITION';
      evidence = [
        'Votre conversion est correcte',
        'Vos principaux coûts variables sont suivis',
        'L\'acquisition semble scalable',
      ];
      confidence = 'PROBABLE';

      leverTitle = 'L\'acquisition comme levier de croissance';
      diagnosisText =
        'Votre conversion ne montre pas de faiblesse évidente, vos coûts principaux sont suivis et l\'acquisition semble avoir une capacité à scaler. Ce sont de bons signaux pour envisager l\'acquisition comme levier de croissance — à condition de surveiller la rentabilité marginale à mesure que vous augmentez les budgets.';
      meaningText =
        'Quand conversion et économie de la commande sont saines, augmenter le trafic peut produire davantage de profit. Mais la rentabilité de l\'acquisition doit rester suivie commande par commande, pas seulement en ROAS global.';
      priorityText =
        'Identifier le canal d\'acquisition le plus profitable, tester l\'augmentation progressive, et surveiller que la rentabilité marginale ne se dégrade pas avec le volume.';
    } else if (sig.margin_unmeasured) {
      // fall back to MARGE
      priority = 'MARGE';
      evidence = ['La contribution réelle par commande n\'est pas encore mesurée précisément'];
      if (sig.acquisition_dropping) {
        evidence.push('L\'acquisition devient moins rentable à mesure que vous augmentez les budgets');
      }
      if (['feeling', 'competitors'].includes(sig.q7)) {
        evidence.push('La politique de livraison n\'est pas fondée sur votre économie réelle');
      }
      confidence = 'À_VÉRIFIER';

      leverTitle = 'Fiabiliser la rentabilité par commande avant d\'accélérer';
      diagnosisText =
        'Votre site semble savoir transformer les visiteurs en commandes, mais vos réponses ne permettent pas de confirmer que ces commandes créent suffisamment de profit. La conversion n\'est donc pas le signal prioritaire ; le sujet est d\'abord de fiabiliser la contribution par commande et d\'identifier quels coûts absorbent la marge.' +
        (sig.acquisition_dropping
          ? ' Augmenter le trafic avant cette étape pourrait faire progresser le chiffre d\'affaires sans améliorer le résultat.'
          : '');
      meaningText =
        'Sans lecture fiable de ce que rapporte réellement une commande — après déduction de tous les coûts variables — il est difficile de savoir quel levier travailler en premier, ni si une action d\'acquisition ou de panier crée vraiment du profit.';
      priorityText =
        'Calculer la contribution réelle par commande en déduisant tous les coûts variables, identifier les postes qui absorbent le plus, puis prioriser acquisition, panier ou marge selon ce que les données révèlent.';
    } else {
      priority = 'MARGE';
      evidence = ['Votre conversion ne montre pas de signal fort de faiblesse'];
      if (sig.acquisition_dropping) {
        evidence.push('L\'acquisition devient moins rentable');
      }
      confidence = 'PROBABLE';

      leverTitle = 'Fiabiliser la rentabilité par commande avant d\'accélérer';
      diagnosisText =
        'Votre site semble savoir transformer les visiteurs en commandes, mais vos réponses ne permettent pas de confirmer que ces commandes créent suffisamment de profit. La conversion n\'est donc pas le signal prioritaire ; le sujet est d\'abord de fiabiliser la contribution par commande et d\'identifier quels coûts absorbent la marge.' +
        (sig.acquisition_dropping
          ? ' Augmenter le trafic avant cette étape pourrait faire progresser le chiffre d\'affaires sans améliorer le résultat.'
          : '');
      meaningText =
        'Sans lecture fiable de ce que rapporte réellement une commande — après déduction de tous les coûts variables — il est difficile de savoir quel levier travailler en premier, ni si une action d\'acquisition ou de panier crée vraiment du profit.';
      priorityText =
        'Calculer la contribution réelle par commande en déduisant tous les coûts variables, identifier les postes qui absorbent le plus, puis prioriser acquisition, panier ou marge selon ce que les données révèlent.';
    }

  // DEFAULT
  } else {
    priority = 'MARGE';
    confidence = 'PROBABLE';
    evidence = ['Plusieurs signaux méritent d\'être vérifiés avant de prioriser un levier de croissance'];

    leverTitle = 'Fiabiliser la rentabilité par commande avant d\'accélérer';
    diagnosisText =
      'Votre site semble savoir transformer les visiteurs en commandes, mais vos réponses ne permettent pas de confirmer que ces commandes créent suffisamment de profit. La conversion n\'est donc pas le signal prioritaire ; le sujet est d\'abord de fiabiliser la contribution par commande et d\'identifier quels coûts absorbent la marge.';
    meaningText =
      'Sans lecture fiable de ce que rapporte réellement une commande — après déduction de tous les coûts variables — il est difficile de savoir quel levier travailler en premier, ni si une action d\'acquisition ou de panier crée vraiment du profit.';
    priorityText =
      'Calculer la contribution réelle par commande en déduisant tous les coûts variables, identifier les postes qui absorbent le plus, puis prioriser acquisition, panier ou marge selon ce que les données révèlent.';
  }

  // ─── Cash / Ops block ───────────────────────────────────────────────────────
  const cash_ops_block = sig.cash_tension && (sig.ops_bottleneck || sig.ops_cash_bottle);
  const simple_cash_block = sig.cash_tension && !sig.ops_bottleneck;
  const simple_ops_block = sig.ops_bottleneck && !sig.cash_tension;

  let cashOpsText = '';
  if (cash_ops_block) {
    cashOpsText =
      'Votre croissance crée une tension de trésorerie et plusieurs points opérationnels risquent de ne pas suivre si les commandes augmentent rapidement. Sécuriser ces deux dimensions est une condition préalable à toute accélération.';
  } else if (simple_cash_block) {
    cashOpsText =
      'La croissance crée régulièrement une tension de trésorerie. Avant de scaler, il est utile de sécuriser le financement du besoin en fonds de roulement.';
  } else if (simple_ops_block) {
    cashOpsText =
      'Des goulots d\'étranglement opérationnels ont été identifiés. Si les commandes augmentent rapidement, ces points risquent de limiter la capacité à tenir les délais et la qualité de service.';
  }

  const showCashOpsBlock = cash_ops_block || simple_cash_block || simple_ops_block;

  // ─── Secondary signal ───────────────────────────────────────────────────────
  let secondary = null;
  let secondaryText = '';

  if (sig.retention_opportunity && priority !== 'CONVERSION') {
    secondary = 'FIDÉLISATION';
    secondaryText =
      'Votre produit a un potentiel de répétition, mais peu de clients reviennent. La fidélisation peut être un levier complémentaire.';
  } else if (sig.q8 === 'stable_untested' && !sig.margin_unmeasured && priority !== 'MARGE') {
    secondary = 'PANIER_MOYEN';
    secondaryText =
      'Votre panier moyen n\'a jamais été vraiment travaillé. C\'est un levier potentiel à explorer après le levier principal.';
  }

  return {
    priority,
    confidence,
    evidence,
    leverTitle,
    diagnosisText,
    meaningText,
    priorityText,
    showCashOpsBlock,
    cashOpsText,
    secondary,
    secondaryText,
  };
}

// ─── RENDER RESULT ────────────────────────────────────────────────────────────

function renderResult(diag) {
  const quiz = document.querySelector('[data-quiz]');
  const result = document.querySelector('[data-result]');

  // Badge confidence
  const badge = result.querySelector('[data-confidence]');
  const badgeLabels = {
    CONFIRMÉ: 'Signal confirmé',
    PROBABLE: 'Signal probable',
    À_VÉRIFIER: 'À vérifier',
  };
  badge.textContent = badgeLabels[diag.confidence] || diag.confidence;
  badge.className = 'result-badge';
  if (diag.confidence === 'CONFIRMÉ') badge.classList.add('is-confirmed');
  else if (diag.confidence === 'À_VÉRIFIER') badge.classList.add('is-verify');

  // Lever title (diagnosis main)
  const diagTitle = result.querySelector('[data-diagnosis]');
  diagTitle.innerHTML = `<strong>${diag.leverTitle}</strong>`;

  // Evidence list
  const evidenceList = result.querySelector('[data-evidence]');
  evidenceList.innerHTML = diag.evidence
    .map((e) => `<li>${e}</li>`)
    .join('');

  // Meaning
  result.querySelector('[data-meaning]').textContent = diag.meaningText;

  // Diagnosis text
  const diagBlock = result.querySelector('[data-diagnosis-text]');
  if (diagBlock) diagBlock.textContent = diag.diagnosisText;

  // Priority text
  result.querySelector('[data-priority-lever]').textContent = diag.priorityText;

  // Cash/ops block
  const cashOpsBlock = result.querySelector('[data-cash-ops-block]');
  const cashOpsTextEl = result.querySelector('[data-cash-ops-text]');
  if (diag.showCashOpsBlock && cashOpsBlock && cashOpsTextEl) {
    cashOpsTextEl.textContent = diag.cashOpsText;
    cashOpsBlock.hidden = false;
  } else if (cashOpsBlock) {
    cashOpsBlock.hidden = true;
  }

  // Secondary block
  const secondaryBlock = result.querySelector('[data-secondary-block]');
  const secondaryTextEl = result.querySelector('[data-secondary-text]');
  if (diag.secondary && secondaryBlock && secondaryTextEl) {
    secondaryTextEl.textContent = diag.secondaryText;
    secondaryBlock.hidden = false;
  } else if (secondaryBlock) {
    secondaryBlock.hidden = true;
  }

  // Diagnosis narrative block (data-meaning-block doubles as the narrative)
  // The main narrative is injected in the result-diagnosis element
  const diagnosisEl = result.querySelector('[data-diagnosis]');
  diagnosisEl.innerHTML =
    `<p style="margin:0 0 10px;font-weight:700;font-size:1.05rem;">${diag.leverTitle}</p>` +
    `<p style="margin:0;line-height:1.65;color:var(--ink-soft);font-size:0.95rem;">${diag.diagnosisText}</p>`;

  // Show result, hide quiz
  quiz.hidden = true;
  result.hidden = false;
  window.scrollTo({ top: Math.max(result.offsetTop - 170, 0), behavior: 'smooth' });
  result.focus?.({ preventScroll: true });
}

// ─── QUESTION RENDERING ───────────────────────────────────────────────────────

function showQuestion(index) {
  const activeQs = getActiveQuestions(answers);

  // Find next active question from global index
  // index here refers to position in QUESTIONS array
  let q = QUESTIONS[index];

  const quiz = document.querySelector('[data-quiz]');
  const questionNode = quiz.querySelector('[data-question]');
  const helperNode = quiz.querySelector('[data-helper]');
  const answersNode = quiz.querySelector('[data-answers]');
  const countNode = quiz.querySelector('[data-count]');
  const progressNode = quiz.querySelector('[data-progress]');

  // Progress: position among active questions
  const activeIndex = activeQs.findIndex((aq) => aq.id === q.id);
  const total = activeQs.length;
  countNode.textContent = `Question ${activeIndex + 1} sur ${total}`;
  progressNode.style.width = `${((activeIndex + 1) / total) * 100}%`;

  questionNode.textContent = q.label;

  if (q.helper) {
    helperNode.textContent = q.helper;
    helperNode.hidden = false;
  } else {
    helperNode.textContent = '';
    helperNode.hidden = true;
  }

  answersNode.innerHTML = '';

  if (q.type === 'single') {
    renderSingle(q, answersNode);
  } else if (q.type === 'multiple') {
    renderMultiple(q, answersNode);
  } else if (q.type === 'textarea') {
    renderTextarea(q, answersNode);
  }
}

function renderSingle(q, container) {
  q.options.forEach((opt) => {
    const btn = document.createElement('button');
    btn.className = 'answer-button';
    btn.type = 'button';
    btn.textContent = opt.label;
    btn.addEventListener('click', () => {
      answers[q.id] = opt.val;
      advance();
    });
    container.appendChild(btn);
  });
}

function renderMultiple(q, container) {
  const selected = new Set();

  q.options.forEach((opt) => {
    const btn = document.createElement('button');
    btn.className = 'answer-button';
    btn.type = 'button';
    btn.textContent = opt.label;
    btn.dataset.val = opt.val;

    btn.addEventListener('click', () => {
      if (q.maxSelect) {
        const isSelected = selected.has(opt.val);
        if (!isSelected && selected.size >= q.maxSelect) return;
        if (isSelected) {
          selected.delete(opt.val);
          btn.classList.remove('is-selected');
        } else {
          selected.add(opt.val);
          btn.classList.add('is-selected');
        }
        // disable non-selected when max reached
        container.querySelectorAll('.answer-button').forEach((b) => {
          if (!b.classList.contains('is-selected')) {
            b.disabled = selected.size >= q.maxSelect;
          }
        });
        updateSelectionHint(container, selected.size, q.maxSelect);
        continueBtn.disabled = selected.size === 0;
      } else {
        if (selected.has(opt.val)) {
          selected.delete(opt.val);
          btn.classList.remove('is-selected');
        } else {
          selected.add(opt.val);
          btn.classList.add('is-selected');
        }
        continueBtn.disabled = selected.size === 0;
      }
    });

    container.appendChild(btn);
  });

  // Selection hint for maxSelect
  if (q.maxSelect) {
    const hint = document.createElement('p');
    hint.className = 'selection-count';
    hint.dataset.selectionHint = '';
    hint.textContent = `0 / ${q.maxSelect} sélectionnés`;
    container.appendChild(hint);
  }

  // Continue button
  const continueBtn = document.createElement('button');
  continueBtn.className = 'button button-primary quiz-next';
  continueBtn.type = 'button';
  continueBtn.textContent = q.continueBtnLabel || 'Continuer';
  continueBtn.disabled = true;
  continueBtn.addEventListener('click', () => {
    answers[q.id] = Array.from(selected);
    advance();
  });
  container.appendChild(continueBtn);
}

function updateSelectionHint(container, count, max) {
  const hint = container.querySelector('[data-selection-hint]');
  if (hint) hint.textContent = `${count} / ${max} sélectionnés`;
}

function renderTextarea(q, container) {
  const textarea = document.createElement('textarea');
  textarea.className = 'text-answer';
  textarea.placeholder = 'Votre réponse ici…';
  textarea.setAttribute('aria-label', q.label);
  container.appendChild(textarea);

  const btn = document.createElement('button');
  btn.className = 'button button-primary quiz-next';
  btn.type = 'button';
  btn.textContent = q.continueBtnLabel || 'Obtenir mon diagnostic';
  btn.style.marginTop = '12px';
  btn.addEventListener('click', () => {
    answers[q.id] = textarea.value.trim();
    advance();
  });
  container.appendChild(btn);
}

// ─── NAVIGATION ───────────────────────────────────────────────────────────────

function advance() {
  // Find next active question after current
  let nextIndex = currentIndex + 1;
  while (nextIndex < QUESTIONS.length) {
    if (isQuestionActive(QUESTIONS[nextIndex], answers)) {
      break;
    }
    nextIndex++;
  }

  if (nextIndex >= QUESTIONS.length) {
    // Done — generate and show result
    const sig = generateSignals(answers);
    const diag = generateDiagnosis(answers, sig);
    renderResult(diag);
  } else {
    currentIndex = nextIndex;
    showQuestion(currentIndex);
  }
}

// ─── RESTART ─────────────────────────────────────────────────────────────────

function restart() {
  currentIndex = 0;
  answers = {};
  const quiz = document.querySelector('[data-quiz]');
  const result = document.querySelector('[data-result]');
  result.hidden = true;
  quiz.hidden = false;
  showQuestion(0);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ─── INIT ─────────────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  const quiz = document.querySelector('[data-quiz]');
  const result = document.querySelector('[data-result]');
  const restartBtn = document.querySelector('[data-restart]');

  if (!quiz || !result) return;

  restartBtn?.addEventListener('click', restart);
  showQuestion(0);
});
