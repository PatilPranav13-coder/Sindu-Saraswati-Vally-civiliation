'use strict';

const FARMANA_SOURCE={
  author:'Vasant Shinde, Toshiki Osada, Akinori Uesugi and Manmohan Kumar',
  year:2008,
  title:'A Report on Excavations at Farmana 2007–08',
  url:'https://www.academia.edu/695516/A_Report_on_Excavations_at_Farmana_2007_08'
};

// Local plan axes run east and south. Wall heights and rendered fixture sizes are schematic.
function farmanaRoomWalls(x,y,w,d,{open=[]}={}) {
  const thickness=.24;
  return [
    ['north',[x,y-thickness,w,thickness]],['south',[x,y+d,w,thickness]],
    ['west',[x-thickness,y,thickness,d]],['east',[x+w,y,thickness,d]]
  ].filter(([side])=>!open.includes(side)).map(([,wall])=>wall);
}

const FARMANA_HOUSES=[
  {
    id:'farmana-complex-2',title:'Farmana Complex 2: dwelling and washing area',site:'Farmana, Haryana',
    planNote:'Measured interiors and reported relative positions in the northern core of Complex 2. Platform 2 is a later addition beside Rooms 2A–2B. The partial southern rooms and platform phases are outside this view.',
    sources:[{id:'farmana-report',locator:'Chapter VI, pp. 24–29, Figs. 19–22'}],
    walls:[...farmanaRoomWalls(1,.8,2.8,3.05),
      ...farmanaRoomWalls(1,4.35,2.8,1.2)],
    rooms:[
      {id:'2a',label:'2A · Possible dwelling',bounds:[1,.8,2.8,3.05],
        evidence:'The excavators describe a roughly square room with a well-made floor. The room description gives no fixed hearth or in-place furniture.',
        use:'The excavators suggest domestic living. The bowl is an illustrative movable object.',
        locator:'pp. 25–26, Fig. 21',
        objects:[{kind:'bowl',x:2.08,y:2.22,scale:.66,label:'Example domestic bowl',illustrative:true}]},
      {id:'2b',label:'2B · Possible washing room',bounds:[1,4.35,2.8,1.2],
        evidence:'Wedge-shaped fired bricks paved the eastern part. The excavators describe a clay coating, a small platform and a brick bench about 1.05 × 0.27 m.',
        use:'The excavators interpret the treated surfaces as a possible bathroom. The clay treatment and paving are stronger evidence than an assumed water vessel.',
        locator:'p. 26, Fig. 21',
        objects:[{kind:'paved-platform',x:3.19,y:4.97,scale:.86,label:'Fired-brick paved washing area'},
          {kind:'paved-platform',x:1.94,y:4.60,scale:.875,depth:.36,label:'Low brick bench'},
          {kind:'jar',x:2.48,y:5.17,scale:.53,label:'Example water vessel',illustrative:true}]},
      {id:'p2',label:'Platform 2 · Possible court',bounds:[4.08,.87,2.55,5.32],outside:true,
        evidence:'The rectangular brick platform was built against the eastern side and contained two circular postholes.',
        use:'The report suggests a front courtyard. The postholes alone establish neither a roof nor its shape.',
        locator:'p. 27, Figs. 19 and 21',
        objects:[{kind:'pit',x:4.72,y:3.0,scale:.32,label:'Northern posthole'},
          {kind:'pit',x:4.92,y:4.8,scale:.36,label:'Southern posthole'}]}
    ]
  },
  {
    id:'farmana-household-1',title:'Farmana Household 1: hearth and storage',site:'Farmana, Haryana',
    planNote:'Measured interiors and textual positions for 3D and 3E north of 3I, the report’s proposed Household 1. Wall heights are schematic. The two pots photographed near the hearth represent different phases and are excluded.',
    sources:[{id:'farmana-report',locator:'Chapter VI, pp. 35–36, 40–42, 54; Figs. 19, 30, 34–35'}],
    walls:[...farmanaRoomWalls(4.50,1,1,2.55),...farmanaRoomWalls(1.20,1.20,2.80,2.25),
      ...farmanaRoomWalls(1,4.02,4.50,6)],
    rooms:[
      {id:'3d',label:'3D · Antechamber',bounds:[4.5,1,1,2.55],
        evidence:'This narrow room held a rectangular low brick enclosure measuring about 0.70 × 1.40 m in the northeastern part.',
        use:'The authors suggest storage, possibly for grain or pulses. The enclosure does not establish what it contained.',
        locator:'pp. 35–36, Fig. 30',
        objects:[{kind:'bin',x:5.10,y:2.04,scale:.72,label:'Brick enclosure'}]},
      {id:'3e',label:'3E · Possible store',bounds:[1.20,1.20,2.80,2.25],
        evidence:'An uneven floor and four walls were described. The room description records no fixtures.',
        use:'The excavators suggest a storage room alongside 3D. The jar illustrates the use without assigning a findspot.',
        locator:'p. 36, Fig. 30',
        objects:[{kind:'jar',x:2.45,y:2.20,scale:.70,label:'Example storage jar',illustrative:true}]},
      {id:'3i',label:'3I · Mixed kitchen and living',bounds:[1,4.02,4.50,6],
        evidence:'A three-sided, brick-lined hearth stood inside. The eastern brick platform had two square pits, and a further clay-lined pit lay to its west.',
        use:'The excavators suggest a mixed kitchen and living room. The clay lining suggests possible water storage in the separate pit.',
        locator:'pp. 40–42, Figs. 34–35, p. 54',
        objects:[{kind:'brick-hearth',x:3.50,y:5.52,scale:.78,label:'Three-sided brick-lined hearth'},
          {kind:'platform',x:4.42,y:7.0,scale:1.22,label:'Eastern brick platform'},
          {kind:'pit',x:4.70,y:9.15,scale:.62,label:'Southeastern platform pit'},
          {kind:'pit',x:3.95,y:9.12,scale:.48,label:'Smaller platform pit'},
          {kind:'pit',x:2.72,y:9.42,scale:.65,label:'Possible water-storage pit'}]}
    ]
  },
  {
    id:'farmana-household-2',title:'Farmana Household 2: double hearth and silo',site:'Farmana, Haryana',
    planNote:'A schematic of 3G east of the shared court, with its northwest antechamber and neighbouring 3F. Dimensions and fixture positions follow the detailed room descriptions. The summary appears to print 3G twice, so use the detailed sections for room labels.',
    sources:[{id:'farmana-report',locator:'Chapter VI, pp. 36–39, 54; Figs. 19, 31–32'}],
    walls:[...farmanaRoomWalls(.8,1,7.4,13.6),
      [3.90,1,.24,1.95],[.8,2.95,3.10,.24],
      ...farmanaRoomWalls(8.65,1.22,3.15,1.85),
      [.8,9.73,2.1,.28],[2.9,7.03,.28,2.70]],
    rooms:[
      {id:'3g-ante',label:'3G · Northwest antechamber',bounds:[.8,1,3.10,1.95],
        evidence:'The excavation records a 3.10 × 1.95 m antechamber in the northwestern corner.',
        use:'Its specific use remains unresolved. The published report reads the larger room as a cooking and storage space.',
        locator:'pp. 37–39, Fig. 31',objects:[]},
      {id:'3g',label:'3G · Cooking and storage hall',bounds:[.8,3.19,7.4,11.41],
        evidence:'A low L-shaped partition divided this hall. Two rectangular hearths were recorded along its eastern edge, and the base of a large storage jar lay near the southwestern corner.',
        use:'The authors suggest cooking and storage in the same space. The rendered full jar is an interpretation of the excavated fragment.',
        locator:'pp. 37–39, Figs. 31–32',
        objects:[{kind:'rectangular-hearth',x:3.56,y:7.91,scale:.67,label:'Northern rectangular hearth'},
          {kind:'rectangular-hearth',x:3.56,y:8.87,scale:.67,label:'Southern rectangular hearth'},
          {kind:'jar',x:1.97,y:14.04,scale:.63,label:'Storage jar reconstructed from base',illustrative:true}]},
      {id:'3f',label:'3F · Possible silo room',bounds:[8.65,1.22,3.15,1.85],
        evidence:'The excavators report a circular pit, about 1.70 m across, and a narrow platform along the inside of the south wall.',
        use:'The pit is interpreted as a possible storage silo. Rubble-filled refuse deposits belong to a later use of the pit.',
        locator:'pp. 36–37, Fig. 31',
        objects:[{kind:'pit',x:9.76,y:2.15,scale:.97,label:'Circular pit, interpreted as silo'},
          {kind:'platform',x:10.58,y:2.84,scale:.63,label:'Narrow southern platform'}]}
    ]
  },
  {
    id:'farmana-household-5',title:'Farmana Household 5: court-side dwelling',site:'Farmana, Haryana',
    planNote:'Text-based study of Structure 3K west of court 3J. The west edge is open in this view because much of that wall remained unexcavated. The geometry depicts only a local corner of the much larger court.',
    sources:[{id:'farmana-report',locator:'Chapter VI, pp. 43–44, 55; Figs. 19, 36–37'}],
    walls:[...farmanaRoomWalls(1,1,5.20,9.40,{open:['west','north','east']}),
      [3.6,.76,2.60,.24],[.76,9.75,.24,.65],[6.20,1,.24,3.10],
      [6.20,5.25,.24,5.15],[1.6,5,2.75,.30]],
    rooms:[
      {id:'3k-north',label:'3K north · Hearth zone',bounds:[1,1,5.20,4],
        evidence:'An oval fireplace with burnt surfaces stood near the northeastern corner. Brick paving lay between the fire feature and the wall.',
        use:'The excavators suggest a domestic unit with cooking facilities. The low hearth represents the recorded installation.',
        locator:'pp. 43–44, Figs. 36–37',
        objects:[{kind:'hearth',x:5.74,y:2.05,scale:.72,depth:.65,label:'Oval hearth'},
          {kind:'stairs',x:6.0,y:4.67,scale:.53,label:'Step at entrance to courtyard'}]},
      {id:'3k-south',label:'3K south · Activity zone',bounds:[1,5.30,5.20,5.10],
        evidence:'The report describes a partition trace, a southeastern rectangular brick platform of about 1.40 × 2.25 m, and a small storage pit in Structure 3K.',
        use:'The platform may have been a seating surface. The report interprets the combined cooking and storage evidence as a possible independent dwelling.',
        locator:'pp. 43–44, 55, Fig. 36',
        objects:[{kind:'platform',x:5.21,y:9.04,scale:1.17,label:'Southeastern brick platform'}]},
      {id:'3j-edge',label:'3J · Central courtyard edge',bounds:[6.48,1,3.2,9.4],outside:true,
        evidence:'The wall of 3K shared the edge of the courtyard. The eastern opening in 3K is described as 1.15 m wide with a low step.',
        use:'The excavators suggest movement between 3K and a largely open shared courtyard. This partial view leaves the court clear.',
        locator:'pp. 43–44, 55, Figs. 19 and 36',objects:[]}
    ]
  },
  {
    id:'farmana-household-6',title:'Farmana Household 6: linked cooking rooms',site:'Farmana, Haryana',
    planNote:'The southeast household proposed in the report. 3M lies north of 3N and 3Q, with 3P and 3O on the western side. 3O appears as 30 in some digital transcriptions. The model excludes later refuse pits and a later jar.',
    sources:[{id:'farmana-report',locator:'Chapter VI, pp. 44–49, 55; Figs. 19 and 39–42'}],
    walls:[...farmanaRoomWalls(3.3,1,8.35,3.05),...farmanaRoomWalls(8.65,4.65,3,2.45),
      ...farmanaRoomWalls(3.50,4.65,4.55,2.55),...farmanaRoomWalls(.80,1.3,2.15,2.65),
      ...farmanaRoomWalls(1.40,4.54,1.75,2.70)],
    rooms:[
      {id:'3m',label:'3M · Cooking hall',bounds:[3.3,1,8.35,3.05],
        evidence:'Two cooking features lay along the north wall. The eastern hearth was about 1.00 × 0.55 m. A narrow dish stand and cattle ankle bones were also reported.',
        use:'The excavators interpret 3M as a cooking area. The bones are not evidence for a specific dish or serving arrangement.',
        locator:'pp. 44–47, Figs. 39–40',
        objects:[{kind:'rectangular-hearth',x:9.42,y:1.38,scale:1.04,depth:.67,label:'Eastern rectangular hearth'},
          {kind:'hearth',x:7.88,y:1.38,scale:.49,label:'Disturbed western hearth'},
          {kind:'platform',x:8.68,y:1.45,scale:.45,label:'Brick platform between hearths'}]},
      {id:'3n',label:'3N · Small hearth room',bounds:[8.65,4.65,3,2.45],
        evidence:'A small 0.45 × 0.30 m burnt rectangular fireplace survived by the northwestern wall beside a repaired plaster floor.',
        use:'The hearth indicates a heating or cooking activity. The report groups this room with the household to its north.',
        locator:'pp. 47–48, Fig. 41',
        objects:[{kind:'rectangular-hearth',x:9.18,y:4.95,scale:.47,depth:.80,label:'Small rectangular fireplace'}]},
      {id:'3q',label:'3Q · Possible dwelling',bounds:[3.50,4.65,4.55,2.55],
        evidence:'A southeastern mud-brick platform measured about 1.20 × 1.40 m. Much of the floor was damaged.',
        use:'The excavators suggest dwelling, but the exact room function is uncertain.',
        locator:'pp. 49–50, Fig. 39',
        objects:[{kind:'platform',x:7.30,y:6.37,scale:.88,label:'Southeastern mud-brick platform'}]},
      {id:'3p',label:'3P · Possible storage',bounds:[.8,1.3,2.15,2.65],
        evidence:'A shallow, smooth circular pit about 0.80 m wide sat within the room. The authors report traces of a possible northern storage chamber.',
        use:'The form of the pit and the possible chamber suggest storage. Contents are unresolved.',
        locator:'pp. 48–49, Fig. 42',
        objects:[{kind:'pit',x:2.20,y:3.1,scale:.64,label:'Contemporary shallow pit'},
          {kind:'bin',x:1.89,y:1.66,scale:.75,label:'Possible northern chamber',illustrative:true}]},
      {id:'3o',label:'3O · Possible store',bounds:[1.40,4.54,1.75,2.70],
        evidence:'The excavators describe a small walled room with a smooth floor and no installations.',
        use:'Storage is an interpretation based on the room’s size. The vessel shown is illustrative.',
        locator:'p. 48, Fig. 42',
        objects:[{kind:'jar',x:2.10,y:5.59,scale:.58,label:'Example storage vessel',illustrative:true}]}
    ]
  },
  {
    id:'farmana-household-7',title:'Farmana Household 7: partitioned kitchen',site:'Farmana, Haryana',
    planNote:'A local study of the main 3T room and adjacent 3R–3S. The report proposes a household that also includes 3U–3V, which are outside this view. The 3T interior outline is approximate from measured walls and textual positions.',
    sources:[{id:'farmana-report',locator:'Chapter VI, pp. 49–53, 55; Figs. 19, 42–45'}],
    walls:[...farmanaRoomWalls(1,1,7.6,6.9),[1,5.60,3.8,.24],[4.8,4.10,.24,1.5],
      ...farmanaRoomWalls(9.1,1.60,2.25,2.50),...farmanaRoomWalls(9.1,4.67,2.65,3)],
    rooms:[
      {id:'3t',label:'3T · Kitchen, storage and living',bounds:[1,1,7.60,6.90],
        evidence:'The report records an L-shaped partition, a cylindrical silo north of it, a northeastern fireplace, and a double fireplace along the south wall. Two additional cylindrical pits sit west of the double fireplace.',
        use:'The report interprets the parts of 3T as cooking, storage and possible dwelling in the same household.',
        locator:'pp. 50–53, 55; Figs. 43–45',
        objects:[{kind:'pit',x:2.25,y:3.85,scale:.92,label:'Northern silo'},
          {kind:'hearth',x:8.0,y:2.05,scale:.62,label:'Northeastern hearth'},
          {kind:'platform',x:6.92,y:2.26,scale:.82,label:'Platform near northeastern fireplace'},
          {kind:'jar',x:6.93,y:2.25,scale:.52,label:'Example red-ware vessel based on reported pots',illustrative:true},
          {kind:'hearth',x:5.10,y:7.35,scale:.52,label:'Double fireplace, west chamber'},
          {kind:'hearth',x:5.80,y:7.35,scale:.52,label:'Double fireplace, east chamber'},
          {kind:'pit',x:4.43,y:7.32,scale:.43,label:'Smaller storage pit'},
          {kind:'pit',x:3.29,y:7.23,scale:.79,label:'Larger storage pit'}]},
      {id:'3r',label:'3R · Possible water storage',bounds:[9.1,1.6,2.25,2.5],
        evidence:'A clay-plastered brick enclosure measuring about 1.10 × 0.53 m survived along the south edge.',
        use:'The excavators suggest water storage because the interior was plastered. The fill contents do not establish that interpretation.',
        locator:'pp. 49–50, Fig. 42',
        objects:[{kind:'bin',x:9.76,y:3.75,scale:.67,label:'Clay-plastered storage enclosure'}]},
      {id:'3s',label:'3S · Possible store',bounds:[9.1,4.67,2.65,3],
        evidence:'The small room contained a hard floor. No fittings were described.',
        use:'The excavators suggest storage. The jars illustrate that possibility.',
        locator:'p. 50, Fig. 42',
        objects:[{kind:'jar',x:10.17,y:5.39,scale:.68,label:'Example storage jar',illustrative:true},
          {kind:'jar',x:10.81,y:5.49,scale:.48,label:'Example smaller vessel',illustrative:true}]}
    ]
  },
  {
    id:'farmana-complex-4',title:'Farmana Complex 4: lane-side household',site:'Farmana, Haryana',
    planNote:'The surviving part of Rooms 4F, 4E and 4D, west of Lane 2, with 4E between the two smaller rooms. The southern wall of 4E was unexcavated and is omitted.',
    sources:[{id:'farmana-report',locator:'Chapter VI, pp. 58–61, 63; Figs. 19 and 50'}],
    walls:[...farmanaRoomWalls(1,1,3.35,2.25),...farmanaRoomWalls(4.82,1,5.35,4.3,{open:['south']}),
      ...farmanaRoomWalls(10.64,1,2.3,3.30),[7.27,4,2.9,.24],[7.27,4,.24,.30],
      [8.72,4.90,1.45,.24]],
    rooms:[
      {id:'4f',label:'4F · Possible dwelling',bounds:[1,1,3.35,2.25],
        evidence:'All four walls and a rammed, plastered floor were reported. A hearth outside the southern wall was assigned to another structure.',
        use:'The excavators suggest habitation. The example bowl is illustrative.',
        locator:'pp. 60–61, Fig. 50',
        objects:[{kind:'bowl',x:2.62,y:2.03,scale:.68,label:'Example domestic bowl',illustrative:true}]},
      {id:'4e',label:'4E · Possible kitchen and dwelling',bounds:[4.82,1,5.35,4.3],
        evidence:'A northeastern brick platform fragment, two thin partitions, and burnt patches were recorded. Much of the floor was disturbed.',
        use:'The excavators suggest a hearth between the small partitions. Its drawn shape is illustrative.',
        locator:'pp. 59–60, Fig. 50',
        objects:[{kind:'platform',x:9.60,y:1.49,scale:.62,label:'Northeastern platform fragment'},
          {kind:'hearth',x:9.25,y:4.53,scale:.57,label:'Possible hearth based on burnt patches',illustrative:true}]},
      {id:'4d',label:'4D · Possible dwelling',bounds:[10.64,1,2.3,3.30],
        evidence:'A well-made plastered floor was reported. A circular pit cut into it was later.',
        use:'The excavators suggest habitation. The vessel shown illustrates ordinary room use rather than giving the later pit a domestic function.',
        locator:'pp. 58–59',
        objects:[{kind:'bowl',x:11.9,y:2.6,scale:.57,label:'Example domestic bowl',illustrative:true}]}
    ]
  }
];
