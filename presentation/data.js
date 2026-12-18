/* Verified numbers. Sources: results/FINAL_REPORT.md, results/secondary-analysis.md,
   reference/table3.csv, SHIELD paper (arXiv:2510.16596v2). Slides read from here. */
window.DATA = {
  splits: ["Random", "Popular", "Adversarial"],
  // [accuracy, F1] in percent, order = splits
  published: { vanilla: [[83.2, 81.3], [81.8, 80.0], [78.9, 77.5]], shield: [[91.3, 91.1], [87.4, 87.6], [82.5, 83.6]] },
  ours:      { vanilla: [[83.80, 81.99], [82.63, 80.94], [79.77, 78.48]], shield: [[90.30, 89.84], [87.67, 87.43], [83.30, 83.71]] },
  gainF1:  { published: [9.8, 7.6, 6.1], ours: [7.86, 6.50, 5.22] },
  gainAcc: { published: [8.1, 5.6, 3.6], ours: [6.50, 5.03, 3.53] },
  ciF1:  [[6.58, 9.14], [5.16, 7.84], [3.79, 6.65]], // 95% image bootstrap, seed-42 predictions only
  ciAcc: [[5.43, 7.60], [3.87, 6.20], [2.17, 4.87]],
  confusion: { // [TP, FN, FP, TN], order = splits
    vanilla: [[1106, 394, 92, 1408], [1106, 394, 127, 1373], [1107, 393, 214, 1286]],
    shield:  [[1287, 213, 78, 1422], [1287, 213, 157, 1343], [1287, 213, 288, 1212]]
  },
  paired: [ // order = splits; each value is [yes-label, no-label]
    { bothRight: [1081, 1369], fixed: [206, 53], broke: [25, 39],  bothWrong: [188, 39] },
    { bothRight: [1081, 1295], fixed: [206, 48], broke: [25, 78],  bothWrong: [188, 79] },
    { bothRight: [1081, 1144], fixed: [206, 68], broke: [26, 142], bothWrong: [187, 146] }
  ],
  caption: { // [count, denominator], literal caption mention of the queried object
    recoveredMentioned:   [[49, 57], [49, 57], [49, 57]],            // present objects vanilla missed -> SHIELD corrected
    recoveredUnmentioned: [[157, 337], [157, 337], [157, 336]],
    brokeMentioned:       [[1, 2], [10, 21], [11, 24]],              // absent objects vanilla got right -> SHIELD broke
    brokeUnmentioned:     [[38, 1406], [68, 1352], [131, 1262]]
  },
  lr: { released: { lr: 0.14, acc: 90.30, f1: 89.84 }, paper: { lr: 0.02, acc: 88.90, f1: 88.12 } }, // Random only, one seed
  secPerQ: { vanilla: [0.085, 0.085, 0.087], shield: [0.733, 0.748, 0.750] },
  // Paper Fig. 2(c): LLaVA-1.5 F1 as attack steps increase. PUBLISHED diagnostic, not replicated by us.
  fig2c: [78.5, 76.6, 72.7, 70.2, 66.9, 64.2, 62.8, 61.8, 62.0, 61.6],
  params: { alpha: 2.0, beta: 0.35, K: 32, biasWeight: 0.1, capThreshold: 0.011, gainGamma: 3, gainCut: 0.5, eps: 0.14, steps: 30, c: 12, lr: 0.14, seed: 42 }
};
