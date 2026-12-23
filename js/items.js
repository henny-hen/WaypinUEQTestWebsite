/*
 * User Experience Questionnaire (UEQ) — items, scales and scoring.
 * Source: https://www.ueq-online.org (free to use). Keep the official wording,
 * order and left/right placement: changing them breaks comparability with the
 * UEQ benchmark and the official Excel analysis tools.
 *
 * `rev: true` marks items whose POSITIVE term is on the left. The answer is
 * stored raw (1 = left circle … 7 = right circle), exactly what the official
 * Excel tool expects; scores are only transformed for the on-screen summary.
 *
 * ⚠️ Spanish full UEQ (26 items): check every pair against the official
 * Spanish PDF in the UEQ language pack before the study and correct it here
 * if needed. The Spanish UEQ-S pairs below were checked against the official
 * UEQS_Items.pdf.
 */
window.UEQ = (() => {
  const full = [
    { n: 1,  en: ['annoying', 'enjoyable'],                       es: ['desagradable', 'agradable'] },
    { n: 2,  en: ['not understandable', 'understandable'],        es: ['no entendible', 'entendible'] },
    { n: 3,  en: ['creative', 'dull'],                            es: ['creativo', 'sin imaginación'], rev: true },
    { n: 4,  en: ['easy to learn', 'difficult to learn'],         es: ['de fácil aprendizaje', 'de difícil aprendizaje'], rev: true },
    { n: 5,  en: ['valuable', 'inferior'],                        es: ['valioso', 'de poco valor'], rev: true },
    { n: 6,  en: ['boring', 'exciting'],                          es: ['aburrido', 'emocionante'] },
    { n: 7,  en: ['not interesting', 'interesting'],              es: ['no interesante', 'interesante'] },
    { n: 8,  en: ['unpredictable', 'predictable'],                es: ['impredecible', 'predecible'] },
    { n: 9,  en: ['fast', 'slow'],                                es: ['rápido', 'lento'], rev: true },
    { n: 10, en: ['inventive', 'conventional'],                   es: ['original', 'convencional'], rev: true },
    { n: 11, en: ['obstructive', 'supportive'],                   es: ['obstructivo', 'impulsor de apoyo'] },
    { n: 12, en: ['good', 'bad'],                                 es: ['bueno', 'malo'], rev: true },
    { n: 13, en: ['complicated', 'easy'],                         es: ['complicado', 'fácil'] },
    { n: 14, en: ['unlikable', 'pleasing'],                       es: ['repeledor', 'atrayente'] },
    { n: 15, en: ['usual', 'leading edge'],                       es: ['convencional', 'novedoso'] },
    { n: 16, en: ['unpleasant', 'pleasant'],                      es: ['inconfortable', 'confortable'] },
    { n: 17, en: ['secure', 'not secure'],                        es: ['seguro', 'inseguro'], rev: true },
    { n: 18, en: ['motivating', 'demotivating'],                  es: ['activante', 'adormecedor'], rev: true },
    { n: 19, en: ['meets expectations', 'does not meet expectations'], es: ['cubre expectativas', 'no cubre expectativas'], rev: true },
    { n: 20, en: ['inefficient', 'efficient'],                    es: ['ineficiente', 'eficiente'] },
    { n: 21, en: ['clear', 'confusing'],                          es: ['claro', 'confuso'], rev: true },
    { n: 22, en: ['impractical', 'practical'],                    es: ['no pragmático', 'pragmático'] },
    { n: 23, en: ['organized', 'cluttered'],                      es: ['ordenado', 'sobrecargado'], rev: true },
    { n: 24, en: ['attractive', 'unattractive'],                  es: ['atractivo', 'feo'], rev: true },
    { n: 25, en: ['friendly', 'unfriendly'],                      es: ['simpático', 'antipático'], rev: true },
    { n: 26, en: ['conservative', 'innovative'],                  es: ['conservador', 'innovador'] },
  ];

  // UEQ-S: all items have the negative term on the left.
  const short = [
    { n: 1, en: ['obstructive', 'supportive'],     es: ['obstructivo', 'impulsor de apoyo'] },
    { n: 2, en: ['complicated', 'easy'],           es: ['complicado', 'fácil'] },
    { n: 3, en: ['inefficient', 'efficient'],      es: ['ineficiente', 'eficiente'] },
    { n: 4, en: ['confusing', 'clear'],            es: ['confuso', 'claro'] },
    { n: 5, en: ['boring', 'exciting'],            es: ['aburrido', 'emocionante'] },
    { n: 6, en: ['not interesting', 'interesting'], es: ['no interesante', 'interesante'] },
    { n: 7, en: ['conventional', 'inventive'],     es: ['convencional', 'original'] },
    { n: 8, en: ['usual', 'leading edge'],         es: ['convencional', 'novedoso'] },
  ];

  const scales = {
    full: [
      { key: 'attractiveness', items: [1, 12, 14, 16, 24, 25], en: 'Attractiveness', es: 'Atracción' },
      { key: 'perspicuity',    items: [2, 4, 13, 21],          en: 'Perspicuity',    es: 'Transparencia' },
      { key: 'efficiency',     items: [9, 20, 22, 23],         en: 'Efficiency',     es: 'Eficiencia' },
      { key: 'dependability',  items: [8, 11, 17, 19],         en: 'Dependability',  es: 'Controlabilidad' },
      { key: 'stimulation',    items: [5, 6, 7, 18],           en: 'Stimulation',    es: 'Estimulación' },
      { key: 'novelty',        items: [3, 10, 15, 26],         en: 'Novelty',        es: 'Novedad' },
    ],
    short: [
      { key: 'pragmatic', items: [1, 2, 3, 4],       en: 'Pragmatic quality', es: 'Calidad pragmática' },
      { key: 'hedonic',   items: [5, 6, 7, 8],       en: 'Hedonic quality',   es: 'Calidad hedónica' },
      { key: 'overall',   items: [1, 2, 3, 4, 5, 6, 7, 8], en: 'Overall',     es: 'General' },
    ],
  };

  /** Raw answer 1–7 → UEQ score −3…+3 (positive = good). */
  const transform = (item, raw) => (item.rev ? 4 - raw : raw - 4);

  /** answers: { [itemNumber]: 1..7 } → { scaleKey: mean } */
  function score(version, answers) {
    const list = version === 'short' ? short : full;
    const byN = Object.fromEntries(list.map((i) => [i.n, i]));
    const out = {};
    for (const s of scales[version]) {
      const vals = s.items.filter((n) => answers[n] != null).map((n) => transform(byN[n], answers[n]));
      out[s.key] = vals.length ? Number((vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2)) : null;
    }
    return out;
  }

  return { full, short, scales, score, transform };
})();
