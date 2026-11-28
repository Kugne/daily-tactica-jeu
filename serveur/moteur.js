// Généré par outils/paquet_serveur.js — ne pas modifier à la main.
globalThis.window = globalThis;
(function (racine) {
  "use strict";
  let JOURNAL = null;   // DT : tableau qui reçoit chaque dé lancé, ou null
  const ALIAS = { ignorescover: "anticover", ignorecover: "anticover", ignoresregeneration: "antiregen" };
  function cle(nom) {
    const c = String(nom || "").replace(/\s*\(.*$/, "").replace(/ Aura$/i, "").toLowerCase().replace(/[^a-z0-9]/g, "");
    return ALIAS[c] || c;
  }
  function param(nom) {
    const m = String(nom || "").match(/\((\d+)\)/);
    return m ? +m[1] : 0;
  }
  function regle(nom) { return { nom: String(nom).trim(), cle: cle(nom), x: param(nom) }; }
  function creerAlea(graine) {            // générateur reproductible (mulberry32)
    let s = (graine >>> 0) || 1;
    return function d6() {
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return 1 + Math.floor((((t ^ (t >>> 14)) >>> 0) / 4294967296) * 6);
    };
  }
  const SANS_EFFET = new Set(("hero uniquehero fast slow strider flying scout ambush infiltrate vanguard fanatic aircraft transport immobile " +
    "agile enhancedagile lustbound enhancedlustbound scurry enhancedscurry quick rapidadvance rapidrush rapidcharge musician " +
    "bounding dash nimble enhancednimble wolfborn enhancedwolfborn rapidblink enhancedrapidblink teleport swift " +
    "harassing enhancedharassing guerrilla enhancedguerrilla hitrun enhancedhitrun hitrunfighter hitrunshooter " +
    "caster castergroup spellamplifier spellconduit spellaccumulator spelldrain castingbuff " +
    "battleborn honorcode steadfast reinforcement split spawn reanimation mend " +
    "repelambushers ambushbeacon ambushredeployment rapidambush redeployment coordinate delayedaction " +
    "inquisitorialagent martialprowess extendedbuffrange speedfeat quickshot quickthrow indirect limited " +
    "takedown cumbersome artillery anticover").split(" "));
  const SOUTIEN = /(buff|mark|debuff|tag|target|spotter|feat|aura)$/;
  const GEREES = new Set(("tough fearless fear armor regeneration selfrepair enhancedselfrepair plaguebound enhancedplaguebound " +
    "protected enhancedprotected knightborn enhancedknightborn warding enhancedwarding spellresistance " +
    "stealth evasive meleeevasion dodge machinefog enhancedmachinefog changebound enhancedchangebound screened enhancedscreened " +
    "entrenched versatiledefense fortified enhancedfortified guardian enhancedguardian primeborn sturdy enhancedsturdy " +
    "guarded enhancedguarded shielded holdtheline enhancedholdtheline hivebond enhancedhivebond valiant enhancedvaliant banner bravery " +
    "noretreat goodshot badshot precise imprecise precisionfighter precisioncharge targetingvisor enhancedtargetingvisor brutalgunner enhancedbrutalgunner " +
    "furious relentless devout enhanceddevout ferocious enhancedferocious brutal enhancedbrutal " +
    "bloodborn enhancedbloodborn predatorshooter increasedshootingrange clanwarrior enhancedclanwarrior primal enhancedprimal predator enhancedpredator " +
    "havocbound enhancedhavocbound piercingwarrior enhancedpiercingwarrior piercingcharge piercingmarksman " +
    "meleeslayer slayer rangedslayer warbound enhancedwarbound infected enhancedinfected violent enhancedviolent " +
    "mischievous enhancedmischievous scrapper enhancedscrapper vicious enhancedvicious " +
    "versatileexpert versatilewarrior enhancedversatilewarrior watchborn enhancedwatchborn unpredictable unpredictablefighter unpredictableshooter " +
    "impact heavyimpact ravage counter unwieldy darkborn enhanceddarkborn shadowborn enhancedshadowborn shrouded enhancedshrouded " +
    "rangedshrouding meleeshrouding highborn enhancedhighborn extrareach enhancedextrareach " +
    "ap blast reliable surge rending deadly bane assault thrust shred unstoppable fracture lacerate obliterate hazardous " +
    "smash shatter reap puncture antiregen fragment destructive purge disintegrate decimate pierce demolish scourge").split(" "));
  function aRegle(u, k) { return u.regles.some((r) => r.cle === k); }
  function valRegle(u, k) { const r = u.regles.find((r) => r.cle === k); return r ? (r.x || 1) : 0; }
  function aSpe(w, k) { return w.speciales.some((r) => r.cle === k); }
  function valSpe(w, k) { const r = w.speciales.find((r) => r.cle === k); return r ? (r.x || 1) : 0; }
  function preparer(donnee, opts = {}) {
    const regles = (donnee.regles || []).map(regle);
    const combine = opts.combine ? 2 : 1;
    const taille = donnee.taille * combine;
    let defense = donnee.defense;
    const armure = regles.find((r) => r.cle === "armor");
    if (armure && armure.x) defense = Math.min(defense, armure.x);
    const armes = (donnee.armes || []).map((a) => ({
  nom: a.nom, nombre: a.nombre * combine, portee: a.portee || 0, attaques: a.attaques || 0, pa: a.pa || 0,
  speciales: (a.speciales || []).filter((s) => !/^-|\d+x /.test(s)).map(regle),
    }));
    for (const a of armes) if (aSpe(a, "hazardous")) a.pa = Math.max(a.pa, 4);
    const U = { nom: donnee.nom, taille, qualite: donnee.qualite, defense, tough: Math.max(1, donnee.tough || 1),
  cout: (donnee.cout || 0) * combine, regles, armes, heros: null };
    if (opts.heros) {
  const H = preparer(opts.heros);
  const aurasH = H.regles.filter((r) => / Aura$/i.test(r.nom));
  const aurasU = U.regles.filter((r) => / Aura$/i.test(r.nom));
  U.regles = U.regles.concat(aurasH.filter((r) => !U.regles.some((x) => x.cle === r.cle)));
  H.regles = H.regles.concat(aurasU.filter((r) => !H.regles.some((x) => x.cle === r.cle)));
  U.heros = H;
  U.cout += H.cout;
    }
    const buffs = [...U.regles, ...(U.heros ? U.heros.regles : [])].filter((r) => / Buff$/i.test(r.nom));
    for (const b of buffs) {
  const base = b.nom.replace(/ Buff$/i, "");
  const m = base.match(/^(.+?) in Melee$/i);
  const effet = regle(m ? m[1] : base);
  if (!GEREES.has(effet.cle)) continue;
  for (const P of [U, U.heros].filter(Boolean)) {
  if (m) { for (const a of P.armes) if ((!a.portee || aSpe(a, "assault")) && !aSpe(a, effet.cle)) a.speciales.push(Object.assign({}, effet)); }
  else if (!aRegle(P, effet.cle)) P.regles.push(Object.assign({}, effet));
  for (const r of P.regles) if (r.nom === b.nom) r.applique = true;
  }
    }
    for (const P of [U, U.heros].filter(Boolean)) for (const r of P.regles.slice()) {
  const m = r.nom.replace(/ Aura$/i, "").match(/^(.+?) (in Melee|when Shooting)$/i);
  if (!m || / Buff$/i.test(r.nom)) continue;
  const effet = regle(m[1]);
  if (!GEREES.has(effet.cle)) continue;
  const melee = /melee/i.test(m[2]);
  for (const a of P.armes) if ((melee ? (!a.portee || aSpe(a, "assault")) : a.portee > 0) && !aSpe(a, effet.cle)) a.speciales.push(Object.assign({}, effet, melee ? {} : { tirSeul: true }));
  r.applique = true;
    }
    return U;
  }
  function reglesNonSimulees(u) {
    const vues = new Set(), liste = [];
    const voir = (r) => {
  if (vues.has(r.cle)) return; vues.add(r.cle);
  if (GEREES.has(r.cle) || SANS_EFFET.has(r.cle) || r.applique) return;
  liste.push(r.nom.replace(/\(\d+\)$/, "(X)") + (SOUTIEN.test(r.cle) ? " (soutien)" : ""));
    };
    u.regles.forEach(voir); u.armes.forEach((a) => a.speciales.forEach(voir));
    if (u.heros) { u.heros.regles.forEach(voir); u.heros.armes.forEach((a) => a.speciales.forEach(voir)); }
    return liste;
  }
  function estStatique(U) {
    return aRegle(U, "immobile") || aRegle(U, "artillery") || (U.armes || []).some((a) => a.portee && aSpe(a, "indirect"));
  }
  function bougeParDefaut(ctx, B) { if (ctx.cibleABouge === undefined) ctx.cibleABouge = !estStatique(B); return ctx; }
  function protegeImmobile(cible, k, ctx) {
    if (!aRegle(cible, k) && !aRegle(cible, "enhanced" + k)) return false;
    return aRegle(cible, "enhanced" + k) || !(ctx && ctx.cibleABouge);
  }
  function loin(ctx) { return ctx.phase === "tir" ? ctx.distance > 9 : ctx.distance > 6; }
  function porteeArme(att, cible, a, ctx) {
    if (ctx.phase !== "tir") return a.portee;
    let p = a.portee;
    if (aRegle(att, "enhancedhighborn")) p += 8; else if (aRegle(att, "highborn")) p += 4;
    if (aRegle(att, "enhancedextrareach")) p += 8; else if (aRegle(att, "extrareach")) p += 4;
    if (aRegle(att, "increasedshootingrange")) p += 6;
    let malus = 0;
    for (const k of ["darkborn", "shadowborn", "shrouded", "rangedshrouding"]) if (protegeImmobile(cible, k, ctx)) malus = 4;
    if (malus) p = Math.max(6, p - malus);
    if (aRegle(cible, "aircraft")) p -= 12;   // Aircraft : −12" de portée pour qui le vise
    return p;
  }
  function porteeCharge(att, cible, ctx) {
    if (aRegle(cible, "aircraft") || aRegle(att, "aircraft")) return 0;   // Aircraft : ne charge pas, ne peut pas être chargé
    let p = 12;
    if (aRegle(att, "fast")) p += 4;
    if (aRegle(att, "slow")) p -= 4;
    if (aRegle(att, "enhancedlustbound") || aRegle(att, "enhancedscurry") || aRegle(att, "enhancedagile")) p += 4;
    else if (aRegle(att, "lustbound") || aRegle(att, "scurry") || aRegle(att, "agile") || aRegle(att, "quick")) p += 2;
    if (aRegle(att, "rapidcharge")) p += 4;
    if (aRegle(att, "enhancedhighborn")) p += 4; else if (aRegle(att, "highborn")) p += 2;
    let malus = 0;
    for (const k of ["darkborn", "shadowborn", "shrouded", "meleeshrouding"]) if (protegeImmobile(cible, k, ctx)) malus = 2;
    return Math.max(6, p - malus);
  }
  function choixPolyvalent(att, cible) {
    return att.qualite >= 4 || cible.defense >= 5 ? "toucher" : "pa";
  }
  function etatCible(c, ctx) { return ctx.cibleEtat === "shaken" || ctx.cibleEtat === "fatigue"; }
  function modToucher(att, cible, a, ctx, choix, R) {
    let m = 0;
    const tir = ctx.phase === "tir", charge = ctx.phase === "melee" && ctx.charge;
    const ln = loin(ctx);
    const f = (cond, v, txt) => { if (cond) { m += v; if (R) R.push((v > 0 ? "+" : "−") + Math.abs(v) + " " + txt); } };
    f(tir && aRegle(att, "goodshot"), 1, "Good Shot");
    f(tir && aRegle(att, "badshot"), -1, "Bad Shot");
    f(aRegle(att, "precise") || aSpe(a, "precise"), 1, "Precise");
    f(aSpe(a, "imprecise") || aRegle(att, "imprecise"), -1, "Imprecise");
    f(charge && aSpe(a, "thrust"), 1, "Thrust (en charge)");
    f(ctx.phase === "melee" && aRegle(att, "precisionfighter"), 1, "Precision Fighter");
    f(charge && aRegle(att, "precisioncharge"), 1, "Precision Charge");
    f(!!ctx.cibleMarquee, 1, "cible marquée (Precision Target, Spotting…)");
    f(tir && ctx.distance > 12 && aRegle(att, "artillery"), 1, "Artillery (plus de 12\")");
    f(!!choix.toucher, 1, choix.toucherTxt || "choix +1 pour toucher");
    f(!!ctx.bonusToucher, ctx.bonusToucher || 0, "sort");
    f(!!ctx.malusToucher, -(ctx.malusToucher || 0), "sort adverse");
    if (!aSpe(a, "unstoppable")) {
  f(tir && ctx.distance > 9 && aRegle(cible, "stealth"), -1, "Stealth de la cible");
  f(aRegle(cible, "aircraft"), -1, "Aircraft (cible)");
  for (const k of ["machinefog", "changebound", "screened"]) f(aRegle(cible, k) && (!ctx.cibleABouge || aRegle(cible, "enhanced" + k)), -1, nomRegle(cible, k) + " de la cible");
  f(tir && ctx.distance > 12 && aRegle(cible, "artillery") && !ctx.cibleABouge, -1, "Artillery de la cible (plus de 12\", pas bougé)");
  f(aRegle(cible, "evasive"), -1, "Evasive de la cible");
  f(ctx.phase === "melee" && aRegle(cible, "meleeevasion"), -1, "Melee Evasion de la cible");
  f(ctx.phase === "melee" && aRegle(cible, "dodge") && !ctx.cibleFatiguee, -1, "Dodge de la cible");
  f(tir && ctx.distance > 12 && aRegle(cible, "entrenched"), -1, "Entrenched de la cible");
  f(!ctx.cibleABouge && aRegle(cible, "versatiledefense") && ctx.vdChoix === "toucher", -1, "Versatile Defense de la cible");
    } else if (R) R.push("Unstoppable : malus adverses ignorés");
    return m;
  }
  function nomRegle(u, k) { const r = u.regles.find((r) => r.cle === k); return r ? r.nom : k; }
  function paArme(att, cible, a, ctx, choix, cibleVivants, R) {
    let pa = a.pa;
    const tir = ctx.phase === "tir", charge = ctx.phase === "melee" && ctx.charge, ln = loin(ctx);
    const f = (cond, v, txt) => { if (cond) { pa += v; if (R) R.push("+" + v + " " + txt); } };
    f(charge && aSpe(a, "thrust"), 1, "Thrust (en charge)");
    f(aRegle(att, "enhancedhavocbound") || (aRegle(att, "havocbound") && !ctx.pasPlusProche), 1, "Havocbound");
    f(aRegle(att, "enhancedpiercingwarrior") || (aRegle(att, "piercingwarrior") && !ctx.pasPlusProche), 1, "Piercing Warrior");
    f(charge && aRegle(att, "piercingcharge"), 1, "Piercing Charge");
    f(tir && ctx.distance > 9 && aRegle(att, "piercingmarksman"), 1, "Piercing Marksman");
    const gros = cible.tough >= 3;
    f(gros && charge && (aRegle(att, "meleeslayer") || aRegle(att, "slayer")), 2, "Slayer contre Tough 3+");
    f(gros && tir && (aRegle(att, "rangedslayer") || aRegle(att, "slayer")), 2, "Slayer contre Tough 3+");
    f(gros && aSpe(a, "disintegrate"), 2, "Disintegrate contre Tough 3+");
    f(cible.defense <= 3 && aSpe(a, "puncture"), 2, "Puncture contre Defense 2-3+");
    f(aSpe(a, "destructive") && cibleVivants * 2 > cible.taille, 1, "Destructive");
    f(aSpe(a, "demolish") && ctx.couvert, 1, "Demolish (cible près d'un décor)");
    f(tir && aSpe(a, "pierce") && ctx.distance > a.portee / 2, 1, "Pierce (plus de la moitié de la portée)");
    f(aSpe(a, "purge") && etatCible(cible, ctx), 2, "Purge (cible Shaken ou Fatigued)");
    f(!!choix.pa, 1, choix.paTxt || "choix AP+1");
    if (ctx.malusPA && pa > 0) { pa--; if (R) R.push("−1 sort adverse"); }
    return pa;
  }
  function lancerTouches(att, cible, a, n, ctx, d6, cibleVivants) {
    const touches = [];
    if (n <= 0 || a.attaques <= 0) return touches;
    const tir = ctx.phase === "tir", charge = ctx.phase === "melee" && ctx.charge, ln = loin(ctx);
    const fatigue = ctx.phase === "melee" && ctx.attaquantFatigue;
    const choix = {};
    const poly = aRegle(att, "versatileexpert") ||
  ((aRegle(att, "watchborn") || aRegle(att, "versatilewarrior")) && (!ctx.pasPlusProche || aRegle(att, "enhancedwatchborn") || aRegle(att, "enhancedversatilewarrior")));   // 3.6.1 : cible la plus proche
    if (poly) { const c = choixPolyvalent(att, cible); choix[c] = true; choix[c + "Txt"] = "choix polyvalent (" + (aRegle(att, "versatileexpert") ? "Versatile Expert" : "Watchborn / Versatile Warrior") + ")"; }
    const impr = aRegle(att, "unpredictable") || (tir && aRegle(att, "unpredictableshooter")) || (!tir && aRegle(att, "unpredictablefighter"));
    if (impr) { if (d6() <= 3) choix.pa = (choix.pa || 0) + 1; else choix.toucher = (choix.toucher || 0) + 1; }
    const q = aSpe(a, "reliable") ? 2 : att.qualite;
    const m = modToucher(att, cible, a, ctx, choix);
    const pa0 = paArme(att, cible, a, ctx, choix, cibleVivants);
    let bonus6 = 0;
    if (aSpe(a, "surge")) bonus6++;
    if (charge && (aRegle(att, "furious") || aSpe(a, "furious"))) bonus6++;
    if (tir && ctx.distance > 9 && (aRegle(att, "relentless") || aSpe(a, "relentless"))) bonus6++;
    for (const k of ["devout", "ferocious", "brutal"]) if (aRegle(att, k) && (aRegle(att, "enhanced" + k) || !ctx.pasPlusProche)) bonus6++;
    if (tir) for (const k of ["targetingvisor", "brutalgunner"]) if (aRegle(att, "enhanced" + k) || (aRegle(att, k) && !ctx.pasPlusProche)) bonus6++;
    let seuilExtra = 7;
    for (const k of ["bloodborn", "clanwarrior", "primal", "predator"]) if (aRegle(att, k)) seuilExtra = Math.min(seuilExtra, aRegle(att, "enhanced" + k) ? 5 : 6);
    if (ctx.phase === "tir" && aRegle(att, "predatorshooter")) seuilExtra = Math.min(seuilExtra, 6);
    const pa6 = aSpe(a, "shatter") ? 3 : aSpe(a, "rending") ? 4 : aSpe(a, "fracture") ? 2 : 0;
    const total = n * a.attaques;
    let extra = 0;
    const jet = (peutGenerer) => {
  const r = d6();
  let reussi, six = false;
  if (fatigue) { reussi = r === 6; }
  else { reussi = r === 6 || (r !== 1 && r + m >= q); six = r === 6; }
  if (JOURNAL) JOURNAL.push({ e: "touche", att: att.nom, arme: a.nom, r, ok: reussi, bonus: reussi && six && bonus6 > 0 ? bonus6 : 0, besoin: fatigue ? 6 : Math.max(2, Math.min(6, q - m)), fatigue });   // DT
  if (!reussi) return;
  if (peutGenerer && !fatigue && r >= seuilExtra) extra++;
  const t = { pa: pa0 + (six ? pa6 : 0), six };
  touches.push(t);
  if (six) for (let i = 0; i < bonus6; i++) touches.push({ pa: pa0, six: false });
    };
    for (let i = 0; i < total; i++) jet(true);
    for (let i = 0; i < extra; i++) jet(false);
    const blast = valSpe(a, "blast");
    if (blast > 1) {
  const k = Math.min(blast, cibleVivants);
  const base = touches.slice();
  for (const t of base) for (let i = 1; i < k; i++) touches.push({ pa: t.pa, six: false });
    }
    return touches;
  }
  function seuilIgnorer(cible, a, ctx) {
    let s = 7;
    const ignoreRegen = ["bane", "rending", "unstoppable", "obliterate", "puncture", "disintegrate", "antiregen"].some((k) => aSpe(a, k));
    if (aRegle(cible, "regeneration") && !ignoreRegen) s = Math.min(s, 5);
    for (const k of ["selfrepair", "plaguebound", "protected"]) if (aRegle(cible, k)) s = Math.min(s, aRegle(cible, "enhanced" + k) ? 5 : 6);
    if (ctx.sort) { if (["knightborn", "warding", "spellresistance"].some((k) => aRegle(cible, k))) s = Math.min(s, 2); return s; }
    for (const k of ["knightborn", "warding"]) if (aRegle(cible, k) && (!ctx.cibleABouge || aRegle(cible, "enhanced" + k))) s = Math.min(s, 6);
    if (aRegle(cible, "spellresistance")) s = Math.min(s, 6);
    return s;
  }
  function paramsDefense(att, cible, a, ctx, vivantsCible, R) {
    const tir = ctx.phase === "tir", ln = loin(ctx);
    const pierce = aSpe(a, "pierce");
    let bonusDef = 0;
    const f = (cond, txt) => { if (cond) { bonusDef++; if (R) R.push("+1 " + txt); } };
    const blastOuAntiCouvert = aSpe(a, "blast") || aSpe(a, "anticover") || aSpe(a, "demolish");
    if (!pierce) {
  f(tir && ctx.couvert && !blastOuAntiCouvert, "couvert");
  for (const k of ["sturdy", "guarded"]) f(aRegle(cible, k) && (!ctx.cibleABouge || aRegle(cible, "enhanced" + k)), nomRegle(cible, k));
  f(aRegle(cible, "shielded") && !ctx.sort, "Shielded");
  f(!ctx.cibleABouge && aRegle(cible, "versatiledefense") && ctx.vdChoix === "defense", "Versatile Defense");
    } else if (R) R.push("Pierce : bonus de Défense ignorés");
    if (ctx.malusDefense) { bonusDef -= ctx.malusDefense; if (R) R.push("−1 sort"); }
    if (R && tir && ctx.couvert && blastOuAntiCouvert && !pierce) R.push("couvert ignoré (" + (aSpe(a, "blast") ? "Blast" : "Anti-Cover") + ")");
    let reduction = 0, nomRed = "";
    if (!aSpe(a, "unstoppable")) for (const k of ["fortified", "guardian", "primeborn"]) if (aRegle(cible, k)) { const v = aRegle(cible, "enhanced" + k) ? 2 : 1; if (v > reduction) { reduction = v; nomRed = nomRegle(cible, k); } }
    let relance = 7, nomRel = "";
    const r6 = (cond, v, txt) => { if (cond && v < relance) { relance = v; nomRel = txt; } };
    r6(aSpe(a, "bane"), 6, "Bane"); r6(aSpe(a, "lacerate"), 6, "Lacerate");
    for (const k of ["mischievous", "scrapper", "vicious"]) if (aRegle(att, k)) r6(true, aRegle(att, "enhanced" + k) ? 5 : 6, nomRegle(att, aRegle(att, "enhanced" + k) ? "enhanced" + k : k));
    r6(aSpe(a, "smash") && tir && ctx.distance > a.portee / 2, 6, "Smash");
    r6(aSpe(a, "decimate") && vivantsCible * 2 > cible.taille, 6, "Decimate");
    r6(aSpe(a, "obliterate") && cible.tough >= 3, 4, "Obliterate");   // 3.6.1 : relance des 4-6
    r6(aSpe(a, "fragment") && cible.defense >= 4, 4, "Fragment");   // 3.6.1 : Defense 4+ à 6+, relance des 4-6
    r6(aSpe(a, "reap") && etatCible(cible, ctx), 4, "Reap");   // 3.6.1 : relance des 4-6 (avant 5-6)
    let plus1 = 0; const noms1 = [];
    if (aSpe(a, "shred")) { plus1++; noms1.push("Shred"); }
    for (const k of ["warbound", "infected", "violent"]) if (aRegle(att, k) && (aRegle(att, "enhanced" + k) || !ctx.pasPlusProche)) { plus1++; noms1.push(nomRegle(att, k)); }   // 3.6.1 : Warbound et Violent contre la cible la plus proche
    return { bonusDef, reduction, nomRed, relance, nomRel, plus1, noms1, scourge: aSpe(a, "scourge"), deadly: valSpe(a, "deadly"), ign: seuilIgnorer(cible, a, ctx) };
  }
  function etatInitial(U) { return { vivants: U.taille, blessures: 0, hVie: U.heros ? U.heros.tough : 0, pertesPV: 0, scourge: 0 }; }
  function vivantsT(U, e) { return e.vivants + (U.heros && e.hVie > 0 ? 1 : 0); }
  function detruit(U, e) { return vivantsT(U, e) <= 0; }
  function defenseur(U, e) { return e.vivants > 0 || !U.heros ? U : U.heros; }
  function tailleT(U) { return U.taille + (U.heros ? 1 : 0); }
  function encaisser(att, U, a, touches, ctx, d6, etat) {
    if (!touches.length || detruit(U, etat)) return;
    let def = null, P = null;
    for (const t of touches) {
  if (detruit(U, etat)) break;
  const d = defenseur(U, etat);
  if (d !== def) { def = d; P = paramsDefense(att, d, a, ctx, vivantsT(U, etat)); }
  const pa = Math.max(0, t.pa - P.reduction);
  const bloque = (r) => r === 6 || (r !== 1 && r - pa + P.bonusDef >= def.defense);
  let r = d6();
  if (bloque(r) && r >= P.relance) r = d6();
  if (JOURNAL) JOURNAL.push({ e: "sauvegarde", def: d.nom, r, ok: bloque(r), besoin: Math.max(2, Math.min(6, d.defense + pa - P.bonusDef)) });   // DT
  if (bloque(r)) continue;
  let blessures = 1 + (r === 1 ? P.plus1 : 0);
  if (r === 1 && P.scourge) etat.scourge += 2;
  const garder = (n) => { if (P.ign >= 7) return n; let k = 0; for (let i = 0; i < n; i++) if (d6() < P.ign) k++; return k; };
  if (P.deadly > 1) {
  for (let i = 0; i < blessures && !detruit(U, etat); i++) { const w = garder(P.deadly); if (w) appliquerBlessures(U, etat, w, true); }
  } else {
  const w = garder(blessures);
  if (w) appliquerBlessures(U, etat, w, false);
  }
    }
  }
  function appliquerBlessures(U, etat, n, sansReport) {
    while (n > 0 && !detruit(U, etat)) {
  let pris;
  if (etat.vivants > 0) {
  pris = Math.min(n, U.tough - etat.blessures);
  etat.blessures += pris;
  if (etat.blessures >= U.tough) { etat.vivants--; etat.blessures = 0; }
  } else {
  pris = Math.min(n, etat.hVie);
  etat.hVie -= pris;
  }
  etat.pertesPV += pris; n -= pris;
  if (sansReport) return;          // Deadly : une seule figurine
    }
  }
  function impact(prof, U, ctx, d6, etat, nbFig) {
    if (ctx.attaquantFatigue) return;
    const lourd = valRegle(prof, "heavyimpact"), x = lourd || valRegle(prof, "impact");
    if (!x || nbFig <= 0) return;
    let touches = 0;
    for (let i = 0; i < x * nbFig; i++) if (d6() >= 2) touches++;
    const arme = { nom: "Impact", portee: 0, attaques: 0, pa: lourd ? 1 : 0, speciales: [] };
    encaisser(prof, U, arme, Array.from({ length: touches }, () => ({ pa: arme.pa, six: false })), ctx, d6, etat);
  }
  function ravage(prof, U, ctx, d6, etat, nbFig) {
    const x = valRegle(prof, "ravage");
    if (!x || ctx.attaquantFatigue || nbFig <= 0) return;
    let n = 0;
    for (let i = 0; i < x * nbFig; i++) if (d6() === 6) n++;
    const ign = seuilIgnorer(defenseur(U, etat), { speciales: [] }, ctx);
    for (let i = 0; i < n; i++) if (ign >= 7 || d6() < ign) appliquerBlessures(U, etat, 1, false);
  }
  function chaqueProfil(U, e, fn) {
    if (e.vivants > 0) fn(U, U.taille > 1 ? e.vivants : 1);
    if (U.heros && e.hVie > 0) fn(U.heros, 1);
  }
  function armesActives(U, ctx, cibleProf, e) {
    const res = [];
    const ajoute = (prof, vivants, total) => {
  for (const a of prof.armes) {
  const melee = !a.portee;
  let ok;
  if (ctx.phase === "tir") ok = !melee && !aSpe(a, "crossingstrike") && porteeArme(prof, cibleProf, a, ctx) >= ctx.distance;
  else ok = melee || aSpe(a, "assault");
  if (!ok) continue;
  const n = total > 1 ? Math.ceil(a.nombre * vivants / total - 1e-9) : a.nombre;
  if (n > 0) res.push({ prof, a, n });
  }
    };
    const v = e ? e.vivants : U.taille;
    if (v > 0) ajoute(U, v, U.taille);
    if (U.heros && (!e || e.hVie > 0)) ajoute(U.heros, 1, 1);
    return res;
  }
  function qualiteMoral(U, e) { return U.heros && e.hVie > 0 ? Math.min(U.qualite, U.heros.qualite) : U.qualite; }
  function testMoral(U, e, ctx, d6) {
    if (ctx.etatTestant === "shaken") return false;
    let m = 0;
    const ln = ctx.loinPourCible;
    for (const k of ["holdtheline", "hivebond", "valiant"]) if (aRegle(U, k) && (!ctx.aBouge || aRegle(U, "enhanced" + k))) m++;
    if (aRegle(U, "banner") || aRegle(U, "bravery")) m++;
    if (ctx.bonusMoral) m += ctx.bonusMoral;
    const r = d6();
    const okM = r === 6 || (r !== 1 && r + m >= qualiteMoral(U, e));
    if (JOURNAL) JOURNAL.push({ e: "moral", u: U.nom, r, ok: okM, besoin: Math.max(2, Math.min(6, qualiteMoral(U, e) - m)), bonus: m });   // DT
    if (okM) return true;
    if (aRegle(U, "fearless")) { const f = d6(); if (JOURNAL) JOURNAL.push({ e: "fearless", u: U.nom, r: f, ok: f >= 4, besoin: 4 }); if (f >= 4) return true; }   // DT
    if (aRegle(U, "noretreat")) return "noretreat";
    return false;
  }
  function moitie(U, e) {
    const t = tailleT(U);
    if (t > 1) return vivantsT(U, e) * 2 <= t;
    return (U.tough - e.pertesPV) * 2 <= U.tough;
  }
  function noRetreat(U, e, d6) {
    const reste = (e.vivants > 0 ? (e.vivants - 1) * U.tough + (U.tough - e.blessures) : 0) + (U.heros ? e.hVie : 0);
    let n = 0;
    for (let i = 0; i < reste; i++) if (d6() <= 3) n++;
    appliquerBlessures(U, e, n, false);
  }
  function lireSort(sort, index) {
    const nom = sort.nom.replace(/\s*\(\d+\)\s*$/, "").trim();
    const mc = sort.nom.match(/\((\d+)\)\s*$/);
    const cout = sort.cout ? +sort.cout : mc ? +mc[1] : Math.floor((index || 0) / 2) + 1;
    const t = sort.texte.replace(/\s+/g, " ");
    const res = { nom, cout, texte: t, mode: "aucun" };
    let m;
    if ((m = t.match(/takes? (\d+) hits?(?: each)?(?: with (.+?))?(?: each)?\./i))) {
  res.mode = "degats"; res.n = +m[1];
  const spe = m[2] ? m[2].split(/,\s*|\s+and\s+/).map((x) => x.trim()).filter(Boolean) : [];
  const pa = spe.find((x) => /^AP\(\d+\)$/.test(x));
  res.arme = { nom: nom, nombre: 1, portee: 0, attaques: 0, pa: pa ? param(pa) : 0, speciales: spe.filter((x) => x !== pa).map(regle) };
  res.des6 = /Roll as many dice as hits/i.test(t);
  res.figurine = /enemy model/i.test(t);
  return res;
    }
    const lireEffet = (e) => {
  const out = { regles: [], spe: [], toucher: 0, phase: null, moral: 0 };
  let x;
  if ((x = e.match(/^\+(\d) to hit rolls(?: when (shooting|attacking)| in (melee))?/i))) { out.toucher = +x[1]; out.phase = x[2] === "shooting" ? "tir" : x[3] ? "melee" : null; }
  else if (/\+1 to Morale Test/i.test(e)) out.moral = 1;
  else if (/^\+1 to Defense rolls$/i.test(e)) out.regles.push("Shielded");
  else if ((x = e.match(/^(.+?) on (?:its|their) weapons(?: (in melee|when shooting))?(?: when attacking)?$/i))) { out.spe.push(x[1]); out.phase = x[2] === "in melee" ? "melee" : x[2] ? "tir" : null; }
  else if ((x = e.match(/^(.+?) when Shooting$/i))) { out.spe.push(x[1]); out.phase = "tir"; }
  else if ((x = e.match(/^(.+?) in Melee$/i))) { out.spe.push(x[1]); out.phase = "melee"; }
  else if (/^(AP\(\d+\)|Rending|Bane|Shred|Surge|Reliable|Thrust|Unstoppable|Deadly\(\d+\)|Blast\(\d+\)|Puncture|Fracture|Shatter|Smash|Lacerate|Destructive|Pierce|Decimate|Demolish|Precise)$/i.test(e)) out.spe.push(e);   // effet d'arme
  else out.regles.push(e);
  return out;
    };
    if ((m = t.match(/friendly units? .*?which gets? (.+?) once/i))) { res.mode = "bonus"; res.effet = lireEffet(m[1].trim()); }
    else if ((m = t.match(/enemy units? .*?which friendly units? gets? (.+?) (?:on their weapons )?(?:(when shooting|in melee) )?against/i))) {
  res.mode = "bonus"; res.effet = lireEffet(m[1].trim());
  if (m[2]) res.effet.phase = m[2] === "in melee" ? "melee" : "tir";
    } else if (/which gets? -1 to hit rolls/i.test(t)) { res.mode = "malus"; res.malusToucher = 1; }
    else if (/-1 to Defense rolls/i.test(t)) { res.mode = "malus"; res.malusDefense = 1; }
    else if (/If failed, it becomes Fatigued/i.test(t)) { res.mode = "malus"; res.fatigue = true; }
    else if (/loses AP\(1\)/i.test(t)) { res.mode = "malus"; res.malusPA = 1; }
    else if (/-1 to Morale Test rolls/i.test(t)) { res.mode = "malus"; res.malusMoral = 1; }
    if (res.mode === "bonus" && res.effet.regles.length && !res.effet.regles.every((r) => GEREES.has(cle(r)) || SANS_EFFET.has(cle(r)))) res.partiel = true;
    if (res.mode === "bonus" && res.effet.regles.length && res.effet.regles.every((r) => SANS_EFFET.has(cle(r)))) res.mode = "aucun";
    return res;
  }
  function sortMoyen(sort, B) {
    if (!sort || sort.mode !== "degats") return null;
    const ctx = { phase: "tir", distance: 12, sort: true, cibleEtat: "normal" };
    const P = paramsDefense({ regles: [] }, B, sort.arme, ctx, tailleT(B));
    const blast = valSpe(sort.arme, "blast"), k = blast > 1 ? Math.min(blast, tailleT(B)) : 1;
    const pa = Math.max(0, sort.arme.pa - P.reduction);
    let pB = 0;
    for (let r = 1; r <= 6; r++) if (r === 6 || (r !== 1 && r - pa + P.bonusDef >= B.defense)) pB++;
    pB /= 6;
    const passe = 1 - pB;
    let w = sort.n * k * (passe + P.plus1 / 6);
    if (P.ign < 7) w *= (P.ign - 1) / 6;
    const d = valSpe(sort.arme, "deadly");
    if (d > 1 && B.tough > 1) w *= Math.min(d, B.tough);
    return { touches: sort.n * k, bloque: Math.max(2, Math.min(6, B.defense + pa - P.bonusDef)), passe, blessures: w, ign: P.ign };
  }
  function chanceSort(g) {
    const mod = (g.jetons || 0) + (g.amplifier ? 1 : 0) - (g.contre || 0);
    let k = 0;
    for (let r = 1; r <= 6; r++) if (r === 6 || (r !== 1 && r + mod >= 4)) k++;
    return k / 6;
  }
  function lancerSort(g, d6) {
    if (g.force) return true;
    const mod = (g.jetons || 0) + (g.amplifier ? 1 : 0) - (g.contre || 0);
    const r = d6();
    return r === 6 || (r !== 1 && r + mod >= 4);
  }
  function avecBonus(U, effet, phase) {
    if (!effet || (effet.phase && effet.phase !== phase)) return U;
    const copie = (p) => p && Object.assign({}, p, {
  regles: p.regles.concat(effet.regles.map(regle)),
  armes: p.armes.map((a) => {
  const sp = effet.spe.map(regle), ap = sp.filter((x) => x.cle === "ap").reduce((t, x) => t + (x.x || 1), 0);
  return Object.assign({}, a, { pa: (a.pa || 0) + ap, speciales: a.speciales.concat(sp.filter((x) => x.cle !== "ap")) });
  }),
    });
    const c = copie(U);
    if (U.heros) c.heros = copie(U.heros);
    return c;
  }
  function echange(A, B, ctx, d6, eA0, eB0) {
    const eA = eA0 || etatInitial(A), eB = eB0 || etatInitial(B);   // DT : états de départ facultatifs
    const res = { pvB: 0, pvA: 0, detruitB: false, detruitA: false, shakenB: false, shakenA: false, routB: false, routA: false, sort: null };
    let ctxAB = Object.assign({}, ctx, { cibleFatiguee: ctx.cibleEtat === "fatigue" || ctx.cibleEtat === "shaken" });
    let malusRiposte = 0, malusPARiposte = 0, malusMoralB = 0, bonusMoralA = 0;
    const g = ctx.grimoire;
    if (g && g.sort && g.sort.mode !== "aucun") {
  const ok = lancerSort(g, d6);
  res.sort = ok;
  if (ok) {
  const s = g.sort;
  if (s.mode === "degats") {
  const cS = Object.assign({}, ctxAB, { sort: true, phase: "tir", distance: 12 });
  const blast = valSpe(s.arme, "blast");
  let touches = [];
  for (let i = 0; i < s.n; i++) {
  const six = s.des6 && d6() === 6;
  const pa6 = six ? (aSpe(s.arme, "rending") ? 4 : aSpe(s.arme, "shatter") ? 3 : aSpe(s.arme, "fracture") ? 2 : 0) : 0;
  touches.push({ pa: s.arme.pa + pa6, six });
  if (six && aSpe(s.arme, "surge")) touches.push({ pa: s.arme.pa, six: false });
  }
  if (blast > 1) { const k = Math.min(blast, vivantsT(B, eB)); touches = touches.flatMap((t) => Array.from({ length: k }, () => t)); }
  encaisser({ regles: [], armes: [], qualite: 6 }, B, s.arme, touches, cS, d6, eB);
  } else if (s.mode === "bonus") {
  A = avecBonus(A, s.effet, ctx.phase);
  if (s.effet.moral) bonusMoralA = s.effet.moral;
  if (s.effet.toucher && (!s.effet.phase || s.effet.phase === ctx.phase)) ctxAB = Object.assign({}, ctxAB, { bonusToucher: s.effet.toucher });
  } else if (s.mode === "malus") {
  if (s.malusDefense) ctxAB = Object.assign({}, ctxAB, { malusDefense: 1 });
  if (s.malusToucher) malusRiposte = 1;
  if (s.malusPA) malusPARiposte = 1;
  if (s.malusMoral) malusMoralB = 1;
  if (s.fatigue && !testMoral(B, eB, { etatTestant: ctx.cibleEtat, loinPourCible: true, aBouge: ctx.cibleABouge }, d6)) ctxAB = Object.assign({}, ctxAB, { cibleEtat: ctx.cibleEtat === "shaken" ? "shaken" : "fatigue", cibleFatiguee: true });
  }
  }
    }
    const fin = () => { res.pvB = eB.pertesPV; res.pvA = eA.pertesPV; res.detruitB = detruit(B, eB); res.detruitA = detruit(A, eA); return res; };
    if (detruit(B, eB)) return fin();
    if (ctx.phase === "tir") {
  for (const { prof, a, n } of armesActives(A, ctxAB, defenseur(B, eB), eA)) {
  const t = lancerTouches(prof, defenseur(B, eB), a, n, ctxAB, d6, vivantsT(B, eB));
  encaisser(prof, B, a, t, ctxAB, d6, eB);
  }
  fin();
  if (!res.detruitB && moitie(B, eB)) {
  const ok = testMoral(B, eB, { etatTestant: ctxAB.cibleEtat, loinPourCible: ctx.distance > 9, aBouge: ctx.cibleABouge, bonusMoral: -malusMoralB }, d6);
  if (ok === "noretreat") noRetreat(B, eB, d6);
  else if (!ok) res.shakenB = true;
  }
  return fin();
    }
    const fatB = ctxAB.cibleEtat === "shaken" || ctxAB.cibleEtat === "fatigue";
    const ctxBA = Object.assign({}, ctx, { phase: "melee", charge: false, attaquantFatigue: fatB, cibleFatiguee: ctx.attaquantFatigue, cibleEtat: "normal", cibleABouge: true,   // A vient de charger : il a bougé
  malusToucher: malusRiposte, malusPA: malusPARiposte, grimoire: null, bonusToucher: 0, malusDefense: 0 });
    const ctxA = Object.assign({}, ctxAB, { charge: true });
    chaqueProfil(A, eA, (prof, nb) => impact(prof, B, ctxA, d6, eB, nb));
    const armesB = armesActives(B, ctxBA, defenseur(A, eA), eB);
    const counter = fatB ? [] : armesB.filter(({ a }) => aSpe(a, "counter"));
    for (const { prof, a, n } of counter) encaisser(prof, A, a, lancerTouches(prof, defenseur(A, eA), a, n, ctxBA, d6, vivantsT(A, eA)), ctxBA, d6, eA);
    if (!detruit(A, eA)) {
  chaqueProfil(A, eA, (prof, nb) => ravage(prof, B, ctxA, d6, eB, nb));
  const armesA = armesActives(A, ctxA, defenseur(B, eB), eA);
  for (const { prof, a, n } of armesA.filter(({ a }) => !aSpe(a, "unwieldy"))) encaisser(prof, B, a, lancerTouches(prof, defenseur(B, eB), a, n, ctxA, d6, vivantsT(B, eB)), ctxA, d6, eB);
  if (!detruit(B, eB)) {
  chaqueProfil(B, eB, (prof, nb) => ravage(prof, A, ctxBA, d6, eA, nb));
  for (const { prof, a } of armesActives(B, ctxBA, defenseur(A, eA), eB).filter((x) => !aSpe(x.a, "counter") || fatB)) {
  const n = prof === B && B.taille > 1 ? Math.ceil(a.nombre * eB.vivants / B.taille - 1e-9) : a.nombre;
  if (n > 0) encaisser(prof, A, a, lancerTouches(prof, defenseur(A, eA), a, n, ctxBA, d6, vivantsT(A, eA)), ctxBA, d6, eA);
  }
  }
  for (const { prof, a } of armesA.filter(({ a }) => aSpe(a, "unwieldy"))) {
  if (detruit(A, eA)) break;
  const n = prof === A && A.taille > 1 ? Math.ceil(a.nombre * eA.vivants / A.taille - 1e-9) : a.nombre;
  if (n > 0) encaisser(prof, B, a, lancerTouches(prof, defenseur(B, eB), a, n, ctxA, d6, vivantsT(B, eB)), ctxA, d6, eB);
  }
    }
    fin();
    if (!res.detruitA && !res.detruitB) {
  const fear = (U, e) => Math.max(e.vivants > 0 ? valRegle(U, "fear") : 0, U.heros && e.hVie > 0 ? valRegle(U.heros, "fear") : 0);
  const scoreA = eA.pertesPV + eA.scourge + fear(B, eB);
  const scoreB = eB.pertesPV + eB.scourge + fear(A, eA);
  let perdant = null;
  if (scoreA > scoreB) perdant = "A"; else if (scoreB > scoreA) perdant = "B";
  if (perdant) {
  const U = perdant === "A" ? A : B, e = perdant === "A" ? eA : eB;
  const etatTestant = perdant === "B" && ctxAB.cibleEtat === "shaken" ? "shaken" : "normal";
  const ok = testMoral(U, e, { etatTestant, loinPourCible: perdant === "B" && ctx.distance > 6, aBouge: perdant === "B" ? ctx.cibleABouge : true, bonusMoral: perdant === "B" ? -malusMoralB : bonusMoralA }, d6);
  if (ok === "noretreat") noRetreat(U, e, d6);
  else if (!ok) {
  if (moitie(U, e)) { if (perdant === "A") res.routA = true; else res.routB = true; }
  else if (perdant === "A") res.shakenA = true; else res.shakenB = true;
  }
  }
    }
    return fin();
  }
  function pvTotal(U) { return U.taille * U.tough + (U.heros ? U.heros.tough : 0); }
  const f1 = (x) => (Math.round(x * 10) / 10).toString().replace(".", ",");
  const POSITIONS = [30, 24, 18, 12, "contact"];
  const aIndirect = (U) => [U, U.heros].filter(Boolean).some((P) => P.armes.some((a) => a.portee && aSpe(a, "indirect")));
  function garderIndirect(U) {   // copie de l'unité ne gardant au tir que ses armes Indirect (la mêlée reste)
    const f = (P) => Object.assign({}, P, { armes: P.armes.filter((a) => !a.portee || aSpe(a, "indirect")) });
    const V = f(U);
    if (U.heros) V.heros = f(U.heros);
    return V;
  }
  function signature(U) {
    const r = (u) => u.regles.map((x) => x.cle).filter((k) => GEREES.has(k)).sort().join(",") + "|" +
  u.armes.map((a) => [a.nom, a.nombre, a.portee, a.attaques, a.pa, a.speciales.map((x) => x.cle).sort().join("+")].join(":")).sort().join(";");
    return r(U) + (U.heros ? "#" + r(U.heros) : "");
  }
  const API = { SANS_EFFET, journaliser: (j) => { JOURNAL = j || null; }, etatInitial, detruit, vivantsT, moitie, pvTotal, porteeArme, armesActives, preparer, echange, creerAlea, reglesNonSimulees, porteeCharge, cle };
  if (typeof module !== "undefined" && module.exports) module.exports = API;
  else racine.SIM = API;
})(typeof window !== "undefined" ? window : globalThis);
(function (racine) {
  "use strict";
  const C = typeof require === "function" ? require("./combat.js") : racine.SIM;
  const VERSION = "defi-1";
  const GEREES_DEFI = new Set(["fast", "slow", "immobile", "hero", "uniquehero"]);
  function charger(scenario, factions) {
    const erreurs = [];
    const profils = {}, unites = {};
    for (const s of scenario.unites) {
  const f = factions[s.faction];
  const donnee = f && f.unites.find((u) => u.nom === s.nom);
  if (!donnee) { erreurs.push(`Unité introuvable : ${s.nom} (${s.faction})`); continue; }
  const P = C.preparer(donnee);
  const justif = scenario.regles_sans_effet || {};
  const horsDuel = P.regles.filter((r) => C.SANS_EFFET.has(r.cle) && !GEREES_DEFI.has(r.cle) && !justif[r.nom]).map((r) => r.nom);
  const ns = C.reglesNonSimulees(P).filter((r) => !justif[r]).concat(horsDuel);
  if (ns.length) erreurs.push(`${s.nom} : règle non prise en charge (${ns.join(", ")})`);
  profils[s.id] = P;
  unites[s.id] = {
  id: s.id, camp: s.camp, nom: s.nom, r: s.r, c: s.c,
  etat: C.etatInitial(P), shaken: false, fatigue: false, active: false, bouge: false, deroute: false,
  };
    }
    const carte = Object.assign({ lignes: 3, colonnes: 3, pouces: 12, couvert: [], noms: {} }, scenario.carte);
    const S = {
  version: VERSION, scenario: scenario.id, carte, unites,
  objectifs: scenario.objectifs.map((o) => ({ nom: o.nom, r: o.r, c: o.c, camp: o.camp || "" })),
  ordre: scenario.ordre === "adversaire_d_abord" ? ["e", "p"] : ["p", "e"],
  activations: scenario.activations || 3, tour: 0, journal: [],
    };
    Object.defineProperty(S, "profils", { value: profils, enumerable: false });   // partagés, jamais copiés
    return { S, erreurs };
  }
  function copier(S) {
    const T = JSON.parse(JSON.stringify(S));
    Object.defineProperty(T, "profils", { value: S.profils, enumerable: false });
    T.journal = [];
    return T;
  }
  const liste = (S) => Object.keys(S.unites).map((k) => S.unites[k]);
  const vivant = (S, u) => !u.deroute && !C.detruit(S.profils[u.id], u.etat);
  const enEtat = (S, u) => vivant(S, u) && !u.shaken;
  const figurines = (S, u) => (vivant(S, u) ? C.vivantsT(S.profils[u.id], u.etat) : 0);
  const zones = (a, b) => Math.max(Math.abs(a.r - b.r), Math.abs(a.c - b.c));
  const distance = (S, a, b) => S.carte.pouces * zones(a, b);
  const aCouvert = (S, u) => S.carte.couvert.some(([r, c]) => r === u.r && c === u.c);
  const ennemis = (S, u) => liste(S).filter((x) => x.camp !== u.camp && vivant(S, x));
  const nomZone = (S, r, c) => {
    const o = S.objectifs.find((x) => x.r === r && x.c === c);
    if (o) return "l’objectif " + o.nom;
    return S.carte.noms[r + "," + c] || "la zone " + "ABCDEFG"[r] + (c + 1);
  };
  function proprietaires(S) {
    return S.objectifs.map((o) => {
  const ici = liste(S).filter((u) => u.r === o.r && u.c === o.c && enEtat(S, u));
  const p = ici.some((u) => u.camp === "p"), e = ici.some((u) => u.camp === "e");
  return p && e ? "" : p ? "p" : e ? "e" : o.camp;
    });
  }
  function score(S) {
    const own = proprietaires(S);
    return { own, p: own.filter((x) => x === "p").length, e: own.filter((x) => x === "e").length };
  }
  function campActif(S) { return S.tour >= S.activations * 2 ? null : S.ordre[S.tour % 2]; }
  function disponibles(S, camp) { return liste(S).filter((u) => u.camp === camp && vivant(S, u) && !u.active); }
  function actions(S, id) {
    const u = S.unites[id], P = S.profils[id];
    if (!vivant(S, u) || u.active) return [];
    if (u.shaken) return [{ type: "attendre", id, raison: "shaken" }];
    const out = [], ens = ennemis(S, u);
    const auContact = ens.some((x) => zones(u, x) === 0);
    if (!auContact) {
  for (const x of ens) {
  const d = distance(S, u, x);
  if (d > 0 && P.armes.some((a) => a.portee > 0 && a.portee >= d)) out.push({ type: "tir", id, cible: x.id });
  }
    }
    const immobile = P.regles.some((r) => r.cle === "immobile");
    for (const x of ens) {
  const d = distance(S, u, x);
  if ((d === 0 || !immobile) && d <= C.porteeCharge(P, S.profils[x.id], {})) out.push({ type: "charge", id, cible: x.id });
    }
    const rush = P.regles.some((r) => r.cle === "immobile") ? 0 : C.porteeCharge(P, P, {});
    if (!auContact && rush >= S.carte.pouces) {
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
  const r = u.r + dr, c = u.c + dc;
  if ((dr || dc) && r >= 0 && c >= 0 && r < S.carte.lignes && c < S.carte.colonnes && !ens.some((x) => x.r === r && x.c === c)) out.push({ type: "rush", id, r, c });
  }
    }
    out.push({ type: "attendre", id });
    return out;
  }
  function plusProche(S, u, cible, tir) {
    const P = S.profils[u.id];
    const valides = ennemis(S, u).filter((x) => {
  const d = distance(S, u, x);
  return tir ? d > 0 && P.armes.some((a) => a.portee > 0 && a.portee >= d) : d <= C.porteeCharge(P, S.profils[x.id], {});
    });
    const dmin = Math.min.apply(null, valides.map((x) => distance(S, u, x)));
    return distance(S, u, cible) <= dmin;
  }
  function decrire(S, a) {
    const u = S.unites[a.id], x = a.cible ? S.unites[a.cible] : null;
    if (a.type === "attendre") return { court: a.raison === "shaken" ? "Rester (Shaken)" : "Attendre", long: a.raison === "shaken" ? "Shaken : passer l’activation pour se reprendre" : "Hold sans tirer" };
    if (a.type === "rush") return { court: "Rush → " + nomZone(S, a.r, a.c).replace("l’objectif ", "obj. "), long: "Rush de " + S.carte.pouces + "″ vers " + nomZone(S, a.r, a.c) + ", sans tirer" };
    const d = distance(S, u, x);
    if (a.type === "tir") {
  const P = S.profils[u.id], n = P.armes.filter((w) => w.portee >= d).map((w) => w.nombre + "x " + w.nom + (w.pa ? " AP(" + w.pa + ")" : "")).join(", ");
  return { court: "Tirer : " + x.nom, long: "Hold et tir (" + n + ") sur " + x.nom + " à " + d + "″" + (aCouvert(S, x) ? ", à couvert" : "") };
    }
    return { court: "Charger : " + x.nom, long: "Charge de " + d + "″ sur " + x.nom + " (" + nomZone(S, x.r, x.c) + "), qui riposte" };
  }
  function executer(S, a, d6, journal) {
    const u = S.unites[a.id], A = S.profils[a.id];
    const ev = { type: a.type, id: a.id, camp: u.camp, texte: decrire(S, a).long, des: [], resultat: [] };
    if (journal) C.journaliser(ev.des);
    if (a.type === "attendre") {
  if (u.shaken) { u.shaken = false; ev.resultat.push(u.nom + " se reprend : n’est plus Shaken."); }
    } else if (a.type === "rush") {
  u.r = a.r; u.c = a.c; u.bouge = true;
    } else {
  const x = S.unites[a.cible], B = S.profils[a.cible];
  const avantU = figurines(S, u), avantX = figurines(S, x), d = distance(S, u, x);
  const ctx = {
  phase: a.type === "tir" ? "tir" : "melee", distance: d, charge: a.type === "charge",
  couvert: a.type === "tir" && aCouvert(S, x), attaquantFatigue: u.fatigue,
  cibleEtat: x.shaken ? "shaken" : x.fatigue ? "fatigue" : "normal", cibleABouge: x.bouge,
  pasPlusProche: !plusProche(S, u, x, a.type === "tir"),
  };
  if (a.type === "charge") { u.r = x.r; u.c = x.c; u.bouge = true; }
  const res = C.echange(A, B, ctx, d6, u.etat, x.etat);
  if (a.type === "charge") { u.fatigue = true; x.fatigue = true; }
  if (res.shakenB) x.shaken = true;
  if (res.shakenA) u.shaken = true;
  if (res.routB) x.deroute = true;
  if (res.routA) u.deroute = true;
  const bilan = (v, avant, apres, rout, sh) => v.nom + " : " + (rout ? "mis en déroute" : apres === 0 ? "détruits" : (avant - apres) + " figurine(s) perdue(s), " + apres + " restante(s)" + (sh ? ", Shaken" : ""));
  ev.resultat.push(bilan(x, avantX, figurines(S, x), res.routB, res.shakenB));
  if (a.type === "charge") ev.resultat.push(bilan(u, avantU, figurines(S, u), res.routA, res.shakenA));
    }
    if (journal) C.journaliser(null);
    u.active = true;
    S.tour++;
    if (journal) S.journal.push(ev);
    return ev;
  }
  function empreinte(S) {
    const t = JSON.stringify([S.tour, S.objectifs.map((o) => o.camp), Object.keys(S.unites).sort().map((k) => {
  const u = S.unites[k];
  return [k, u.r, u.c, u.etat, u.shaken, u.fatigue, u.active, u.bouge, u.deroute];
    })]);
    let h = 2166136261;
    for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  const deIA = (S, sel) => C.creerAlea((empreinte(S) ^ (sel || 0)) >>> 0 || 1);
  function valeur(S, a, camp, d6, n) {
    const bilan = (T) => proprietaires(T).reduce((t, o) => t + (o === camp ? 1 : o ? -1 : 0), 0);
    if (a.type === "attendre" || a.type === "rush") {
  const T = copier(S); executer(T, a, () => 3, false);   // aucun dé lancé
  return bilan(T) + (a.raison === "shaken" ? 0.2 : 0) - (a.type === "attendre" ? 0.01 : 0);
    }
    let tot = 0;
    const x0 = S.unites[a.cible], pv0 = C.pvTotal(S.profils[a.cible]);
    for (let i = 0; i < n; i++) {
  const T = copier(S); executer(T, a, d6, false);
  const x = T.unites[a.cible], u = T.unites[a.id];
  const degats = (x.etat.pertesPV - x0.etat.pertesPV) / pv0, pertes = (u.etat.pertesPV - S.unites[a.id].etat.pertesPV) / C.pvTotal(S.profils[a.id]);
  tot += bilan(T) + 0.15 * degats + (x.deroute || !vivant(T, x) ? 0.1 : 0) - 0.15 * pertes;
    }
    return tot / n;
  }
  function classerActions(S, id, d6, n) {
    const dIA = d6 || deIA(S, id.charCodeAt(0) * 7919 + (id.charCodeAt(1) || 0));
    return actions(S, id).map((a) => ({ a, v: valeur(S, a, S.unites[id].camp, dIA, n) })).sort((x, y) => y.v - x.v);
  }
  function meilleurCoup(S, camp, d6, n) {
    let best = null;
    for (const u of disponibles(S, camp)) {
  const r = classerActions(S, u.id, d6 || null, n)[0];
  if (r && (!best || r.v > best.v + 1e-9)) best = r;
    }
    return best && best.a;
  }
  function options(S, id, d6, n) {
    const cl = classerActions(S, id, d6, n);
    if (cl.length <= 1) return cl.map((x) => x.a);
    const pas = cl.filter((x) => x.a.type !== "attendre");
    const base = pas.length >= 2 ? pas : cl;
    const autre = base.slice(1).find((x) => x.a.type !== base[0].a.type) || base[1];
    const ordre = { tir: 0, charge: 1, rush: 2, attendre: 3 };
    return [base[0].a, autre.a].sort((x, y) => ordre[x.type] - ordre[y.type] || String(x.cible || x.c).localeCompare(String(y.cible || y.c)));
  }
  function tourIA(S, d6, dIA, n, journal) {
    const a = meilleurCoup(S, campActif(S), dIA, n);
    if (!a) { S.tour++; return null; }
    return executer(S, a, d6, journal);
  }
  function finRound(S) {
    const sc = score(S);
    S.objectifs.forEach((o, i) => { o.camp = sc.own[i]; });
    return sc;
  }
  const API = { VERSION, empreinte, charger, copier, actions, options, executer, tourIA, meilleurCoup, classerActions, decrire, finRound, score, proprietaires, campActif, disponibles, figurines, vivant, enEtat, distance, nomZone, aCouvert, alea: C.creerAlea, combat: C };
  if (typeof module !== "undefined" && module.exports) module.exports = API;
  else racine.DT = API;
})(typeof window !== "undefined" ? window : globalThis);
export default globalThis.DT;
