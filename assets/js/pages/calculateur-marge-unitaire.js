
/* ============================================================
   STATE
   ============================================================ */
var currentMode = 'simple';
var unitStates = {};
var lastResult = null;

/* ============================================================
   UTILS
   ============================================================ */
function fmtEur(n) {
  return n.toFixed(2).replace('.', ',') + '\u00a0€';
}
function fmtPct(n, dec) {
  dec = (dec === undefined) ? 1 : dec;
  return n.toFixed(dec).replace('.', ',') + '\u00a0%';
}
function v(id) {
  var el = document.getElementById(id);
  if (!el) return 0;
  return parseFloat(el.value) || 0;
}
function val(id) {
  var el = document.getElementById(id);
  if (!el) return '';
  return el.value || '';
}
function pctOf(amount, pvTTC) {
  return pvTTC > 0 ? (amount / pvTTC * 100) : 0;
}
/* Convert amount: if isEur return as-is, else treat as % of ref */
function toEur(amount, isEur, ref) {
  return isEur ? amount : (ref * amount / 100);
}

/* ============================================================
   MODE TOGGLE
   ============================================================ */
function switchMode(mode) {
  currentMode = mode;
  document.getElementById('tab-simple').classList.toggle('active', mode === 'simple');
  document.getElementById('tab-avance').classList.toggle('active', mode === 'avance');
  if (mode === 'avance') {
    document.body.classList.add('mode-avance');
    document.getElementById('section_retours_header').innerHTML = '<span class="section-num">SECTION 5</span> — RETOURS';
    // Init default payment row (avance) if empty
    var rows = document.getElementById('rows_paiement_avance');
    if (rows && rows.children.length === 0) {
      addPaiementAvanceRow('Carte bancaire', 1.5, 'pct', '');
    }
    // Init default indirect rows if empty
    var indRows = document.getElementById('rows_indirects');
    if (indRows && indRows.children.length === 0) {
      addIndirectRow('Temps passé par commande', '', 'eur', 'temps');
      addIndirectRow('Dépréciation du produit', '', 'eur', 'normal');
      addIndirectRow('Outils & SaaS', '', 'eur', 'normal');
    }
  } else {
    document.body.classList.remove('mode-avance');
    document.getElementById('section_retours_header').innerHTML = '<span class="section-num">SECTION 4</span> — RETOURS';
    // Init default payment row (simple) if empty
    var sRows = document.getElementById('rows_paiement_simple');
    if (sRows && sRows.children.length === 0) {
      addPaiementSimpleRow('Carte bancaire', 1.5);
    }
  }
  document.getElementById('results-section').classList.remove('show');
  saveState();
}

/* ============================================================
   UNIT TOGGLE
   ============================================================ */
function setUnit(fieldId, unit) {
  unitStates[fieldId] = unit;
  var tog = document.getElementById('tog_' + fieldId);
  if (tog) {
    tog.querySelectorAll('.unit-btn').forEach(function(btn) {
      btn.classList.toggle('active', btn.dataset.unit === unit);
    });
  }
  updateHint(fieldId, unit);
  saveState();
}
function getUnit(fieldId) {
  return unitStates[fieldId] || 'eur';
}
function updateHint(fieldId, unit) {
  var hint = document.getElementById('hint_' + fieldId);
  if (!hint) return;
  // Achat fields: % base = coutAchatHT; vente fields: % base = pvTTC
  var achatFields = ['f_transport_fourn'];
  var isAchat = achatFields.indexOf(fieldId) >= 0;
  if (unit === 'pct') {
    hint.textContent = isAchat ? '% du coût d\'achat HT' : '% du prix TTC';
  } else {
    hint.textContent = 'Montant en euros par unité';
  }
}

/* ============================================================
   DYNAMIC ROWS — PAYMENT SIMPLE (name + % only)
   ============================================================ */
function addPaiementSimpleRow(name, amount) {
  var container = document.getElementById('rows_paiement_simple');
  var div = document.createElement('div');
  div.className = 'dyn-row';
  div.innerHTML =
    '<input type="text" class="field-input-name" placeholder="Moyen de paiement" value="' + (name || '') + '" style="max-width:160px;">' +
    '<input type="number" class="field-input-amt" placeholder="1,5" min="0" step="0.01" value="' + (amount !== undefined ? amount : '') + '">' +
    '<span class="dyn-row-util-label" style="color:var(--txt3);font-size:.75rem;">%</span>' +
    '<button type="button" class="btn-remove-row" onclick="removeRow(this)" title="Supprimer">×</button>';
  div.querySelector('.field-input-amt').addEventListener('input', saveState);
  div.querySelector('.field-input-name').addEventListener('input', saveState);
  container.appendChild(div);
}

/* ============================================================
   DYNAMIC ROWS — PAYMENT AVANCE (name + amt + €/% + utilisation%)
   ============================================================ */
function addPaiementAvanceRow(name, amount, unit, util) {
  var container = document.getElementById('rows_paiement_avance');
  var div = document.createElement('div');
  div.className = 'dyn-row';
  var u = unit || 'pct';
  div.innerHTML =
    '<input type="text" class="field-input-name" placeholder="Moyen de paiement" value="' + (name || '') + '" style="max-width:140px;">' +
    '<input type="number" class="field-input-amt" placeholder="1,5" min="0" step="0.01" value="' + (amount !== undefined ? amount : '') + '">' +
    '<div class="unit-toggle">' +
      '<button type="button" class="unit-btn' + (u === 'eur' ? ' active' : '') + '" data-unit="eur" onclick="dynUnit(this,\'eur\')">€</button>' +
      '<button type="button" class="unit-btn' + (u === 'pct' ? ' active' : '') + '" data-unit="pct" onclick="dynUnit(this,\'pct\')">%</button>' +
    '</div>' +
    '<input type="number" class="field-input-util" placeholder="%" min="0" max="100" step="1" value="' + (util !== undefined ? util : '') + '" title="% utilisation (optionnel)">' +
    '<span class="dyn-row-util-label">% util.</span>' +
    '<button type="button" class="btn-remove-row" onclick="removeRow(this)" title="Supprimer">×</button>';
  div.querySelector('.field-input-amt').addEventListener('input', saveState);
  div.querySelector('.field-input-name').addEventListener('input', saveState);
  div.querySelector('.field-input-util').addEventListener('input', saveState);
  container.appendChild(div);
}

/* ============================================================
   DYNAMIC ROWS — FRAIS D'ACHAT (avancé)
   ============================================================ */
function addFraisAchatRow(label, amount, unit) {
  var container = document.getElementById('rows_frais_achat');
  var div = document.createElement('div');
  div.className = 'dyn-row';
  var u = unit || 'eur';
  div.innerHTML =
    '<input type="text" class="field-input-name" placeholder="Libellé (ex. Douanes)" value="' + (label || '') + '">' +
    '<input type="number" class="field-input-amt" placeholder="0,00" min="0" step="0.01" value="' + (amount || '') + '">' +
    '<div class="unit-toggle">' +
      '<button type="button" class="unit-btn' + (u === 'eur' ? ' active' : '') + '" data-unit="eur" onclick="dynUnit(this,\'eur\')">€</button>' +
      '<button type="button" class="unit-btn' + (u === 'pct' ? ' active' : '') + '" data-unit="pct" onclick="dynUnit(this,\'pct\')">%</button>' +
    '</div>' +
    '<button type="button" class="btn-remove-row" onclick="removeRow(this)" title="Supprimer">×</button>';
  div.querySelector('.field-input-amt').addEventListener('input', saveState);
  div.querySelector('.field-input-name').addEventListener('input', saveState);
  container.appendChild(div);
}

/* ============================================================
   DYNAMIC ROWS — MARKETPLACE (avancé)
   ============================================================ */
function addMarketplaceRow(label, amount, unit) {
  var container = document.getElementById('rows_marketplace');
  var div = document.createElement('div');
  div.className = 'dyn-row';
  var u = unit || 'pct';
  div.innerHTML =
    '<input type="text" class="field-input-name" placeholder="Amazon, Cdiscount…" value="' + (label || '') + '" style="max-width:150px;">' +
    '<input type="number" class="field-input-amt" placeholder="15" min="0" step="0.01" value="' + (amount || '') + '">' +
    '<div class="unit-toggle">' +
      '<button type="button" class="unit-btn' + (u === 'eur' ? ' active' : '') + '" data-unit="eur" onclick="dynUnit(this,\'eur\')">€</button>' +
      '<button type="button" class="unit-btn' + (u === 'pct' ? ' active' : '') + '" data-unit="pct" onclick="dynUnit(this,\'pct\')">%</button>' +
    '</div>' +
    '<button type="button" class="btn-remove-row" onclick="removeRow(this)" title="Supprimer">×</button>';
  div.querySelector('.field-input-amt').addEventListener('input', saveState);
  div.querySelector('.field-input-name').addEventListener('input', saveState);
  container.appendChild(div);
}

/* ============================================================
   DYNAMIC ROWS — COÛTS INDIRECTS (avancé)
   type: 'temps' | 'normal'
   ============================================================ */
function addIndirectRow(label, amount, unit, type) {
  var container = document.getElementById('rows_indirects');
  var div = document.createElement('div');
  div.className = 'dyn-row';
  div.style.flexDirection = 'column';
  div.style.alignItems = 'flex-start';
  div.style.padding = '.625rem';
  div.style.background = 'var(--fond2)';
  div.style.borderRadius = '8px';
  div.style.border = '1px solid var(--border)';
  var u = unit || 'eur';
  var rowType = type || 'normal';

  if (rowType === 'temps') {
    // Temps passé row with mode toggle
    div.dataset.type = 'temps';
    div.innerHTML =
      '<div style="display:flex;align-items:center;gap:.625rem;width:100%;flex-wrap:wrap;">' +
        '<input type="text" class="field-input-name" placeholder="Libellé" value="' + (label || 'Temps passé par commande') + '" style="flex:1;min-width:140px;">' +
        '<button type="button" class="btn-remove-row" onclick="removeRow(this)" title="Supprimer" style="margin-left:auto;">×</button>' +
      '</div>' +
      '<div class="temps-toggle" style="margin-top:.5rem;">' +
        '<button type="button" class="temps-toggle-btn active" data-temps-mode="direct" onclick="switchTempsMode(this,\'direct\')">€ direct</button>' +
        '<button type="button" class="temps-toggle-btn" data-temps-mode="calc" onclick="switchTempsMode(this,\'calc\')">h × taux</button>' +
      '</div>' +
      '<div class="temps-direct-field" style="display:flex;align-items:center;gap:.5rem;margin-top:.375rem;">' +
        '<input type="number" class="field-input-amt" placeholder="0,00" min="0" step="0.01" value="' + (amount || '') + '" style="width:100px;">' +
        '<span style="font-size:.75rem;color:var(--txt3);">€ / commande</span>' +
      '</div>' +
      '<div class="temps-calc-field" style="display:none;margin-top:.375rem;">' +
        '<div class="temps-subfields">' +
          '<input type="number" class="field-input-sub field-input-heures" placeholder="0" min="0" step="0.1" style="width:70px;">' +
          '<span style="font-size:.75rem;color:var(--txt3);">h ×</span>' +
          '<input type="number" class="field-input-sub field-input-taux" placeholder="0" min="0" step="0.5" style="width:80px;">' +
          '<span style="font-size:.75rem;color:var(--txt3);">€/h</span>' +
        '</div>' +
        '<div class="temps-calc-result" id="temps_calc_result_' + Date.now() + '">= 0,00 €</div>' +
      '</div>';

    // Bind calc events
    setTimeout(function() {
      var heuresEl = div.querySelector('.field-input-heures');
      var tauxEl = div.querySelector('.field-input-taux');
      var resultEl = div.querySelector('.temps-calc-result');
      function updateTempsCalc() {
        var h = parseFloat(heuresEl.value) || 0;
        var t = parseFloat(tauxEl.value) || 0;
        var total = h * t;
        resultEl.textContent = '= ' + total.toFixed(2).replace('.', ',') + ' €';
        saveState();
      }
      heuresEl.addEventListener('input', updateTempsCalc);
      tauxEl.addEventListener('input', updateTempsCalc);
      div.querySelector('.field-input-amt').addEventListener('input', saveState);
      div.querySelector('.field-input-name').addEventListener('input', saveState);
    }, 0);

  } else {
    // Normal indirect row
    div.dataset.type = 'normal';
    div.innerHTML =
      '<div style="display:flex;align-items:center;gap:.625rem;width:100%;flex-wrap:wrap;">' +
        '<input type="text" class="field-input-name" placeholder="Libellé" value="' + (label || '') + '" style="flex:1;min-width:140px;">' +
        '<input type="number" class="field-input-amt" placeholder="0,00" min="0" step="0.01" value="' + (amount || '') + '" style="width:90px;">' +
        '<div class="unit-toggle">' +
          '<button type="button" class="unit-btn' + (u === 'eur' ? ' active' : '') + '" data-unit="eur" onclick="dynUnit(this,\'eur\')">€</button>' +
          '<button type="button" class="unit-btn' + (u === 'pct' ? ' active' : '') + '" data-unit="pct" onclick="dynUnit(this,\'pct\')">%</button>' +
        '</div>' +
        '<button type="button" class="btn-remove-row" onclick="removeRow(this)" title="Supprimer">×</button>' +
      '</div>';
    setTimeout(function() {
      div.querySelector('.field-input-amt').addEventListener('input', saveState);
      div.querySelector('.field-input-name').addEventListener('input', saveState);
    }, 0);
  }

  container.appendChild(div);
}

function switchTempsMode(btn, mode) {
  var row = btn.closest('.dyn-row');
  row.querySelectorAll('.temps-toggle-btn').forEach(function(b) {
    b.classList.toggle('active', b.dataset.tempsMode === mode);
  });
  var directField = row.querySelector('.temps-direct-field');
  var calcField = row.querySelector('.temps-calc-field');
  if (mode === 'direct') {
    directField.style.display = 'flex';
    calcField.style.display = 'none';
  } else {
    directField.style.display = 'none';
    calcField.style.display = 'block';
  }
  saveState();
}

function dynUnit(btn, unit) {
  var tog = btn.closest('.unit-toggle');
  tog.querySelectorAll('.unit-btn').forEach(function(b) {
    b.classList.toggle('active', b.dataset.unit === unit);
  });
  saveState();
}

function removeRow(btn) {
  btn.closest('.dyn-row').remove();
  saveState();
}

function getDynUnit(tog) {
  var active = tog.querySelector('.unit-btn.active');
  return active ? active.dataset.unit : 'eur';
}

/* ============================================================
   READ DYNAMIC ROWS
   ============================================================ */

/* Payment simple: arithmetic mean of all rows (% of pvTTC) */
function readPaiementSimpleRows(pvTTC) {
  var rows = document.getElementById('rows_paiement_simple').querySelectorAll('.dyn-row');
  if (rows.length === 0) return 0;
  var sum = 0;
  var count = 0;
  rows.forEach(function(row) {
    var amt = parseFloat(row.querySelector('.field-input-amt').value) || 0;
    // Simple rows are always % of pvTTC
    sum += pvTTC * amt / 100;
    count++;
  });
  return count > 0 ? sum / count : 0;
}

/* Payment avancé: weighted average if util% provided, else arithmetic mean */
function readPaiementAvanceRows(pvTTC) {
  var rows = document.getElementById('rows_paiement_avance').querySelectorAll('.dyn-row');
  if (rows.length === 0) return 0;
  var items = [];
  var totalUtil = 0;
  var hasUtil = false;
  rows.forEach(function(row) {
    var amt = parseFloat(row.querySelector('.field-input-amt').value) || 0;
    var tog = row.querySelector('.unit-toggle');
    var unit = tog ? getDynUnit(tog) : 'pct';
    var amtEur = toEur(amt, unit === 'eur', pvTTC);
    var utilEl = row.querySelector('.field-input-util');
    var util = utilEl ? (parseFloat(utilEl.value) || 0) : 0;
    if (util > 0) hasUtil = true;
    items.push({ amtEur: amtEur, util: util });
    totalUtil += util;
  });
  if (hasUtil && totalUtil > 0) {
    var weighted = 0;
    items.forEach(function(it) {
      weighted += it.amtEur * (it.util / totalUtil);
    });
    return weighted;
  } else {
    var sum = 0;
    items.forEach(function(it) { sum += it.amtEur; });
    return sum / items.length;
  }
}

/* Frais d'achat (avancé): % base = coutAchatHT */
function readFraisAchatRows(coutAchatHT) {
  var total = 0;
  document.getElementById('rows_frais_achat').querySelectorAll('.dyn-row').forEach(function(row) {
    var amt = parseFloat(row.querySelector('.field-input-amt').value) || 0;
    var tog = row.querySelector('.unit-toggle');
    var unit = tog ? getDynUnit(tog) : 'eur';
    total += toEur(amt, unit === 'eur', coutAchatHT);
  });
  return total;
}

/* Marketplace: % base = pvTTC */
function readMarketplaceRows(pvTTC) {
  var total = 0;
  document.getElementById('rows_marketplace').querySelectorAll('.dyn-row').forEach(function(row) {
    var amt = parseFloat(row.querySelector('.field-input-amt').value) || 0;
    var tog = row.querySelector('.unit-toggle');
    var unit = tog ? getDynUnit(tog) : 'pct';
    total += toEur(amt, unit === 'eur', pvTTC);
  });
  return total;
}

/* Coûts indirects: % base = pvHT */
function readIndirectsRows(pvHT) {
  var total = 0;
  document.getElementById('rows_indirects').querySelectorAll('.dyn-row').forEach(function(row) {
    var rowType = row.dataset.type || 'normal';
    if (rowType === 'temps') {
      var activeMode = 'direct';
      var calcField = row.querySelector('.temps-calc-field');
      if (calcField && calcField.style.display !== 'none') {
        activeMode = 'calc';
      }
      if (activeMode === 'direct') {
        var amt = parseFloat(row.querySelector('.field-input-amt').value) || 0;
        total += amt;
      } else {
        var heures = parseFloat(row.querySelector('.field-input-heures') ? row.querySelector('.field-input-heures').value : 0) || 0;
        var taux = parseFloat(row.querySelector('.field-input-taux') ? row.querySelector('.field-input-taux').value : 0) || 0;
        total += heures * taux;
      }
    } else {
      var amtEl = row.querySelector('.field-input-amt');
      var amt = amtEl ? (parseFloat(amtEl.value) || 0) : 0;
      var tog = row.querySelector('.unit-toggle');
      var unit = tog ? getDynUnit(tog) : 'eur';
      total += toEur(amt, unit === 'eur', pvHT);
    }
  });
  return total;
}

/* ============================================================
   CALCULATE
   ============================================================ */
function calculate() {
  var pvTTC = v('f_pvttc');
  var tvaRate = parseFloat(document.getElementById('f_tva').value) || 0;
  var coutAchatHT = v('f_achat');

  if (pvTTC <= 0) {
    document.getElementById('f_pvttc').classList.add('error');
    document.getElementById('f_pvttc').focus();
    return;
  }
  document.getElementById('f_pvttc').classList.remove('error');
  if (coutAchatHT <= 0) {
    document.getElementById('f_achat').classList.add('error');
    document.getElementById('f_achat').focus();
    return;
  }
  document.getElementById('f_achat').classList.remove('error');

  // Step 1: TVA
  var pvHT = pvTTC / (1 + tvaRate);
  var montantTVA = pvTTC - pvHT;

  // Step 2: Frais d'achat (% of coutAchatHT)
  var transportFourn = v('f_transport_fourn');
  var transportFournEur = toEur(transportFourn, getUnit('f_transport_fourn') === 'eur', coutAchatHT);
  var autresFraisAchat = 0;
  if (currentMode === 'avance') {
    autresFraisAchat = readFraisAchatRows(coutAchatHT);
  }
  var fraisAchatTotal = transportFournEur + autresFraisAchat;

  // Step 3: Coût d'achat complet
  var coutAchatComplet = coutAchatHT + fraisAchatTotal;

  // Step 4: Marge Brute HT
  var margeBrute = pvHT - coutAchatComplet;

  // Step 5: Frais de vente (% of pvTTC)
  var livraisonVal = v('f_livraison_client');
  var fraisLivraison = toEur(livraisonVal, getUnit('f_livraison_client') === 'eur', pvTTC);

  var emballageVal = v('f_emballage');
  var fraisEmballage = toEur(emballageVal, getUnit('f_emballage') === 'eur', pvTTC);

  var fraisPaiement = 0;
  if (currentMode === 'simple') {
    fraisPaiement = readPaiementSimpleRows(pvTTC);
  } else {
    fraisPaiement = readPaiementAvanceRows(pvTTC);
  }

  var fraisMarketplace = 0;
  if (currentMode === 'avance') {
    fraisMarketplace = readMarketplaceRows(pvTTC);
  }

  var fraisVenteTotal = fraisLivraison + fraisEmballage + fraisPaiement + fraisMarketplace;

  // Step 6: Marge commerciale
  var margeCommerciale = margeBrute - fraisVenteTotal;

  // Step 7: Coûts indirects (advanced only, % of pvHT)
  var coutsIndirectsTotal = 0;
  if (currentMode === 'avance') {
    coutsIndirectsTotal = readIndirectsRows(pvHT);
  }

  // Step 8: Marge nette avant retours
  var margeNette = margeCommerciale - coutsIndirectsTotal;

  // Step 9: Retours
  var tauxRetour = v('f_taux_retour') / 100;
  var coutRetour = v('f_cout_retour');
  var tauxPerte = currentMode === 'avance' ? (v('a_taux_perte') / 100) : 0;
  var impactRetours = tauxRetour * (coutRetour + margeBrute * tauxPerte);
  var margeReelle = margeNette * (1 - tauxRetour) - impactRetours;

  lastResult = {
    pvTTC: pvTTC,
    pvHT: pvHT,
    montantTVA: montantTVA,
    tvaRate: tvaRate,
    coutAchatHT: coutAchatHT,
    fraisAchatTotal: fraisAchatTotal,
    coutAchatComplet: coutAchatComplet,
    margeBrute: margeBrute,
    fraisLivraison: fraisLivraison,
    fraisEmballage: fraisEmballage,
    fraisPaiement: fraisPaiement,
    fraisMarketplace: fraisMarketplace,
    fraisVenteTotal: fraisVenteTotal,
    margeCommerciale: margeCommerciale,
    coutsIndirectsTotal: coutsIndirectsTotal,
    margeNette: margeNette,
    impactRetours: impactRetours,
    margeReelle: margeReelle,
    tauxRetour: tauxRetour,
    nomProduit: val('f_nom')
  };

  renderResults(lastResult);
  saveState();

  var rs = document.getElementById('results-section');
  rs.classList.add('show');
  setTimeout(function() {
    rs.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 80);
}

/* ============================================================
   RENDER RESULTS
   ============================================================ */
function renderResults(r) {
  var pvTTC = r.pvTTC;

  function setMetric(id, val, pctId) {
    var el = document.getElementById(id);
    var pEl = document.getElementById(pctId);
    if (el) {
      el.textContent = fmtEur(val);
      el.classList.remove('neg');
      if (val < 0) el.classList.add('neg');
    }
    if (pEl) pEl.textContent = fmtPct(pctOf(val, pvTTC)) + ' du TTC';
  }

  function setBk(id, val, pctId) {
    var el = document.getElementById(id);
    var pEl = document.getElementById(pctId);
    if (el) el.textContent = fmtEur(val);
    if (pEl) pEl.textContent = fmtPct(pctOf(Math.abs(val), pvTTC));
  }

  // TVA label
  var tvaPct = Math.round(r.tvaRate * 1000) / 10;
  var tvaLabel = tvaPct > 0 ? ('− TVA (' + tvaPct.toString().replace('.', ',') + '%)') : '− TVA (0%)';
  var tvaNameEl = document.getElementById('bk_tva_name');
  if (tvaNameEl) tvaNameEl.textContent = tvaLabel;

  // Metric cards
  setMetric('m_pvht', r.pvHT, 'm_pvht_pct');
  var tvaSubEl = document.getElementById('m_tva_sublabel');
  if (tvaSubEl) tvaSubEl.textContent = 'TVA collectée : ' + fmtEur(r.montantTVA);
  setMetric('m_brute', r.margeBrute, 'm_brute_pct');
  setMetric('m_commerciale', r.margeCommerciale, 'm_commerciale_pct');
  setMetric('m_nette', r.margeNette, 'm_nette_pct');
  setMetric('m_impact_ret', -r.impactRetours, 'm_impact_ret_pct');
  setMetric('m_reelle', r.margeReelle, 'm_reelle_pct');
  var reellePctEl = document.getElementById('m_reelle_pct');
  if (reellePctEl) reellePctEl.textContent = fmtPct(pctOf(r.margeReelle, pvTTC)) + ' du prix TTC';

  // Breakdown table
  setBk('bk_pvttc', pvTTC, 'bk_pvttc_pct');
  setBk('bk_tva', r.montantTVA, 'bk_tva_pct');
  setBk('bk_pvht', r.pvHT, 'bk_pvht_pct');
  setBk('bk_achat', r.coutAchatHT, 'bk_achat_pct');

  // Frais d'achat row
  var fraisAchatRow = document.getElementById('bk_frais_achat_row');
  if (r.fraisAchatTotal > 0) {
    fraisAchatRow.style.display = 'flex';
    setBk('bk_frais_achat', r.fraisAchatTotal, 'bk_frais_achat_pct');
  } else {
    fraisAchatRow.style.display = 'none';
  }

  setBk('bk_brute', r.margeBrute, 'bk_brute_pct');

  // Livraison row
  var livraisonRow = document.getElementById('bk_livraison_row');
  if (r.fraisLivraison > 0) {
    livraisonRow.style.display = 'flex';
    setBk('bk_livraison', r.fraisLivraison, 'bk_livraison_pct');
  } else {
    livraisonRow.style.display = 'none';
  }

  // Emballage row
  var emballageRow = document.getElementById('bk_emballage_row');
  if (r.fraisEmballage > 0) {
    emballageRow.style.display = 'flex';
    setBk('bk_emballage', r.fraisEmballage, 'bk_emballage_pct');
  } else {
    emballageRow.style.display = 'none';
  }

  setBk('bk_pmt', r.fraisPaiement, 'bk_pmt_pct');

  // Marketplace row
  var mktRow = document.getElementById('bk_marketplace_row');
  if (r.fraisMarketplace > 0) {
    mktRow.style.display = 'flex';
    setBk('bk_marketplace', r.fraisMarketplace, 'bk_marketplace_pct');
  } else {
    mktRow.style.display = 'none';
  }

  setBk('bk_commerciale', r.margeCommerciale, 'bk_commerciale_pct');

  // Indirects row
  var indRow = document.getElementById('bk_indirects_row');
  if (r.coutsIndirectsTotal > 0) {
    indRow.style.display = 'flex';
    setBk('bk_indirects', r.coutsIndirectsTotal, 'bk_indirects_pct');
  } else {
    indRow.style.display = 'none';
  }

  setBk('bk_nette', r.margeNette, 'bk_nette_pct');
  setBk('bk_ret', r.impactRetours, 'bk_ret_pct');
  setBk('bk_reelle', r.margeReelle, 'bk_reelle_pct');

  // Render chart
  renderChart(r);
}

/* ============================================================
   BAR CHART — 100% base = pvTTC
   Segments: TVA (grey), Achat+fraisAchat (--cad2), Vente (--dusk),
             Indirects (purple), Retours (orange), Marge (--lion / red)
   ============================================================ */
function renderChart(r) {
  var pvTTC = r.pvTTC;
  if (pvTTC <= 0) return;

  var segments = [
    { label: 'TVA',             value: r.montantTVA,          color: '#5A6A8A' },
    { label: 'Achat',           value: r.coutAchatComplet,    color: '#131D3C' },
    { label: 'Frais de vente',  value: r.fraisVenteTotal,     color: '#4E6898' },
    { label: 'Coûts indirects', value: r.coutsIndirectsTotal, color: '#7C5CBF' },
    { label: 'Retours',         value: r.impactRetours,       color: '#E07340' },
    { label: 'Marge',           value: r.margeReelle,         color: r.margeReelle >= 0 ? '#C9A052' : '#DC2626' }
  ];

  var bar = document.getElementById('chart-bar');
  var legend = document.getElementById('chart-legend');
  bar.innerHTML = '';
  legend.innerHTML = '';

  segments.forEach(function(s) {
    if (s.value <= 0) return;
    var pct = (s.value / pvTTC) * 100;
    if (pct < 0.3) return;

    var seg = document.createElement('div');
    seg.className = 'chart-seg';
    seg.style.width = pct + '%';
    seg.style.background = s.color;
    if (pct > 5) seg.textContent = Math.round(pct) + '%';
    bar.appendChild(seg);

    var li = document.createElement('div');
    li.className = 'legend-item';
    li.innerHTML = '<span class="legend-dot" style="background:' + s.color + '"></span>' +
      s.label + ' (' + fmtEur(s.value) + ')';
    legend.appendChild(li);
  });

  // If marge is negative, show a red overflow
  if (r.margeReelle < 0) {
    var negPct = Math.min(Math.abs(r.margeReelle) / pvTTC * 100, 15);
    var neg = document.createElement('div');
    neg.className = 'chart-seg';
    neg.style.width = negPct + '%';
    neg.style.background = '#DC2626';
    neg.style.opacity = '0.7';
    bar.appendChild(neg);

    var liNeg = document.createElement('div');
    liNeg.className = 'legend-item';
    liNeg.innerHTML = '<span class="legend-dot" style="background:#DC2626"></span>Marge (' + fmtEur(r.margeReelle) + ')';
    legend.appendChild(liNeg);
  }
}

/* ============================================================
   SAVE / LOAD STATE
   ============================================================ */
function getFormState() {
  return {
    mode: currentMode,
    unitStates: unitStates,
    f_nom: val('f_nom'),
    f_pvttc: val('f_pvttc'),
    f_tva: val('f_tva'),
    f_achat: val('f_achat'),
    f_transport_fourn: val('f_transport_fourn'),
    f_livraison_client: val('f_livraison_client'),
    f_emballage: val('f_emballage'),
    a_taux_perte: val('a_taux_perte'),
    f_taux_retour: val('f_taux_retour'),
    f_cout_retour: val('f_cout_retour'),
    rows_paiement_simple: readPaiementSimpleData(),
    rows_paiement_avance: readPaiementAvanceData(),
    rows_frais_achat: readBasicRowsData('rows_frais_achat'),
    rows_marketplace: readBasicRowsData('rows_marketplace'),
    rows_indirects: readIndirectsData()
  };
}

function readBasicRowsData(containerId) {
  var data = [];
  var container = document.getElementById(containerId);
  if (!container) return data;
  container.querySelectorAll('.dyn-row').forEach(function(row) {
    var name = row.querySelector('.field-input-name') ? row.querySelector('.field-input-name').value : '';
    var amt = row.querySelector('.field-input-amt') ? row.querySelector('.field-input-amt').value : '';
    var tog = row.querySelector('.unit-toggle');
    var unit = tog ? getDynUnit(tog) : 'eur';
    data.push({ name: name, amt: amt, unit: unit });
  });
  return data;
}

function readPaiementSimpleData() {
  var data = [];
  document.getElementById('rows_paiement_simple').querySelectorAll('.dyn-row').forEach(function(row) {
    var name = row.querySelector('.field-input-name') ? row.querySelector('.field-input-name').value : '';
    var amt = row.querySelector('.field-input-amt') ? row.querySelector('.field-input-amt').value : '';
    data.push({ name: name, amt: amt });
  });
  return data;
}

function readPaiementAvanceData() {
  var data = [];
  document.getElementById('rows_paiement_avance').querySelectorAll('.dyn-row').forEach(function(row) {
    var name = row.querySelector('.field-input-name') ? row.querySelector('.field-input-name').value : '';
    var amt = row.querySelector('.field-input-amt') ? row.querySelector('.field-input-amt').value : '';
    var tog = row.querySelector('.unit-toggle');
    var unit = tog ? getDynUnit(tog) : 'pct';
    var utilEl = row.querySelector('.field-input-util');
    var util = utilEl ? utilEl.value : '';
    data.push({ name: name, amt: amt, unit: unit, util: util });
  });
  return data;
}

function readIndirectsData() {
  var data = [];
  document.getElementById('rows_indirects').querySelectorAll('.dyn-row').forEach(function(row) {
    var rowType = row.dataset.type || 'normal';
    var name = row.querySelector('.field-input-name') ? row.querySelector('.field-input-name').value : '';
    var entry = { type: rowType, name: name };
    if (rowType === 'temps') {
      var calcField = row.querySelector('.temps-calc-field');
      var mode = (calcField && calcField.style.display !== 'none') ? 'calc' : 'direct';
      entry.tempsMode = mode;
      entry.amt = row.querySelector('.field-input-amt') ? row.querySelector('.field-input-amt').value : '';
      entry.heures = row.querySelector('.field-input-heures') ? row.querySelector('.field-input-heures').value : '';
      entry.taux = row.querySelector('.field-input-taux') ? row.querySelector('.field-input-taux').value : '';
    } else {
      entry.amt = row.querySelector('.field-input-amt') ? row.querySelector('.field-input-amt').value : '';
      var tog = row.querySelector('.unit-toggle');
      entry.unit = tog ? getDynUnit(tog) : 'eur';
    }
    data.push(entry);
  });
  return data;
}

function saveState() {
  try {
    localStorage.setItem('upglide_calc_marge_v2', JSON.stringify(getFormState()));
  } catch(e) {}
}

function restoreState() {
  try {
    var raw = localStorage.getItem('upglide_calc_marge_v2');
    if (!raw) return;
    var s = JSON.parse(raw);
    if (!s) return;

    if (s.mode) {
      currentMode = s.mode;
      // Apply body class before rendering mode-dependent sections
      if (s.mode === 'avance') document.body.classList.add('mode-avance');
      document.getElementById('tab-simple').classList.toggle('active', s.mode === 'simple');
      document.getElementById('tab-avance').classList.toggle('active', s.mode === 'avance');
      if (s.mode === 'avance') {
        document.getElementById('section_retours_header').innerHTML = '<span class="section-num">SECTION 5</span> — RETOURS';
      }
    }

    // Restore unit states
    if (s.unitStates) {
      unitStates = s.unitStates;
      Object.keys(unitStates).forEach(function(k) { setUnit(k, unitStates[k]); });
    }

    // Simple fields
    var fields = ['f_nom','f_pvttc','f_tva','f_achat','f_transport_fourn',
                  'f_livraison_client','f_emballage','a_taux_perte','f_taux_retour','f_cout_retour'];
    fields.forEach(function(id) {
      var el = document.getElementById(id);
      if (el && s[id] !== undefined) el.value = s[id];
    });

    // Dynamic rows
    if (s.rows_paiement_simple && s.rows_paiement_simple.length > 0) {
      s.rows_paiement_simple.forEach(function(r) { addPaiementSimpleRow(r.name, r.amt); });
    }
    if (s.rows_paiement_avance && s.rows_paiement_avance.length > 0) {
      s.rows_paiement_avance.forEach(function(r) { addPaiementAvanceRow(r.name, r.amt, r.unit, r.util); });
    }
    if (s.rows_frais_achat && s.rows_frais_achat.length > 0) {
      s.rows_frais_achat.forEach(function(r) { addFraisAchatRow(r.name, r.amt, r.unit); });
    }
    if (s.rows_marketplace && s.rows_marketplace.length > 0) {
      s.rows_marketplace.forEach(function(r) { addMarketplaceRow(r.name, r.amt, r.unit); });
    }
    if (s.rows_indirects && s.rows_indirects.length > 0) {
      s.rows_indirects.forEach(function(r) {
        addIndirectRow(r.name, r.amt, r.unit, r.type);
        // Restore temps mode and values after DOM is ready
        if (r.type === 'temps') {
          setTimeout(function() {
            var container = document.getElementById('rows_indirects');
            var rows = container.querySelectorAll('.dyn-row[data-type="temps"]');
            var lastRow = rows[rows.length - 1];
            if (!lastRow) return;
            if (r.tempsMode === 'calc') {
              var calcBtn = lastRow.querySelector('[data-temps-mode="calc"]');
              if (calcBtn) switchTempsMode(calcBtn, 'calc');
              var heuresEl = lastRow.querySelector('.field-input-heures');
              var tauxEl = lastRow.querySelector('.field-input-taux');
              if (heuresEl && r.heures) heuresEl.value = r.heures;
              if (tauxEl && r.taux) tauxEl.value = r.taux;
              // Trigger calc update
              if (heuresEl) heuresEl.dispatchEvent(new Event('input'));
            } else {
              var amtEl = lastRow.querySelector('.field-input-amt');
              if (amtEl && r.amt) amtEl.value = r.amt;
            }
          }, 0);
        }
      });
    }
  } catch(e) {}
}

/* ============================================================
   SAVE CALCULATION
   ============================================================ */
function toggleSave() {
  var el = document.getElementById('save-inline');
  el.classList.toggle('open');
  if (el.classList.contains('open')) {
    document.getElementById('save-confirm').classList.remove('show');
    document.getElementById('save-email').focus();
  }
}

function saveCalc() {
  if (!lastResult) return;
  var email = document.getElementById('save-email').value.trim();
  var saved = [];
  try { saved = JSON.parse(localStorage.getItem('upglide_saved_calcs') || '[]'); } catch(e) {}
  saved.push({
    email: email,
    nom: lastResult.nomProduit || 'Produit sans nom',
    data: lastResult,
    timestamp: new Date().toISOString()
  });
  try { localStorage.setItem('upglide_saved_calcs', JSON.stringify(saved)); } catch(e) {}
  document.getElementById('save-confirm').classList.add('show');
  document.getElementById('save-email').value = '';
}

/* ============================================================
   RESET
   ============================================================ */
function resetForm() {
  var inputs = ['f_nom','f_pvttc','f_achat','f_transport_fourn',
                'f_livraison_client','f_emballage','a_taux_perte',
                'f_taux_retour','f_cout_retour'];
  inputs.forEach(function(id) {
    var el = document.getElementById(id);
    if (el) el.value = '';
  });
  document.getElementById('f_tva').value = '0.20';

  ['rows_paiement_simple','rows_paiement_avance','rows_frais_achat',
   'rows_marketplace','rows_indirects'].forEach(function(id) {
    var el = document.getElementById(id);
    if (el) el.innerHTML = '';
  });

  unitStates = {};

  // Re-init defaults
  if (currentMode === 'simple') {
    addPaiementSimpleRow('Carte bancaire', 1.5);
  } else {
    addPaiementAvanceRow('Carte bancaire', 1.5, 'pct', '');
    addIndirectRow('Temps passé par commande', '', 'eur', 'temps');
    addIndirectRow('Dépréciation du produit', '', 'eur', 'normal');
    addIndirectRow('Outils & SaaS', '', 'eur', 'normal');
  }

  document.getElementById('results-section').classList.remove('show');
  lastResult = null;
  try { localStorage.removeItem('upglide_calc_marge_v2'); } catch(e) {}
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ============================================================
   NAV
   ============================================================ */
var nav = document.getElementById('nav');
var burger = document.getElementById('burger');
var mobnav = document.getElementById('mobnav');
if (burger && mobnav) {
  burger.addEventListener('click', function() {
    var o = mobnav.classList.toggle('open');
    burger.classList.toggle('open', o);
    burger.setAttribute('aria-expanded', o ? 'true' : 'false');
    document.body.style.overflow = o ? 'hidden' : '';
  });
}
function closeMob() {
  if (mobnav) mobnav.classList.remove('open');
  if (burger) { burger.classList.remove('open'); burger.setAttribute('aria-expanded','false'); }
  document.body.style.overflow = '';
}
document.addEventListener('keydown', function(e){ if (e.key === 'Escape') closeMob(); });
if (nav) window.addEventListener('scroll', function(){ nav.classList.toggle('scrolled', window.scrollY > 10); }, { passive: true });

/* ============================================================
   AUTO-SAVE ON INPUT
   ============================================================ */
document.querySelectorAll('.field-input, .calc-card select').forEach(function(el) {
  el.addEventListener('input', saveState);
  el.addEventListener('change', saveState);
});

/* ============================================================
   INIT
   ============================================================ */
(function init() {
  restoreState();
  // Ensure default payment rows exist if no saved state
  if (currentMode === 'simple') {
    var sRows = document.getElementById('rows_paiement_simple');
    if (sRows && sRows.children.length === 0) {
      addPaiementSimpleRow('Carte bancaire', 1.5);
    }
  } else {
    var aRows = document.getElementById('rows_paiement_avance');
    if (aRows && aRows.children.length === 0) {
      addPaiementAvanceRow('Carte bancaire', 1.5, 'pct', '');
    }
    var iRows = document.getElementById('rows_indirects');
    if (iRows && iRows.children.length === 0) {
      addIndirectRow('Temps passé par commande', '', 'eur', 'temps');
      addIndirectRow('Dépréciation du produit', '', 'eur', 'normal');
      addIndirectRow('Outils & SaaS', '', 'eur', 'normal');
    }
  }
})();

;
function openDiag(){Calendly.initPopupWidget({url:'https://calendly.com/contact-upglide/30min'});return false;}