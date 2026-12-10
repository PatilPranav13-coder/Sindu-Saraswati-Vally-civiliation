'use strict';

const VATS_TEXT={
  author:'Madho Sarup Vats',
  year:1940,
  title:'Excavations at Harappa, Volume I. Text',
  url:'https://archive.org/details/in.ernet.dli.2015.210462'
};
const VATS_PLATES={
  author:'Madho Sarup Vats',
  year:1940,
  title:'Excavations at Harappa, Volume II. Plans and plates',
  url:'https://archive.org/details/excavationsatharappamadhosarupvatsvol2_685_n/page/n41/mode/1up'
};
const MACKAY_HOUSES_SOURCE={
  author:'Ernest J. H. Mackay',
  year:1943,
  title:'Chanhu-daro Excavations 1935–36',
  url:'https://archive.org/details/in.ernet.dli.2015.105167'
};

const EARLY_EXCAVATION_HOUSES=[
  {
    id:'harappa-quarters-1',title:'Workmen’s Quarters, House 1',site:'Harappa',
    planNote:'Schematic interpretation of Mound F, Trench IV, Stratum IV. The northern room, court, southeast room, and screened entrance follow the report. Doors and missing wall runs are simplified. “Workmen’s Quarters” is the excavation label.',
    sources:[
      {id:'vats-text',locator:'Volume I, pp. 61–63, description of the quarter and House 1'},
      {id:'vats-plates',locator:'Volume II, Plates XIV and XV a, quarter plans and comparative reconstruction'}
    ],
    walls:[[0,0,.38,14],[0,0,7,.35],[6.65,0,.35,3.9],[6.65,4.8,.35,9.2],
      [0,4.5,2.5,.28],[3.75,4.5,3.05,.28],[4.4,10.1,2.3,.29],[4.4,10.1,.31,3.85],
      [4.4,13.65,2.6,.35],[0,11.8,2.25,2.2],[2.2,11.3,2,.3,-23]],
    rooms:[
      {id:'court',label:'Courtyard',bounds:[.4,4.8,6.2,5.25],outside:true,
        evidence:'Vats recorded pavement remnants and a slit through the east wall that was narrowed in a later phase.',
        use:'An open circulation space with provision for surface drainage. The report does not assign a single activity to the court.',
        locator:'Vats 1940, Volume I, pp. 62–63',
        objects:[{kind:'chute',x:6.21,y:7.55,scale:.65,label:'Drainage slit represented as an open channel'}]},
      {id:'north',label:'Northern room',bounds:[.4,.4,6.2,4.07],
        evidence:'The excavator measured the rear room and described fragmentary wall foundations. Its original entry could not be located.',
        use:'An enclosed domestic space. The report does not establish a specialized function.',
        locator:'Vats 1940, Volume I, p. 63',objects:[]},
      {id:'entry',label:'Entrance passage',bounds:[2.37,10.36,1.98,3.2],
        evidence:'The entry from Lane III was a slanting passage screened by the southeast room and a filled corner.',
        use:'An indirect entrance limited the view into the court from the lane.',
        locator:'Vats 1940, Volume I, p. 63',objects:[]},
      {id:'small',label:'Southeast room',bounds:[4.76,10.42,1.85,3.18],
        evidence:'The room was quadrilateral and had its own small doorway from Lane IV.',
        use:'The separate opening establishes access, while the room’s activity remains unknown.',
        locator:'Vats 1940, Volume I, p. 63',objects:[]}
    ]
  },
  {
    id:'harappa-quarters-2',title:'Workmen’s Quarters, House 2',site:'Harappa',
    planNote:'Roofless schematic of the house identified in Plate XV a. The model simplifies the excavation’s oblique entrance and divided front spaces. The displayed jewellery group is a reconstruction of a documented find, with an illustrative placement.',
    sources:[
      {id:'vats-text',locator:'Volume I, pp. 62–65, find 8060 from the courtyard of House 2'},
      {id:'vats-plates',locator:'Volume II, Plate XV a, House 2 and House 4; Plate CXXXVII, recorded jewellery assemblage'}
    ],
    walls:[[0,0,6.9,.36],[0,0,.34,13.1],[6.57,0,.33,9.1],[6.57,10.45,.33,2.65],
      [0,4.1,4.31,.28],[5.42,4.1,1.25,.28],[4.2,10.1,2.48,.3],[4.2,10.1,.29,3],
      [4.2,12.83,2.7,.27],[0,11,1.8,2.1],[1.85,10.65,2,.3,-20]],
    rooms:[
      {id:'court',label:'Courtyard (3)',bounds:[.4,4.4,6.13,5.65],outside:true,
        evidence:'A group of jewellery catalogued as find 8060 was found in the courtyard. Vats gives the recorded depth and discusses how the arrangement in the published plate was reconstructed.',
        use:'This is an open courtyard with a recorded deposit of ornaments. The deposit gives no secure evidence of jewellery manufacture or routine activity.',
        locator:'Vats 1940, Volume I, pp. 63–65; Volume II, Plate CXXXVII',
        objects:[{kind:'jewellery',x:2.7,y:7.18,scale:1.18,label:'Simplified beads and ornament shapes for find 8060',illustrative:true}]},
      {id:'rear',label:'Rear room (4)',bounds:[.4,.4,6.13,3.66],
        evidence:'The excavator’s published isometric labels this enclosed room behind the courtyard.',
        use:'A room reached through the court. No specific activity is assigned here.',
        locator:'Vats 1940, Volume II, Plate XV a',source:'vats-plates',objects:[]},
      {id:'entry',label:'Screened entrance',bounds:[1.95,10.41,2.16,2.68],
        evidence:'Plate XV a shows the slanting passage at the front and the front spaces on either side.',
        use:'Circulation and screening from the lane.',
        locator:'Vats 1940, Volume I, pp. 62–63; Volume II, Plate XV a',objects:[]}
    ]
  },
  {
    id:'harappa-trench-vi-house-1',title:'Trench VI, House 1',site:'Harappa',
    planNote:'Partial schematic of the better-preserved side of Mound F, Trench VI House 1. It follows the terrace, court and selected room relationships in the excavator’s plan and oblique drawing. Unclear western extensions are omitted.',
    sources:[
      {id:'vats-text',locator:'Volume I, pp. 131–132, Trench VI House 1 and the terrace well'},
      {id:'vats-plates',locator:'Volume II, Plates XV b and XXVI, oblique drawing and excavation plan'}
    ],
    walls:[[0,7.3,16.1,.35],[.4,0,7.4,.35],[0,0,.35,3.6],[.4,3.4,2.5,.25],
      [3.8,3.4,3.93,.25],[7.5,3.55,.25,3.75],[10.4,3.3,.27,4.03],[10.4,3.3,5.7,.27],
      [13.5,3.55,.29,2.12],[13.5,6.35,.29,1.05],[15.81,3.3,.29,4.3]],
    rooms:[
      {id:'well',label:'Well terrace',bounds:[.45,3.7,6.9,3.57],outside:true,
        evidence:'The excavator reports a circular well about 2 ft 6 in. across on the open plinth of the house.',
        use:'Water supply for the household. Vats suggests the exposed position may also have allowed access by neighbors.',
        locator:'Vats 1940, Volume I, pp. 131–132; Volume II, Plate XV b',
        objects:[{kind:'well',x:2.06,y:5.5,scale:.83,label:'Well on the terrace'}]},
      {id:'room11',label:'Room 11',bounds:[.4,.4,7.04,2.93],
        evidence:'The report locates this room opening onto the terrace by the well.',
        use:'Vats suggested a guest room on the basis of its access. This remains a hypothesis.',
        locator:'Vats 1940, Volume I, p. 131; Volume II, Plate XV b',objects:[]},
      {id:'court8',label:'Court 8',bounds:[7.9,.72,7.65,2.45],outside:true,
        evidence:'The report identifies a large open court and describes access between it, the gallery, and Room 3.',
        use:'Open space and circulation between interior areas.',
        locator:'Vats 1940, Volume I, p. 131; Volume II, Plate XV b',objects:[]},
      {id:'room3',label:'Room 3',bounds:[10.72,3.61,2.72,3.61],
        evidence:'Vats records door connections to Room 2, the court, and the narrow Room 4.',
        use:'The relationships show circulation through the inner rooms. The excavator’s suggested assignments by gender are unverified.',
        locator:'Vats 1940, Volume I, p. 131; Volume II, Plates XV b and XXVI',objects:[]}
    ]
  },
  {
    id:'chanhu-room-95',title:'Mound II house, Room 95 and court',site:'Chanhu-daro',
    planNote:'A rectified schematic of the reported Room 95 annex and connected space 82 on Mound II. It includes the street edge where the outfall was found. The room boundaries and later wall changes are simplified.',
    sources:[{id:'mackay-chanhu',locator:'Chapter IV, p. 47 and Plate IV; photographs in Plates XVIII f and XX f'}],
    walls:[[0,0,4.65,.31],[0,0,.3,3.85],[0,3.55,1.4,.3],[2.52,3.55,2.13,.3],
      [4.35,0,.3,1.29],[4.35,1.58,.3,2.27],[0,3.85,.3,2.4],[4.35,3.85,.3,2.4]],
    rooms:[
      {id:'95',label:'95 · Paved washing area',bounds:[.35,.35,3.95,3.15],
        evidence:'A brick-skirted pavement against the street wall drained through an opening into a short channel and the street drain.',
        use:'Mackay interpreted the pavement as an ablution place or privy. The outlet is direct evidence of wastewater disposal.',
        locator:'Mackay 1943, p. 47; Plate XX f',
        objects:[{kind:'paved-platform',x:3.55,y:1.48,scale:1.08,label:'Brick-paved washing or sanitation surface'},
          {kind:'chute',x:4.28,y:1.44,scale:.68,label:'Outfall through the street wall'}]},
      {id:'82',label:'82 · Court or blind alley',bounds:[.35,3.9,3.95,2.3],outside:true,
        evidence:'Mackay notes an incompletely enclosed brick bin and a seal from this space. A doorway connects it with Room 95.',
        use:'The room description allows either a court or a blind alley. Fodder storage was the excavator’s suggestion for the bin.',
        locator:'Mackay 1943, p. 47; Plate IV',
        objects:[{kind:'bin',x:3.42,y:5.35,scale:1.01,label:'Incomplete brick enclosure'}]},
      {id:'street',label:'Street drain',bounds:[4.67,.35,1.5,5.85],outside:true,
        evidence:'The small outfall through the wall ran to the nearby street drain.',
        use:'The street drain carried wastewater away from the house.',
        locator:'Mackay 1943, p. 47; Plates XVIII f and XX f',
        objects:[{kind:'drain',x:5.26,y:1.44,scale:.8,label:'Covered channel represented with its top removed'}]}
    ]
  },
  {
    id:'chanhu-mound-i-12k',title:'Mound I, house in Square 12/K',site:'Chanhu-daro',
    planNote:'Rectified fragments of the house from Plate II. Rooms 27 and 44 are included with the connected inner spaces. Damaged wall runs and door jambs are simplified.',
    sources:[{id:'mackay-chanhu',locator:'Chapter V, pp. 59–61, Plate II plan and Plate XXII views'}],
    walls:[[0,.2,.3,7.8],[.25,.2,3.5,.28],[3.78,.2,.29,1.5],[3.78,2.7,.29,1.55],
      [4.13,.2,4.55,.32],[8.4,.35,.28,2.6],[4.06,4.2,2.94,.29],[7.1,4.2,1.56,.29],
      [.3,4.2,1.39,.29],[2.76,4.2,1.08,.29],[.3,6,1.02,.29],[2.28,6,1.55,.29],
      [3.78,4.5,.29,3.5],[.3,7.7,1.02,.3],[2.38,7.7,1.49,.3]],
    rooms:[
      {id:'27',label:'27 · Street entrance',bounds:[.35,6.31,3.39,1.37],
        evidence:'The recorded south door led from the street into Room 27. Its eastern wall was especially well preserved.',
        use:'Access from the street. Further activity in the room is unverified.',
        locator:'Mackay 1943, pp. 59–60; Plate II',objects:[]},
      {id:'44',label:'44 · Inner passage room',bounds:[.35,4.53,3.39,1.42],
        evidence:'An unbonded partition divided Rooms 27 and 44, and Room 44 had a northern doorway with a surviving sill.',
        use:'The openings show a route deeper into the house. The excavator does not assign a specialized function.',
        locator:'Mackay 1943, pp. 59–60; Plate II',objects:[]},
      {id:'15',label:'15/29 · Room with masonry block',bounds:[.35,.52,3.39,3.63],
        evidence:'The excavator records a nearly solid masonry block in the northwest corner of Room 15 and a doorway to Room 20.',
        use:'Mackay proposes the block supported a heavy roof beam. The model shows the block and leaves the roof open.',
        locator:'Mackay 1943, p. 60; Plate II',
        objects:[{kind:'platform',x:1.02,y:1.17,scale:.86,label:'Masonry block in the room corner'}]},
      {id:'20',label:'20/30/60 · Large chamber',bounds:[4.15,.55,4.22,3.6],
        evidence:'The chamber was badly denuded. Mackay describes uncertain partition traces and paving fragments at locus 60.',
        use:'Its arrangement is partly recoverable. The function and original division are uncertain.',
        locator:'Mackay 1943, p. 60; Plates II and XXII f',objects:[]}
    ]
  }
];
