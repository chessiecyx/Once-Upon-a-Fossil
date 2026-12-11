// Coordinates for the planted feet and limb attachments in walk frame 0.
const legCrop = { x: 624, y: 272, width: 512, height: 238 };
const limbGuides = [
  { label: 'Longer hindlimbs', x: 851, joint: [792, 323], foot: [806, 483], labelX: 855 },
  { label: 'Shorter forelimbs', x: 1051, joint: [950, 352], foot: [932, 483], labelX: 1043 }
];
const throatCrop = { x: 946, y: 271, width: 246, height: 153 };
// Traced from the underside of walk frame 0, from the front neck to the lower jaw.
const throatDermis = new Path2D('M965 359 Q1000 354 1024 346 Q1058 331 1082 324 Q1096 329 1133 329 L1148 342 Q1136 348 1118 346 Q1100 347 1087 347 Q1074 350 1059 358 Q1024 375 996 378 Q976 382 962 389 Z');
const throatOssicles = [
  [970,370,4],[982,367,4],[994,364,5],[1007,361,3],[1017,358,4],[1029,354,5],
  [1043,349,4],[1053,345,4],[1066,340,5],[1078,336,3],[1090,337,4],[1103,338,4],
  [1116,338,4],[1127,339,3],[977,377,3],[990,373,3],[1003,371,3],[1014,368,2.8],
  [1024,365,3.5],[1037,360,3],[1048,357,3],[1060,351,3.2],[1073,345,2.6],[1084,343,3]
];
const feedingPlants = [720, 1265, 1575, 1955];
const feedingFernOffset = 288;
const feedingFrames = [4,5,6,7,8,9,10,11,12,12,13,13,14,15,16,17,20,21,22,23,24,25,26,27,28,29,29,30,30,31,32,33];
const cameraFacingFrames = [12, 14, 16, 18, 20, 22, 23, 22, 20, 18, 16, 14];
const sceneTwoStart = 1955;
// Anatomical landmarks measured in the original 1600 × 640 walk frame 0.
const hipCrop = { x: 600, y: 195, width: 330, height: 292 };
const hipSkin = new Path2D('M600 322 Q648 310 698 284 Q754 250 811 244 Q877 223 930 262 L930 390 Q925 406 895 409 L825 405 Q817 421 809 442 Q810 458 821 474 Q800 485 762 479 L759 459 Q765 445 756 426 Q758 407 766 393 Q750 387 731 382 L600 396 Z');
const hipBone = new Path2D('M705 306 Q727 287 752 281 Q769 278 795 278 Q814 278 836 290 Q820 300 797 302 L785 314 Q795 325 788 335 L778 337 Q768 329 771 315 L758 308 Q730 321 705 306 Z');
const hipCanal = new Path2D('M626 336 Q675 314 715 291 L739 280 Q759 268 779 268 Q800 267 823 270 Q866 272 916 294 L914 301 Q866 280 823 279 Q802 280 786 284 Q766 286 744 289 L717 298 Q675 321 629 343 Z');
const encounterZoom = .58;
const encounterPan = 345;
const sceneTwoPlants = [
  { name: 'fern small.PNG', stop: 2475, offset: 288, width: 105, depth: 12, clip: 'feed' },
  { name: 'horsetail.PNG', stop: 3055, offset: 335, width: 110, depth: 5, clip: 'browse' }
];
const chapterTwoMap = {
  cloud: [['cloud 1.PNG', 'cloud 2.PNG'], .05, 420, 280, .19],
  far: [['mountain 2.PNG'], .12, 555, 940, .78],
  near: [['mountain 1.PNG'], .25, 480, 800, .88],
  forest: [['tree group.png', 'far high tree.png'], .40, 175, 451, 1.035],
  trees: [['near tree.PNG', 'cycad.PNG', 'fern behind.PNG'], .70, 285, 335, 1.04],
  props: [['fern small.PNG', 'stone 1.PNG', 'fern big.PNG', 'stone 2.PNG', 'horsetail.PNG'], 1, 185, 95, 1],
  foreground: [['fern big.PNG', 'fern small.PNG'], 1, 820, 181, 1]
};

function chapterImage(path, label = path) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Could not load image: ' + label));
    image.src = path;
  });
}

function layOutLayer(names, speed, spacing, size, level) {
  return { names, speed, spacing, size, level };
}

function layerItem(layer, index) {
  const { names, spacing, size, level } = layer;
  const noise = Math.sin(index * 17.17 + spacing);
  return {
    name: names[((index % names.length) + names.length) % names.length],
    x: index * spacing + noise * spacing * .17,
    width: size * (1 + noise * .21),
    level: level + (level < .9 ? noise * .035 : 0)
  };
}

class Dinosaur {
  constructor(clips) {
    this.clips = clips;
    this.x = 720;
    this.scale = .96;
    this.foot = 484;
    this.origin = 800;
    this.play('feed', performance.now());
  }
  play(key, now, { rate = 1, once = false, frame = null } = {}) {
    this.key = key;
    this.started = now;
    this.rate = rate;
    this.once = once;
    this.fixedFrame = frame;
  }
  pose(now, speaking = this.speaking) {
    const key = speaking ? 'talk' : this.key;
    const { boxes, images, duration } = this.clips[key];
    const time = Math.max(0, (now - this.started) * this.rate / duration);
    const phase = this.once ? Math.min(.99999, time) : time % 1;
    const talking = cameraFacingFrames[Math.floor(Math.max(0, now - this.speechStarted) / 135) % cameraFacingFrames.length];
    const sequence = this.key === 'feed' ? feedingFrames : null;
    const i = speaking ? (this.speechFrame ?? talking) : (this.fixedFrame ?? (key === 'talk' ? cameraFacingFrames[0] :
      sequence ? sequence[Math.floor(phase * sequence.length)] : Math.floor(phase * images.length)));
    return { image: images[i], box: boxes[i], index: i };
  }
  draw(context, x, floor, now) {
    const { image, box } = this.pose(now);
    context.save();
    if (this.tint) context.filter = this.tint;
    if (this.mirrored) {
      context.translate(x * 2, 0);
      context.scale(-1, 1);
    }
    context.drawImage(image, x + (box[0] - this.origin) * this.scale,
      floor + (box[1] - this.foot) * this.scale, image.width * this.scale, image.height * this.scale);
    context.restore();
  }
}

class PlateVessels {
  constructor(view) {
    this.view = view;
    this.overlay = document.createElement('canvas');
    this.overlay.width = 390;
    this.overlay.height = 166;
    this.context = this.overlay.getContext('2d');
  }

  draw(warming, elapsed) {
    const { context, canvas } = this.view;
    const g = this.context;
    g.clearRect(0, 0, 390, 166);
    // Follow the grooves from the wide attachment edge toward each plate tip.
    const paths = [
      [[81,128],[65,108],[53,84],[44,51]], [[62,107],[50,99],[45,88]], [[53,85],[66,80],[68,68]],
      [[100,120],[93,101],[83,79],[69,54]], [[92,101],[106,92],[108,80]],
      [[114,113],[109,92],[103,74],[95,66]], [[73,117],[56,112],[50,103]],
      [[173,98],[161,76],[149,45],[143,15]], [[153,56],[142,49],[136,40]],
      [[159,72],[169,61],[168,47]], [[165,83],[151,76],[144,66]],
      [[190,93],[184,69],[175,47],[163,26]], [[184,69],[195,62],[195,49]],
      [[205,93],[202,75],[196,65],[188,57]], [[183,79],[171,74],[166,64]],
      [[278,104],[279,80],[280,47],[283,16]], [[279,73],[267,62],[269,47]],
      [[281,56],[292,49],[297,37]], [[276,91],[261,83],[258,70]],
      [[299,113],[300,89],[301,66],[296,38]], [[301,73],[312,64],[314,54]],
      [[314,118],[319,97],[321,82],[319,71]], [[319,95],[308,90],[307,81]],
      [[350,146],[352,121],[358,99],[363,79]], [[355,113],[345,106],[345,98]],
      [[357,108],[370,102],[370,91]], [[361,151],[370,132],[375,113]], [[369,134],[363,128],[363,119]]
    ];
    const warmth = warming ? Math.min(1, elapsed / 4200) : 0;
    g.lineCap = 'round';
    for (const [i, route] of paths.entries()) {
      const fine = route.length < 4;
      g.strokeStyle = `rgba(${126 + 86 * warmth},${32 + 19 * warmth},${48 - 12 * warmth},${fine ? .42 : .68})`;
      g.lineWidth = route.length >= 4 ? 2.6 : fine ? .95 : 1.45;
      g.beginPath();
      g.moveTo(...route[0]);
      for (let j = 1; j < route.length - 1; j++) {
        const next = route[j + 1];
        g.quadraticCurveTo(...route[j], (route[j][0] + next[0]) / 2, (route[j][1] + next[1]) / 2);
      }
      g.lineTo(...route.at(-1));
      g.stroke();
      if (!warming || reduced.matches || fine) continue;
      const phase = (elapsed * .00024 + elapsed * elapsed * .000000035 + i * .267) % 1 * (route.length - 1);
      const n = Math.floor(phase), f = phase - n;
      const [ax, ay] = route[n], [bx, by] = route[n + 1];
      g.fillStyle = '#ff957bba';
      g.beginPath(); g.arc(ax + (bx - ax) * f, ay + (by - ay) * f, 1.8, 0, 2 * Math.PI); g.fill();
    }
    g.globalCompositeOperation = 'destination-in';
    g.drawImage(this.mask, 0, 0);
    g.globalCompositeOperation = 'source-over';
    context.drawImage(this.overlay, 0, 0, canvas.width, canvas.height);
  }
}

class ChapterTwo {
  constructor() {
    this.camera = 0;
    this.layers = Object.fromEntries(Object.entries(chapterTwoMap).map(([key, def]) => [key, layOutLayer(...def)]));
    this.light = 0;
    this.warming = false;
    this.daylight = { sky: ['#acd6e6', '#f8e6b4'], sun: [.73, .215] };
    this.vessels = new PlateVessels(focusView);
  }

  async load(sceneNumber = 1) {
    const names = [...new Set(Object.values(chapterTwoMap).flatMap(([names]) => names).concat('ground.PNG'))];
    const actors = ['feed','talk','walk','browse'];
    const root = 'assets/chapter2/';
    const [map, clips] = await Promise.all([
      Promise.all(names.map(async name => [name, await chapterImage(root + 'map/' + encodeURIComponent(name))])),
      this.loadClips(actors)
    ]);
    this.vessels.mask = await chapterImage(root + 'plate-mask.png');
    this.map = Object.fromEntries(map);
    this.actor = new Dinosaur(clips);
    this.eyelids = get('eyelids');
    this.headshot = root + 'stegosaurus.png';
    this.allosaurusPortrait = root + 'allosaurus.png';
    if (sceneNumber <= 3) await this.loadEncounter();
  }

  async loadClips(keys) {
    const entries = [];
    for (const key of keys) {
      const clip = chapterTwoClips[key];
      // Frames 29–35 repeat the right-facing stance before the departure clip.
      const boxes = key === 'turn' ? clip.boxes.slice(0, 29) : clip.boxes;
      const duration = clip.duration * boxes.length / clip.boxes.length;
      const images = await Promise.all(boxes.map((_, i) =>
        chapterImage('assets/chapter2/actors/' + key + '/' + String(i).padStart(2, '0') + '.webp')));
      entries.push([key, { boxes, duration, images }]);
    }
    return Object.fromEntries(entries);
  }

  async loadEncounter() {
    const [clips, covers] = await Promise.all([
      this.loadClips(['defend','allosaurus-walk','roar','turn','leave']),
      Promise.all(['left', 'right'].map(side => chapterImage('assets/chapter2/cover-' + side + '.png')))
    ]);
    Object.assign(this.actor.clips, clips);
    this.coverLeaves = covers;
  }

  get worldScale() {
    if (this.farewellDeparture) return 1 - .12 * this.farewellDeparture.zoom;
    if (this.courtProgress) return 1 - .45 * this.courtProgress;
    if (this.panoramaProgress != null) {
      const wide = Math.min(.68, (this.floor - 65) / (810 * this.sauropod.scale));
      const reveal = this.panoramaExit
        ? 1 - ease(Math.max(0, Math.min(1, (this.actor.x - this.panoramaExit.start) /
          (this.panoramaExit.end - this.panoramaExit.start))))
        : this.panoramaProgress;
      return 1 + (wide - 1) * reveal;
    }
    return 1 - (1 - encounterZoom) * (this.encounterView || 0);
  }
  get floor() { return viewport.h * .81; }
  get actorScreenX() { return viewport.w / 2 + this.actor.x - 720 - this.camera; }
  art(name, x, baseline, w, mirror = false) {
    const image = this.map[name], h = w * image.height / image.width;
    const zoom = this.worldScale;
    const margin = viewport.w * (1 / zoom - 1) / 2 + Math.abs(this.courtPan || 0) / zoom;
    if (x + w < -margin || x > viewport.w + margin) return;
    ctx.save();
    ctx.translate(mirror ? x + w : x, baseline - h);
    ctx.scale(mirror ? -1 : 1, 1);
    ctx.drawImage(image, 0, 0, w, h);
    ctx.restore();
  }

  drawLayer(name, now, latePass = false) {
    const layer = this.layers[name];
    if (name === 'foreground' && this.foregroundVisible === false) return;
    // Stable world indices generate only the area around the camera, with no fixed map end.
    const offset = this.camera * layer.speed;
    const padding = Math.max(layer.size * 1.3, viewport.w * .4) + layer.spacing + Math.abs(this.courtPan || 0) / this.worldScale;
    const first = Math.floor((offset - padding) / layer.spacing);
    const last = Math.ceil((offset + viewport.w + padding) / layer.spacing);
    for (let index = first; index <= last; index++) {
      const item = layerItem(layer, index);
      if ((name === 'props' || name === 'foreground') && this.shallowPool) {
        const world = item.x - (viewport.w / 2 - 720);
        if (world < this.shallowPool.x + this.shallowPool.width - 18 && world + item.width > this.shallowPool.x + 12) continue;
      }
      if (name === 'props' && (item.name === 'horsetail.PNG') !== latePass) continue;
      let w = item.width;
      if (item.name === 'horsetail.PNG') w = Math.max(72, w * .82);
      if (name === 'props' && item.name.startsWith('fern')) w = Math.max(98, w);
      if (name === 'forest' && item.name === 'far high tree.png') w *= 1.07;
      if (name === 'foreground' || (name === 'props' && item.name.startsWith('fern'))) {
        const horsetail = sceneTwoPlants[1];
        const left = horsetail.stop + horsetail.offset;
        if (item.x < left + horsetail.width + 24 && item.x + w > left - 24) continue;
      }
      const clearingStart = this.farewellClearing?.[name];
      const tallTree = item.name === 'near tree.PNG' || item.name === 'far high tree.png' || item.name === 'tree group.png';
      if (clearingStart != null && tallTree && item.x >= clearingStart) {
        const thinning = item.x - clearingStart;
        if (thinning > layer.spacing * 2 ? index % 4 !== 0 : index % 2 !== 0) continue;
      }
      if (name === 'trees' && item.x > 795 && item.x < 1250) continue;
      const drift = name === 'cloud' && !reduced.matches ? Math.sin(now / 20000 + item.x) * 10 : 0;
      const x = item.x - this.camera * layer.speed + drift;
      if (name === 'props' && feedingPlants.some(spot => Math.abs(item.x - spot - feedingFernOffset) < 78)) continue;
      if (name === 'cloud') {
        const highestBaseline = viewport.h * this.daylight.sun[1] - 40;
        this.art(item.name, x, Math.min(highestBaseline, this.floor * item.level), item.width);
        continue;
      }
      if (name === 'props' && sceneTwoPlants.some(plant => Math.abs(item.x - plant.stop - plant.offset) < 115)) continue;
      // Plants that use background parallax are drawn behind the grass ridge.
      const baseline = item.name === 'cycad.PNG' && name === 'trees'
        ? this.floor + 11
        : layer.speed < 1 ? Math.max(this.floor + 14, this.floor * item.level) : this.floor + 3;
      this.art(item.name, x, baseline, w);
      if (name === 'foreground' || (name === 'props' && item.name.startsWith('fern'))) {
        this.fernRock(x, baseline, w);
      }
    }
  }

  fernRock(x, baseline, width) {
    this.art('stone 2.PNG', x + width * .43, baseline + 3, width * .29);
  }

  duskColor(from, to, amount) {
    const channel = shift => Math.round(((from >> shift) & 255) * (1 - amount) + ((to >> shift) & 255) * amount);
    return `rgb(${channel(16)}, ${channel(8)}, ${channel(0)})`;
  }

  draw(now) {
    if (!this.actor) return;
    this.updateRoaming(now);
    const { ratio, w, h } = viewport;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const sky = ctx.createLinearGradient(0, 0, 0, this.floor);
    const dusk = this.dusk;
    if (dusk) {
      const elapsed = Math.min(100, now - (dusk.lastFrame ?? now));
      dusk.lastFrame = now;
      dusk.amount += (dusk.target - dusk.amount) * (1 - Math.exp(-elapsed / 1350));
    }
    const evening = dusk?.amount ?? 0;
    sky.addColorStop(0, evening ? this.duskColor(0xacd6e6, 0xa9c6df, evening) : this.daylight.sky[0]);
    if (evening) sky.addColorStop(.52, this.duskColor(0xd4decc, 0xf3c89f, evening));
    sky.addColorStop(1, evening ? this.duskColor(0xf8e6b4, 0xf6ad72, evening) : this.daylight.sky[1]);
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w + 1, h + 1);
    const sunX = w * this.daylight.sun[0], sunY = h * (this.daylight.sun[1] + evening * .28);
    const sun = ctx.createRadialGradient(sunX, sunY, 17, sunX, sunY, 155);
    sun.addColorStop(0, this.duskColor(0xfff9d3, 0xffda99, evening)); sun.addColorStop(.27, '#fff4cfa0'); sun.addColorStop(1, '#fff1c100');
    ctx.fillStyle = sun; ctx.fillRect(0, 0, w, this.floor);
    ctx.fillStyle = this.duskColor(0xfff9d6, 0xffe2a3, evening); ctx.beginPath(); ctx.arc(sunX, sunY, 25, 0, 2 * Math.PI); ctx.fill();
    ctx.save();
    const zoom = this.worldScale;
    ctx.translate(w / 2 * (1 - zoom) + (this.courtPan || 0), this.floor * (1 - zoom) - 28 * (this.hideAmount || 0));
    ctx.scale(zoom, zoom);
    this.drawLayer('cloud', now);
    if (evening) ctx.filter = `sepia(${.32 * evening}) saturate(${1 - .16 * evening}) brightness(${1 - .12 * evening})`;
    for (const name of ['far','near']) this.drawLayer(name, now);
    if (evening) ctx.filter = `sepia(${.17 * evening}) saturate(${1 - .07 * evening}) brightness(${1 - .08 * evening})`;
    for (const name of ['forest','trees']) this.drawLayer(name, now);

    const groundImage = this.map['ground.PNG'];
    const grassContact = 48;
    const tile = Math.ceil(Math.max(1800, (h - this.floor) * groundImage.width / (groundImage.height - grassContact)));
    const groundHeight = tile * groundImage.height / groundImage.width;
    const tileBottom = this.floor + groundHeight - grassContact * tile / groundImage.width;
    // Mirror neighbours at the seam, and use the artwork's grass ridge as the contact line.
    const margin = w * (1 / zoom - 1) / 2 + Math.abs(this.courtPan || 0) / zoom;
    const visibleBottom = this.floor + (h - this.floor + 28 * (this.hideAmount || 0)) / zoom;
    const mudTop = this.floor + 20;
    const mud = ctx.createLinearGradient(0, mudTop, 0, visibleBottom);
    const blendEnd = Math.min(tileBottom - 3, mudTop + 86, visibleBottom);
    const blendStop = Math.max(0, (blendEnd - mudTop) / (visibleBottom - mudTop));
    const seamStop = Math.min(1, (tileBottom - 3 - mudTop) / (visibleBottom - mudTop));
    mud.addColorStop(0, '#75482e');
    mud.addColorStop(blendStop, '#67402b');
    mud.addColorStop(seamStop, '#4d3022');
    mud.addColorStop(1, '#38241c');
    ctx.fillStyle = mud;
    ctx.fillRect(-margin, mudTop, w + margin * 2, Math.max(0, visibleBottom - mudTop + 2));
    const first = Math.floor((this.camera - margin) / tile);
    for (let i = first; i * tile - this.camera < w + margin; i++) {
      this.art('ground.PNG', i * tile - this.camera, tileBottom, tile + 1, i % 2 !== 0);
    }
    if (zoom < 1) {
      const soilOverlay = ctx.createLinearGradient(0, mudTop, 0, visibleBottom);
      soilOverlay.addColorStop(0, '#75482e00');
      soilOverlay.addColorStop(blendStop, `rgba(103,64,43,${Math.min(1, (1 - zoom) / .42)})`);
      soilOverlay.addColorStop(seamStop, '#4d3022');
      soilOverlay.addColorStop(1, '#38241c');
      ctx.fillStyle = soilOverlay;
      ctx.fillRect(-margin, mudTop, w + margin * 2, visibleBottom - mudTop + 2);
    }
    this.drawShallowPool(now);
    this.art('near tree.PNG', -170 - this.camera, this.floor + 6, 550);
    this.drawLayer('props', now);
    this.drawLayer('foreground', now);
    this.drawLayer('props', now, true);
    for (const plant of sceneTwoPlants) {
      const x = this.worldX(plant.stop + plant.offset);
      this.art(plant.name, x, this.floor + plant.depth, plant.width);
      if (plant.clip === 'feed') this.fernRock(x, this.floor + plant.depth, plant.width);
    }
    for (const [x, w] of [[3520, 226], [3810, 280], [4070, 238]]) {
      this.art('cycad.PNG', this.worldX(x), this.floor + 3, w);
    }
    if (this.sceneSixLandmarks) {
      const { tree, feedingTree } = this.sceneSixLandmarks;
      this.art('near tree.PNG', this.worldX(tree), this.floor + 3, 340);
      this.art('near tree.PNG', this.worldX(feedingTree), this.floor + 3, 650);
    }
    if (this.sauropod) this.sauropod.draw(ctx, this.worldX(this.sauropod.x), this.floor + 3, now);
    for (const adult of this.courtingAdults || []) adult.draw(ctx, this.worldX(adult.x), this.floor + 3, now);
    this.actor.draw(ctx, this.actorScreenX, this.floor + 3, now);
    for (const spot of feedingPlants) {
      const x = spot + feedingFernOffset + w / 2 - 720 - this.camera;
      const baseline = this.floor + 12;
      this.art('fern small.PNG', x, baseline, 105);
      this.fernRock(x, baseline, 105);
    }
    if (this.sceneSixLandmarks) {
      this.art('fern small.PNG', this.worldX(this.sceneSixLandmarks.fern), this.floor + 12, 105);
    }
    if (this.predatorVisible) this.predator.draw(ctx, this.worldX(this.predator.x), this.floor + 3, now);
    ctx.restore();
    this.sunlight(sunX, sunY);
    if (this.sceneFiveMood > 0) {
      ctx.fillStyle = `rgba(49,54,61,${this.sceneFiveMood * .085})`;
      ctx.fillRect(0, 0, w, h);
    }
    if (focusView.target && focusView.target === this.sceneFiveTail) this.positionTailFocus();
    this.drawEncounterCover(now);
    if (focusView.target && focusView.target === this.plateFocus) this.positionPlates();
    if (focusView.target && focusView.target === this.sceneTwoFocus) this.positionSceneTwoFocus();
    if (this.courtFocus && focusView.target === this.courtFocus[0]) this.positionCourtFocus();
    if (this.hipFocus && focusView.target === this.hipFocus) this.positionHipFocus();
    if (this.throatFocus && focusView.target === this.throatFocus) this.positionThroatFocus();
    if (this.legFocus && focusView.target === this.legFocus) this.positionLegFocus();
    focusView.draw(scene, ratio);
    if (this.legFocus && focusView.target === this.legFocus) this.drawLimbGuides(now);
    if (this.throatFocus && focusView.target === this.throatFocus) this.drawThroat(now);
    if (this.hipFocus && focusView.target === this.hipFocus) this.drawHipAnatomy(now);
    courtPeerFocus.draw(scene, ratio);
    if (focusView.target && focusView.target === this.plateFocus) this.vessels.draw(this.warming, now - this.warmStart);
  }

  sunlight(x, y) {
    if (this.light <= 0) return;
    const { w, h } = viewport;
    ctx.fillStyle = `rgba(255,238,181,${this.light * .14})`;
    ctx.fillRect(0, 0, w, h);
    const shafts = [[-.49, .075, .18], [-.32, .058, .22], [-.14, .081, .16], [.03, .05, .12]];
    for (const [direction, spread, opacity] of shafts) {
      const landing = x + w * direction;
      const glow = ctx.createLinearGradient(x, y, landing, h);
      glow.addColorStop(0, `rgba(255,247,189,${this.light * opacity})`);
      glow.addColorStop(.56, `rgba(255,239,160,${this.light * opacity * .7})`);
      glow.addColorStop(1, '#ffe89800');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.moveTo(x - 12, y);
      ctx.lineTo(x + 11, y);
      ctx.lineTo(landing + w * spread, h);
      ctx.lineTo(landing - w * spread, h);
      ctx.fill();
    }
  }

  positionPlates() {
    this.plateFocus.region = [this.actorScreenX - 175 * this.actor.scale - viewport.ox, this.floor + 3 - 340 * this.actor.scale - viewport.oy, 390 * this.actor.scale, 166 * this.actor.scale];
  }

  plates(warm) {
    this.actor.play('talk', performance.now(), { frame: 22 });
    this.plateFocus = { region: [], zoom: 2.32 };
    this.positionPlates();
    this.warming = warm;
    this.warmStart = performance.now();
    focusView.show(this.plateFocus);
  }

  animate(ms, frame, isPaused) {
    return new Promise(resolve => {
      let previous = performance.now(), elapsed = 0;
      const update = now => {
        const dt = Math.max(0, now - previous);
        previous = now;
        if (isPaused?.(now, dt)) {
          requestAnimationFrame(update);
          return;
        }
        elapsed += dt;
        const p = Math.min(1, elapsed / ms);
        frame(p);
        if (p < 1) requestAnimationFrame(update); else resolve();
      };
      requestAnimationFrame(update);
    });
  }

  async walk(distance, speed, warm, arrival = 'feed') {
    if (focusView.target) {
      if (!focusView.closing) focusView.hide();
      await this.animate(Math.max(1, duration(config.focus.durationMs)), () => {});
    }
    const start = this.actor.x;
    const lightStart = this.light;
    const now = performance.now();
    const continuing = this.sceneNumber === 3 && this.carryWalk && this.actor.key === 'walk';
    const phase = continuing ? this.walkPhase : this.actor.key === 'walk' ? this.actor.pose(now, false).index : 0;
    if (!continuing) this.actor.play('walk', now, { frame: phase });
    const rampIn = this.carryWalk ? 0 : .12;
    const rampOut = arrival === 'continue' ? 0 : .12;
    const area = 1 - (rampIn + rampOut) / 2;
    const clip = this.actor.clips.walk;
    await this.animate(distance / speed * 1000 / area, p => {
      const travel = p < rampIn ? p * p / (2 * rampIn) : p > 1 - rampOut
        ? area - (1 - p) ** 2 / (2 * rampOut) : p - rampIn / 2;
      const covered = distance * travel / area;
      this.actor.x = start + covered;
      this.camera = this.actor.x - 720;
      this.light = lightStart + (warm - lightStart) * ease(p);
      this.walkPhase = (phase + covered / 93 * 1000 * clip.images.length / clip.duration) % clip.images.length;
      this.actor.fixedFrame = Math.floor(this.walkPhase);
    }, () => this.actor.speaking);
    this.carryWalk = arrival === 'continue';
    if (arrival === 'feed') this.actor.play('feed', performance.now());
  }

  async wake() {
    scene.style.transform = '';
    scene.style.filter = '';
    get('travel-dim').style.opacity = 0;
    this.eyelids.hidden = false;
    this.eyelids.style.setProperty('--opening', '0');
    await this.animate(reduced.matches ? 180 : 850, p => { get('white').style.opacity = 1 - ease(p); });
    await this.animate(reduced.matches ? 260 : 2000, p => {
      const blink = reduced.matches ? 0 : .22 * Math.max(0, 1 - Math.abs(p - .69) / .10);
      this.eyelids.style.setProperty('--opening', String(Math.max(0, ease(p) - blink)));
      scene.style.filter = reduced.matches ? '' : `blur(${7 * (1 - p)}px)`;
    });
    this.eyelids.hidden = true;
    scene.style.filter = '';
  }

  restPose() {
    if (this.plateFocus && focusView.target && !focusView.closing) {
      this.actor.play('talk', performance.now(), { frame: 22 });
    } else {
      this.actor.play('feed', performance.now());
    }
  }

  async run() {
    await this.wake();
    const cues = {
      greet: async () => {
        const now = performance.now();
        const from = this.actor.pose(now).index;
        const frames = this.actor.clips.feed.images.length;
        const raised = from <= 17 ? 17 : frames;
        this.actor.play('feed', now, { frame: from });
        await this.animate(750, p => {
          this.actor.fixedFrame = Math.round(from + p * (raised - from)) % frames;
        });
        this.actor.play('talk', performance.now(), { frame: 11 });
      },
      plates: () => this.plates(false),
      hidePlates: () => focusView.hide(),
      sunWalk: async () => {
        await this.walk(545, 86, 1);
        await this.animate(reduced.matches ? 350 : 1100, () => {});
      },
      warmPlates: () => this.plates(true),
      shadeWalk: async () => {
        await this.walk(310, 119, .46);
        await this.animate(reduced.matches ? 250 : 1500, () => {});
        await this.walk(380, 119, .09);
      }
    };
    const groups = [];
    for (const [speaker, text, before, after] of chapterTwoStory) {
      let group = groups.at(-1);
      if (!group || before || group.after ||
          (group.lines[0][0] === 'You' && group.followsWalk && speaker === 'Stegosaurus')) {
        group = { before, followsWalk: group?.after === 'shadeWalk', lines: [] };
        groups.push(group);
      }
      group.lines.push([speaker, text]);
      group.after = after;
    }
    let moving = null;
    for (const group of groups) {
      if (moving && !group.followsWalk) {
        await moving;
        moving = null;
      }
      if (group.before) await cues[group.before]();
      await this.sceneTwoLines(group.lines);
      if (!moving) this.restPose();
      if (group.after === 'shadeWalk') moving = cues[group.after]();
      else if (group.after) await cues[group.after]();
    }
    if (moving) await moving;
    await this.runSceneTwo();
  }
  worldX(x) {
    return x + viewport.w / 2 - 720 - this.camera;
  }

  positionSceneTwoFocus() {
    const plant = this.focusPlant;
    const bounds = plant
      ? [this.worldX(plant.stop + plant.offset) - 18, this.floor + plant.depth -
          plant.width * this.map[plant.name].height / this.map[plant.name].width - 15,
          plant.width + 36, plant.width * this.map[plant.name].height / this.map[plant.name].width + 28]
      : [this.actorScreenX + 197, this.floor - 232, 197, 175];
    const [x, y, w, h] = bounds;
    this.sceneTwoFocus.region = [x - viewport.ox, y - viewport.oy, w, h];
  }

  sceneTwoCloseup(plant = null) {
    this.focusPlant = plant;
    this.sceneTwoFocus = { region: [], zoom: plant?.clip === 'browse' ? 2.05 : 2.55 };
    this.positionSceneTwoFocus();
    focusView.show(this.sceneTwoFocus);
  }

  sceneTwoLines(lines) {
    return new Promise(resolve => speak(lines, resolve));
  }

  async runSceneTwo(direct = false) {
    this.sceneNumber = 2;
    if (direct) {
      this.actor.x = sceneTwoStart;
      this.camera = sceneTwoStart - 720;
      this.light = .09;
      get('white').style.opacity = 0;
    }
    const move = (to, arrival = 'stand') => this.walk(to - this.actor.x, 119, this.light, arrival);
    const [fern, horsetail] = sceneTwoPlants;
    await Promise.all([move(fern.stop), this.sceneTwoLines(chapterTwoSceneTwo.approach)]);
    for (const [plant, lines] of [[fern, chapterTwoSceneTwo.fern], [horsetail, chapterTwoSceneTwo.horsetail]]) {
      this.actor.play(plant.clip, performance.now());
      await this.animate(2800, () => {});
      this.sceneTwoCloseup(plant);
      await this.sceneTwoLines(lines);
      if (plant === fern) await move(horsetail.stop);
    }
    await Promise.all([move(3840), this.sceneTwoLines(chapterTwoSceneTwo.cycads)]);
    this.actor.play('browse', performance.now());
    this.sceneTwoCloseup();
    await this.sceneTwoLines(chapterTwoSceneTwo.mouth);
    await move(4140, 'continue');
    await this.runSceneThree();
  }

  drawEncounterCover(now) {
    const amount = this.hideAmount || 0;
    if (!amount) return;
    const { w, h } = viewport;
    ctx.fillStyle = `rgba(30,48,66,${amount * .21})`;
    ctx.fillRect(0, 0, w, h);
    for (const [index, image] of this.coverLeaves.entries()) {
      const height = h * 1.15;
      const width = height * image.width / image.height;
      const shift = index === 0 ? amount : ease(Math.max(0, (amount - .065) / .935));
      const visibleWidth = w * (index === 0 ? .25 : .39);
      const x = index === 0 ? -width + shift * visibleWidth : w - shift * visibleWidth;
      const sway = reduced.matches ? 0 : Math.sin(now / 1050 + index * 2) * 2 * amount;
      ctx.drawImage(image, x, -h * .065 + sway, width, height);
    }
  }

  async predatorMove(to, speed, clip) {
    const from = this.predator.x;
    this.predator.play(clip, performance.now(), { rate: speed / 175 });
    await this.animate(Math.abs(to - from) / speed * 1000, p => {
      this.predator.x = from + (to - from) * p;
    });
  }

  async turnAndLeave(rightEdge) {
    this.predator.play('turn', performance.now(), { once: true });
    await this.animate(this.predator.clips.turn.duration, () => {});
    await this.predatorMove(rightEdge, 193, 'leave');
  }

  async finishDefense() {
    const now = performance.now();
    const clip = this.actor.clips.defend;
    const elapsed = Math.max(0, now - this.actor.started) % clip.duration;
    // Let the current tail swing finish at its original speed while the predator leaves.
    this.actor.play('defend', now - elapsed, { once: true });
    await this.animate(Math.max(1, clip.duration - elapsed), () => {});
    this.actor.play('walk', performance.now(), { frame: 0 });
  }

  async runSceneThree(direct = false) {
    this.sceneNumber = 3;
    if (direct) {
      this.actor.x = 4140;
      this.camera = 3420;
      this.light = .09;
      get('white').style.opacity = 0;
    }
    this.predator = new Dinosaur(this.actor.clips);
    this.predator.scale = 1.02;
    this.predator.foot = 527;
    const stoppingPoint = this.actor.x + 285;
    this.predator.x = stoppingPoint + 1790 + Math.max(0, viewport.w - 1440) / 2;
    this.predatorVisible = true;
    const encounterCamera = stoppingPoint - 720 + encounterPan;
    await this.walk(285, direct ? 110 : 119, this.light, 'stand');
    const approach = this.predatorMove(stoppingPoint + 1200, 139, 'allosaurus-walk').then(() => {
      this.predator.play('roar', performance.now());
    });
    await this.animate(reduced.matches ? 1100 : 3400, p => {
      this.encounterView = ease(p);
      this.camera = stoppingPoint - 720 + encounterPan * ease(p);
    });
    await this.sceneTwoLines(chapterTwoSceneThree.warning);
    await approach;
    await this.animate(reduced.matches ? 230 : 1040, p => { this.hideAmount = ease(p); });

    await this.predatorMove(stoppingPoint + 990, 115, 'allosaurus-walk');
    this.actor.play('defend', performance.now());
    this.predator.play('roar', performance.now());
    await this.animate(this.predator.clips.roar.duration, () => {});
    await this.sceneTwoLines(chapterTwoSceneThree.thinking);
    const rightEdge = encounterCamera + 720 + viewport.w / (2 * encounterZoom) + 640;
    await Promise.all([this.turnAndLeave(rightEdge), this.finishDefense()]);
    this.predatorVisible = false;
    await this.sceneTwoLines(chapterTwoSceneThree.safe);
    await this.animate(reduced.matches ? 230 : 1040, p => {
      this.hideAmount = 1 - ease(p);
      this.encounterView = this.hideAmount;
      this.camera = stoppingPoint - 720 + encounterPan * this.hideAmount;
    });
    await this.sceneTwoLines(chapterTwoSceneThree.ending);
    await this.walk(260, 119, this.light, 'continue');
    await this.runSceneFour();
  }

  async runSceneFour(direct = false) {
    this.sceneNumber = 4;
    if (direct) {
      this.actor.x = 4685;
      this.camera = this.actor.x - 720;
      this.light = .09;
      this.hideAmount = 0;
      this.encounterView = 0;
      this.predatorVisible = false;
      get('white').style.opacity = 0;
    }

    this.beginRoaming();
    await this.sceneTwoLines(chapterTwoSceneFour);
    await this.runSceneFive();
  }

  positionTailFocus() {
    const size = this.actor.scale;
    this.sceneFiveTail.region = [
      this.actorScreenX - 410 * size - viewport.ox,
      this.floor + 3 - 436 * size - viewport.oy, 380 * size, 370 * size
    ];
  }

  updateRoaming(now) {
    const motion = this.roamMotion;
    if (!motion) return;
    const dt = Math.min(.05, Math.max(0, (now - motion.now) / 1000));
    motion.now = now;
    const remaining = motion.limit == null ? Infinity : Math.max(0, motion.limit - this.actor.x);
    const walkingTarget = this.sceneNumber === 8 ? Number(!this.sceneEightAnatomy) : motion.target;
    const target = this.actor.speaking ? 0 : walkingTarget * Math.min(1, remaining / 55);
    const blend = 1 - Math.exp(-dt * 4);
    motion.speed += (target - motion.speed) * blend;
    this.sceneFiveMood += (motion.mood - this.sceneFiveMood) * blend;
    const distance = this.actor.speaking ? 0 : Math.min(remaining, 119 * motion.speed * dt);
    if (distance > 0 && this.sceneNumber === 8 && this.actor.key !== 'walk') {
      this.actor.play('walk', now, { frame: Math.floor(motion.frames) % this.actor.clips.walk.images.length });
    }
    this.actor.x += distance;
    const departure = this.farewellDeparture;
    if (departure) {
      departure.elapsed += dt;
      const follow = Math.max(0, 1 - departure.elapsed / .85);
      departure.zoom = reduced.matches ? 0 : ease(Math.min(1, departure.elapsed / 4.2));
      this.camera += distance * follow;
      if (this.actorScreenX > viewport.w * 1.16 + 480) this.roamMotion = null;
    } else {
      this.camera = this.actor.x - 720;
    }
    const clip = this.actor.clips.walk;
    motion.frames += distance / 93 * 1000 * clip.images.length / clip.duration;
    if (distance > 0) this.actor.fixedFrame = Math.floor(motion.frames) % clip.images.length;
  }

  sceneFiveLine() {
    if (!this.roamMotion || !this.sceneFiveMemory) return;
    if (lineIndex === 2) {
      this.roamMotion.target = .55;
      this.roamMotion.mood = .48;
    } else if (lineIndex === 4) {
      this.roamMotion.target = .15;
      this.roamMotion.mood = 1;
    }
  }

  beginRoaming() {
    const now = performance.now();
    const frames = this.actor.key === 'walk' ? this.actor.pose(now).index : 0;
    this.actor.play('walk', now, { frame: frames });
    const speed = this.carryWalk ? 1 : 0;
    this.carryWalk = false;
    this.roamMotion = { now, frames, speed, target: 1, mood: 0 };
    this.sceneFiveMood = 0;
  }

  async runSceneFive(direct = false) {
    this.sceneNumber = 5;
    if (direct) {
      this.actor.x = 6785;
      this.camera = this.actor.x - 720;
      this.light = .09;
      get('white').style.opacity = 0;
    }
    if (!this.actor.clips.defend) Object.assign(this.actor.clips, await this.loadClips(['defend']));
    this.sceneFiveMood = 0;
    if (!this.roamMotion) this.beginRoaming();
    await this.sceneTwoLines(chapterTwoSceneFive.question);
    this.roamMotion.target = 0;
    await this.animate(950, () => {});
    this.roamMotion = null;

    this.sceneFiveTail = { region: [], zoom: 1.22 };
    this.positionTailFocus();
    focusView.show(this.sceneFiveTail);
    const start = performance.now();
    this.actor.play('defend', start, { once: true });
    await Promise.all([
      this.sceneTwoLines(chapterTwoSceneFive.tail),
      this.animate(this.actor.clips.defend.duration, () => {})
    ]);
    focusView.hide();
    await this.animate(Math.max(1, duration(config.focus.durationMs)), () => {});

    this.beginRoaming();
    this.sceneFiveMemory = true;
    await this.sceneTwoLines(chapterTwoSceneFive.memory);
    this.sceneFiveMemory = false;
    await this.animate(1000, () => {});
    this.roamMotion.target = 1;
    this.roamMotion.mood = 0;
    await this.animate(1050, () => {});
    await this.sceneTwoLines(chapterTwoSceneFive.ending);
    this.sceneFiveMood = 0;
    change('chapterTwoSceneFiveEnd');
    await this.runSceneSix();
  }

  async sceneSixDialogue(rows, keepFacing = () => false) {
    let facing = false;
    for (const [speaker, text] of rows) {
      const listeningToFarewell = keepFacing(speaker, text);
      const shouldFace = speaker === 'Stegosaurus' || listeningToFarewell;
      if (shouldFace && !facing) {
        this.holdSpeech = true;
        this.actor.speechStarted = performance.now();
        this.actor.speechFrame = 0;
        this.actor.speaking = true;
        await this.animate(520, p => { this.actor.speechFrame = Math.floor(p * 12); });
        this.actor.speechFrame = null;
        facing = true;
      } else if (!shouldFace && facing) {
        await this.faceRight();
        facing = false;
      }
      if (listeningToFarewell) this.actor.speechFrame = cameraFacingFrames[0];
      await this.sceneTwoLines([[speaker, text]]);
      if (listeningToFarewell) this.actor.speechFrame = null;
    }
    if (facing) await this.faceRight();
  }

  async faceRight() {
    await this.animate(620, p => { this.actor.speechFrame = 22 + Math.floor(p * 13); });
    this.actor.speaking = false;
    this.actor.speechFrame = null;
    this.holdSpeech = false;
  }

  async walkWithForaging(destination) {
    const start = this.actor.x;
    const props = this.layers.props;
    const offset = viewport.w / 2 - 720;
    const first = Math.floor((start + offset + 400) / props.spacing);
    const last = Math.ceil((destination + offset + 240) / props.spacing);
    let stop = null;
    if (performance.now() >= (this.nextForageAt || 0)) {
      for (let index = first; index <= last; index++) {
        const item = layerItem(props, index);
        if (item.name !== 'fern small.PNG') continue;
        const approach = item.x - offset - feedingFernOffset;
        if (approach > start + 55 && approach < destination - 170 && Math.random() < .45) {
          stop = approach;
          break;
        }
      }
    }
    if (stop !== null) {
      await this.walk(stop - this.actor.x, 119, this.light, 'stand');
      this.actor.play('feed', performance.now());
      await this.animate(2100, () => {});
      this.nextForageAt = performance.now() + 11000;
    }
    await this.walk(destination - this.actor.x, 119, this.light, 'stand');
  }

  async tryHighLeaves() {
    this.actor.play('stretch', performance.now(), { once: true });
    await this.animate(this.actor.clips.stretch.duration, () => {});
    this.actor.play('walk', performance.now(), { frame: 0 });
  }

  async runSceneSix(direct = false) {
    this.sceneNumber = 6;
    if (direct) {
      this.actor.x = 7885;
      this.camera = this.actor.x - 720;
      this.light = .09;
      get('white').style.opacity = 0;
      this.beginRoaming();
    }
    const clips = await this.loadClips(['stretch', 'diplodocus-feed']);
    Object.assign(this.actor.clips, clips);
    this.diplodocusPortrait = 'assets/chapter2/diplodocus.png';
    const start = this.actor.x;
    const firstStop = start + 415;
    const viewingStop = firstStop + 790;
    const diplodocusX = viewingStop + 735;
    const fernStop = diplodocusX + 425;
    this.sceneSixLandmarks = {
      tree: firstStop + 302,
      feedingTree: diplodocusX - 715,
      fern: fernStop + feedingFernOffset
    };
    this.carryWalk = Boolean(this.roamMotion);
    this.roamMotion = null;
    await this.walkWithForaging(firstStop);
    await this.sceneSixDialogue(chapterTwoSceneSix.leaves);
    await this.tryHighLeaves();
    await this.sceneSixDialogue(chapterTwoSceneSix.reach);
    await this.tryHighLeaves();
    await this.sceneSixDialogue(chapterTwoSceneSix.ahead);

    this.sauropod = new Dinosaur(clips);
    this.sauropod.x = diplodocusX;
    this.sauropod.origin = 400;
    this.sauropod.foot = 996;
    this.sauropod.scale = 1.48;
    this.sauropod.play('diplodocus-feed', performance.now());
    const approach = this.walk(viewingStop + 295 - this.actor.x, 119, this.light, 'continue');
    await this.animate(reduced.matches ? 350 : 1850, p => {
      this.panoramaProgress = ease(p);
    });
    await this.waitForPosition(viewingStop);
    await this.sceneSixDialogue(chapterTwoSceneSix.compare.slice(0, 2));
    await approach;

    this.panoramaExit = { start: diplodocusX - 115, end: fernStop };
    this.sideDialogue = true;
    await Promise.all([
      this.walk(fernStop - this.actor.x, 119, this.light, 'stand'),
      this.sceneTwoLines(chapterTwoSceneSix.compare.slice(2))
    ]);
    this.sideDialogue = false;
    this.panoramaProgress = null;
    this.panoramaExit = null;
    this.actor.play('feed', performance.now());
    await this.animate(2750, () => {});
    await this.sceneSixDialogue(chapterTwoSceneSix.fern);

    this.beginRoaming();
    await this.runSceneSeven();
  }

  waitForPosition(destination) {
    return new Promise(resolve => {
      const check = () => {
        if (this.actor.x >= destination) resolve();
        else requestAnimationFrame(check);
      };
      check();
    });
  }

  positionCourtFocus() {
    const z = this.worldScale;
    this.courtingAdults.forEach((adult, i) => {
      const anchor = viewport.w / 2 + (this.worldX(adult.x) - viewport.w / 2) * z + this.courtPan;
      const size = adult.scale * z;
      const left = anchor - (adult.mirrored ? 218 : 255) * size;
      this.courtFocus[i].region = [
        left - viewport.ox, this.floor - 352 * size - viewport.oy, 480 * size, 204 * size
      ];
      this.courtFocus[i].zoom = 540 / (480 * size);
    });
  }

  async runSceneSeven(direct = false) {
    this.sceneNumber = 7;
    if (direct) {
      this.actor.x = 11285;
      this.camera = this.actor.x - 720;
      this.light = .09;
      get('white').style.opacity = 0;
      this.beginRoaming();
    }
    const clips = await this.loadClips(['court']);
    const start = this.actor.x;
    const mark = start + 1280;
    this.courtingAdults = [0, 1].map(i => {
      const adult = new Dinosaur(this.actor.clips);
      Object.assign(adult.clips, clips);
      adult.x = mark + i * 1110 + 420;
      adult.scale = i ? 1.24 : 1.34;
      adult.mirrored = Boolean(i);
      adult.tint = i ? 'saturate(.76) hue-rotate(9deg)' : 'saturate(.92)';
      adult.play('court', performance.now() - i * 1600, { rate: i ? .85 : 1 });
      return adult;
    });
    this.carryWalk = Boolean(this.roamMotion);
    this.roamMotion = null;
    const approach = this.walk(mark - this.actor.x, 119, this.light, 'stand');
    const zoomMs = reduced.matches ? 350 : 1450;
    await this.waitForPosition(start + 670);
    await Promise.all([
      this.animate(zoomMs, p => {
        this.courtProgress = ease(p);
        this.courtPan = -500 * this.courtProgress;
      }),
      this.waitForPosition(start + 860 + 119 * zoomMs / 1000)
    ]);
    await this.sceneSixDialogue(chapterTwoSceneSeven.discovery);
    await approach;

    this.courtFocus = [{ zoom: 1, center: [442, 324] }, { zoom: 1, center: [998, 324] }];
    this.positionCourtFocus();
    focusView.show(this.courtFocus[0]);
    courtPeerFocus.show(this.courtFocus[1]);
    await Promise.all([
      this.sceneSixDialogue(chapterTwoSceneSeven.plates),
      this.animate(Math.max(1, duration(config.focus.durationMs)), () => {})
    ]);
    focusView.hide();
    courtPeerFocus.hide();
    await this.animate(Math.max(1, duration(config.focus.durationMs)), () => {});

    const returnStart = this.actor.x;
    this.beginRoaming();
    this.roamMotion.limit = this.courtingAdults[1].x + viewport.w / 2 + 580;
    const follow = () => {
      if (this.courtRecoveryOverride) return;
      const distance = (this.actor.x - returnStart) / 950;
      this.courtProgress = 1 - ease(Math.max(0, Math.min(1, distance)));
      this.courtPan = -500 * this.courtProgress;
      if (distance < 1) requestAnimationFrame(follow);
    };
    requestAnimationFrame(follow);
    await this.sceneSixDialogue(chapterTwoSceneSeven.departure);
    await this.runSceneEight();
  }

  positionHipFocus() {
    const z = this.worldScale;
    const size = this.actor.scale * z;
    const x = viewport.w / 2 + (this.actorScreenX - viewport.w / 2) * z + (this.courtPan || 0);
    this.hipFocus.region = [
      x + (hipCrop.x - this.actor.origin) * size - viewport.ox,
      this.floor + (3 + (hipCrop.y - this.actor.foot) * this.actor.scale) * z - viewport.oy,
      hipCrop.width * size, hipCrop.height * size
    ];
    this.hipFocus.zoom = 556 / (hipCrop.width * size);
  }

  drawHipAnatomy(now) {
    const alpha = this.anatomyAmount || 0;
    if (!alpha) return;
    const { context: g, canvas } = focusView;
    g.save();
    g.scale(canvas.width / hipCrop.width, canvas.height / hipCrop.height);
    g.translate(-hipCrop.x, -hipCrop.y);
    g.globalAlpha = alpha;
    g.save();
    g.clip(hipSkin);
    const skin = g.createRadialGradient(775, 337, 30, 775, 337, 172);
    skin.addColorStop(0, '#45414dbb');
    skin.addColorStop(1, '#45414d00');
    g.fillStyle = skin;
    g.fillRect(hipCrop.x, hipCrop.y, hipCrop.width, hipCrop.height);

    g.fillStyle = '#e7cfa6b3';
    g.strokeStyle = '#ffedc9c0';
    g.lineWidth = 1.15;
    g.fill(hipBone);
    g.stroke(hipBone);
    const leg = new Path2D('M773 321 Q781 317 788 324 Q793 333 788 342 L787 363 L783 387 Q789 399 784 405 L793 432 Q794 442 787 451 L793 466 Q788 472 782 467 L778 453 L783 434 L775 407 Q767 400 772 388 L774 359 L772 344 Q767 331 773 321 Z');
    g.fill(leg);
    g.stroke(leg);

    const spine = [[631,341],[650,332],[668,322],[686,312],[704,302],[722,291],
      [740,283],[758,279],[776,277],[794,276],[812,276],[830,277],[848,280],
      [866,284],[884,290],[902,297]];
    spine.forEach(([x, y], i) => {
      const prev = spine[Math.max(0, i - 1)];
      const next = spine[Math.min(spine.length - 1, i + 1)];
      const angle = Math.atan2(next[1] - prev[1], next[0] - prev[0]);
      const sacral = i >= 6 && i <= 10;
      g.save();
      g.translate(x, y);
      g.rotate(angle);
      g.beginPath();
      g.moveTo(-8, 6); g.quadraticCurveTo(-9, 0, -6, -5);
      g.lineTo(-2, -9); g.lineTo(sacral ? 4 : 2, -11);
      g.lineTo(6, -4); g.quadraticCurveTo(10, 1, 8, 6);
      g.quadraticCurveTo(0, 10, -8, 6); g.closePath();
      g.fill();
      g.stroke();
      g.restore();
    });

    const pulse = this.anatomyPulseAt
      ? Math.max(0, 1 - (now - this.anatomyPulseAt) / 740) : 0;
    g.fillStyle = `rgba(108,225,223,${.65 + .23 * pulse})`;
    g.strokeStyle = '#b1f4e8';
    g.fill(hipCanal);
    g.stroke(hipCanal);
    g.restore();

    g.strokeStyle = '#c5fff2';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(777, 272); g.lineTo(797, 221); g.lineTo(812, 221); g.stroke();
    g.fillStyle = '#fff5df';
    g.font = '600 10px system-ui';
    g.shadowColor = '#192020';
    g.shadowBlur = 4;
    g.fillText('Enlarged neural canal', 815, 224);
    g.font = '9px system-ui';
    g.fillText('Simplified anatomical illustration', 614, 471);
    g.restore();
  }

  sceneEightLine(speaker) {
    if (this.sceneEightAnatomy) return;
    if (speaker !== 'Stegosaurus') {
      // A reading pause is bounded per line, so it cannot strand the rest of the conversation.
      this.roamMotion.limit = this.shallowPool ? this.shallowPool.stop - 245 : this.actor.x + 1800;
    }
  }

  async runSceneEight(direct = false) {
    this.sceneNumber = 8;
    if (direct) {
      this.actor.x = 14600;
      this.camera = this.actor.x - 720;
      this.light = .09;
      get('white').style.opacity = 0;
      this.beginRoaming();
    }
    this.sceneEightAnatomy = false;
    await this.sceneSixDialogue(chapterTwoSceneEight.opening);

    this.sceneEightAnatomy = true;
    const remainingZoom = this.courtProgress || 0;
    const remainingPan = this.courtPan || 0;
    this.courtRecoveryOverride = true;
    await this.animate(remainingZoom > .001 ? 680 : 400, p => {
      this.courtProgress = remainingZoom * (1 - ease(p));
      this.courtPan = remainingPan * (1 - ease(p));
    });
    this.roamMotion.speed = 0;
    this.roamMotion.frames = 0;
    this.actor.play('walk', performance.now(), { frame: 0 });
    this.hipFocus = { region: [], zoom: 1.8, center: [720, 314] };
    this.positionHipFocus();
    focusView.show(this.hipFocus);
    await this.animate(Math.max(1, duration(config.focus.durationMs)), () => {});
    await this.animate(reduced.matches ? 200 : 590, p => { this.anatomyAmount = ease(p); });
    this.sideDialogue = true;
    await this.sceneTwoLines(chapterTwoSceneEight.anatomy);
    this.sideDialogue = false;
    await this.animate(reduced.matches ? 160 : 520, p => { this.anatomyAmount = 1 - ease(p); });
    this.anatomyPulseAt = null;
    focusView.hide();
    await this.animate(Math.max(1, duration(config.focus.durationMs)), () => {});

    await this.placeShallowPool();
    this.sceneEightAnatomy = false;
    this.roamMotion.limit = this.shallowPool.stop - 245;
    await this.sceneSixDialogue(chapterTwoSceneEight.ending);
    this.roamMotion.limit = null;
    await this.runSceneNine();
  }

  drawShallowPool(now) {
    const pool = this.shallowPool;
    if (!pool) return;
    const x = this.worldX(pool.x);
    const surface = this.floor + 3 + (469 - this.actor.foot) * this.actor.scale;
    const height = pool.width * pool.image.height / pool.image.width * .84;
    const top = surface - pool.contactY * height;
    if (x + pool.width < 0 || x > viewport.w) return;
    ctx.drawImage(pool.image, x, top, pool.width, height);

    if (!this.drinking) return;
    const { index } = this.actor.pose(now);
    const atWater = (index >= 9 && index <= 14) || (index >= 26 && index <= 30);
    if (atWater && !this.rippleStarted) this.rippleStarted = now;
    if (!atWater) this.rippleStarted = null;
    if (!this.rippleStarted || reduced.matches) return;
    const progress = Math.min(1, (now - this.rippleStarted) / 590);
    // Clip the ripple to the photographed open water, inside the nearest bank.
    ctx.save();
    ctx.translate(x, top);
    ctx.scale(pool.width, height);
    ctx.clip(new Path2D('M.245 .58 Q.263 .522 .366 .462 Q.497 .425 .577 .406 Q.688 .386 .788 .413 Q.782 .456 .742 .48 Q.76 .517 .794 .54 Q.77 .57 .743 .58 Q.697 .556 .648 .628 Q.582 .677 .535 .699 Q.482 .708 .400 .687 Q.306 .7 .245 .58 Z'));
    ctx.scale(1 / pool.width, 1 / height);
    ctx.strokeStyle = `rgba(227,248,232,${.7 * (1 - progress)})`;
    ctx.beginPath();
    ctx.ellipse(pool.contactX * pool.width, pool.contactY * height,
      4 + progress * 24, 1 + progress * 4, 0, 0, 2 * Math.PI);
    ctx.stroke();
    ctx.restore();
  }

  positionThroatFocus() {
    const size = this.actor.scale;
    this.throatFocus.region = [
      this.actorScreenX + (throatCrop.x - this.actor.origin) * size - viewport.ox,
      this.floor + 3 + (throatCrop.y - this.actor.foot) * size - viewport.oy,
      throatCrop.width * size, throatCrop.height * size
    ];
    this.throatFocus.zoom = 625 / (throatCrop.width * size);
  }

  drawThroat(now) {
    const crossSection = this.throatSection || 0;
    const texture = this.throatTexture || 0;
    if (!texture) return;
    const { context: g, canvas } = focusView;
    g.save();
    g.scale(canvas.width / throatCrop.width, canvas.height / throatCrop.height);
    g.translate(-throatCrop.x, -throatCrop.y);
    g.save();
    g.clip(throatDermis);
    const layers = g.createLinearGradient(1037, 340, 1050, 372);
    layers.addColorStop(0, '#713d39');
    layers.addColorStop(.35, '#b86d59');
    layers.addColorStop(.62, '#edbc83');
    layers.addColorStop(1, '#af8953');
    g.globalAlpha = crossSection * .92 * texture;
    g.fillStyle = layers;
    g.fill(throatDermis);
    const highlight = this.throatPulse ? Math.max(0, 1 - (now - this.throatPulse) / 900) : 0;
    for (const [i, [x,y,r]] of throatOssicles.entries()) {
      g.globalAlpha = texture * (.26 + crossSection * (.49 + .2 * highlight));
      g.fillStyle = crossSection > .5 ? '#fff1ce' : '#9c7949';
      g.strokeStyle = '#855b4d';
      g.lineWidth = .6;
      g.beginPath();
      g.moveTo(x-r, y);
      g.quadraticCurveTo(x-r, y-r, x+.15*r, y-r*.74);
      g.quadraticCurveTo(x+r, y-r*.55, x+r*.91, y+r*.38);
      g.quadraticCurveTo(x+r*.1, y+r*1.1, x-r, y);
      g.fill();
      if (i % 2 === 0) g.stroke();
    }
    g.restore();
    g.globalAlpha = crossSection * texture;
    g.fillStyle = '#fff3d8';
    g.shadowColor = '#1b211f';
    g.shadowBlur = 4;
    g.font = '600 10px system-ui';
    g.fillText('Gular ossicles', 1040, 395);
    g.font = '8.5px system-ui';
    g.fillText('Small bones embedded in the skin', 1040, 407);
    g.fillText('Simplified anatomical illustration', 954, 418);
    g.strokeStyle = '#eee0b7';
    g.lineWidth = .9;
    g.beginPath(); g.moveTo(1050, 353); g.lineTo(1032, 385); g.lineTo(1038, 392); g.stroke();
    g.restore();
  }

  async placeShallowPool() {
    if (this.shallowPool) return;
    const image = await chapterImage('assets/chapter2/map/water.png');
    const width = 396, contactX = .37, contactY = .61;
    // Anchor the pond beyond the right edge and keep that position for the rest of the walk.
    const x = this.camera + 720 + viewport.w / 2 + 32;
    const stop = x + width * contactX - (1110 - this.actor.origin) * this.actor.scale;
    this.shallowPool = { x, width, image, contactX, contactY, stop };
  }

  async runSceneNine(direct = false) {
    this.sceneNumber = 9;
    if (direct) {
      this.actor.x = 16500;
      this.camera = this.actor.x - 720;
      this.light = .09;
      get('white').style.opacity = 0;
      this.beginRoaming();
    }
    await this.placeShallowPool();
    this.carryWalk = Boolean(this.roamMotion);
    this.roamMotion = null;
    await this.walk(this.shallowPool.stop - this.actor.x, 119, this.light, 'feed');

    this.drinking = true;
    await this.animate(reduced.matches ? 330 : 870, () => {});
    await this.sceneTwoLines(chapterTwoSceneNine.noticing);
    const from = this.actor.pose(performance.now()).index;
    const upright = from <= 17 ? 17 : 36;
    await this.animate(430, p => {
      this.actor.fixedFrame = Math.floor(from + (upright - from) * p) % 36;
    });
    this.drinking = false;
    this.rippleStarted = null;
    this.actor.play('walk', performance.now(), { frame: 0 });
    await this.sceneSixDialogue(chapterTwoSceneNine.reply);

    this.throatFocus = { region: [], zoom: 1, center: [720, 315] };
    this.positionThroatFocus();
    focusView.show(this.throatFocus);
    this.sideDialogue = true;
    await Promise.all([
      this.sceneTwoLines(chapterTwoSceneNine.surface),
      this.animate(Math.max(1, duration(config.focus.durationMs)), p => { this.throatTexture = ease(p); })
    ]);
    await this.animate(reduced.matches ? 180 : 570, p => { this.throatSection = ease(p); });
    this.throatPulse = performance.now();
    await this.sceneTwoLines(chapterTwoSceneNine.anatomy);
    this.sideDialogue = false;
    await this.animate(reduced.matches ? 160 : 510, p => { this.throatTexture = 1 - ease(p); });
    this.throatSection = 0;
    this.throatPulse = null;
    focusView.hide();
    await this.animate(Math.max(1, duration(config.focus.durationMs)), () => {});
    await this.sceneSixDialogue(chapterTwoSceneNine.ending);
    this.beginRoaming();
    await this.runSceneTen();
  }

  positionLegFocus() {
    const size = this.actor.scale;
    this.legFocus.region = [
      this.actorScreenX + (legCrop.x - this.actor.origin) * size - viewport.ox,
      this.floor + 3 + (legCrop.y - this.actor.foot) * size - viewport.oy,
      legCrop.width * size, legCrop.height * size
    ];
    this.legFocus.zoom = 780 / (legCrop.width * size);
  }

  drawLimbGuides(now) {
    if (!this.limbGuideOpacity) return;
    const { context: g, canvas } = focusView;
    g.save();
    g.scale(canvas.width / legCrop.width, canvas.height / legCrop.height);
    g.translate(-legCrop.x, -legCrop.y);
    g.globalAlpha = this.limbGuideOpacity;
    g.strokeStyle = '#f2ecd28c';
    g.lineWidth = 1;
    g.beginPath(); g.moveTo(645, 484); g.lineTo(1104, 484); g.stroke();
    for (const [index, { label, x, joint, foot, labelX }] of limbGuides.entries()) {
      const elapsed = now - this.limbExplanationAt;
      const active = this.limbExplanationAt && (elapsed < 1450 ? index === 1 : index === 0);
      g.strokeStyle = active ? '#aef4e8' : '#fff1c9';
      g.fillStyle = g.strokeStyle;
      g.shadowColor = '#26352f';
      g.shadowBlur = 3;
      g.lineWidth = active ? 2.1 : 1.45;
      g.beginPath();
      g.moveTo(x, joint[1]); g.lineTo(x, foot[1]);
      for (const y of [joint[1], foot[1]]) {
        g.moveTo(x - 5, y); g.lineTo(x + 5, y);
      }
      g.stroke();
      g.save();
      g.setLineDash([2, 3]);
      g.globalAlpha *= .62;
      g.beginPath();
      g.moveTo(joint[0], joint[1]); g.lineTo(x - 6, joint[1]);
      g.moveTo(foot[0], foot[1]); g.lineTo(x - 6, foot[1]);
      g.stroke();
      g.restore();
      g.font = '600 12px system-ui';
      g.textAlign = 'center';
      g.fillText(label, labelX, 500);
    }
    g.restore();
  }

  sceneTenLine(speaker) {
    if (this.legFocus && focusView.target === this.legFocus) return;
    if (speaker !== 'Stegosaurus') this.roamMotion.limit = this.actor.x + 1800;
  }

  async runSceneTen(direct = false) {
    this.sceneNumber = 10;
    if (direct) {
      this.actor.x = 17100;
      this.camera = this.actor.x - 720;
      this.light = .09;
      get('white').style.opacity = 0;
      this.beginRoaming();
    }
    await this.sceneSixDialogue(chapterTwoSceneTen.opening);

    this.roamMotion.target = 0;
    await this.animate(410, () => {});
    this.roamMotion.speed = 0;
    this.roamMotion.frames = 0;
    this.actor.play('walk', performance.now(), { frame: 0 });
    this.legFocus = { region: [], zoom: 1, center: [720, 319] };
    this.positionLegFocus();
    focusView.show(this.legFocus);
    await this.animate(Math.max(1, duration(config.focus.durationMs)), p => {
      this.limbGuideOpacity = ease(Math.max(0, (p - .32) / .68));
    });
    this.sideDialogue = true;
    this.limbExplanationAt = performance.now();
    await this.sceneTwoLines(chapterTwoSceneTen.legs);
    this.sideDialogue = false;
    await this.animate(reduced.matches ? 160 : 360, p => { this.limbGuideOpacity = 1 - ease(p); });
    this.limbExplanationAt = null;
    focusView.hide();
    await this.animate(Math.max(1, duration(config.focus.durationMs)), () => {});

    this.roamMotion.target = 1;
    this.roamMotion.limit = null;
    await this.sceneSixDialogue(chapterTwoSceneTen.ending);
    this.roamMotion.limit = null;
    await this.runSceneEleven();
  }

  sceneElevenLine(speaker) {
    this.dusk.target = ++this.dusk.line / this.dusk.lineCount;
    if (speaker !== 'Stegosaurus') this.roamMotion.limit = this.actor.x + 1800;
  }

  async runSceneEleven(direct = false) {
    this.sceneNumber = 11;
    if (direct) {
      this.actor.x = 17450;
      this.camera = this.actor.x - 720;
      this.light = .09;
      get('white').style.opacity = 0;
      this.beginRoaming();
    }
    const { visitors, device, ending } = chapterTwoSceneEleven;
    this.dusk = { amount: 0, target: .025, line: 0, lineCount: visitors.length + device.length + ending.length };
    this.planFarewellClearing(viewport.w);
    await this.sceneSixDialogue(visitors);

    const prop = get('future-device');
    prop.classList.add('raised');
    try {
      await this.sceneSixDialogue(device);
    } finally {
      prop.classList.remove('raised');
    }
    await this.sceneSixDialogue(ending);
    this.roamMotion.limit = null;
    await this.runFarewell();
  }

  planFarewellClearing(visibleWidth) {
    this.farewellClearing = Object.fromEntries(['forest', 'trees'].map(name => [
      name, this.camera * this.layers[name].speed + visibleWidth
    ]));
  }

  async runFarewell(direct = false) {
    this.sceneNumber = 13;
    if (direct) {
      this.actor.x = 18200;
      this.camera = this.actor.x - 720;
      this.light = .09;
      this.dusk = { amount: 1, target: 1 };
      get('white').style.opacity = 0;
      this.beginRoaming();
    }
    if (direct) this.planFarewellClearing(viewport.w * .45);
    const { opening, goodbye, returnHome } = chapterTwoFarewell;
    await this.sceneSixDialogue([...opening, ...goodbye], (speaker, text) => {
      if (text === goodbye[0][1]) {
        this.roamMotion.target = 0;
        this.farewellFacing = true;
      }
      return this.farewellFacing && speaker !== 'Stegosaurus';
    });
    this.farewellFacing = false;

    this.farewellDeparture = { elapsed: 0, zoom: 0 };
    this.roamMotion.target = 1;
    this.roamMotion.limit = null;
    await this.sceneTwoLines(returnHome);

    const prop = get('future-device');
    const image = prop.querySelector('img');
    change('chapterTwoRaisingBall');
    await image.decode();
    prop.classList.add('returning', 'raised');
    await Promise.allSettled(prop.getAnimations().map(animation => animation.finished));
    change('chapterTwoReturnReady');
    get('return-ball').hidden = false;
    get('return-hint').hidden = false;
  }

}
