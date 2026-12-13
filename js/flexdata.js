export const FLEX_EX = {
  echauffement: {
    name: 'Échauffement',
    alias: 'Debout, sans matériel',
    muscles: ['quadriceps', 'ischios', 'fessiers'], secondary: ['adducteurs', 'flechisseurs'],
    cues: [
      '30 s de marche sur place en montant les genoux.',
      '10 balancements de jambe d’avant en arrière de chaque côté, en tenant le mur, de plus en plus amples.',
      '10 cercles de hanches dans chaque sens.',
      'Le but : te réchauffer. Jamais d’étirement poussé à froid.'
    ],
    yt: 'échauffement souplesse grand écart',
    sides: false
  },
  fenteBasse: {
    name: 'Fente basse',
    alias: 'Un genou au sol sur le coussin, l’autre pied devant',
    muscles: ['flechisseurs'], secondary: ['quadriceps'],
    cues: [
      'Genou arrière posé sur le coussin, pied avant loin devant, genou avant au-dessus de la cheville.',
      'Serre le fessier de la jambe arrière et bascule le bassin vers l’arrière (rentre les fesses).',
      'Avance doucement le bassin vers l’avant et vers le bas, buste droit.',
      'Le côté indiqué est celui de la jambe avant.'
    ],
    yt: 'fente basse étirement psoas',
    sides: true
  },
  quadMur: {
    name: 'Étirement du quadriceps au mur',
    alias: 'Genou au sol contre le mur ou le pied du canapé, tibia remonté contre le mur',
    muscles: ['quadriceps', 'flechisseurs'], secondary: [],
    cues: [
      'Genou arrière sur le coussin, collé au pied du mur ou du canapé, le tibia et le pied remontent contre le mur.',
      'Pose l’autre pied devant toi, mains au sol ou sur la cuisse.',
      'Rentre les fesses et redresse doucement le buste : ça tire fort sur l’avant de la cuisse.',
      'Si c’est trop intense, éloigne un peu le genou du mur. Le côté indiqué est celui de la jambe avant.'
    ],
    yt: 'couch stretch quadriceps',
    sides: true
  },
  demiEcart: {
    name: 'Demi-grand écart',
    alias: 'Assise sur le talon arrière, jambe avant tendue, pointe de pied vers toi',
    muscles: ['ischios'], secondary: ['mollets'],
    cues: [
      'Depuis la fente basse, recule le bassin au-dessus du genou arrière et tends la jambe avant.',
      'Dos plat : penche-toi depuis les hanches, pas en arrondissant le dos.',
      'Mains au sol ou sur les coussins de chaque côté de la jambe.',
      'Le côté indiqué est celui de la jambe avant.'
    ],
    yt: 'demi grand écart ischios étirement',
    sides: true
  },
  ecartAssiste: {
    name: 'Grand écart latéral assisté',
    alias: 'Jambe devant, jambe derrière, mains appuyées sur des coussins',
    muscles: ['ischios', 'flechisseurs'], secondary: ['quadriceps', 'adducteurs'],
    cues: [
      'Mains sur des coussins de chaque côté, glisse doucement le pied avant vers l’avant et le genou arrière vers l’arrière.',
      'Bassin face à l’avant (ne t’ouvre pas sur le côté), jambe arrière bien alignée.',
      'Descends jusqu’à sentir un étirement franc mais supportable, et garde tes mains en appui pour doser.',
      'Le côté indiqué est celui de la jambe avant. Respire lentement, relâche à chaque expiration.'
    ],
    yt: 'grand écart latéral progression tutoriel',
    sides: true
  },
  pigeon: {
    name: 'Pigeon',
    alias: 'Une jambe pliée devant toi au sol, l’autre tendue derrière',
    muscles: ['fessiers'], secondary: ['flechisseurs'],
    cues: [
      'Tibia avant posé au sol devant toi, plus ou moins en travers selon ta souplesse.',
      'Jambe arrière tendue, bassin bien droit, glisse un coussin sous la fesse avant si elle ne touche pas.',
      'Reste buste droit, ou penche-toi en avant sur les avant-bras pour plus d’intensité.',
      'Le côté indiqué est celui de la jambe pliée devant. Arrête si la fesse pique.'
    ],
    yt: 'posture du pigeon étirement fessier',
    sides: true
  },
  jambeLevee: {
    name: 'Jambe tendue levée',
    alias: 'Allongée sur le dos, tu montes une jambe tendue',
    muscles: ['flechisseurs', 'quadriceps'], secondary: ['abdos'],
    cues: [
      'Allongée sur le dos, une jambe tendue au sol, l’autre jambe tendue aussi.',
      'Monte la jambe le plus haut possible avec la seule force de tes muscles, sans les mains.',
      'Tiens 2 secondes en haut, redescends lentement. 8 fois.',
      'C’est de la souplesse active : elle aide à garder les centimètres gagnés.'
    ],
    yt: 'active flexibility leg raise splits',
    sides: true
  },
  papillon: {
    name: 'Papillon',
    alias: 'Assise, plantes des pieds l’une contre l’autre',
    muscles: ['adducteurs'], secondary: [],
    cues: [
      'Assise dos droit, plantes de pieds collées, talons assez près du bassin.',
      'Laisse tomber les genoux vers le sol, sans les pousser avec les mains.',
      'Penche-toi en avant dos plat pour plus d’intensité.',
      'Respire lentement.'
    ],
    yt: 'posture du papillon étirement adducteurs',
    sides: false
  },
  grenouille: {
    name: 'Grenouille',
    alias: 'À quatre pattes sur les avant-bras, genoux très écartés',
    muscles: ['adducteurs'], secondary: ['fessiers'],
    cues: [
      'À quatre pattes, coussin sous chaque genou, écarte les genoux au maximum.',
      'Tibias parallèles, pieds à plat tournés vers l’extérieur, genoux pliés à 90°.',
      'Pose-toi sur les avant-bras et recule doucement le bassin vers les talons.',
      'Dos neutre, ne creuse pas le bas du dos.'
    ],
    yt: 'frog stretch adducteurs',
    sides: false
  },
  murEcart: {
    name: 'Jambes écartées contre le mur',
    alias: 'Allongée sur le dos, fesses contre le mur, jambes en V',
    muscles: ['adducteurs'], secondary: ['ischios'],
    cues: [
      'Allongée sur le dos, fesses collées au mur, jambes tendues le long du mur.',
      'Laisse les jambes s’écarter doucement sur les côtés : la gravité fait le travail.',
      'Relâche tout, respire lentement, le dos reste posé au sol.',
      'Pour sortir, remonte les jambes avec les mains sous les cuisses.'
    ],
    yt: 'wall straddle stretch',
    sides: false
  },
  pancake: {
    name: 'Écart assis penchée en avant',
    alias: 'Assise jambes écartées, tu penches le buste vers l’avant dos plat (pancake)',
    muscles: ['adducteurs', 'ischios'], secondary: ['lombaires'],
    cues: [
      'Assise, jambes tendues écartées au maximum, pointes de pieds vers le plafond.',
      'Assieds-toi sur un coussin si le bas du dos s’arrondit.',
      'Avance les mains devant toi en basculant le bassin vers l’avant, dos plat.',
      'Va jusqu’à l’étirement, sans tirer avec le dos.'
    ],
    yt: 'pancake stretch tutoriel',
    sides: false
  },
  ecartFacial: {
    name: 'Grand écart facial assisté',
    alias: 'Jambes écartées sur les côtés, mains au sol devant toi',
    muscles: ['adducteurs'], secondary: ['ischios'],
    cues: [
      'Mains au sol devant toi, écarte doucement les pieds sur les côtés.',
      'Pointes de pieds vers le plafond ou vers l’avant, genoux tendus.',
      'Bascule le bassin légèrement vers l’avant et garde tes mains en appui pour doser.',
      'Descends jusqu’à l’étirement franc mais supportable.'
    ],
    yt: 'grand écart facial progression tutoriel',
    sides: false
  },
  cosaque: {
    name: 'Squat cosaque',
    alias: 'Jambes très écartées, tu descends sur une jambe en tendant l’autre',
    muscles: ['adducteurs', 'quadriceps'], secondary: ['fessiers'],
    cues: [
      'Debout jambes très écartées, pieds légèrement tournés vers l’extérieur.',
      'Descends sur une jambe en pliant le genou, l’autre jambe reste tendue, pointe vers le plafond.',
      'Talon au sol, buste droit, tiens le mur si besoin.',
      '6 descentes lentes du côté indiqué.'
    ],
    yt: 'squat cosaque technique',
    sides: true
  }
};

export const FLEX_PHASES = {
  lateral: {
    label: 'Grand écart latéral',
    short: 'Latéral',
    items: [
      { ex: 'echauffement', hold: 90, prio: 1, min: 60 },
      { ex: 'fenteBasse', hold: 45, prio: 1 },
      { ex: 'demiEcart', hold: 45, prio: 1, pnf: true },
      { ex: 'ecartAssiste', hold: 60, prio: 1, pnf: true, tight: true },
      { ex: 'quadMur', hold: 45, prio: 2 },
      { ex: 'pigeon', hold: 45, prio: 3 },
      { ex: 'jambeLevee', hold: 40, prio: 3, fixed: true },
      { ex: 'papillon', hold: 45, prio: 4 },
      { ex: 'grenouille', hold: 60, prio: 4 }
    ]
  },
  facial: {
    label: 'Grand écart facial',
    short: 'Facial',
    items: [
      { ex: 'echauffement', hold: 90, prio: 1, min: 60 },
      { ex: 'cosaque', hold: 40, prio: 2, fixed: true },
      { ex: 'grenouille', hold: 60, sets: 2, prio: 1, pnf: true },
      { ex: 'murEcart', hold: 120, prio: 1 },
      { ex: 'pancake', hold: 60, prio: 1, pnf: true },
      { ex: 'ecartFacial', hold: 60, prio: 1, pnf: true },
      { ex: 'papillon', hold: 45, prio: 2 },
      { ex: 'demiEcart', hold: 45, prio: 2 },
      { ex: 'ecartAssiste', hold: 45, prio: 2 }
    ]
  }
};

export const FLEX_DEFAULT = {
  phase: 'lateral',
  lastTime: 15,
  logs: [],
  measures: []
};
