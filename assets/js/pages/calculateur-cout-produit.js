
var currentMode = 'simple';
var lastCalc = null;

function fmt(n, dec) {
  if (dec === undefined) dec = 2;
  return n.toFixed(dec).replace('.', ',');
}

function switchMode(mode) {
  currentMode = mode;
  document.getElementById('tab-simple').classList.toggle('active', mode === 'simple');
  document.getElementById('tab-precis').classList.toggle('active', mode === 'precis');
  document.getElementById('form-simple').style.display = mode === 'simple' ? 'block' : 'none';
  document.getElementById('form-precis').style.display = mode === 'precis' ? 'block' : 'none';
  document.getElementById('results-card').classList.remove('show');
  document.getElementById('simulation-card').classList.remove('show');
}

function calcTauxPrecis() {
  var v = parseFloat(document.getElementById('p_ventes').value) || 0;
  var r = parseFloat(document.getElementById('p_retours').value) || 0;
  document.getElementById('taux-calcule-val').textContent = v > 0 ? fmt(r / v * 100, 1) + '%' : '—';
}

function getInputs() {
  if (currentMode === 'simple') {
    var prix      = parseFloat(document.getElementById('s_prix').value)         || 0;
    var achat     = parseFloat(document.getElementById('s_achat').value)         || 0;
    var livraison = parseFloat(document.getElementById('s_livraison').value)     || 0;
    var pctPmt    = parseFloat(document.getElementById('s_paiement').value)      || 0;
    var taux      = parseFloat(document.getElementById('s_taux').value)          || 0;
    var coutRet   = parseFloat(document.getElementById('s_cout_retour').value)   || 0;
    var vMois     = parseFloat(document.getElementById('s_ventes_mois').value)   || 0;
    return { prix: prix, cogs: achat, emb: 0, port: livraison,
             fraisPaiement: prix * pctPmt / 100,
             taux: taux, coutRet: coutRet, ventesMois: vMois, isSimple: true };
  } else {
    var prix  = parseFloat(document.getElementById('p_prix').value)   || 0;
    var cogs  = parseFloat(document.getElementById('p_cogs').value)   || 0;
    var emb   = parseFloat(document.getElementById('p_emb').value)    || 0;
    var port  = parseFloat(document.getElementById('p_port').value)   || 0;
    var pct   = parseFloat(document.getElementById('p_pct').value)    || 0;
    var fixe  = parseFloat(document.getElementById('p_fixe').value)   || 0;
    var vt    = parseFloat(document.getElementById('p_ventes').value) || 0;
    var rt    = parseFloat(document.getElementById('p_retours').value)|| 0;
    var taux  = vt > 0 ? (rt / vt * 100) : 0;
    var coutRet = parseFloat(document.getElementById('p_cout_retour').value) || 0;
    var vMois   = parseFloat(document.getElementById('p_ventes_mois').value) || 0;
    return { prix: prix, cogs: cogs, emb: emb, port: port,
             fraisPaiement: (prix * pct / 100) + fixe,
             taux: taux, coutRet: coutRet, ventesMois: vMois, isSimple: false };
  }
}

function calculate() {
  var d = getInputs();
  if (d.prix === 0) { alert('Veuillez entrer un prix de vente.'); return; }

  var impactRetours = (d.taux / 100) * d.coutRet;
  var coutSansRet   = d.cogs + d.emb + d.port + d.fraisPaiement;
  var coutTotal     = coutSansRet + impactRetours;
  var margeEur      = d.prix - coutTotal;
  var margePct      = d.prix > 0 ? (margeEur / d.prix * 100) : 0;
  var perteMois     = d.ventesMois > 0 ? impactRetours * d.ventesMois : 0;

  lastCalc = { prix: d.prix, taux: d.taux, coutRet: d.coutRet,
               coutSansRet: coutSansRet, coutTotal: coutTotal,
               margeEur: margeEur, margePct: margePct, impactRetours: impactRetours };

  document.getElementById('res-cout-reel').textContent = fmt(coutTotal) + ' €';
  document.getElementById('res-cout-sans').textContent = 'Sans retours : ' + fmt(coutSansRet) + ' €';
  document.getElementById('res-marge-eur').textContent = fmt(margeEur) + ' €';
  document.getElementById('res-marge-eur').className   = 'result-value' + (margeEur < 0 ? ' neg' : ' highlight');
  document.getElementById('res-marge-pct').textContent = fmt(margePct, 1) + '% du prix de vente';
  document.getElementById('res-impact-retours').textContent = '−' + fmt(impactRetours) + ' €';
  document.getElementById('res-taux-affiche').textContent   = 'Taux de retour : ' + fmt(d.taux, 1) + '%';

  if (d.ventesMois > 0) {
    document.getElementById('res-perte-bloc').style.display = 'block';
    document.getElementById('res-perte-mois').textContent = '−' + fmt(perteMois) + ' €';
    document.getElementById('res-nb-ventes-mois').textContent = Math.round(d.ventesMois);
  } else {
    document.getElementById('res-perte-bloc').style.display = 'none';
  }

  var dot = document.getElementById('verdict-dot');
  dot.className = 'verdict-dot';
  if (margePct >= 30) {
    dot.classList.add('green');
    document.getElementById('verdict-text').textContent = 'Produit très rentable';
    document.getElementById('verdict-label').textContent = 'Marge réelle supérieure à 30% — continuez à surveiller les retours.';
  } else if (margePct >= 15) {
    dot.classList.add('orange');
    document.getElementById('verdict-text').textContent = 'Produit à surveiller';
    document.getElementById('verdict-label').textContent = 'Marge entre 15% et 30% — toute hausse du taux de retour peut fragiliser ce produit.';
  } else if (margePct >= 0) {
    dot.classList.add('red');
    document.getElementById('verdict-text').textContent = 'Marge dangereusement basse';
    document.getElementById('verdict-label').textContent = 'Moins de 15% de marge réelle — ce produit est vulnérable. Revoyez les coûts ou le pricing.';
  } else {
    dot.classList.add('red');
    document.getElementById('verdict-text').textContent = 'Produit destructeur de marge';
    document.getElementById('verdict-label').textContent = 'Marge négative — vous perdez de l\'argent à chaque vente.';
  }

  document.getElementById('bd-cogs').textContent     = fmt(d.cogs) + ' €';
  document.getElementById('bd-emb-row').style.display = d.isSimple ? 'none' : 'flex';
  document.getElementById('bd-emb').textContent      = fmt(d.emb) + ' €';
  document.getElementById('bd-port').textContent     = fmt(d.port) + ' €';
  document.getElementById('bd-paiement').textContent = fmt(d.fraisPaiement) + ' €';
  document.getElementById('bd-retours').textContent  = fmt(impactRetours) + ' €';
  document.getElementById('bd-total').textContent    = fmt(coutTotal) + ' €';

  document.getElementById('results-card').classList.add('show');

  var slider = document.getElementById('sim-slider');
  slider.max   = Math.max(Math.ceil(d.taux * 1.5), 20);
  slider.value = Math.max(0, Math.round(d.taux / 2 * 2) / 2);
  updateSimulation();
  document.getElementById('simulation-card').classList.add('show');

  document.getElementById('results-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function updateSimulation() {
  if (!lastCalc) return;
  var tauxCible = parseFloat(document.getElementById('sim-slider').value);
  document.getElementById('sim-slider-val').textContent = fmt(tauxCible, 1) + '%';

  var margeApres    = lastCalc.prix - (lastCalc.coutSansRet + (tauxCible / 100) * lastCalc.coutRet);
  var margePctApres = lastCalc.prix > 0 ? (margeApres / lastCalc.prix * 100) : 0;
  var gain          = margeApres - lastCalc.margeEur;

  document.getElementById('sim-before-marge').textContent = fmt(lastCalc.margeEur) + ' €';
  document.getElementById('sim-before-label').textContent = fmt(lastCalc.margePct, 1) + '% — taux ' + fmt(lastCalc.taux, 1) + '%';
  document.getElementById('sim-after-marge').textContent  = fmt(margeApres) + ' €';
  document.getElementById('sim-after-label').textContent  = fmt(margePctApres, 1) + '% — taux ' + fmt(tauxCible, 1) + '%';

  var gainEl = document.getElementById('sim-gain-val');
  gainEl.textContent = (gain >= 0 ? '+' : '') + fmt(gain) + ' €';
  gainEl.style.color = gain >= 0 ? '#16A34A' : '#DC2626';
  document.getElementById('sim-gain-label').textContent = gain >= 0
    ? 'de marge unitaire récupérée par rapport à la situation actuelle'
    : 'de marge unitaire perdue par rapport à la situation actuelle';
}

var nav = document.getElementById('nav');
var burger = document.getElementById('burger');
var mobnav = document.getElementById('mobnav');
if (burger && mobnav) {
  burger.addEventListener('click', function() {
    var o = mobnav.classList.toggle('open');
    burger.classList.toggle('open', o);
    document.body.style.overflow = o ? 'hidden' : '';
  });
}
function closeMob() {
  if (mobnav) mobnav.classList.remove('open');
  if (burger) burger.classList.remove('open');
  document.body.style.overflow = '';
}
document.addEventListener('keydown', function(e){ if (e.key === 'Escape') closeMob(); });
if (nav) window.addEventListener('scroll', function(){ nav.classList.toggle('scrolled', window.scrollY > 10); }, { passive: true });

;
function openDiag(){Calendly.initPopupWidget({url:'https://calendly.com/contact-upglide/30min'});return false;}