export const MUSCLES = {
  fessiers: 'Grand fessier',
  moyenFessier: 'Moyen fessier',
  quadriceps: 'Quadriceps',
  ischios: 'Ischios',
  adducteurs: 'Adducteurs',
  flechisseurs: 'Fléchisseurs de hanche',
  mollets: 'Mollets',
  abdos: 'Abdos',
  obliques: 'Obliques',
  dorsaux: 'Grand dorsal',
  dosMilieu: 'Milieu du dos',
  lombaires: 'Lombaires',
  trapezes: 'Trapèzes',
  pecs: 'Pectoraux',
  deltAnt: 'Épaules avant',
  deltLat: 'Épaules côté',
  deltPost: 'Épaules arrière',
  biceps: 'Biceps',
  triceps: 'Triceps'
};

export const VOLUME_GROUPS = {
  Fessiers: { m: ['fessiers', 'moyenFessier'], lo: 12, hi: 22 },
  Quadriceps: { m: ['quadriceps'], lo: 8, hi: 16 },
  Ischios: { m: ['ischios'], lo: 6, hi: 12 },
  'Ventre et taille': { m: ['abdos', 'obliques'], lo: 8, hi: 16 },
  Dos: { m: ['dorsaux', 'dosMilieu'], lo: 6, hi: 14 },
  Épaules: { m: ['deltLat', 'deltPost'], lo: 4, hi: 10 },
  Bras: { m: ['biceps', 'triceps'], lo: 2, hi: 8 },
  Pecs: { m: ['pecs'], lo: 2, hi: 6 }
};

export const EQUIP = {
  haltere: 'Haltères',
  barre: 'Barre',
  smith: 'Smith machine',
  machine: 'Machine',
  poulie: 'Poulie',
  pdc: 'Poids du corps'
};

export const SIDE = { jambe: 'par jambe', bras: 'par bras', cote: 'par côté' };

export const CARDIO = {
  elliptique: 'Elliptique',
  rameur: 'Rameur',
  marches: 'Montée de marches'
};

export const EXERCISES = {
  hipThrustMachine: {
    name: 'Hip thrust à la machine',
    alias: 'Assise, le haut du dos contre le dossier, le boudin sur les hanches : tu montes le bassin',
    equip: 'machine', type: 'compound',
    muscles: ['fessiers'], secondary: ['ischios', 'moyenFessier'],
    cues: [
      'Pieds à plat, écartés largeur de hanches, tibias verticaux en haut du mouvement.',
      'Menton rentré, regard vers l’avant : la nuque reste neutre, ne lève pas la tête.',
      'Pousse dans les talons et monte le bassin en serrant fort les fessiers, 1 seconde en haut.',
      'Ne cambre pas le bas du dos en haut : bassin légèrement basculé, côtes vers le bas.'
    ],
    yt: 'hip thrust machine technique femme',
    alts: ['hipThrustSmith', 'kickbackMachine']
  },
  hipThrustSmith: {
    name: 'Hip thrust à la Smith',
    alias: 'Le haut du dos posé sur un banc, la barre de la Smith sur les hanches (avec une mousse)',
    equip: 'smith', type: 'compound',
    muscles: ['fessiers'], secondary: ['ischios', 'moyenFessier'],
    cues: [
      'Banc perpendiculaire à la Smith, bord du banc sous les omoplates, mousse épaisse sur la barre.',
      'Pieds à plat, un peu plus loin que les genoux, menton rentré.',
      'Monte le bassin jusqu’à l’alignement épaules-hanches-genoux, serre les fessiers 1 seconde.',
      'Redescends lentement sans poser les fesses au sol, ne cambre pas le bas du dos.'
    ],
    yt: 'hip thrust smith machine technique',
    alts: ['hipThrustMachine', 'kickbackMachine']
  },
  legCurlAllonge: {
    name: 'Leg curl',
    alias: 'Allongée ou assise selon la machine dispo : tu plies les jambes contre un boudin',
    equip: 'machine', type: 'iso',
    muscles: ['ischios'], secondary: ['mollets'],
    cues: [
      'Genoux alignés avec l’axe de rotation de la machine, boudin juste au-dessus des chevilles.',
      'Allongée : bassin collé au coussin, ne le soulève pas pendant l’effort (protège le bas du dos).',
      'Plie les jambes au maximum, serre 1 seconde.',
      'Reviens lentement en 2 à 3 secondes.'
    ],
    yt: 'leg curl allongé technique',
    alts: ['legCurlAssis']
  },
  legCurlAssis: {
    name: 'Leg curl assis',
    alias: 'Assise, tu plies les jambes vers le bas contre un boudin',
    equip: 'machine', type: 'iso',
    muscles: ['ischios'], secondary: ['mollets'],
    cues: [
      'Genoux alignés avec l’axe de la machine, boudin derrière les chevilles, cale-cuisses bien serré.',
      'Dos contre le dossier, penche très légèrement le buste en avant pour mieux étirer.',
      'Plie les jambes au maximum, serre 1 seconde.',
      'Remonte lentement.'
    ],
    yt: 'seated leg curl technique',
    alts: ['legCurlAllonge']
  },
  abducteurs: {
    name: 'Abducteurs à la machine',
    alias: 'Assise, coussins à l’extérieur des genoux : tu écartes les jambes',
    equip: 'machine', type: 'iso',
    muscles: ['moyenFessier'], secondary: ['fessiers'],
    cues: [
      'Dos contre le dossier, ou buste penché en avant mains sur la machine pour mieux sentir les fessiers.',
      'Écarte les genoux le plus loin possible, tiens 1 seconde.',
      'Reviens lentement sans laisser les plaques se toucher.',
      'Si la fesse gauche tire ou pique, réduis l’amplitude et la charge.'
    ],
    yt: 'hip abduction machine glutes',
    alts: ['kickbackPoulie']
  },
  adducteurs: {
    name: 'Adducteurs à la machine',
    alias: 'Assise, coussins à l’intérieur des genoux : tu resserres les jambes',
    equip: 'machine', type: 'iso',
    muscles: ['adducteurs'], secondary: [],
    cues: [
      'Règle l’écartement de départ pour sentir un étirement léger, pas plus.',
      'Dos contre le dossier, resserre les jambes jusqu’au contact des coussins.',
      'Tiens 1 seconde, reviens lentement.',
      'Mouvement fluide, sans à-coups.'
    ],
    yt: 'hip adduction machine technique',
    alts: []
  },
  fenteBulgare: {
    name: 'Fente bulgare haltères',
    uni: 'jambe',
    alias: 'Le pied arrière posé sur un banc, un haltère dans chaque main',
    equip: 'haltere', type: 'compound', perHand: true,
    muscles: ['fessiers', 'quadriceps'], secondary: ['moyenFessier', 'adducteurs'],
    cues: [
      'Pied avant assez loin du banc : en bas, le genou avant reste au-dessus du pied.',
      'Buste légèrement penché en avant pour cibler les fessiers, dos droit, épaules relâchées.',
      'Descends en contrôle jusqu’à ce que le genou arrière frôle le sol, pousse dans le talon avant.',
      'Toutes les reps d’une jambe, puis l’autre. Commence par la jambe la plus faible.'
    ],
    yt: 'fente bulgare haltères fessiers technique',
    alts: ['presseUnilaterale', 'kickbackMachine']
  },
  kickbackPoulie: {
    name: 'Kickback à la poulie, 1 jambe',
    uni: 'jambe',
    alias: 'Poulie basse, sangle à la cheville : tu pousses la jambe vers l’arrière',
    equip: 'poulie', type: 'iso',
    muscles: ['fessiers'], secondary: ['ischios'],
    cues: [
      'Face à la poulie, mains sur le support, buste légèrement penché, genou d’appui un peu fléchi.',
      'Pousse la jambe vers l’arrière et un peu vers le haut en serrant le fessier.',
      'Arrête-toi avant de cambrer le bas du dos : l’amplitude vient de la hanche.',
      'Reviens lentement. Toutes les reps d’une jambe, puis l’autre.'
    ],
    yt: 'cable glute kickback technique',
    alts: ['kickbackMachine', 'abducteurs']
  },
  kickbackMachine: {
    name: 'Kickback fessiers à la machine',
    uni: 'jambe',
    alias: 'La machine « glute » où tu pousses une jambe vers l’arrière',
    equip: 'machine', type: 'iso',
    muscles: ['fessiers'], secondary: ['ischios'],
    cues: [
      'Appui stable sur les avant-bras ou la poitrine selon la machine, dos neutre.',
      'Pousse la plateforme ou le boudin vers l’arrière avec le talon, fessier serré.',
      'Ne cambre pas en fin de mouvement, garde le ventre engagé.',
      'Reviens lentement. Toutes les reps d’une jambe, puis l’autre.'
    ],
    yt: 'glute kickback machine technique',
    alts: ['kickbackPoulie', 'hipThrustMachine']
  },
  presseCuisses: {
    name: 'Presse à cuisses, pieds hauts',
    alias: 'Tu pousses une plateforme avec les pieds, placés en haut de la plateforme',
    equip: 'machine', type: 'compound',
    muscles: ['fessiers', 'quadriceps'], secondary: ['ischios', 'adducteurs'],
    cues: [
      'Pieds en haut de la plateforme, écartés un peu plus que les hanches : plus de fessiers.',
      'Bas du dos et fesses toujours collés au dossier : arrête la descente avant qu’ils ne décollent.',
      'Pousse dans les talons, sans verrouiller les genoux en haut.',
      'Descente contrôlée en 2 secondes, tête posée sur l’appui.'
    ],
    yt: 'presse à cuisses fessiers pieds hauts',
    alts: ['hackSquat', 'presseUnilaterale']
  },
  presseUnilaterale: {
    name: 'Presse à cuisses, 1 jambe',
    uni: 'jambe',
    alias: 'La presse à cuisses, une seule jambe sur la plateforme',
    equip: 'machine', type: 'compound',
    muscles: ['fessiers', 'quadriceps'], secondary: ['ischios'],
    cues: [
      'Pied au milieu de la plateforme, dans l’axe de la hanche. L’autre pied posé au sol ou sur le cadre.',
      'Charge nettement plus légère qu’à deux jambes.',
      'Descends tant que le bassin reste collé au dossier, pousse dans le talon.',
      'Toutes les reps d’une jambe, puis l’autre.'
    ],
    yt: 'single leg press technique',
    alts: ['fenteBulgare', 'presseCuisses']
  },
  hackSquat: {
    name: 'Hack squat ou pendulum',
    alias: 'Machine de squat guidé, dos appuyé contre un dossier incliné',
    equip: 'machine', type: 'compound',
    muscles: ['quadriceps', 'fessiers'], secondary: ['adducteurs'],
    cues: [
      'À prendre plutôt léger : les épaulières appuient sur le haut du dos et la nuque.',
      'Dos entièrement collé au dossier, pieds largeur de hanches au milieu de la plateforme.',
      'Descends en contrôle tant que le bas du dos reste collé.',
      'Remonte en poussant dans tout le pied.'
    ],
    yt: 'hack squat machine technique',
    alts: ['presseCuisses']
  },
  legExtension: {
    name: 'Leg extension',
    alias: 'Assise, tu tends les jambes contre un boudin',
    equip: 'machine', type: 'iso',
    muscles: ['quadriceps'], secondary: [],
    cues: [
      'Genoux alignés avec l’axe de la machine, boudin sur le bas des tibias.',
      'Tends complètement les jambes, serre 1 seconde.',
      'Redescends lentement en 2 à 3 secondes.',
      'Tiens les poignées pour rester collée au siège.'
    ],
    yt: 'leg extension technique',
    alts: ['presseCuisses']
  },
  mollets: {
    name: 'Mollets à la machine',
    alias: 'Assise ou debout selon la machine : tu montes sur la pointe des pieds',
    equip: 'machine', type: 'iso',
    muscles: ['mollets'], secondary: [],
    cues: [
      'Avant du pied sur la marche, talons dans le vide.',
      'Descends les talons pour bien étirer, puis monte au maximum sur la pointe.',
      'Tiens 1 seconde en haut.',
      'Si c’est la version debout avec épaulières, prends léger pour la nuque, ou fais-le à la presse à cuisses.'
    ],
    yt: 'calf raise machine technique',
    alts: []
  },
  crunchMachine: {
    name: 'Crunch à la machine',
    alias: 'Assise, tu enroules le buste vers l’avant contre une résistance',
    equip: 'machine', type: 'iso',
    muscles: ['abdos'], secondary: ['obliques'],
    cues: [
      'Tiens les poignées sans tirer avec les bras ni avec la nuque.',
      'Enroule la colonne en rapprochant les côtes du bassin, souffle en descendant.',
      'Tiens 1 seconde contracté, reviens lentement.',
      'Si la nuque tire, pose la tête sur l’appui ou passe au dead bug.'
    ],
    yt: 'ab crunch machine technique',
    alts: ['deadBug', 'releveGenoux']
  },
  pallofPress: {
    name: 'Pallof press',
    uni: 'cote',
    alias: 'De profil à la poulie à hauteur de poitrine : tu tends les bras devant toi sans tourner',
    equip: 'poulie', type: 'iso',
    muscles: ['obliques', 'abdos'], secondary: [],
    cues: [
      'Debout de profil à la poulie, pieds largeur de hanches, poignée tenue à deux mains contre le sternum.',
      'Ventre serré, tends les bras devant toi sans laisser le câble te faire tourner.',
      'Tiens 2 secondes bras tendus, reviens à la poitrine.',
      'Toutes les reps d’un côté, puis retourne-toi. Affine la taille sans l’épaissir.'
    ],
    yt: 'pallof press technique',
    alts: ['deadBug']
  },
  deadBug: {
    name: 'Dead bug',
    uni: 'cote',
    alias: 'Allongée sur le dos, bras et jambes en l’air, tu tends un bras et la jambe opposée',
    equip: 'pdc', type: 'iso', bw: true,
    muscles: ['abdos'], secondary: ['obliques'],
    cues: [
      'Allongée, bras tendus vers le plafond, genoux pliés à 90° au-dessus des hanches.',
      'Plaque le bas du dos au sol et garde-le collé tout le temps : c’est tout l’exercice.',
      'Tends lentement un bras derrière la tête et la jambe opposée, sans toucher le sol, puis reviens.',
      'Alterne. Compte les reps de chaque côté. Tête posée au sol, nuque relâchée.'
    ],
    yt: 'dead bug exercice abdos',
    alts: ['pallofPress', 'crunchMachine']
  },
  releveGenoux: {
    name: 'Relevés de genoux à la chaise romaine',
    alias: 'Dos contre le dossier, avant-bras sur les appuis, jambes dans le vide',
    equip: 'pdc', type: 'iso', bw: true,
    muscles: ['abdos'], secondary: ['obliques'],
    cues: [
      'Dos bien collé au dossier, épaules basses, loin des oreilles.',
      'Monte les genoux vers la poitrine en enroulant le bassin, pas seulement en pliant les hanches.',
      'Redescends lentement sans balancer.',
      'Si l’épaule gauche gêne en appui, passe au crunch à la machine.'
    ],
    yt: 'captain chair knee raise technique',
    alts: ['crunchMachine', 'deadBug']
  },
  tirageVerticalNeutre: {
    name: 'Tirage vertical prise serrée neutre',
    alias: 'Poulie haute avec la poignée en V (paumes face à face)',
    equip: 'poulie', type: 'compound',
    muscles: ['dorsaux'], secondary: ['biceps', 'dosMilieu'],
    cues: [
      'Cuisses bloquées sous les boudins, buste très légèrement incliné en arrière.',
      'Commence en abaissant les épaules, loin des oreilles, puis tire les coudes vers les hanches.',
      'Amène la poignée vers le haut de la poitrine, sans tirer avec la nuque.',
      'Remonte lentement jusqu’à bras presque tendus, sans hausser les épaules.'
    ],
    yt: 'close grip lat pulldown',
    alts: ['tirageVertical', 'rowingMachine']
  },
  tirageVertical: {
    name: 'Tirage vertical à la poulie haute',
    alias: 'Assise, cuisses bloquées, tu tires une barre vers le bas',
    equip: 'poulie', type: 'compound',
    muscles: ['dorsaux'], secondary: ['biceps', 'dosMilieu'],
    cues: [
      'Prise un peu plus large que les épaules, jamais derrière la nuque.',
      'Épaules basses, poitrine sortie, tire la barre vers le haut de la poitrine.',
      'Pense à amener les coudes vers les poches.',
      'Si l’épaule gauche gêne, reviens à la prise serrée neutre.'
    ],
    yt: 'tirage vertical poulie haute technique',
    alts: ['tirageVerticalNeutre']
  },
  rowingMachine: {
    name: 'Rowing à la machine, poitrine appuyée',
    alias: 'Assise, poitrine contre l’appui, tu tires les poignées vers toi',
    equip: 'machine', type: 'compound',
    muscles: ['dosMilieu', 'dorsaux'], secondary: ['deltPost', 'biceps'],
    cues: [
      'Règle le siège pour que les poignées arrivent à hauteur du bas de la poitrine.',
      'Poitrine collée à l’appui : le bas du dos n’a rien à faire.',
      'Tire les coudes vers l’arrière en serrant les omoplates, épaules basses.',
      'Reviens lentement jusqu’à bras tendus.'
    ],
    yt: 'chest supported row machine technique',
    alts: ['rowingPoulieBasse']
  },
  rowingPoulieBasse: {
    name: 'Rowing à la poulie basse',
    alias: 'Assise face à la poulie, pieds calés, poignée en V',
    equip: 'poulie', type: 'compound',
    muscles: ['dosMilieu', 'dorsaux'], secondary: ['deltPost', 'biceps'],
    cues: [
      'Genoux légèrement fléchis, dos droit, buste vertical : ne te balance pas d’avant en arrière.',
      'Tire la poignée vers le nombril en serrant les omoplates.',
      'Épaules basses, nuque longue.',
      'Reviens lentement, bras tendus, sans arrondir le bas du dos.'
    ],
    yt: 'rowing poulie basse technique',
    alts: ['rowingMachine']
  },
  facePull: {
    name: 'Face pull',
    alias: 'Poulie à hauteur du visage, avec la corde',
    equip: 'poulie', type: 'iso',
    muscles: ['deltPost'], secondary: ['dosMilieu', 'trapezes'],
    cues: [
      'Poulie réglée à hauteur des yeux, corde tenue pouces vers l’arrière.',
      'Tire la corde vers le front en écartant les mains, coudes hauts.',
      'Serre les omoplates 1 seconde : c’est l’exercice de la posture.',
      'Charge légère, mouvement propre. Si l’épaule gauche gêne, baisse un peu la poulie.'
    ],
    yt: 'face pull technique corde',
    alts: ['oiseauPoulie']
  },
  oiseauPoulie: {
    name: 'Oiseau aux poulies',
    alias: 'Au cross cable, poulies à hauteur d’épaules, câbles croisés devant toi',
    equip: 'poulie', type: 'iso',
    muscles: ['deltPost'], secondary: ['dosMilieu'],
    cues: [
      'Prends le câble gauche dans la main droite et inversement, bras tendus devant toi.',
      'Ouvre les bras vers l’arrière à hauteur d’épaules, bras presque tendus.',
      'Épaules basses, ne hausse pas les trapèzes.',
      'Reviens lentement. Charge légère.'
    ],
    yt: 'reverse cable fly rear delt',
    alts: ['facePull']
  },
  devCoucheMachine: {
    name: 'Développé couché à la machine',
    alias: 'La machine réglable, réglée en position « couché / horizontal »',
    equip: 'machine', type: 'compound',
    muscles: ['pecs'], secondary: ['deltAnt', 'triceps'],
    cues: [
      'Règle le siège pour que les poignées arrivent au milieu de la poitrine. Prise neutre si possible.',
      'Dos collé au dossier, omoplates serrées et basses.',
      'Amplitude modérée : reviens jusqu’à ce que les mains soient au niveau de la poitrine, pas plus loin (épaule gauche).',
      'Pousse sans verrouiller les coudes.'
    ],
    yt: 'chest press machine technique',
    alts: []
  },
  elevLatPoulie: {
    name: 'Élévation latérale à la poulie, 1 bras',
    uni: 'bras',
    alias: 'Poulie basse, poignée simple, le câble passe devant toi',
    equip: 'poulie', type: 'iso',
    muscles: ['deltLat'], secondary: [],
    cues: [
      'De profil à la poulie, la main opposée tient le poteau.',
      'Monte le bras sur le côté, légèrement vers l’avant, jusqu’à hauteur d’épaule, pas plus haut.',
      'Charge très légère, épaule basse, aucune douleur.',
      'Commence par le bras droit si l’épaule gauche est sensible, et arrête le gauche au moindre pincement.'
    ],
    yt: 'cable lateral raise one arm',
    alts: ['facePull']
  },
  extensionTricepsCorde: {
    name: 'Extension triceps à la corde',
    alias: 'Poulie haute avec la corde : tu pousses vers le bas',
    equip: 'poulie', type: 'iso',
    muscles: ['triceps'], secondary: [],
    cues: [
      'Coudes collés au corps, ils ne bougent pas.',
      'Pousse la corde vers le bas et écarte les mains en bas, bras tendus.',
      'Remonte lentement jusqu’à ce que les avant-bras soient à l’horizontale.',
      'Épaules basses, buste droit.'
    ],
    yt: 'triceps pushdown corde technique',
    alts: ['extensionTricepsMachine']
  },
  extensionTricepsMachine: {
    name: 'Extension triceps à la machine',
    alias: 'La machine biceps / triceps, en position triceps',
    equip: 'machine', type: 'iso',
    muscles: ['triceps'], secondary: [],
    cues: [
      'Coudes posés sur le coussin, alignés avec l’axe de la machine.',
      'Tends les bras complètement, serre 1 seconde.',
      'Reviens lentement.',
      'Dos contre le dossier.'
    ],
    yt: 'machine triceps extension',
    alts: ['extensionTricepsCorde']
  },
  curlMachine: {
    name: 'Curl biceps à la machine',
    alias: 'La machine biceps / triceps, en position biceps',
    equip: 'machine', type: 'iso',
    muscles: ['biceps'], secondary: [],
    cues: [
      'Aisselles calées en haut du pupitre, coudes alignés avec l’axe.',
      'Monte en pliant les bras, serre 1 seconde.',
      'Redescends lentement jusqu’à bras presque tendus.',
      'Ne décolle pas les fesses du siège.'
    ],
    yt: 'machine preacher curl',
    alts: ['curlPoulie']
  },
  curlPoulie: {
    name: 'Curl à la poulie basse',
    alias: 'Poulie basse, barre droite ou barre EZ courte',
    equip: 'poulie', type: 'iso',
    muscles: ['biceps'], secondary: [],
    cues: [
      'Debout face à la poulie, coudes collés au corps.',
      'Monte la barre en pliant les bras, sans balancer le buste.',
      'Serre 1 seconde en haut.',
      'Redescends lentement.'
    ],
    yt: 'cable curl technique',
    alts: ['curlMachine']
  }
};

export const SESSIONS = [
  {
    id: 'A',
    name: 'Fessiers · Arrière des cuisses',
    items: [
      { ex: 'hipThrustMachine', sets: 4, reps: [8, 12], prio: 1 },
      { ex: 'legCurlAllonge', sets: 3, reps: [10, 12], prio: 1 },
      { ex: 'abducteurs', sets: 3, reps: [15, 20], prio: 1 },
      { ex: 'fenteBulgare', sets: 3, reps: [8, 12], prio: 2 },
      { ex: 'kickbackPoulie', sets: 2, reps: [12, 15], prio: 3 },
      { ex: 'crunchMachine', sets: 3, reps: [12, 15], prio: 2 }
    ]
  },
  {
    id: 'B',
    name: 'Dos · Posture · Épaules · Bras',
    items: [
      { ex: 'tirageVerticalNeutre', sets: 3, reps: [10, 12], prio: 1 },
      { ex: 'rowingMachine', sets: 3, reps: [10, 12], prio: 1 },
      { ex: 'facePull', sets: 3, reps: [15, 20], prio: 1 },
      { ex: 'devCoucheMachine', sets: 3, reps: [10, 12], prio: 2 },
      { ex: 'pallofPress', sets: 3, reps: [10, 12], prio: 2 },
      { ex: 'elevLatPoulie', sets: 2, reps: [12, 15], prio: 3 },
      { ex: 'extensionTricepsCorde', sets: 2, reps: [12, 15], prio: 3 },
      { ex: 'curlMachine', sets: 2, reps: [12, 15], prio: 3 }
    ]
  },
  {
    id: 'C',
    name: 'Avant des cuisses · Fessiers',
    items: [
      { ex: 'presseCuisses', sets: 4, reps: [10, 12], prio: 1 },
      { ex: 'legExtension', sets: 3, reps: [12, 15], prio: 1 },
      { ex: 'kickbackMachine', sets: 3, reps: [12, 15], prio: 2 },
      { ex: 'abducteurs', sets: 3, reps: [15, 20], prio: 2 },
      { ex: 'deadBug', sets: 3, reps: [8, 10], prio: 2 },
      { ex: 'adducteurs', sets: 2, reps: [12, 15], prio: 3 },
      { ex: 'mollets', sets: 3, reps: [12, 15], prio: 4 }
    ]
  },
  {
    id: 'D',
    name: 'Fessiers · Dos · Ventre',
    items: [
      { ex: 'hipThrustSmith', sets: 3, reps: [8, 12], prio: 1 },
      { ex: 'legCurlAssis', sets: 3, reps: [10, 12], prio: 1 },
      { ex: 'presseUnilaterale', sets: 3, reps: [10, 12], prio: 2 },
      { ex: 'rowingPoulieBasse', sets: 3, reps: [10, 12], prio: 2 },
      { ex: 'releveGenoux', sets: 3, reps: [10, 15], prio: 2 },
      { ex: 'oiseauPoulie', sets: 2, reps: [15, 20], prio: 3 }
    ]
  }
];

export const DEFAULT_SETTINGS = {
  phase: 'maintien',
  sound: true,
  approach: false,
  warmupCardio: 5,
  cardioType: 'elliptique',
  lastTime: 60,
  increments: { haltere: 1, barre: 2.5, smith: 2.5, machine: 5, poulie: 2.5, pdc: 2.5 },
  maxDumbbell: 50,
  known: {}
};

export const PHASES = {
  masse: { label: 'Prise de masse', short: 'Masse', rir: 1, setDelta: 0, desc: 'Je mange un peu plus que je ne dépense. Volume complet, on pousse les charges.' },
  maintien: { label: 'Maintien', short: 'Maintien', rir: 1, setDelta: -0.5, desc: 'Je mange autant que je dépense. Volume complet sur l’essentiel, un peu moins d’isolation secondaire. On se sculpte en douceur.' },
  seche: { label: 'Sèche', short: 'Sèche', rir: 2, setDelta: -1, desc: 'Je mange un peu moins. Moins de volume, charges maintenues pour garder le muscle.' }
};
