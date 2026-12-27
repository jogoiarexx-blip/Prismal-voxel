'use strict';
const Voxel = (() => {
  const S = 16,
    H = 160,
    SEA = 60,
    version = 1;
  const data = [
    ['Ar', '91afc3', 0],
    ['Grama de âmbar', '85a94f', 0.4],
    ['Terra', '93663e', 0.42],
    ['Pedra', '93918b', 1.65],
    ['Areia', 'd9c58f', 0.35],
    ['Tronco', '845d37', 0.82],
    ['Folhas', '4e874c', 0.18],
    ['Água', '4699a4', 0],
    ['Tábuas', 'b88e57', 0.52],
    ['Carvão mineral', '68635a', 1.45],
    ['Minério de cobre', 'af826b', 1.75],
    ['Cristal prisma', 'aa80d0', 1.95],
    ['Bancada', 'a57546', 0.9],
    ['Lâmpada prisma', 'eab557', 0.55],
    ['Forno', '827d73', 1.25],
    ['Baú', 'b79559', 0.8],
    ['Vidro', 'a2d4cd', 0.3],
    ['Grama da névoa', '608971', 0.4],
    ['Folhas da névoa', '447869', 0.18],
    ['Musgo', '6a915f', 0.35],
    ['Pedra talhada', 'a49383', 1.4],
    ['Haste', 'b99461', 0],
    ['Picareta simples', 'ad9c80', 0],
    ['Frutas silvestres', 'd77665', 0],
    ['Barra de cobre', 'd69b66', 0],
    ['Tocha', 'ffbe55', 0.15],
    ['Mosaico prisma', 'a89fbf', 0.7],
    ['Tronco escuro', '70503a', 0.88],
    ['Núcleo adormecido', '51919c', 2],
    ['Núcleo desperto', '6df0d0', 2],
    ['Farol Prisma', '91f0df', 1.6],
    ['Pedra rúnica', '637671', 1.3],
    ['Gelo azul', 'addfe7', 0.7],
    ['Cinza mineral', '5e6168', 0.6],
    ['Minério de ferro', '987c67', 2.1],
    ['Barra de ferro', 'bdc4c2', 0],
    ['Fungo luminescente', '7ee8bb', 0.2],
    ['Sementes', 'dfa84e', 0],
    ['Canteiro', '795336', 0.45],
    ['Brotos', '85a64b', 0.35],
    ['Trigo maduro', 'e3bb59', 0.35],
    ['Pão de campo', 'dcaa68', 0],
    ['Picareta de pedra', '9ca59a', 0],
    ['Picareta de cobre', 'cb895e', 0],
    ['Picareta de ferro', 'd5dddd', 0],
    ['Picareta prisma', 'aa8ada', 0],
    ['Cama de campo', '986857', 0.65],
    ['Espada de ferro', 'cbd9da', 0],
    ['Tijolos de pedra', '8e9897', 1.6],            // 48
    ['Escada de madeira', 'b88e57', 0.65],          // 49
    ['Escada de madeira', 'b88e57', 0.65],          // 50
    ['Escada de madeira', 'b88e57', 0.65],          // 51
    ['Escada de madeira', 'b88e57', 0.65],          // 52
    ['Laje de madeira', 'b58b58', 0.52],            // 53
    ['Laje de pedra', '93918b', 1.1],              // 54
    ['Cerca de madeira', '966c40', 0.7],           // 55
    ['Painel de vidro', 'b0e6e2', 0.24],           // 56
    ['Porta de madeira', 'aa794c', 0.75],          // 57
    ['Porta de madeira', 'aa794c', 0.75],          // 58
    ['Porta de madeira', 'aa794c', 0.75],          // 59
    ['Porta de madeira', 'aa794c', 0.75],          // 60
    ['Porta aberta', 'aa794c', 0.75],              // 61
    ['Porta aberta', 'aa794c', 0.75],              // 62
    ['Porta aberta', 'aa794c', 0.75],              // 63
    ['Porta aberta', 'aa794c', 0.75],              // 64
    ['Telha de argila', 'a75b49', 0.8],            // 65
    ['Tijolos vermelhos', 'ac6851', 1.3],         // 66
    ['Lanterna artesanal', 'f9c96d', 0.3],         // 67
    ['Tábuas escuras', '765139', 0.55],           // 68
    ['Escada de pedra', '93918b', 1.5],           // 69
    ['Escada de pedra', '93918b', 1.5],           // 70
    ['Escada de pedra', '93918b', 1.5],           // 71
    ['Escada de pedra', '93918b', 1.5],           // 72
    ['Pilar de cobre', 'bb8260', 1.25],           // 73
    ['Piso de pedra', '9a9c8f', 1.25],             // 74
    ['Reboco claro', 'e2d9be', 0.6],               // 75
    ['Grade de ferro', '8e9a9e', 1.2],            // 76
    ['Estante de madeira', '856544', 0.65],       // 77
    ['Mesa de madeira', 'a07850', 0.55],          // 78
    ['Cadeira de madeira', 'a07850', 0.45],       // 79
    // IDs 80–82 are reserved for the procedural grass shaders, not blocks.
    ['Decoração de campo', '6d9b53', 0], // 80
    ['Flor âmbar', 'e2b64f', 0],         // 81
    ['Flor da névoa', '90dfd2', 0],      // 82
    ['Armário de madeira', '866344', 0.65], // 83
    ['Barril de armazenamento', '92714b', 0.7], // 84
    ['Alçapão de madeira', 'ad8455', 0.5], // 85
    ['Alçapão aberto', 'ad8455', 0.5], // 86
    ['Sofá de campo', '9c5e57', 0.65], // 87
    ['Tapete vermelho', 'b8645d', 0.12], // 88
    ['Machado de ferro', 'bccad1', 0], // 89
    ['Pá de pedra', 'a2a69b', 0], // 90
    ['Viga de madeira', '89623c', 0.85], // 91
    ['Janela emoldurada', '95c7c7', 0.36], // 92
    ['Tocha de parede (oeste)', 'ffbe55', 0.15], // 93
    ['Tocha de parede (leste)', 'ffbe55', 0.15], // 94
    ['Tocha de parede (norte)', 'ffbe55', 0.15], // 95
    ['Tocha de parede (sul)', 'ffbe55', 0.15], // 96
    ['Porta alta superior', 'aa794c', 0.75], // 97-100: fechada
    ['Porta alta superior', 'aa794c', 0.75],
    ['Porta alta superior', 'aa794c', 0.75],
    ['Porta alta superior', 'aa794c', 0.75],
    ['Porta alta aberta superior', 'aa794c', 0.75], // 101-104
    ['Porta alta aberta superior', 'aa794c', 0.75],
    ['Porta alta aberta superior', 'aa794c', 0.75],
    ['Porta alta aberta superior', 'aa794c', 0.75],
    // Lightweight creature palette (render materials; never terrain blocks)
    ['Pele de âmbar', 'd5a05c', 0], // 105
    ['Barriga creme', 'f1d69e', 0], // 106
    ['Pelo de musgo', '4e845d', 0], // 107
    ['Pelo de sombra', '2b5448', 0], // 108
    ['Pele de rocha', '667178', 0], // 109
    ['Olhos de âmbar', 'ffe174', 0], // 110
    ['Núcleo bioluminescente', '50efd4', 0], // 111
    ['Runa escura', '25344b', 0], // 112
    ['Carapaça dourada', 'cf9c59', 0], // 113
    ['Cristal violeta', 'b49fe7', 0], // 114
    // Voxel livestock: colors are generated in WebGL; no meshes or large textures.
    ['Lã clara', 'eee9d9', 0],        // 115
    ['Rosto de ovelha', '867b73', 0], // 116
    ['Cascos', '484646', 0],          // 117
    ['Pele de porco', 'e7a6ab', 0],   // 118
    ['Focinho rosado', 'f1c1c0', 0],  // 119
    ['Pelo de vaca', '755a4a', 0],    // 120
    ['Manchas de vaca', 'f4e2c3', 0], // 121
    ['Focinho de vaca', 'b8a08c', 0], // 122
    ['Lã', 'e7e2d5', 0],              // 123 item
    ['Carne suína crua', 'd78584', 0], // 124 item
    ['Carne bovina crua', 'b96560', 0], // 125 item
    // Two-block bed halves; one inventory item (46) places both halves.
    ['Cama de campo (pés N)', '986857', .65], // 126-129: feet
    ['Cama de campo (pés L)', '986857', .65],
    ['Cama de campo (pés S)', '986857', .65],
    ['Cama de campo (pés O)', '986857', .65],
    ['Cama de campo (cabeceira N)', '986857', .65], // 130-133: head
    ['Cama de campo (cabeceira L)', '986857', .65],
    ['Cama de campo (cabeceira S)', '986857', .65],
    ['Cama de campo (cabeceira O)', '986857', .65],
    ['Muda de âmbar', '80b84a', .12], // 134: planta de árvore clara
    ['Muda da névoa', '4ca488', .12], // 135: planta de árvore escura
    ['Forno aceso', 'db8f54', 1.25], // 136: block visual, item is still 14
    ['Pele de zumbi', '83a783', 0], // 137: creature-only material
    ['Roupa gasta', '536c66', 0], // 138
    ['Olhos de zumbi', 'f3bb69', 0], // 139
    ['Carne ovina crua', 'c98783', 0], // 140
    ['Carne de frango crua', 'e7b496', 0], // 141
    ['Ovo', 'f1e1bf', 0], // 142
    ['Pena', 'e6e5d6', 0], // 143
    ['Balde vazio', '9faead', 0], // 144
    ['Balde de leite', 'f5edda', 0], // 145
    ['Tesoura de tosquia', 'aebdc2', 0], // 146
    ['Carne ovina assada', 'a66b43', 0], // 147
    ['Frango assado', 'c88b4d', 0], // 148
    ['Carne suína assada', 'b97d51', 0], // 149
    ['Carne bovina assada', '925d37', 0], // 150
    ['Ovo cozido', 'e9d5a0', 0], // 151
    ['Cenoura', 'e78c37', 0], // 152
    ['Batata', 'c1a264', 0], // 153
    ['Milho', 'e6c64d', 0], // 154
    ...['Cenoura','Batata','Milho'].flatMap((name,i)=>['broto','crescendo','maduro'].map(stage=>[name+' · '+stage,['74a14c','628c45','91a849'][i],.35])), // 155–163
    ['Batata assada', 'b47b43', 0], // 164
    ['Milho assado', 'd4a23d', 0], // 165
    ['Sopa de legumes', 'c9924e', 0], // 166
    ['Portão de madeira', 'a67a49', .7], // 167 closed X
    ['Portão de madeira', 'a67a49', .7], // 168 closed Z
    ['Portão aberto', 'a67a49', .7], // 169 open X
    ['Portão aberto', 'a67a49', .7], // 170 open Z
    ['Ninho de galinha', 'c3a55f', .45], // 171
    ['Cocho de alimentação', '99734a', .7], // 172
    ['Bebedouro', '879c98', .9], // 173
    ['Ninho com ovo', 'c3a55f', .45], // 174
    ['Bebedouro com água', '879c98', .9], // 175
  ];
  const blocks = data.map(([name, hex, hard], id) => ({
    id,
    name,
    hex,
    hard,
    solid: (!!id && ![7, 21, 22, 23, 24, 25, 35, 36, 37, 41, 42, 43, 44, 45, 47, 80, 81, 82, 88, 89, 90].includes(id) && !(id >= 93 && id <= 96) && id < 105) || (id >= 126 && id <= 133) || id === 136 || (id >= 155 && id <= 163) || (id >= 167 && id <= 175),
    placeable:
      ([167,171,172,173].includes(id) || id === 134 || id === 135 || (id > 0 && id < 93 && ![7, 21, 22, 23, 24, 28, 29, 35, 37, 39, 40, 41, 42, 43, 44, 45, 47, 50, 51, 52, 58, 59, 60, 61, 62, 63, 64, 70, 71, 72, 80, 81, 82, 86, 89, 90].includes(id))),
  }));
  // A few detailed architectural pieces are built from tiny boxes only when placed.
  // Regular terrain still uses greedy meshing, without textures or new draw calls.
  const shapes = new Map();
  const box = (x, y, z, w, h, d, material) => material == null ? [x,y,z,w,h,d] : [x,y,z,w,h,d,material];
  // Architectural stairs: two walkable steps with shaped nosings and visible
  // riser joints. Reuse the existing rotated IDs (49–52 and 69–72), so old
  // worlds keep their orientations and crafting costs.
  for (const base of [49, 69]) {
    const stone = base === 69;
    const trim = stone ? 74 : 8, joint = stone ? 20 : 68;
    const parts = [
      box(0,0,0,1,.49,1,base),
      box(0,.50,.5,1,.485,.5,base),
      box(.035,.47,.03,.93,.03,.16,trim),       // first tread nosing
      box(.035,.985,.53,.93,.015,.16,trim),      // high tread nosing
      box(.04,.54,.483,.085,.38,.022,joint),   // riser side joinery
      box(.875,.54,.483,.085,.38,.022,joint),
      box(.26,.62,.481,.48,.055,.021,trim),     // centre inset
    ];
    for (let facing=0;facing<4;facing++)
      shapes.set(base+facing,parts.map(p=>rotateShapeBox(p,facing)));
  }
  // A better torch silhouette: pedestal on the floor, small bracket on walls,
  // and a compact flame so the light looks attached instead of floating.
  shapes.set(25, [
    box(.34, .00, .34, .32, .05, .32, 8),
    box(.46, .05, .46, .08, .45, .08, 21),
    box(.41, .50, .41, .18, .07, .18, 8),
    box(.39, .57, .39, .22, .16, .22, 25),
    box(.43, .73, .43, .14, .10, .14, 25),
  ]);
  // 93 / 94 support on the x- / x+ face; 95 / 96 support on z- / z+ face.
  // Each one gets a wall plate, a small arm and a flame close to the wall.
  for (const [id, axis, side] of [[93,'x',0],[94,'x',1],[95,'z',0],[96,'z',1]]) {
    const alongX = axis === 'x';
    const pieces = alongX
      ? (side === 0
          ? [
              box(.00,.30,.34,.10,.24,.32,8),
              box(.09,.37,.45,.23,.10,.10,21),
              box(.28,.44,.40,.12,.12,.20,8),
              box(.24,.56,.38,.20,.16,.24,25),
              box(.28,.72,.42,.12,.08,.16,25),
            ]
          : [
              box(.90,.30,.34,.10,.24,.32,8),
              box(.68,.37,.45,.23,.10,.10,21),
              box(.60,.44,.40,.12,.12,.20,8),
              box(.56,.56,.38,.20,.16,.24,25),
              box(.60,.72,.42,.12,.08,.16,25),
            ])
      : (side === 0
          ? [
              box(.34,.30,.00,.32,.24,.10,8),
              box(.45,.37,.09,.10,.10,.23,21),
              box(.40,.44,.28,.20,.12,.12,8),
              box(.38,.56,.24,.24,.16,.20,25),
              box(.42,.72,.28,.16,.08,.12,25),
            ]
          : [
              box(.34,.30,.90,.32,.24,.10,8),
              box(.45,.37,.68,.10,.10,.23,21),
              box(.40,.44,.60,.20,.12,.12,8),
              box(.38,.56,.56,.24,.16,.20,25),
              box(.42,.72,.60,.16,.08,.12,25),
            ]);
    shapes.set(id, pieces);
  }
  // Workbench: not another solid cube. Bench top, four square legs,
  // tool shelf, drawer, brass handle and a small blade/ruler silhouette.
  // Materials are from the existing palette, so no new textures or requests.
  shapes.set(12, [
    box(.04,.77,.04,.92,.16,.92,8),
    box(.045,.93,.045,.91,.035,.91,12),
    box(.08,0,.08,.16,.77,.16,68), box(.76,0,.08,.16,.77,.16,68),
    box(.08,0,.76,.16,.77,.16,68), box(.76,0,.76,.16,.77,.16,68),
    box(.10,.32,.10,.80,.09,.80,8),
    box(.24,.47,.035,.52,.22,.065,68), // front drawer
    box(.43,.56,.012,.14,.07,.035,35),
    box(.16,.973,.24,.45,.022,.045,35),
    box(.58,.972,.18,.13,.025,.36,21),
    box(.66,.976,.18,.12,.018,.16,24),
  ]);
  // Half slabs have visible edge bands, instead of featureless solid halves.
  shapes.set(53, [box(0,0,0,1,.46,1),box(.03,.46,.03,.94,.04,.94,8)]);
  shapes.set(54, [box(0,0,0,1,.46,1),box(.03,.46,.03,.94,.04,.94,74)]);
  // Fence post with a cut top and paired rails. The original shape envelope
  // and block ID remain unchanged for walls and saved farms.
  shapes.set(55, [
    box(.36,0,.36,.28,.94,.28,68),
    box(.29,.90,.29,.42,.10,.42,8),
    box(0,.28,.43,1,.12,.14,8),box(.43,.28,0,.14,.12,1,8),
    box(0,.68,.43,1,.11,.14,8),box(.43,.68,0,.14,.11,1,8),
  ]);
  shapes.set(56, [box(.455, 0, .02, .09, 1, .96)]);
  // Architectural doors: preserve the original orientation and collision envelope.
  // Render the two faces with recessed panels, rails, hinges and metal hardware.
  const doorCollisions = new Map();
  for (let facing = 0; facing < 4; facing++) {
    doorCollisions.set(57 + facing, [facing % 2 ? box(.4, 0, 0, .2, 1, 1) : box(0, 0, .4, 1, 1, .2)]);
    doorCollisions.set(61 + facing, [facing % 2 ? box(0, 0, facing === 1 ? .08 : .75, 1, 1, .17) : box(facing === 0 ? .08 : .75, 0, 0, .17, 1, 1)]);
  }
  for (let facing = 0; facing < 8; facing++) {
    const lower=57+facing, upper=97+facing;
    const [x,,z,w,,d]=doorCollisions.get(lower)[0];
    const alongX=w>d, thickness=alongX?d:w;
    // u is distance along the door and v is distance through its thickness.
    const panel=(u,y,v,span,h,t,mat)=>alongX
      ? box(x+u,y,z+v,span,h,t,mat)
      : box(x+v,y,z+u,t,h,span,mat);
    const rim=.045, core=thickness-2*rim;
    const parts=[panel(0,0,rim,1,1,core,8),
      panel(0,0,0,.13,1,thickness,68),
      panel(.87,0,0,.13,1,thickness,68),
      panel(.13,0,0,.74,.13,thickness,68),
      panel(.13,.87,0,.74,.13,thickness,68),
      panel(.13,.46,0,.74,.08,thickness,68)];
    for(const v of [.014, thickness-.034]) {
      // Inlaid panel borders and a handle on each face, without extending into
      // the neighboring block or adding invisible collision to the doorway.
      parts.push(panel(.18,.19,v,.64,.035,.02,57),panel(.18,.405,v,.64,.035,.02,57),
        panel(.18,.225,v,.035,.18,.02,57),panel(.785,.225,v,.035,.18,.02,57),
        panel(.18,.59,v,.64,.035,.02,57),panel(.18,.815,v,.64,.035,.02,57),
        panel(.18,.625,v,.035,.19,.02,57),panel(.785,.625,v,.035,.19,.02,57));
    }
    for(const v of [0,thickness-.028]) {
      parts.push(panel(.79,.65,v,.07,.10,.028,35),
        panel(.73,.68,v,.12,.035,.028,24));
    }
    shapes.set(lower,parts);
    // Upper half: two-by-two glazing, wooden mullions and continuous frame.
    const top=[panel(0,0,0,1,.19,thickness,68),panel(0,.83,0,1,.17,thickness,68),
      panel(0,.19,0,.18,.64,thickness,68),panel(.82,.19,0,.18,.64,thickness,68),
      panel(.47,.19,.025,.06,.64,thickness-.05,8),
      panel(.18,.48,.025,.29,.06,thickness-.05,8),
      panel(.53,.48,.025,.29,.06,thickness-.05,8)];
    for(const [u,y,span,h] of [[.18,.19,.29,.29],[.53,.19,.29,.29],[.18,.54,.29,.29],[.53,.54,.29,.29]])
      top.push(panel(u,y,(thickness-.045)/2,span,h,.045,56));
    shapes.set(upper,top);
    // Keep the v0.9.24 upper collision (including the existing pane) unchanged.
    doorCollisions.set(upper,alongX ? [box(x,0,z,w,.19,d),box(x,.83,z,w,.17,d),
      box(x,0,z,.18,1,d),box(x+w-.18,0,z,.18,1,d),
      box(x+.17,.18,z+.03,w-.34,.67,Math.max(.04,d-.06),56)] : [
      box(x,0,z,w,.19,d),box(x,.83,z,w,.17,d),box(x,0,z,w,1,.18),
      box(x,0,z+d-.18,w,1,.18),box(x+.03,.18,z+.17,Math.max(.04,w-.06),.67,d-.34,56)]);
  }
  // Lantern: open metal frame around a visible warm-light core.
  shapes.set(67, [
    box(.27,.05,.27,.46,.12,.46,35),
    box(.36,.18,.36,.28,.48,.28,25),
    box(.26,.65,.26,.48,.12,.48,35),
    box(.28,.16,.28,.07,.50,.07,35),box(.65,.16,.28,.07,.50,.07,35),
    box(.28,.16,.65,.07,.50,.07,35),box(.65,.16,.65,.07,.50,.07,35),
    box(.43,.77,.43,.14,.15,.14,35),
    box(.39,.90,.43,.22,.065,.14,35),
  ]);
  shapes.set(76, [box(.42, 0, .02, .16, 1, .96), box(.43, .25, 0, .14, .09, 1), box(.43, .73, 0, .14, .09, 1)]);
  // Dining table: framed planks and apron, rather than one flat prism.
  shapes.set(78, [
    box(.045,.77,.045,.91,.13,.91,8),
    box(.05,.90,.05,.90,.04,.90,78),
    box(.12,0,.12,.15,.77,.15,68),box(.73,0,.12,.15,.77,.15,68),
    box(.12,0,.73,.15,.77,.15,68),box(.73,0,.73,.15,.77,.15,68),
    box(.11,.62,.09,.78,.13,.10,68), box(.11,.62,.81,.78,.13,.10,68),
    box(.11,.62,.11,.10,.13,.78,68), box(.79,.62,.11,.10,.13,.78,68),
    box(.05,.937,.24,.90,.015,.035,68),box(.05,.937,.64,.90,.015,.035,68),
  ]);
  // Wooden chair: legs, padded seat, side supports and a slatted backrest.
  shapes.set(79, [
    box(.13,.45,.13,.74,.12,.74,8),
    box(.17,.57,.17,.66,.06,.59,88),
    box(.15,0,.15,.14,.45,.14,68),box(.72,0,.15,.14,.45,.14,68),
    box(.15,0,.72,.14,.45,.14,68),box(.72,0,.72,.14,.45,.14,68),
    box(.13,.55,.77,.14,.43,.15,68),box(.73,.55,.77,.14,.43,.15,68),
    box(.23,.84,.78,.54,.11,.13,8),box(.23,.66,.78,.54,.09,.13,8),
  ]);
  // Cama de campo: base de madeira, colchão mais baixo, coberta e travesseiro.
  shapes.set(46, [
    box(.05,.00,.05,.90,.12,.90,8),
    box(.08,.12,.08,.12,.18,.12,8), box(.80,.12,.08,.12,.18,.12,8),
    box(.08,.12,.80,.12,.18,.12,8), box(.80,.12,.80,.12,.18,.12,8),
    box(.08,.24,.08,.84,.18,.84,115),
    box(.08,.30,.08,.84,.16,.58,88),
    box(.08,.30,.66,.84,.12,.18,123),
    box(.03,.24,.84,.94,.26,.09,8),
  ]);
  // Lightweight furniture shapes: all faces are packed in the existing chunk mesh.
  // Baú clássico: pés, corpo de madeira, tampa separada, dobradiças e fecho de metal.
  shapes.set(15, [
    box(.10,.06,.10,.80,.57,.80,8),
    box(.07,.59,.07,.86,.24,.86,68),
    box(.08,.58,.06,.84,.06,.06,35),
    box(.10,.12,.04,.80,.07,.07,68),
    box(.10,.46,.04,.80,.06,.07,68),
    box(.39,.42,.025,.22,.24,.10,35),
    box(.46,.48,.00,.08,.08,.05,24),
    box(.16,.01,.15,.15,.07,.15,8), box(.69,.01,.15,.15,.07,.15,8),
    box(.16,.01,.69,.15,.07,.15,8), box(.69,.01,.69,.15,.07,.15,8),
    box(.10,.65,.055,.10,.15,.07,35),box(.80,.65,.055,.10,.15,.07,35),
    box(.18,.80,.15,.64,.022,.70,8),
  ]);
  // Double-door cabinet: wooden frame, inset door leaves, hinges and handles.
  shapes.set(83, [
    box(.07,.09,.10,.86,.81,.81,68),
    box(.055,.08,.045,.89,.10,.88,8),box(.055,.87,.045,.89,.11,.88,8),
    box(.055,.12,.045,.11,.76,.89,8),box(.835,.12,.045,.11,.76,.89,8),
    box(.19,.21,.03,.29,.59,.060,83),box(.52,.21,.03,.29,.59,.06,83),
    box(.45,.42,.006,.035,.13,.035,35),box(.515,.42,.006,.035,.13,.035,35),
    box(.07,0,.12,.12,.09,.14,68),box(.81,0,.12,.12,.09,.14,68),
    box(.07,0,.74,.12,.09,.14,68),box(.81,0,.74,.12,.09,.14,68),
    box(.26,.18,.919,.06,.61,.022,8),box(.68,.18,.919,.06,.61,.022,8),
  ]);
  // Open bookcase: three shelves with visible books of varying heights.
  // Book colors reuse the clay/metal/prisma materials already in the game.
  const shelves = [
    box(.06,.00,.07,.88,.10,.87,68),
    box(.06,.29,.07,.88,.085,.87,8),
    box(.06,.59,.07,.88,.085,.87,8),
    box(.06,.90,.07,.88,.10,.87,8),
    box(.06,.00,.07,.12,1,.87,68),
    box(.82,.00,.07,.12,1,.87,68),
    // Open from either side; thin rear uprights avoid hiding all the books.
    box(.19,.10,.82,.085,.80,.11,68),box(.725,.10,.82,.085,.80,.11,68),
  ];
  for (let row=0;row<3;row++) {
    const bottom=[.10,.375,.685][row], colors=[65,73,20,114];
    for (let i=0;i<4;i++) {
      const height=.155+((i+row)%3)*.023;
      shelves.push(box(.22+i*.145,bottom,.17,.105,height,.57,colors[(i+row)%4]));
    }
  }
  shapes.set(77,shelves);
  // Furnace with dark mouth. A fuelled furnace uses the same model plus a flame mesh.
  const furnaceShell = [
    box(.03,.03,.03,.94,.15,.94,3), // foundation
    box(.03,.18,.03,.17,.61,.94,20), box(.80,.18,.03,.17,.61,.94,20),
    box(.20,.18,.68,.60,.61,.29,20), // back wall
    box(.03,.79,.03,.94,.18,.94,20), // top
    box(.20,.18,.03,.60,.17,.17,20), // lip
    box(.20,.68,.03,.60,.11,.17,20), // upper front edge
    box(.20,.35,.18,.60,.33,.12,9), // dark inset
    box(.22,.39,.005,.10,.25,.065,35),box(.68,.39,.005,.10,.25,.065,35),
    box(.35,.72,.005,.30,.055,.065,3), // lintel & grate
    box(.25,.08,.78,.14,.18,.14,3), box(.61,.08,.78,.14,.18,.14,3),
    // Two shallow rear air vents keep the oven legible from any direction.
    box(.29,.48,.975,.42,.035,.017,35),box(.29,.59,.975,.42,.035,.017,35),
  ];
  shapes.set(14, furnaceShell);
  shapes.set(136, [...furnaceShell,
    box(.28,.37,.12,.44,.18,.16,25),
    box(.37,.55,.12,.26,.15,.16,25),
    box(.47,.69,.12,.12,.08,.16,25),
  ]);
  // Miniature trees stay cheap: five tiny voxels instead of a full transparent cube.
  for (const [id,foliage] of [[134,6],[135,18]]) shapes.set(id,[
    box(.45,.00,.45,.10,.40,.10,21),
    box(.27,.25,.28,.46,.22,.44,foliage),
    box(.33,.44,.33,.34,.26,.34,foliage),
    box(.43,.66,.43,.14,.12,.14,foliage),
  ]);
  // Barrel: iron hoops, staves and wooden lid with reinforced rim.
  shapes.set(84, [
    box(.18,.07,.18,.64,.78,.64,68),
    box(.14,.15,.15,.72,.11,.70,35),box(.14,.68,.15,.72,.11,.70,35),
    box(.15,.15,.14,.70,.11,.72,35),box(.15,.68,.14,.70,.11,.72,35),
    box(.24,.26,.13,.10,.41,.045,8),box(.45,.26,.13,.10,.41,.045,8),box(.66,.26,.13,.10,.41,.045,8),
    box(.23,.82,.23,.54,.10,.54,8),
    box(.18,.91,.18,.64,.05,.64,68),
    box(.39,.956,.39,.22,.015,.22,35),
  ]);
  // Hatch: thick wood panel and hinged metal strips, horizontal and open.
  shapes.set(85, [
    box(.04,.04,.04,.92,.13,.92,8),
    box(.09,.17,.10,.82,.025,.16,68),box(.09,.17,.74,.82,.025,.16,68),
    box(.09,.17,.13,.12,.025,.73,68),box(.79,.17,.13,.12,.025,.73,68),
    box(.17,.18,.05,.18,.04,.10,35),box(.65,.18,.05,.18,.04,.10,35),
  ]);
  shapes.set(86, [
    box(.04,0,.05,.92,.94,.13,8),
    box(.09,.08,.19,.82,.10,.045,68),box(.09,.79,.19,.82,.10,.045,68),
    box(.15,.18,.19,.12,.64,.04,68),box(.73,.18,.19,.12,.64,.04,68),
  ]);
  // The modern bed occupies two adjacent ground cells, but is still crafted as item 46.
  // Rotate every tiny box in place: no imported mesh, atlas, or extra draw calls.
  function rotateShapeBox(p, facing) {
    const [x,y,z,width,height,depth,...material] = p;
    if (facing === 0) return p;
    if (facing === 1) return box(1-z-depth,y,x,depth,height,width,...material);
    if (facing === 2) return box(1-x-width,y,1-z-depth,width,height,depth,...material);
    return box(z,y,1-x-width,depth,height,width,...material);
  }
  const bedFeetParts = [
    box(.08,.00,.08,.15,.23,.15,8), box(.77,.00,.08,.15,.23,.15,8),
    box(.08,.00,.77,.15,.23,.15,8), box(.77,.00,.77,.15,.23,.15,8),
    box(.03,.21,.03,.94,.13,.94,8), // timber support and frame
    box(.065,.34,.02,.87,.15,.93,115), // compact mattress
    box(.045,.48,.02,.91,.12,.85,88), // red wool blanket
    box(.03,.35,.87,.94,.23,.10,8), // footboard, one coherent piece
  ];
  const bedHeadParts = [
    box(.08,.00,.08,.15,.23,.15,8), box(.77,.00,.08,.15,.23,.15,8),
    box(.08,.00,.77,.15,.23,.15,8), box(.77,.00,.77,.15,.23,.15,8),
    box(.03,.21,.03,.94,.13,.94,8),
    box(.065,.34,.02,.87,.15,.93,115),
    box(.12,.49,.18,.76,.13,.32,123), // soft pale pillow
    box(.045,.48,.52,.91,.12,.46,88), // blanket touches the foot section
    box(.03,.35,.02,.94,.35,.10,8), // tall wooden headboard
  ];
  for (let facing = 0; facing < 4; facing++) {
    shapes.set(126+facing, bedFeetParts.map(p=>rotateShapeBox(p,facing)));
    shapes.set(130+facing, bedHeadParts.map(p=>rotateShapeBox(p,facing)));
  }
  // Upholstered sofa: timber feet, two cushions, padded back and armrests.
  shapes.set(87, [
    box(.05,.13,.09,.90,.36,.82,87),
    box(.08,.46,.13,.40,.12,.61,88),box(.52,.46,.13,.40,.12,.61,88),
    box(.05,.45,.76,.90,.43,.18,87),
    box(.05,.38,.08,.17,.32,.78,87),box(.78,.38,.08,.17,.32,.78,87),
    box(.11,.00,.15,.14,.14,.16,68),box(.75,.00,.15,.14,.14,.16,68),
    box(.11,.00,.72,.14,.14,.16,68),box(.75,.00,.72,.14,.14,.16,68),
  ]);
  shapes.set(88, [box(.02, 0, .02, .96, .045, .96)]);
  // Framed window: actual transparent panes, timber surround and a sill.
  // The glass is solid for collision; daylight and visibility remain available.
  shapes.set(92,[
    box(.02,0,.37,.96,.11,.26,68),box(.04,.89,.43,.92,.11,.14,68),
    box(.04,.11,.43,.10,.78,.14,68),box(.86,.11,.43,.10,.78,.14,68),
    box(.47,.11,.445,.06,.78,.11,8),
    box(.14,.47,.445,.33,.06,.11,8),box(.53,.47,.445,.33,.06,.11,8),
    box(.14,.11,.479,.33,.36,.042,56),box(.53,.11,.479,.33,.36,.042,56),
    box(.14,.53,.479,.33,.36,.042,56),box(.53,.53,.479,.33,.36,.042,56),
  ]);
  // Crops reuse the soil cell: stepped foliage is decorative, the soil is solid.
  for(let id=155;id<=163;id++){
    const stage=(id-155)%3, kind=Math.floor((id-155)/3), h=[.10,.23,.42][stage];
    const parts=[box(0,0,0,1,.55,1,38)];
    for(const [x,z] of [[.24,.24],[.64,.64],[.24,.64],[.64,.24]]){
      parts.push(box(x,.55,z,.10,h,.10,kind===2?17:6));
      if(stage>0)parts.push(box(x-.07,.55+h*.55,z-.07,.24,.09,.24,kind===1?17:6));
      if(stage===2)parts.push(box(x,.55+h*.65,z,.13,.13,.13,[152,153,154][kind]));
    }
    shapes.set(id,parts);
  }
  const cropForItem = id => ({37:39,152:155,153:158,154:161})[id] || 0;
  const cropInfo = id => id===39||id===40 ? {item:40,seed:37,first:39,last:40,seconds:45} : id>=155&&id<=163 ? (()=>{const k=Math.floor((id-155)/3),first=155+k*3;return {item:152+k,seed:152+k,first,last:first+2,seconds:[45,60,75][k]};})():null;
  // Farm furniture uses ordinary voxel materials. Gate orientation and state are saved as IDs.
  const farmGate = id => id>=167 && id<=170;
  const farmStation = id => id>=171 && id<=175;
  const farmBlock = id => farmGate(id)||farmStation(id);
  const gatePosts=[box(0,0,.37,.055,1,.26,68),box(.945,0,.37,.055,1,.26,68)];
  const gateClosed=[...gatePosts,box(.055,.06,.44,.89,.12,.12,8),box(.055,.76,.44,.89,.14,.12,8),box(.055,.32,.44,.89,.14,.12,8),box(.46,.10,.42,.08,.76,.16,68),box(.42,.68,.40,.16,.07,.20,35)];
  const gateOpen=[...gatePosts,box(.005,.06,.04,.05,.12,.40,8),box(.005,.76,.04,.05,.14,.40,8),box(.005,.32,.04,.05,.14,.40,8),box(.945,.06,.56,.05,.12,.40,8),box(.945,.76,.56,.05,.14,.40,8),box(.945,.32,.56,.05,.14,.40,8)];
  for(let dir=0;dir<2;dir++){
    shapes.set(167+dir,gateClosed.map(p=>rotateShapeBox(p,dir)));
    shapes.set(169+dir,gateOpen.map(p=>rotateShapeBox(p,dir)));
    doorCollisions.set(167+dir,[rotateShapeBox(box(0,0,.37,1,1,.26),dir)]);
  }
  const nest=[box(.12,0,.12,.76,.12,.76,8),box(.18,.12,.18,.64,.07,.64,40),box(.12,.12,.12,.76,.14,.12,21),box(.12,.12,.76,.76,.14,.12,21),box(.12,.12,.24,.12,.14,.52,21),box(.76,.12,.24,.12,.14,.52,21)];
  shapes.set(171,nest);shapes.set(174,[...nest,box(.41,.19,.42,.18,.20,.15,142),box(.435,.39,.445,.13,.045,.10,142)]);
  const basin=(mat)=>[box(.08,0,.12,.15,.24,.76,68),box(.77,0,.12,.15,.24,.76,68),box(.08,.24,.12,.84,.10,.76,mat),box(.08,.34,.12,.84,.24,.10,mat),box(.08,.34,.78,.84,.24,.10,mat),box(.08,.34,.22,.10,.24,.56,mat),box(.82,.34,.22,.10,.24,.56,mat)];
  shapes.set(172,basin(8));shapes.set(173,basin(74));shapes.set(175,[...basin(74),box(.18,.34,.22,.64,.16,.56,7)]);
  const shapeParts = (id) => shapes.get(id) || null;
  const specialShape = (id) => shapes.has(id);
  const doorLower = (id) => id >= 57 && id <= 64;
  const doorUpper = (id) => id >= 97 && id <= 104;
  const torchWall = (id) => id >= 93 && id <= 96;
  const bedFoot = (id) => id >= 126 && id <= 129;
  const bedHead = (id) => id >= 130 && id <= 133;
  const bedOffset = (id) => [[0,0,-1],[1,0,0],[0,0,1],[-1,0,0]][(id-126)%4];
  const torchIdForNormal = (normal) => normal[0] === 1 ? 93 : normal[0] === -1 ? 94 : normal[2] === 1 ? 95 : normal[2] === -1 ? 96 : 25;
  const torchSupport = (id) => id === 93 ? [-1,0,0] : id === 94 ? [1,0,0] : id === 95 ? [0,0,-1] : id === 96 ? [0,0,1] : id === 25 ? [0,-1,0] : null;
  const itemId = (id) => farmGate(id) ? 167 : id===174 ? 171 : id===175 ? 173 : id === 136 ? 14 : bedFoot(id) || bedHead(id) ? 46 : id >= 49 && id <= 52 ? 49 : id >= 57 && id <= 64 || doorUpper(id) ? 57 : id >= 69 && id <= 72 ? 69 : torchWall(id) ? 25 : id === 86 ? 85 : id;
  const orientBlock = (id, yaw) => {
    const dir = ((Math.round(yaw / (Math.PI / 2)) % 4) + 4) % 4;
    return id===167 ? 167+dir%2 : id === 46 ? 126 + dir : id === 49 || id === 57 || id === 69 ? id + dir : id;
  };
  const buildCategories = [
    ['Madeira', [8, 68, 49, 53, 55, 57, 77, 78, 79, 83, 84, 85, 87, 91, 134, 135]],
    ['Pedra', [3, 20, 48, 54, 69, 74]],
    ['Telhados e paredes', [65, 66, 75, 16, 56, 92]],
    ['Detalhes', [67, 73, 76, 13, 25, 88]],
    ['Ferramentas', [22, 42, 43, 44, 45, 47, 89, 90]],
    ['Fazenda', [55,167,171,172,173,38,67]],
  ];
  function intersects(id, bx, by, bz, x0, y0, z0, x1, y1, z1) {
    if (!blocks[id]?.solid) return false;
    if (x1 <= bx || x0 >= bx + 1 || y1 <= by || y0 >= by + 1 || z1 <= bz || z0 >= bz + 1) return false;
    const parts = id>=155&&id<=163 ? [[0,0,0,1,.55,1]] : doorCollisions.get(id) || shapeParts(id);
    return !parts || parts.some(([x,y,z,w,h,d]) => x0 < bx+x+w && x1 > bx+x && y0 < by+y+h && y1 > by+y && z0 < bz+z+d && z1 > bz+z);
  }
  const recipes = [
    [8, 4, [[5, 1]], 0],
    [8, 4, [[27, 1]], 0],
    [21, 4, [[8, 2]], 0],
    [12, 1, [[8, 4]], 0],
    [
      22,
      1,
      [
        [8, 3],
        [21, 2],
      ],
      12,
    ],
    [
      25,
      4,
      [
        [9, 1],
        [21, 1],
      ],
      0,
    ],
    [14, 1, [[3, 8]], 12],
    [15, 1, [[8, 8]], 12],
    [
      16,
      2,
      [
        [4, 2],
        [9, 1],
      ],
      14,
    ],
    [
      24,
      1,
      [
        [10, 1],
        [9, 1],
      ],
      14,
    ],
    [
      13,
      1,
      [
        [11, 1],
        [24, 1],
      ],
      12,
    ],
    [20, 4, [[3, 4]], 12],
    [
      26,
      4,
      [
        [11, 1],
        [3, 3],
      ],
      12,
    ],
    [9, 2, [[5, 1]], 14],
  ];
  recipes.push(
    [
      31,
      6,
      [
        [3, 4],
        [11, 1],
      ],
      12,
      1,
    ],
    [
      30,
      1,
      [
        [11, 1],
        [24, 1],
        [16, 2],
      ],
      12,
      3,
    ],
  );
  const durability = { 22: 48, 42: 80, 43: 120, 44: 180, 45: 260, 47: 100, 89: 160, 90: 80, 146: 80 };
  recipes.push(
    [
      38,
      2,
      [
        [2, 2],
        [21, 1],
      ],
      0,
    ],
    [
      35,
      1,
      [
        [34, 1],
        [9, 1],
      ],
      14,
    ],
    [
      41,
      2,
      [
        [40, 1],
        [9, 1],
      ],
      14,
    ],
    [
      42,
      1,
      [
        [3, 3],
        [21, 2],
      ],
      12,
    ],
    [
      43,
      1,
      [
        [24, 3],
        [21, 2],
      ],
      12,
    ],
    [
      44,
      1,
      [
        [35, 3],
        [21, 2],
      ],
      12,
    ],
    [
      45,
      1,
      [
        [11, 3],
        [35, 1],
        [21, 2],
      ],
      12,
      1,
    ],
    [
      46,
      1,
      [
        [8, 4],
        [6, 3],
      ],
      12,
    ],
    [
      47,
      1,
      [
        [35, 2],
        [21, 1],
      ],
      12,
    ],
  );
  recipes.push(
    [48, 4, [[3, 4]], 12],
    [49, 4, [[8, 6]], 12],
    [53, 6, [[8, 3]], 0],
    [54, 6, [[48, 3]], 12],
    [55, 3, [[8, 4], [21, 2]], 12],
    [56, 6, [[16, 3]], 12],
    [57, 3, [[8, 6]], 12],
    [65, 6, [[4, 3], [3, 2], [9, 1]], 14],
    [66, 4, [[4, 4], [9, 1]], 14],
    [67, 2, [[25, 2], [24, 1]], 12],
    [68, 4, [[27, 1]], 0],
    [69, 4, [[48, 6]], 12],
    [73, 4, [[24, 3]], 12],
    [74, 4, [[48, 4]], 12],
    [75, 4, [[4, 3], [2, 1]], 0],
    [76, 8, [[35, 2]], 12],
    [77, 1, [[8, 6], [5, 1]], 12],
    [78, 1, [[8, 4], [21, 2]], 12],
    [79, 2, [[8, 4], [21, 2]], 12],
    [83, 1, [[8, 6], [21, 2]], 12],
    [84, 1, [[8, 5], [21, 1]], 12],
    [85, 2, [[8, 4], [21, 1]], 12],
    [87, 1, [[8, 5], [6, 2]], 12],
    [88, 3, [[6, 3], [23, 1]], 12],
    [89, 1, [[35, 3], [21, 2]], 12],
    [90, 1, [[3, 2], [21, 2]], 12],
    [91, 4, [[5, 2]], 0],
    [92, 4, [[16, 2], [8, 2]], 12],
  );
  // The original bed recipe remains compatible with older worlds.
  recipes.push([46, 1, [[123, 3], [8, 3]], 12]);
  recipes.push([144,1,[[35,3]],12],[146,1,[[35,2]],12]);
  for(const [raw,cooked] of [[140,147],[141,148],[124,149],[125,150],[142,151]])
    recipes.push([cooked,1,[[raw,1],[9,1]],14]);
  recipes.push([164,1,[[153,1],[9,1]],14],[165,1,[[154,1],[9,1]],14],[166,1,[[152,1],[153,1],[154,1],[9,1]],14]);
  recipes.push([167,1,[[8,4],[21,2]],12],[171,1,[[8,2],[40,2]],12],[172,1,[[8,5]],12],[173,1,[[3,5]],12]);
  // A recipe belongs to exactly one station: 0 (backpack), 12 (workbench),
  // or 14 (furnace). Keep recipe indexes stable for saves and UI events.
  const recipeStation = (recipe) => recipe?.[3] || 0;
  const recipesAtStation = (station = 0) => recipes
    .map((recipe, index) => ({ recipe, index }))
    .filter(({ recipe }) => recipeStation(recipe) === station);
  const farmAnimals = Object.freeze(['Ovelha', 'Porco', 'Vaca', 'Galinha']);
  const farmFood = Object.freeze({ Ovelha: 40, Porco: 23, Vaca: 40, Galinha: 37 });
  const farmHealth = Object.freeze({ Ovelha: 5, Porco: 6, Vaca: 9, Galinha: 3 });
  const farmDrops = Object.freeze({ Ovelha: [[140,1],[123,1]], Porco: [[124,2]], Vaca: [[125,2]], Galinha: [[141,1],[143,1]] });
  const farmNutrition = Object.freeze({23:18,36:10,41:36,124:13,125:16,140:14,141:12,145:22,147:32,148:30,149:34,150:38,151:20,152:12,153:9,154:14,164:28,165:27,166:48});
  const farmScale = m => m?.juvenile ? .55+.45*clip((Number(m.age)||0)/180,0,1) : 1;
  const ruins = [
    { name: 'Pórtico da Alvorada', seal: 'Aurora' },
    { name: 'Jardim das Brumas', seal: 'Bruma' },
    { name: 'Observatório do Céu', seal: 'Zênite' },
  ];
  function planRuins(seed, edits = {}, player = null, generator = 1) {
    // On the first visit, reserve untouched chunks so a returning player's build
    // or position can never intersect a newly introduced monument.
    return ruins.map((_, id) => {
      for (let n = 0; ; n++) {
        const arc = id * 2.09 - 0.5 + (hash(id, n, seed ^ 923) - 0.5) * 1.15;
        const radius = 37 + id * 27 + Math.floor(n / 20) * 15 + hash(id, n, seed ^ 724) * 13;
        const x = Math.round(Math.sin(arc) * radius),
          z = -Math.round(Math.cos(arc) * radius),
          h = land(x, z, seed, generator).h;
        if ((generator === 5 && h > H - 12) || (generator >= 4 && land(x,z,seed,generator).river) || h < SEA + 2 || (player && Math.hypot(player.x - x, player.z - z) < 12)) continue;
        let free = true;
        for (let dz = -4; dz <= 4 && free; dz++)
          for (let dx = -4; dx <= 4 && free; dx++) {
            if (
              edits[key((x + dx) >> 4, (z + dz) >> 4)] ||
              (generator >= 4 && land(x+dx,z+dz,seed,generator).river) ||
              Math.abs(land(x + dx, z + dz, seed, generator).h - h) > 3
            )
              free = false;
          }
        if (free) return { id, x, z, y: h + 1 };
      }
    });
  }
  function buildRuin({ x, y, z, id }, set) {
    for (let dz = -4; dz <= 4; dz++)
      for (let dx = -4; dx <= 4; dx++) {
        if (Math.abs(dx) + Math.abs(dz) > 6) continue;
        for (let j = -4; j < 0; j++)
          set(x + dx, y + j, z + dz, j === -1 && (dx + dz) % 3 === 0 ? 19 : 20);
        for (let j = 0; j <= 10; j++) set(x + dx, y + j, z + dz, 0);
      }
    function pillar(dx, dz, h) {
      for (let j = 0; j < h; j++) set(x + dx, y + j, z + dz, j === 1 || j === h - 1 ? 31 : 20);
    }
    if (id === 0) {
      pillar(-2, -1, 5);
      pillar(2, -1, 5);
      for (let dx = -2; dx <= 2; dx++) set(x + dx, y + 5, z - 1, 31);
      for (let dx = -1; dx <= 1; dx++) set(x + dx, y + 6, z - 1, 20);
      pillar(-3, 2, 2);
      pillar(3, 2, 2);
    } else if (id === 1) {
      for (let [dx, dz, h] of [
        [-3, -2, 4],
        [3, -2, 3],
        [-2, 2, 2],
        [2, 2, 4],
      ]) {
        pillar(dx, dz, h);
        set(x + dx, y + h, z + dz, 18);
      }
      for (let dx = -2; dx <= 2; dx++) set(x + dx, y, z - 2, 19);
    } else {
      for (let [dx, dz] of [
        [-3, 0],
        [3, 0],
        [0, -3],
      ]) {
        pillar(dx, dz, 5);
        set(x + dx, y + 5, z + dz, 11);
      }
      for (let [dx, dz] of [
        [-2, -1],
        [-1, -2],
        [1, -2],
        [2, -1],
      ])
        set(x + dx, y + 5, z + dz, 31);
    }
    set(x, y, z, 31);
    set(x, y + 1, z, 28);
  }
  // Expedition generation (5): independent visual structures and one-time
  // treasure caches. Coordinates stay inside the reserved ruin footprint.
  function treasurePoint(site) {
    if (!site || !Number.isInteger(site.id) || site.id < 0 || site.id > 2 ||
        ![site.x,site.y,site.z].every(Number.isInteger)) return null;
    const offsets = [[3,0,1],[-2,0,2],[-1,-5,-2]];
    const [dx,dy,dz] = offsets[site.id];
    return {x:site.x+dx,y:site.y+dy,z:site.z+dz,label:['Baú da Alvorada','Cabana das Brumas','Cripta do Zênite'][site.id]};
  }
  function expeditionChests(sites, seed = null) {
    const result = {};
    const tables = [[[25,8],[23,4],[24,3]],[[41,4],[9,6],[35,2],[42,1]],[[11,4],[35,5],[47,1],[13,2]]];
    for (const site of sites) {
      const p=treasurePoint(site);if(!p)continue;
      const items=Array(18).fill(null);
      tables[site.id].forEach(([b,n],i)=>{items[i]={b,n:durability[b]?1:n,...(durability[b]?{dur:durability[b]}:{})};});
      if(Number.isFinite(seed)) {
        const terrain=land(site.x,site.z,seed,5);
        // A new world's reward is fixed on creation; never replenish existing chests.
        const bonus=terrain.region==='Montanhas Azuis'||terrain.region==='Planícies de Cinza' ? [35,3] :
          terrain.region==='Pântano Luminescente' ? [36,4] : terrain.dunes ? [11,2] : [23,3];
        items[5]={b:bonus[0],n:bonus[1]};
      }
      result[[p.x,p.y,p.z].join(',')]=items;
    }
    return result;
  }
  function decorateExpedition(site,set) {
    const {x,y,z,id}=site;
    const put=(dx,dy,dz,b)=>set(x+dx,y+dy,z+dz,b);
    if(id===0){
      // Broken arcade, mosaic walkway, and a little open-air supply depot.
      for(let dx=-2;dx<=2;dx++)for(let dz=1;dz<=3;dz++)put(dx,-1,dz,(dx+dz)%2?26:74);
      for(const dx of [-3,3]){put(dx,0,-2,48);put(dx,1,-2,31);put(dx,2,-2,54);}
      put(3,0,0,20);put(3,1,0,67);put(2,0,2,48);
    } else if(id===1){
      // Abandoned 3x3 shelter: open doorway, missing roof tile and a glazed window.
      for(let dx=-3;dx<=-1;dx++)for(let dz=1;dz<=3;dz++){
        put(dx,-1,dz,8);
        const edge=dx===-3||dx===-1||dz===1||dz===3;
        for(let dy=0;dy<3;dy++)put(dx,dy,dz,edge && !(dx===-1&&dz===2&&dy<2)?(dy===1&&dx===-3&&dz===2?92:dy===0?48:68):0);
        put(dx,3,dz,dx===-3&&dz===3?0:65);
      }
      put(-3,1,3,91);put(2,0,3,67);put(1,0,-3,19);
    } else {
      // Small underground shrine with a descending, walkable stair corridor.
      // Carve the room first, then steps; keep the surface core untouched.
      for(let dx=-2;dx<=2;dx++)for(let dz=-3;dz<=-1;dz++){
        put(dx,-6,dz,26);for(let dy=-5;dy<=-3;dy++)put(dx,dy,dz,0);
        put(dx,-2,dz,20);
      }
      for(let i=0;i<6;i++){
        const dz=3-i, floor=-1-i;
        for(const dx of [1,2]){put(dx,floor,dz,74);for(let dy=floor+1;dy<=floor+3;dy++)put(dx,dy,dz,0);}
      }
      put(-2,-5,-3,31);put(-2,-4,-3,13);put(0,-5,-3,20);
      // Surface entrance signaled by two rune posts, not a new seal.
      put(0,0,3,31);put(0,1,3,13);put(3,0,3,31);
    }
    const p=treasurePoint(site);if(p)set(p.x,p.y,p.z,15);
  }
  function seedHash(str) {
    let h = 2166136261;
    for (const c of String(str)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return h >>> 0;
  }
  function hash(x, z, s) {
    let a = Math.imul(x, 0x1f123bb5) ^ Math.imul(z, 0x5f356495) ^ s;
    a = Math.imul(a ^ (a >>> 16), 0x45d9f3b);
    a = Math.imul(a ^ (a >>> 16), 0x45d9f3b);
    return ((a ^ (a >>> 16)) >>> 0) / 4294967296;
  }
  const mix = (a, b, k) => a + (b - a) * k,
    smooth = (t) => t * t * (3 - 2 * t),
    clip = (n, a, b) => Math.max(a, Math.min(b, n));
  function noise(x, z, s) {
    let a = Math.floor(x),
      b = Math.floor(z),
      u = smooth(x - a),
      v = smooth(z - b);
    return mix(
      mix(hash(a, b, s), hash(a + 1, b, s), u),
      mix(hash(a, b + 1, s), hash(a + 1, b + 1, s), u),
      v,
    );
  }
  function classicLand(x, z, s, generator = 1) {
    const zone =
      Math.sin(x * 0.035 + z * 0.011 + (s % 27) * 0.018) +
      0.67 * (noise(x * 0.027, z * 0.027, s ^ 357) - 0.5);
    const mist = zone < -0.23;
    const r = 16 + 10 * Math.sin(z * 0.032 + (s % 20) * 0.023) + 4 * Math.sin(z * 0.087);
    const shore = Math.abs(x - r);
    const flat = smooth(clip(Math.hypot(x, z) / 23, 0, 1));
    const hills =
      3 +
      12 * noise(x * 0.029, z * 0.029, s) +
      10 * noise(x * 0.011, z * 0.011, s ^ 473) +
      4 * noise(x * 0.078, z * 0.078, s ^ 733);
    const h = Math.floor(
      SEA -
        3.5 +
        Math.min(7, shore * 0.65) +
        flat * hills * smooth(clip((shore - 4) / 22, 0, 1)) +
        (1 - flat) * 1.4,
    );
    const dunes = !mist && Math.hypot(x, z) > 48 && noise(x * 0.014, z * 0.014, s ^ 231) > 0.53;
    if (generator >= 3) {
      const distance = Math.hypot(x, z),
        band = noise(x * 0.009, z * 0.009, s ^ 1384);
      const blend = smooth(clip((distance - 92) / 36, 0, 1));
      if (blend && band > 0.62)
        return { h: h + Math.round(blend * (band - 0.62) * 125), region: 'Montanhas Azuis' };
      if (blend && band < 0.36)
        return {
          h: Math.round(h + (SEA - 1 + 2 * Math.sin(x * 0.17) * Math.cos(z * 0.13) - h) * blend),
          region: 'Pântano Luminescente',
        };
      if (blend && noise(x * 0.012, z * 0.012, s ^ 632) > 0.64)
        return { h, region: 'Planícies de Cinza' };
    }
    return { h, mist, dunes };
  }
  // Generator 4 is opt-in. Global coordinates make the tributary and tunnels
  // continuous across chunk borders, irrespective of loading order.
  function land(x, z, s, generator = 1) {
    const base = classicLand(x, z, s, generator);
    if (generator < 4 || x < 12 || Math.hypot(x,z-3) < 24) return base;
    const center = 46 + 12 * Math.sin(x * .035 + (s % 29) * .065) + 5 * Math.sin(x * .091);
    const width = 2.1 + 1.8 * noise(x * .055, 2, s ^ 441);
    const distance = Math.abs(z-center);
    if (distance > width+4) return base;
    // A shallow tributary rises in steps toward the hills. Water is static,
    // capped by the original terrain, and never raises a column of land.
    const level = Math.max(SEA, Math.min(base.h, SEA + Math.floor(Math.max(0,x-38)/13), SEA+9));
    const blend = smooth(clip((width+4-distance)/4,0,1));
    const bed = Math.min(base.h, level-2);
    const h = Math.round(mix(base.h, bed, blend));
    return distance <= width ? {...base,h,waterY:level,river:true} : {...base,h};
  }
  function explorationCaves(x,z,s,h) {
    if (Math.hypot(x,z-3)<20) return [];
    const tunnels=[];
    // Wide chambers connect to winding tunnels at two depth bands.
    for (const [spacing,depth,phase] of [[39,21,17],[51,38,81]]) {
      const center = z + 11*Math.sin(x*.062+(s%31)*.09+phase) + 5*Math.sin(x*.137+phase);
      const d = Math.abs(((center+spacing*.5)%spacing+spacing)%spacing-spacing*.5);
      const chamber = noise(x*.055,z*.055,s^phase);
      const width = 2.2+5.5*smooth(clip((chamber-.47)/.4,0,1));
      if(d>=width) continue;
      const y = SEA-depth+5*Math.sin(x*.047+phase)+3*Math.cos(z*.072+phase);
      const radius = (2.3+chamber*2.4)*Math.sqrt(Math.max(0,1-(d/width)**2));
      const low=Math.max(9,Math.ceil(y-radius)), high=Math.min(h-5,Math.floor(y+radius));
      if(low<=high)tunnels.push([low,high]);
    }
    return tunnels;
  }
  const idx = (x, y, z) => (y * 16 + z) * 16 + x;
  const key = (x, z) => x + ',' + z;
  const skyNames=['Ninho de Âmbar','Ninho da Névoa','Ninho de Cristal'];
  // Store only the chosen candidate per island. Never re-plan around later edits.
  function skyPlan(seed,edits,player,layout){
    const islands=[];
    for(let id=0;id<3;id++){
      const saved=layout?.[id];
      if(saved===-1)continue;
      for(let k=0;k<16;k++){
        const fixed=Number.isInteger(saved)&&saved>=0&&saved<16;
        if(fixed&&k!==saved)continue;
        const turn=hash(28,19,seed)*Math.PI*2+id*2.0944+(k%4)*.31;
        const radius=52+id*24+Math.floor(k/4)*34;
        const x=Math.round(Math.cos(turn)*radius),z=Math.round(Math.sin(turn)*radius);
        const y=111+id*12;
        if(!fixed){
          if(player&&Math.abs(player.y-y)<15&&Math.hypot(player.x-x,player.z-z)<15)continue;
          let occupied=false;
          for(let cx=(x-12)>>4;cx<=(x+12)>>4;cx++)
            for(let cz=(z-12)>>4;cz<=(z+12)>>4;cz++){
              const changes=edits[key(cx,cz)];
              if(changes)for(const i in changes)if(Math.abs((i>>8)-y)<=14){occupied=true;break;}
            }
          if(occupied)continue;
        }
        islands.push({id,x,y,z,k,label:skyNames[id]});
        break;
      }
    }
    return islands;
  }
  function skyIsland(site,set,seed){
    const {x,y,z,id}=site;
    for(let u=-9;u<=9;u++)for(let v=-9;v<=9;v++){
      const grit=hash(x+u,z+v,seed^945);
      const edge=8.1+grit*1.2-Math.hypot(u,v*1.1);
      if(edge<0)continue;
      const depth=Math.floor(edge*.86+grit*2);
      for(let i=0;i<=depth;i++){
        const b=i===0?[1,17,19][id]:i===1?2:i===depth&&grit>.86?11:3;
        set(x+u,y-i,z+v,b);
      }
      const ring=Math.max(Math.abs(u),Math.abs(v));
      if(ring===2&&!(u===0&&v===2))set(x+u,y+1,z+v,grit>.45?53:8);
      if(ring>4&&edge>1&&grit>.91)set(x+u,y+1,z+v,id===2?32:6);
    }
    set(x,y+1,z,15);
    for(const sign of [-1,1]){
      for(let h=1;h<=3+id;h++)set(x+sign*4,y+h,z-3,id===2?32:27);
      set(x+sign*4,y+4+id,z-3,13);
      set(x+sign*4,y+2,z-2,19);
      set(x+sign*2,y+2,z-2,11);
    }
  }
  function generate(cx, cz, s, sites = [], generator = 1, islands = []) {
    const a = new Uint8Array(16 * 16 * H),
      ox = cx * 16,
      oz = cz * 16;
    let top = SEA;
    function set(x, y, z, b) {
      if (x >= ox && z >= oz && x < ox + 16 && z < oz + 16 && y >= 0 && y < H) {
        a[idx(x - ox, y, z - oz)] = b;
        top = Math.max(y, top);
      }
    }
    for (let z = 0; z < 16; z++)
      for (let x = 0; x < 16; x++) {
        const wx = ox + x,
          wz = oz + z,
          { h, mist, dunes, region, waterY = SEA, river = false } = land(wx, wz, s, generator);
        top = Math.max(top, h, waterY);
        const tunnels = generator >= 4 ? explorationCaves(wx,wz,s,h) : [];
        const cv = noise(wx * 0.081, wz * 0.081, s ^ 871),
          path = SEA - 8 + 5 * Math.sin(wx * 0.079) + 3 * Math.cos(wz * 0.095);
        for (let y = 0; y <= Math.max(waterY, h); y++) {
          let b = 3;
          if (y > h) b = 7;
          else if (river && y >= h-2) b = 4;
          else if (y === h && region)
            b =
              region === 'Montanhas Azuis'
                ? h > 87
                  ? 32
                  : 3
                : region === 'Planícies de Cinza'
                  ? 33
                  : 19;
          else if (y === h) b = h <= SEA + 1 || (generator >= 2 && dunes) ? 4 : mist ? 17 : 1;
          else if (y >= h - 3) b = h < SEA + 1 || (generator >= 2 && dunes) ? 4 : 2;
          else if (generator >= 4 && tunnels.some(([lo,hi])=>y>=lo && y<=hi)) b = 0;
          else if (y > 8 && cv > 0.54 && Math.abs(y - path) < (cv - 0.51) * 11) b = 0;
          else if (y > 0) {
            const ore = hash(wx + y * 3, wz - y * 2, s ^ 717);
            if (generator >= 3 && y < h - 10 && ore < 0.033) b = 34;
            else if (ore > 0.958) b = y < h - 12 && ore > 0.988 ? 11 : y < h - 6 && ore > 0.978 ? 10 : 9;
          }
          a[idx(x, y, z)] = b;
        }
      }
    function tree(tx, tz, starter = false) {
      const { h, mist, river } = land(tx, tz, s, generator);
      if (river || h <= SEA + 1) return;
      const n = hash(tx, tz, s ^ 139);
      const trunk = mist ? 27 : 5,
        leaf = mist ? 18 : 6,
        ht = starter ? 6 : mist ? 6 + Math.floor(n * 3) : 4 + Math.floor(n * 2);
      for (let y = 1; y <= ht; y++) set(tx, h + y, tz, trunk);
      for (let j = -2; j <= (mist ? 3 : 1); j++) {
        const r = mist ? Math.max(0, Math.ceil((3 - j) / 2)) : j === 1 ? 1 : 2;
        for (let dz = -r; dz <= r; dz++)
          for (let dx = -r; dx <= r; dx++) {
            if (!dx && !dz && j <= 0) continue;
            if (
              Math.abs(dx) + Math.abs(dz) > r + 1 ||
              (Math.abs(dx) === r && Math.abs(dz) === r && hash(tx + dx + j, tz + dz, s) < 0.52)
            )
              continue;
            set(tx + dx, h + ht + j, tz + dz, leaf);
          }
      }
    }
    for (let gz = Math.floor((oz - 4) / 7); gz <= Math.floor((oz + 19) / 7); gz++)
      for (let gx = Math.floor((ox - 4) / 7); gx <= Math.floor((ox + 19) / 7); gx++) {
        const tx = gx * 7 + Math.floor(hash(gx, gz, s ^ 51) * 5) + 1,
          tz = gz * 7 + Math.floor(hash(gx, gz, s ^ 52) * 5) + 1;
        if (Math.hypot(tx, tz - 3) < 8) continue;
        const terrain = land(tx, tz, s, generator);
        const { mist, dunes, h } = terrain;
        if (terrain.river) continue;
        if (terrain.region) {
          if (terrain.region === 'Pântano Luminescente' && h >= SEA && hash(gx, gz, s) > 0.35)
            set(tx, h + 1, tz, 36);
          continue;
        }
        if (generator >= 2 && dunes) {
          if (h > SEA + 1 && hash(gx, gz, s ^ 197) > 0.88) {
            for (let dy = 1; dy <= 5; dy++) set(tx, h + dy, tz, dy === 5 ? 11 : dy === 2 ? 31 : 20);
          }
          continue;
        }
        if (hash(gx, gz, s ^ 53) < (mist ? 0.63 : 0.31)) tree(tx, tz);
      }
    tree(2, 0, true);
    for (const site of sites)
      if (site.x + 4 >= ox && site.z + 4 >= oz && site.x - 4 < ox + 16 && site.z - 4 < oz + 16)
        { buildRuin(site, set); if(generator===5)decorateExpedition(site,set); }
    for(const island of islands)
      if(island.x+9>=ox&&island.x-9<ox+16&&island.z+9>=oz&&island.z-9<oz+16)
        skyIsland(island,set,s);
    return { a, top };
  }
  const directions = [
    [1, 0, 0],
    [-1, 0, 0],
    [0, 1, 0],
    [0, -1, 0],
    [0, 0, 1],
    [0, 0, -1],
  ];
  const transparent = (id) => id === 7 || id === 16 || id === 56 || id === 92;
  // The procedural terrain is immutable inside the session cache.
  // Reuse its height/roof maps; only columns with player edits need rescanning.
  const heightClass = b => !b || !blocks[b]?.solid || transparent(b) ? 0 :
    (!specialShape(b) || b===53 || b===54) ? 2 : 1;
  const sectionCount = Math.ceil(H/16);
  const allSections = (1<<sectionCount)-1;
  const opaqueCube = b => !!blocks[b]?.solid && !transparent(b) && !specialShape(b);
  // Surface metadata: 2 depth bits and four bank directions (+X,-X,+Z,-Z).
  // The high six bits of the greedy mask are unused by block ID and shade.
  function waterSurfaceCode(at,x,y,z) {
    let depth=1;
    while(depth<7 && at(x,y-depth,z)===7)depth++;
    const band=depth===1?0:depth<=3?1:depth<=6?2:3;
    let bank=0;
    const dirs=[[1,0],[-1,0],[0,1],[0,-1]];
    for(let i=0;i<4;i++){
      const [dx,dz]=dirs[i], b=at(x+dx,y,z+dz);
      if(opaqueCube(b) || (!b && opaqueCube(at(x+dx,y-1,z+dz))))bank|=1<<i;
    }
    return band|(bank<<2);
  }
  function meshEditMask(y, before, after) {
    // Changes to column height or roof can affect lighting far below the edit.
    if (before===undefined || heightClass(before)!==heightClass(after) ||
        (before===7)!==(after===7) || opaqueCube(before)!==opaqueCube(after)) return allSections;
    let mask=0;
    for(let i=Math.max(0,y-1)>>4;i<=(Math.min(H-1,y+1)>>4);i++)mask|=1<<i;
    return mask;
  }
  function scanColumn(a, top, column, ht, roof) {
    ht[column] = 0;
    roof[column] = 0;
    for (let y = Math.min(top, H - 1); y > 0; y--) {
      const b = a[y * 256 + column];
      if (!b || !blocks[b]?.solid || transparent(b)) continue;
      if (!ht[column]) ht[column] = y;
      if (!specialShape(b) || b === 53 || b === 54) {
        roof[column] = y;
        break;
      }
    }
  }
  function terrainHeights(raw) {
    if (!raw.ht || !raw.roof) {
      const ht = new Int16Array(256), roof = new Int16Array(256);
      for (let column = 0; column < 256; column++)
        scanColumn(raw.a, raw.top, column, ht, roof);
      raw.ht = ht;
      raw.roof = roof;
    }
    return raw;
  }
  // Four corners per face. Keep exact float positions (including thin props),
  // one byte each for material and face, and fixed-point ambient + water bits.
  const triangleCorners = [0,1,2,0,2,3];
  // Keep the usual shoreline, grass and canopy together to preserve draw order.
  function bandAt(y){return y>=56&&y<88?4:Math.min(sectionCount-1,(y+8)>>4);}
  function meshData(vertices, format, part, boundsKey) {
    const quads = vertices.length / 24;
    // A WebGL 1 batch with uint16 indices can address at most 65536 vertices.
    // Larger edited chunks and legacy callers keep the unindexed layout.
    const shore = format === 'quad16-shore';
    if ((!shore && format !== 'quad16') || !quads || quads > 16384) {
      const data = new Float32Array(quads * 36);
      let dst = 0;
      for (let base = 0; base < vertices.length; base += 24)
        for (const corner of triangleCorners)
          for (let j = 0; j < 6; j++) data[dst++] = vertices[base + corner * 6 + j];
      return data;
    }
    // Bucket whole opaque quads by height, without splitting merged faces.
    // Consecutive bands still share a single indexed draw. Never reorder alpha.
    let bands=null, cursor=null;
    if(shore && boundsKey==='solidBounds' && part.id==null && quads>=48){
      cursor=new Uint32Array(sectionCount);
      for(let j=1;j<vertices.length;j+=24)cursor[bandAt(vertices[j])]++;
      let first=0;
      bands=[];
      for(let j=0;j<sectionCount;j++){
        const n=cursor[j];cursor[j]=first;
        if(n)bands[j]={first:first*6,count:n*6,box:[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity]};
        first+=n;
      }
      if(bands.filter(Boolean).length<2)bands=null;
    }
    const data = new Uint8Array(quads * 64);
    const pos = new Float32Array(data.buffer), ao = new Uint16Array(data.buffer);
    let x0=Infinity, y0=Infinity, z0=Infinity, x1=-Infinity, y1=-Infinity, z1=-Infinity;
    let band=null;
    for (let i = 0, off = 0; i < vertices.length; i += 6, off += 16) {
      if(bands&&i%24===0){
        const j=bandAt(vertices[i+1]);
        off=cursor[j]++*64;band=bands[j].box;
      }
      const p = off >> 2;
      pos[p] = vertices[i];
      pos[p + 1] = vertices[i + 1];
      pos[p + 2] = vertices[i + 2];
      // Bound the float positions actually sent to the GPU, including props.
      const x=pos[p], y=pos[p+1], z=pos[p+2];
      x0=Math.min(x0,x); y0=Math.min(y0,y); z0=Math.min(z0,z);
      x1=Math.max(x1,x); y1=Math.max(y1,y); z1=Math.max(z1,z);
      if(band){
        band[0]=Math.min(band[0],x);band[1]=Math.min(band[1],y);band[2]=Math.min(band[2],z);
        band[3]=Math.max(band[3],x);band[4]=Math.max(band[4],y);band[5]=Math.max(band[5],z);
      }
      data[off + 12] = vertices[i + 3];
      data[off + 13] = vertices[i + 4];
      // Reuse spare face bits for the four corners of banked water tops.
      // The low three bits retain the face. Zero in the high bits means legacy.
      if (shore && vertices[i+3]===7 && vertices[i+4]===2 && vertices[i+5]>4)
        data[off + 13] |= (1 + ((off >> 4) & 3)) << 3;
      ao[(off + 14) >> 1] = Math.round(vertices[i + 5] * 1000);
    }
    if(bands){
      part.bands=bands.filter(Boolean);
      for(const b of part.bands){
        const [a,c,d,e,f,g]=b.box;
        b.box=[(a+e)/2,(c+f)/2,(d+g)/2,(e-a)/2+.125,(f-c)/2+.025,(g-d)/2+.025];
      }
    }
    // Center and half-extents. Wind can shift leaves and grass by < 0.07 on X.
    part[boundsKey] = [(x0+x1)*.5,(y0+y1)*.5,(z0+z1)*.5,
      (x1-x0)*.5+.125,(y1-y0)*.5+.025,(z1-z0)*.5+.025];
    return data;
  }
  function packPart(part, solid, alpha, format) {
    part.solid = meshData(solid,format,part,'solidBounds');
    part.alpha = meshData(alpha,format,part,'alphaBounds');
    return part;
  }
  function makeJob(job, cache) {
    const { cx, cz, seed, edits } = job;
    const neighborhood = new Map();
    let highest = SEA;
    for (const [dx, dz] of [
      [0, 0],
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [-1, -1],
      [1, 1],
      [-1, 1],
      [1, -1],
    ]) {
      const k = key(cx + dx, cz + dz);
      let raw = cache.get(k);
      if (!raw) {
        raw = generate(cx + dx, cz + dz, seed, job.sites, job.generator, job.islands);
      } else {
        // Refresh recency so frequently reused neighboring terrain stays cached.
        cache.delete(k);
      }
      cache.set(k, raw);
      const limit = Math.max(9, Math.min(175, Math.trunc(job.cacheLimit) || 175));
      while (cache.size > limit) cache.delete(cache.keys().next().value);
      // The raycaster reads only the edited central volume. Return a private
      // copy before preparing neighboring chunks or constructing any triangles.
      if (job.meshFormat === 'voxels') {
        const a = raw.a.slice();
        for (const i in edits[k]) a[i] = edits[k][i];
        return {cx,cz,rev:job.rev,a,solid:new Float32Array(0),alpha:new Float32Array(0)};
      }
      terrainHeights(raw);
      let { a, top, ht, roof } = raw;
      const changes = edits[k];
      if (changes) {
        a = a.slice();
        ht = ht.slice();
        roof = roof.slice();
        const dirty = new Set();
        for (const i in changes) {
          a[i] = changes[i];
          const n = Number(i);
          top = Math.max(top, n >> 8);
          dirty.add(n & 255);
        }
        for (const column of dirty) scanColumn(a, top, column, ht, roof);
      }
      neighborhood.set(dx + ',' + dz, { a, ht, roof });
      if (!dx && !dz) highest = top;
    }
    const center = neighborhood.get('0,0').a,
      ox = cx * 16,
      oz = cz * 16,
      solid = [],
      alpha = [];
    function at(x, y, z) {
      if (y < 0) return 3;
      if (y >= H) return 0;
      if (x >= 0 && x < 16 && z >= 0 && z < 16) return center[idx(x, y, z)];
      const n = neighborhood.get((x >> 4) + ',' + (z >> 4));
      return n ? n.a[idx(x & 15, y, z & 15)] : 0;
    }
    function height(x, z) {
      let n = neighborhood.get((x >> 4) + ',' + (z >> 4));
      return n ? n.ht[(z & 15) * 16 + (x & 15)] : 0;
    }
    function roofHeight(x,z) {
      const n=neighborhood.get((x >> 4)+','+(z >> 4));
      return n ? n.roof[(z & 15)*16+(x & 15)] : 0;
    }
    // Three stable light levels encoded in the existing AO attribute.
    // Sample the air side of each face so exterior walls stay bright.
    function shadeLevel(x,y,z,f) {
      const [dx,dy,dz]=directions[f];
      if (roofHeight(x+dx,z+dz) > y+dy ||
          (f===2 && roofHeight(x,z)>y)) return 2;
      return height(x+1,z-1)>y+1 || height(x+2,z-2)>y+3 ? 1 : 0;
    }
    const ambient = level => level===2 ? .46 : level===1 ? .74 : 1;
    // The complete neighborhood remains available for visibility and skylight,
    // even when only one vertical section is being regenerated.
    // Only actual, static, opaque faces can cover something. Do not infer
    // anything from a height map: a room, tunnel or window may be open.
    const covers=[];
    function finishPart(part,s,a){
      if(covers.length){
        covers.sort((a,b)=>b.area-a.area);
        part.covers=covers.slice(0,24);
        covers.length=0;
      }
      return packPart(part,s,a,job.meshFormat);
    }
    function meshRange(lo, hi, solid, alpha) {
    if (lo >= hi) return;
    for (let f = 0; f < 6; f++) {
      const dir = directions[f],
        axis = f >> 1,
        u = axis === 0 ? 2 : 0,
        v = axis === 1 ? 2 : 1;
      let sizes = [16, hi - lo, 16],
        W = sizes[u],
        V = sizes[v],
        L = sizes[axis];
      const mask = new Uint16Array(W * V);
      for (let l = 0; l < L; l++) {
        mask.fill(0);
        const p = [0, 0, 0];
        p[axis] = l;
        for (let j = 0; j < V; j++) {
          p[v] = j;
          for (let i = 0; i < W; i++) {
            p[u] = i;
            p[1] += lo;
            const [x, y, z] = p,
              b = center[idx(x, y, z)];
            p[1] -= lo;
            if (!b || specialShape(b)) continue;
            let other = at(x + dir[0], y + dir[1], z + dir[2]);
            if (other && other !== 25 && !specialShape(other) && (!transparent(other) || other === b)) continue;
            const shade = shadeLevel(x,y,z,f);
            // Shade must not overlap material ID. The old 32-stride corrupted block IDs >= 32.
            const waterCode=b===7 && f===2 ? waterSurfaceCode(at,x,y,z) : 0;
            mask[j * W + i] = b | (shade << 8) | (waterCode << 10);
          }
        }
        for (let j = 0; j < V; j++)
          for (let i = 0; i < W; i++) {
            const n = mask[j * W + i];
            if (!n) continue;
            let w = 1,
              h = 1,
              b = n & 255;
            if (b !== 25) {
              while (i + w < W && mask[j * W + i + w] === n) w++;
              outer: while (j + h < V) {
                for (let k = 0; k < w; k++) if (mask[(j + h) * W + i + k] !== n) break outer;
                h++;
              }
            }
            for (let jj = 0; jj < h; jj++) mask.fill(0, (j + jj) * W + i, (j + jj) * W + i + w);
            const buf = transparent(b) ? alpha : solid;
            const origin = [0, 0, 0];
            origin[axis] = l + (f % 2 === 0 ? 1 : 0);
            origin[u] = i;
            origin[v] = j;
            if(job.meshFormat==='quad16-shore' && w>=2 && h>=2 &&
                b!==6 && b!==18 && opaqueCube(b)){
              const plane=origin[axis]+(axis===0?ox:axis===1?lo:oz);
              const left=i+(u===0?ox:oz), bottom=j+(v===1?lo:oz);
              covers.push({axis,u,v,sign:f%2?1:-1,plane,left,right:left+w,bottom,top:bottom+h,area:w*h});
            }
            const light = ambient((n >> 8)&3) + (n >> 10);
            // Bake contact shading at exposed top corners, across chunk borders.
            // Attenuate on long merged faces so a short wall won't darken a field.
            const contact = f === 2 && buf === solid ? light / (1 + .42 * (Math.max(w,h) - 1)) : 0;
            for (let corner = 0; corner < 4; corner++) {
              const du = corner === 1 || corner === 2 ? w : 0, dv = corner >= 2 ? h : 0;
              let shade = light;
              if (contact) {
                const x = i + (du ? w - 1 : 0), y = origin[1] + lo, z = j + (dv ? h - 1 : 0);
                const dx = du ? 1 : -1, dz = dv ? 1 : -1;
                const sideX = opaqueCube(at(x+dx,y,z)), sideZ = opaqueCube(at(x,y,z+dz));
                const shadow = sideX && sideZ ? .26 : (sideX || sideZ ? .15 : 0) + (opaqueCube(at(x+dx,y,z+dz)) ? .075 : 0);
                // Damp sand at the waterline. Only shade dry corners touching
                // water, so the bottom of the river keeps its own lighting.
                const wet = b===4 && !at(x,y,z) &&
                  (at(x+dx,y-1,z)===7 || at(x,y-1,z+dz)===7);
                shade = Math.round((light - (shadow + (wet ? .22 : 0)) * contact) * 1000) / 1000;
              }
              origin[u] = i + du;
              origin[v] = j + dv;
              buf.push(
                origin[0] + ox,
                origin[1] + lo - (b === 7 && f === 2 ? 0.1 : 0),
                origin[2] + oz,
                b,
                f,
                shade,
              );
            }
          }
      }
    }
    // Detailed construction pieces are batched into the same two chunk buffers.
    // A few boxes per *placed* piece; no extra draw call, model import, or texture.
    function emitSmallBox(x, y, z, shape, id) {
      const dims = shape.slice(3);
      for (let f = 0; f < 6; f++) {
        const axis = f >> 1, u = axis === 0 ? 2 : 0, v = axis === 1 ? 2 : 1;
        const boundary = f % 2 === 0 ? shape[axis] + dims[axis] : shape[axis];
        if ((f % 2 ? boundary === 0 : boundary === 1)) {
          const n = directions[f], other = at(x + n[0], y + n[1], z + n[2]);
          if (other && !specialShape(other) && !transparent(other)) continue;
        }
        const material = shape[6] ?? id;
        const out = transparent(material) ? alpha : solid;
        const shade=roofHeight(x,z)>y ? 2 : shadeLevel(x,y,z,f);
        for (const [a,b] of [[0,0],[1,0],[1,1],[0,1]]) {
          const q = [shape[0], shape[1], shape[2]];
          q[axis] = boundary;
          q[u] += a * dims[u];
          q[v] += b * dims[v];
          out.push(x + q[0] + ox, y + q[1], z + q[2] + oz, material, f, ambient(shade));
        }
      }
    }
    for (let z = 0; z < 16; z++) for (let x = 0; x < 16; x++)
      for (let y = Math.max(1,lo); y < hi; y++) {
        const id = center[idx(x, y, z)];
        // Small cosmetic stalagmites on exposed, deeply roofed stone floors.
        // No collectible or collision block is created; keep the geometry local.
        if (id===3 && y+1<H && !at(x,y+1,z) && roofHeight(x,z)>y+5) {
          const roll=hash(ox+x+y*19,oz+z-y*13,seed^921);
          if(roll<.012){
            const v=hash(ox+x-y*7,oz+z+y*11,seed^922);
            const h=.17+.15*v;
            emitSmallBox(x,y+1,z,[.34,0,.34,.32,h*.55,.32,3],3);
            emitSmallBox(x,y+1,z,[.42,h*.55,.42,.16,h*.45,.16,3],3);
          }
        }
        if (!specialShape(id)) continue;
        // Legacy torches placed beside a wall before v0.9.3 are reattached visually
        // when they lack floor support, preserving their saved block ID.
        let shapeId = id;
        if (id === 25 && !blocks[at(x,y-1,z)]?.solid) {
          for (const [dx,dz,variant] of [[-1,0,93],[1,0,94],[0,-1,95],[0,1,96]]) {
            const support = at(x+dx,y,z+dz);
            if (blocks[support]?.solid && !specialShape(support)) { shapeId = variant; break; }
          }
        }
        for (const shape of shapeParts(shapeId)) emitSmallBox(x, y, z, shape, id);
      }
    // Small crossed quads follow the edited surface without adding collision objects.
    function blade(x, y, z, angle, width, h, id, shade, taper=.65, lean=.06) {
      const cos = Math.cos(angle), sin = Math.sin(angle);
      for (const [u, v] of [
        [-1, 0],
        [1, 0],
        [1, 1],
        [-1, 1],
      ])
        solid.push(
          x + u * cos * width * (1 - taper * v) - v * sin * lean,
          y + h * v,
          z + u * sin * width * (1 - taper * v) + v * cos * lean,
          id,
          // Plants use the face channel for the position across a blade.
          u < 0 ? 0 : 4,
          shade,
        );
    }
    for (let z = 0; z < 16; z++)
      for (let x = 0; x < 16; x++) {
        const y = height(x, z),
          b = center[idx(x, y, z)],
          roll = hash(ox + x, oz + z, seed ^ 291);
        if (y < lo || y >= hi) continue;
        // Render-only ground cover: deterministic in world coordinates, no new save IDs.
        // Never decorate water, a blocked cell, or the top boundary of the world.
        const moss = b === 19, forest = b === 17;
        if ((b !== 1 && !forest && !moss) || y + 1 >= H || at(x,y+1,z) ||
            roll > (moss ? .22 : forest ? .34 : .27)) continue;
        const gx = ox+x+.22+hash(ox+x,oz+z,seed^119)*.56;
        const gz = oz+z+.22+hash(ox+x,oz+z,seed^122)*.56;
        const variation = hash(ox+x,oz+z,seed^127);
        const a = roll*31;
        const shade = ambient(roofHeight(x,z)>y+1 ? 2 : shadeLevel(x,y,z,2));
        // Five quads maximum per decorated column; deterministic and contained
        // inside its empty cell. No new collision or saved blocks.
        const flower=roll<(moss?.045:.065);
        const shrub=!flower && forest && variation>.64;
        const fern=!flower && !shrub && (forest || moss) && variation>.32;
        const h=moss?.16+variation*.27:forest?.28+variation*.35:.18+variation*.38;
        if(shrub){
          blade(gx,y+1,gz,a,.155,h*.72,80,shade,.22,.105);
          blade(gx,y+1,gz,a+1.57,.16,h*.78,80,shade,.25,-.105);
          blade(gx,y+1,gz,a+.78,.15,h*.95,80,shade,.48,0);
        }else if(fern){
          for(let i=0;i<3;i++)
            blade(gx,y+1,gz,a+i*2.094,.125,h*(.62+i*.14),80,shade,.62,.17);
        }else if(flower){
          // The stem and the two flared petals meet at the same point.
          const id=forest||moss?82:81, petal=.067+variation*.023;
          const fx=gx-Math.sin(a)*.036, fz=gz+Math.cos(a)*.036;
          blade(gx,y+1,gz,a,.032,h,80,shade,.35,.036);
          blade(gx,y+1,gz,a+1.57,.073,h*.61,80,shade,.79,.145);
          blade(fx,y+1+h*.92,fz,a,petal,.125,id,shade,-.60,0);
          blade(fx,y+1+h*.92,fz,a+1.57,petal,.115,id,shade,-.60,0);
        }else{
          const width=forest?.12:moss?.069:.093;
          blade(gx,y+1,gz,a,width,h,80,shade,.82,.06+variation*.07);
          blade(gx,y+1,gz,a+2.1,width*.87,h*.78,80,shade,.84,.145);
          if(variation>.78){
            blade(gx,y+1,gz,a+4.2,width*.70,h*.61,80,shade,.83,.155);
          }
        }
      }
    }
    const end = Math.min(H,highest+1);
    if (Array.isArray(job.sections)) {
      const sections=[];
      for (const id of [...new Set(job.sections)].sort((a,b)=>a-b)) {
        if (!Number.isInteger(id) || id<0 || id>=Math.ceil(H/16)) continue;
        const s=[], a=[];
        meshRange(id*16,Math.min(end,(id+1)*16),s,a);
        sections.push(finishPart({id},s,a));
      }
      return {cx,cz,rev:job.rev,a:center.slice(),sections,solid:new Float32Array(0),alpha:new Float32Array(0)};
    }
    meshRange(0,end,solid,alpha);
    return finishPart({cx,cz,rev:job.rev,a:center.slice()},solid,alpha);
  }
  function ray(get, o, d, max = 5, solidOnly = false) {
    let p = o.map(Math.floor),
      step = d.map((n) => (n < 0 ? -1 : 1)),
      delta = d.map((n) => (n ? Math.abs(1 / n) : Infinity)),
      t = d.map((n, i) => (n === 0 ? Infinity : ((n < 0 ? p[i] : p[i] + 1) - o[i]) / n));
    let normal = [0, 0, 0],
      dist = 0;
    while (dist <= max) {
      const b = get(...p);
      if (b && b !== 7 && (!solidOnly || blocks[b]?.solid)) return { p: p.slice(), normal, b, dist };
      let k = t[0] < t[1] ? (t[0] < t[2] ? 0 : 2) : t[1] < t[2] ? 1 : 2;
      dist = t[k];
      t[k] += delta[k];
      p[k] += step[k];
      normal = [0, 0, 0];
      normal[k] = -step[k];
    }
    return null;
  }
  return {
    S,
    H,
    SEA,
    version,
    blocks,
    recipes,
    recipeStation,
    recipesAtStation,
    durability,
    farmAnimals,
    farmFood,
    cropForItem, cropInfo,
    farmHealth,
    farmDrops,
    farmNutrition,
    farmScale, farmGate, farmStation, farmBlock,
    shapeParts,
    specialShape,
    itemId,
    doorLower,
    doorUpper,
    torchWall,
    bedFoot,
    bedHead,
    bedOffset,
    torchIdForNormal,
    torchSupport,
    orientBlock,
    buildCategories,
    intersects,
    seedHash,
    ruins,
    planRuins,
    treasurePoint,
    expeditionChests,
    hash,
    land,
    skyPlan,generate,
    idx,
    key,
    clip,
    makeJob,
    sectionCount, allSections, meshEditMask, waterSurfaceCode,
    ray,
    directions,
  };
})();
if (typeof module !== 'undefined') module.exports = Voxel;
