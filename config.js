const config = {
  reference: [1440, 810],
  layout: { minAspect: 1.18, worldVerticalAnchor: .82, focusVerticalAnchor: .42 },
  // Sprites use [left, top, width, rotation in radians]. Height follows the original aspect ratio.
  assets: {
    soil: ['soil.png'],
    fossil: ['fossil.PNG', 100, 132, 1240, 0],
    device: ['time machine.PNG', 694, 444, 37, 0],
    brush: ['brush-arm.png', 112, 505, 470, 0],
    shovel: ['shovel-arm.png', 911, 534, 468, 0],
    reach: ['reaching.PNG', 911, 823, 398, 0],
    portrait: ['colleague.png']
  },
  exposure: { x: 205, y: 422, radius: 39 },
  opening: {
    fadeMs: 900, gapMs: 420, revealMs: 1200,
    passages: [
      ['You are a paleontologist.', 3800],
      ['Today, you and your colleague are exploring a potential fossil site.', 4200],
      ['Something catches your attention — a few white bones partially buried in the soil.', 4500]
    ]
  },
  ui: { dialogueMs: 460, hintMs: 650, quizMs: 600, pressMs: 2300 },
  focus: {
    durationMs: 850, dim: .58, quizDim: .74, dialogueCenter: [720, 320], quizCenter: [370, 421],
    plates: { region: [325, 129, 610, 278], zoom: 1.55, quizZoom: .96 },
    tail: { region: [995, 355, 350, 160], zoom: 2.4, quizZoom: 1.67 },
    device: { region: [631, 375, 212, 150], centerOnDevice: true, zoom: 3.45 }
  },
  excavation: {
    cell: 5, radius: 150, opacityPerSecond: .74,
    // Only opaque art within these reference-coordinate bounds contributes to progress.
    bounds: [90, 120, 1260, 530], completionCoverage: .91, cleanupMs: 660
  },
  deviceSoil: {
    opacity: .99, padding: 10, lip: .72, feather: 9,
    targetRadius: 63, brushRadius: 58, opacityPerSecond: .72, thickness: 1.85
  },
  progressBar: { x: 520, y: 31, width: 400, trackHeight: 6, deviceCompleteHoldMs: 520 },
  checkpoints: [.3, .6, 1],
  hands: {
    tempo: .0046, settle: 125, tracking: 110, stroke: .072, sleeveClearance: 10, shoulderDepth: 125, lateralFollow: .72,
    // Tool tips and sleeve edges are image-relative. Shoulder positions are world-space x coordinates.
    shovel: {
      tip: [.115, .012], shoulderX: 1050, targetOffset: [38, 0], sleeve: [[.58, .99], [.985, .99]],
      maxReach: 1200, lateral: 1030, steering: .95, sweep: 11, angle: .082, reachScale: 1.15
    },
    brush: {
      tip: [.935, .505], shoulderX: 390, targetOffset: [-40, 24], sleeve: [[.004, .995], [.35, .995]],
      maxReach: 1200, lateral: 1030, steering: 1.15, sweep: 31, angle: .105, reachScale: 1.18
    }
  },
  reachTip: [.29, .025],
  reachSleeveEnd: .985,
  stowMs: 700,
  reachMs: 900,
  travel: {
    impactMs: 1150, textDelayMs: 270, textInMs: 500, textHoldMs: 1150,
    textOutMs: 600, whiteMs: 700, dim: .74
  },
  letterMs: 23,
  storageKey: 'fossil-excavation.chapter1.hypotheses'
};
