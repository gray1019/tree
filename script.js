const $=id=>document.getElementById(id), reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const cv=$('fx'),ctx=cv.getContext('2d');let W=innerWidth,H=innerHeight,flakes=[],bits=[],dpr=1;
function size(){dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)}size();addEventListener('resize',size);
for(let i=0;i<(reduced?32:110);i++)flakes.push({x:Math.random()*W,y:Math.random()*H,r:1+Math.random()*2.3,s:.35+Math.random()*.9,p:Math.random()*6.3});
const colors=['#ffe2a0','#fa7775','#7ad8cb','#f5f0df','#c9a2e7'];

function burst(x,y,n){for(let i=0;i<n;i++)bits.push({x,y,vx:(Math.random()-.5)*12,vy:-4-Math.random()*8,a:Math.random()*6.3,va:(Math.random()-.5)*.3,c:colors[i%colors.length],life:1})}
function frame(t){ctx.clearRect(0,0,W,H);ctx.fillStyle='#fff';if(snowEnabled)for(const f of flakes){f.y+=f.s*(1+f.r/3)*snowSpeed;f.x+=Math.sin(t/1100+f.p)*.45;if(f.y>H+5){f.y=-5;f.x=Math.random()*W}ctx.globalAlpha=.35+f.r/7;ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,6.3);ctx.fill()}bits=bits.filter(b=>b.life>0&&b.y<H+20);for(const b of bits){b.vy+=.25;b.vx*=.99;b.x+=b.vx;b.y+=b.vy;b.a+=b.va;b.life-=.012;ctx.globalAlpha=b.life;ctx.fillStyle=b.c;ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.a);ctx.fillRect(-4,-2,8,4);ctx.restore()}ctx.globalAlpha=1;requestAnimationFrame(frame)}requestAnimationFrame(frame);
function nice(s){return(s||'').replace(/-/g,' ').replace(/\b\w/g,c=>c.toUpperCase()).trim()}function applyName(){let raw=location.hash.slice(1);try{raw=decodeURIComponent(raw)}catch{}let to='',from='';if(/^[A-Za-z0-9-]{1,40}$/.test(raw)){const p=raw.split(/-from-/i);to=nice(p[0]);from=nice(p[1])}$('hint').textContent=to?'A little surprise for '+to:'A little Christmas surprise';$('to').textContent=to?'Dear '+to+',':'';$('from').textContent=from?'With love, '+from:''}applyName();addEventListener('hashchange',applyName);
let opened=false;$('gift').addEventListener('click',()=>{if(opened)return;opened=true;$('gift').classList.add('open');$('intro').classList.add('opening');const r=$('gift').getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,reduced?0:70);setTimeout(()=>{$('intro').classList.add('gone');$('reveal').classList.add('show')},850)});
let snowSpeed=1,snowEnabled=true;
const amount=$('snowAmount'),speed=$('snowSpeed');
function syncSnowAmount(){const target=Math.round(Number(amount.value)*1.8);while(flakes.length<target)flakes.push({x:Math.random()*W,y:Math.random()*H,r:1+Math.random()*2.3,s:.35+Math.random()*.9,p:Math.random()*6.3});flakes.length=target;$('amountValue').textContent=amount.value+'%'}

amount.addEventListener('input',syncSnowAmount);
speed.addEventListener('input',()=>{$('speedValue').textContent=speed.value<75?'Gentle':speed.value>140?'Fast':'Normal';snowSpeed=Number(speed.value)/100});
$('snowToggle').addEventListener('click',e=>{snowEnabled=!snowEnabled;e.currentTarget.textContent=snowEnabled?'Pause snow':'Resume snow';e.currentTarget.setAttribute('aria-pressed',String(!snowEnabled))});let skyIndex=0,lightsOn=true;
const skyModes=[{name:'Winter night 🌙',className:''},{name:'Aurora skies 💚',className:'sky-aurora'},{name:'Rose twilight 🌅',className:'twilight'},{name:'Dreamy dusk 💜',className:'dreamy'}];
const scene=document.querySelector('.scene'),tree=$('tree');
$('toggleLights').addEventListener('click',e=>{lightsOn=!lightsOn;tree.classList.toggle('lights-off',!lightsOn);tree.classList.toggle('lights-on',lightsOn);e.currentTarget.textContent=lightsOn?'Switch off the lights ✨':'Switch on the lights 💡'});
$('changeSky').addEventListener('click',e=>{skyIndex=(skyIndex+1)%skyModes.length;scene.classList.remove('sky-aurora','twilight','dreamy');const mode=skyModes[skyIndex];if(mode.className)scene.classList.add(mode.className);e.currentTarget.textContent='Sky: '+mode.name});
    (() => {
      'use strict';

      /* ---------- Settings ---------- */
      const SVG_NS = 'http://www.w3.org/2000/svg';
      const CX = 200;          // horizontal centre of the tree
      const STAR_Y = 56;       // vertical centre of the star
      const BALL_COUNT = 24;   // number of ornaments
      const SEED = 2025;       // change it to get a different ornament layout

      // Red & Gold palette
      const BALL_COLORS = ['#c1121f', '#e63946', '#d4a017', '#f6c945', '#9d0208'];
      const LIGHT_COLORS = ['#ffd166', '#ffe9a8', '#ff6b6b'];

      // Four layers of branches, top to bottom (SVG units)
      const TIERS = [
        { top: 72,  bottom: 190, half: 78 },
        { top: 130, bottom: 280, half: 116 },
        { top: 196, bottom: 380, half: 154 },
        { top: 268, bottom: 478, half: 190 },
      ];

      // One string of lights per tier (from/to = fraction of the tier height)
      const GARLANDS = [
        { tier: 0, from: 0.50, to: 0.84 },
        { tier: 1, from: 0.52, to: 0.86 },
        { tier: 2, from: 0.56, to: 0.88 },
        { tier: 3, from: 0.60, to: 0.90 },
      ];

      /* ---------- Helpers ---------- */
      function svgEl(tag, attrs = {}, parent) {
        const node = document.createElementNS(SVG_NS, tag);
        for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
        if (parent) parent.appendChild(node);
        return node;
      }

      // Seeded random numbers: the same layout every time the page loads
      function mulberry32(a) {
        return function () {
          a |= 0; a = (a + 0x6D2B79F5) | 0;
          let t = Math.imul(a ^ (a >>> 15), 1 | a);
          t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
          return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
      }

      const dist = (a, x, y) => Math.hypot(a.x - x, a.y - y);

      const layers = {
        trunk: document.getElementById('trunk'),
        tiers: document.getElementById('tiers'),
        wires: document.getElementById('wires'),
        balls: document.getElementById('balls'),
        bulbs: document.getElementById('bulbs'),
        star: document.getElementById('star'),
      };

      /* ---------- Trunk ---------- */
      function buildTrunk() {
        svgEl('rect', { x: 178, y: 465, width: 44, height: 75, rx: 4, fill: 'url(#trunkGrad)' }, layers.trunk);
      }

      /* ---------- Branches ---------- */
      // One tier: a triangle with slightly curved sides and a scalloped bottom edge
      function tierPath({ top, bottom, half }) {
        const h = bottom - top;
        const left = CX - half;
        const right = CX + half;
        let d = `M ${CX} ${top} Q ${CX + half * 0.42} ${top + h * 0.6} ${right} ${bottom} `;
        const n = Math.max(3, Math.round((half * 2) / 34)); // number of scallops
        const step = (right - left) / n;
        for (let i = 0; i < n; i++) {
          const x1 = right - step * i;
          const x2 = right - step * (i + 1);
          d += `Q ${(x1 + x2) / 2} ${bottom + 14} ${x2} ${bottom} `;
        }
        d += `Q ${CX - half * 0.42} ${top + h * 0.6} ${CX} ${top} Z`;
        return d;
      }

      function buildTiers() {
        // draw the bottom tier first so the upper tiers overlap it
        [...TIERS].reverse().forEach((tier) => {
          tier.el = svgEl('path', { d: tierPath(tier), class: 'tier', fill: 'url(#treeGrad)' }, layers.tiers);
        });
      }

      // Is a point / a whole ornament on the tree?
      const inTree = (x, y) => TIERS.some((t) => t.el.isPointInFill({ x, y }));
      const circleInTree = (x, y, r) =>
        inTree(x, y) && inTree(x - r, y) && inTree(x + r, y) && inTree(x, y - r - 6) && inTree(x, y + r);

      // Distance from the centre to the edge of one tier at height y
      function edgeAt(tier, y) {
        for (let dx = tier.half + 6; dx > 0; dx -= 1) {
          if (tier.el.isPointInFill({ x: CX + dx, y })) return dx;
        }
        return 0;
      }

      /* ---------- Star ---------- */
      function buildStar() {
        // soft halo
        svgEl('circle', { class: 'halo', cx: CX, cy: STAR_Y, r: 95, fill: 'url(#halo)' }, layers.star);

        // 12 slowly turning rays
        const rays = svgEl('g', { class: 'rays', opacity: 0.55 }, layers.star);
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          const len = i % 2 ? 58 : 82;
          const w = 0.07;
          const p1 = [CX + Math.cos(a - w) * 18, STAR_Y + Math.sin(a - w) * 18];
          const p2 = [CX + Math.cos(a) * len, STAR_Y + Math.sin(a) * len];
          const p3 = [CX + Math.cos(a + w) * 18, STAR_Y + Math.sin(a + w) * 18];
          svgEl('polygon', { points: [p1, p2, p3].map((p) => p.join(',')).join(' '), fill: 'url(#halo)' }, rays);
        }

        // 5-pointed star: 10 points, alternating outer (32) and inner (13) radius
        const pts = [];
        for (let i = 0; i < 10; i++) {
          const a = -Math.PI / 2 + (i * Math.PI) / 5;
          const r = i % 2 ? 13 : 32;
          pts.push(`${(CX + r * Math.cos(a)).toFixed(2)},${(STAR_Y + r * Math.sin(a)).toFixed(2)}`);
        }
        svgEl('polygon', {
          class: 'star-shape', points: pts.join(' '), fill: 'url(#starGrad)',
          stroke: '#c99500', 'stroke-width': 1, 'stroke-linejoin': 'round',
        }, layers.star);
      }

      /* ---------- Lights ---------- */
      const bulbs = [];

      function buildLights() {
        GARLANDS.forEach((g, gi) => {
          const tier = TIERS[g.tier];
          const h = tier.bottom - tier.top;
          const yHigh = tier.top + h * g.from;
          const yLow = tier.top + h * g.to;
          // alternate the slant direction on each tier
          const yL = gi % 2 ? yLow : yHigh;
          const yR = gi % 2 ? yHigh : yLow;
          const x0 = CX - edgeAt(tier, yL) + 2;
          const x2 = CX + edgeAt(tier, yR) - 2;
          const sag = Math.min(28, (x2 - x0) * 0.1);
          const x1 = (x0 + x2) / 2;
          const y1 = (yL + yR) / 2 + sag;

          // the wire: a sagging curve from one edge to the other
          svgEl('path', { class: 'wire', d: `M ${x0} ${yL} Q ${x1} ${y1} ${x2} ${yR}` }, layers.wires);

          // bulbs spaced evenly along that curve
          const count = Math.max(4, Math.round((x2 - x0) / 17));
          for (let i = 0; i <= count; i++) {
            const t = 0.02 + (i / count) * 0.96;
            const x = (1 - t) ** 2 * x0 + 2 * t * (1 - t) * x1 + t ** 2 * x2;
            const y = (1 - t) ** 2 * yL + 2 * t * (1 - t) * y1 + t ** 2 * yR;
            if (!inTree(x, y)) continue;
            const el = svgEl('circle', {
              class: 'bulb', cx: x.toFixed(1), cy: y.toFixed(1), r: 3.6,
              fill: LIGHT_COLORS[bulbs.length % LIGHT_COLORS.length],
            }, layers.bulbs);
            el.style.animationDuration = `${(1.2 + Math.random() * 1.4).toFixed(2)}s`;
            el.style.animationDelay = `${(-Math.random() * 3).toFixed(2)}s`;
            bulbs.push({ x, y });
          }
        });
      }

      /* ---------- Ornaments ---------- */
      // Random spots on the tree that don't touch the bulbs or each other
      function generateSpots() {
        const rnd = mulberry32(SEED);
        const spots = [];
        for (let tries = 0; spots.length < BALL_COUNT && tries < 8000; tries++) {
          const x = CX + (rnd() * 2 - 1) * 190;
          const y = 92 + rnd() * (485 - 92);
          const r = 7 + rnd() * 3.5;
          if (!circleInTree(x, y, r)) continue;
          if (bulbs.some((b) => dist(b, x, y) < r + 6)) continue;
          if (spots.some((s) => dist(s, x, y) < s.r + r + 5)) continue;
          spots.push({
            x, y, r,
            color: BALL_COLORS[Math.floor(rnd() * BALL_COLORS.length)],
            swing: 3 + rnd() * 3,
            delay: -rnd() * 6,
          });
        }
        return spots;
      }

      // Each ornament: hook + gold cap + coloured ball + shine
      function buildBalls() {
        generateSpots().forEach((s) => {
          const g = svgEl('g', { transform: `translate(${s.x.toFixed(1)} ${s.y.toFixed(1)})` }, layers.balls);
          const swing = svgEl('g', { class: 'swing' }, g);
          swing.style.animationDuration = `${s.swing.toFixed(2)}s`;
          swing.style.animationDelay = `${s.delay.toFixed(2)}s`;
          svgEl('line', { class: 'hook', x1: 0, y1: -s.r - 7, x2: 0, y2: -s.r - 2 }, swing);
          svgEl('rect', { x: -2.6, y: -s.r - 3.4, width: 5.2, height: 4.2, rx: 1, fill: 'url(#capGrad)' }, swing);
          svgEl('circle', { r: s.r.toFixed(1), fill: s.color }, swing);
          svgEl('circle', { r: s.r.toFixed(1), fill: 'url(#ballShine)' }, swing);
        });
      }

      /* ---------- Build (order matters: lights before ornaments) ---------- */
      buildTrunk();
      buildTiers();
      buildLights();
      buildStar();
      buildBalls();
    })();
