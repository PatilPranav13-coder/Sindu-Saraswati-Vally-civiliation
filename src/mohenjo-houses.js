'use strict';

// Ground-floor relationships redrawn from Marshall's area plans.
// Model dimensions are rectified schematic coordinates, not surveyed measurements.
const MOHENJO_SOURCE={
  author:'John Marshall (ed.)',year:1931,
  title:'Mohenjo-daro and the Indus Civilization, vol. I',
  url:'https://archive.org/details/in.ernet.dli.2015.722'
};
const MOHENJO_PLATES={
  author:'John Marshall (ed.)',year:1931,
  title:'Mohenjo-daro and the Indus Civilization, vol. III, plates',
  url:'https://archive.org/details/in.gov.ignca.48270'
};

const MOHENJO_HOUSES=[
  {
    id:'mohenjo-vs-a-1-ii',title:'VS Area, Block 1 · House II',site:'Mohenjo-daro',
    planNote:'Selected rooms from the proposed later subdivision in VS Area, Section A. The editor cautioned that the division into four houses is uncertain. The central door connections and street-side entrance are simplified from the plan.',
    sources:[{id:'marshall-report',locator:'Vol. I, p. 216'},{id:'marshall-plates',locator:'Vol. III, pl. LIII (area plan), pl. LIV(a) (Room 23)'}],
    walls:[[0,0,15,.4],[0,0,.4,12],[0,11.6,15,.4],[14.6,0,.4,5.2],[14.6,6.8,.4,5.2],
      [0,4.5,7.5,.35],[9,4.5,6,.35],[4.3,4.75,.35,2.2],[0,7,4.4,.35],[4.65,8.3,1.8,.35],
      [7.8,8.3,5,.35],[14,8.3,.8,.35],[4.3,9,.35,2.7],[8.5,8.6,.35,3.1]],
    rooms:[
      {id:'r2',label:'Room 2 · paved washing area',bounds:[.45,.45,14,3.95],
        evidence:'Brick paving, a paved corner, and a covered drain to the cesspit in front of Room 1.',
        use:'The excavator suggested bathing or cleaning utensils. The two activities cannot be separated from the paving and drain alone.',locator:'p. 216',
        objects:[{kind:'platform',x:11.7,y:3.25,scale:1.2,label:'Paved washing surface, schematic placement',illustrative:true},{kind:'drain',x:12.75,y:3.6,label:'Covered drain, simplified',illustrative:true}]},
      {id:'r22',label:'Room 22 · paved side room',bounds:[.45,4.95,3.8,1.95],
        evidence:'Flat brick paving, a fragmentary terracotta figure and steatite seal VS 3359.',
        use:'The paving and small finds identify an occupied room, but give no secure primary purpose.',locator:'p. 216',
        objects:[]},
      {id:'r23',label:'Room 23 · entrance and storage features',bounds:[4.75,4.95,9.75,3.2],
        evidence:'The paved entrance room had five conical brick-lined floor pits. Painted potsherds and a chert knife were also found here.',
        use:'The report text proposed that the pits supported pointed storage vessels. Its photo caption calls them dyeing troughs, so the jars show one interpretation.',locator:'p. 216, pl. LIV(a)',
        objects:[{kind:'jar',x:8.2,y:6,scale:.76,label:'Pointed storage jar, illustrative socket use',illustrative:true},{kind:'jar',x:9.5,y:6.8,scale:.66,label:'Second illustrative storage jar',illustrative:true}]},
      {id:'r21',label:'Room 21 · possible kitchen',bounds:[.45,8.85,3.75,2.65],
        evidence:'Ashes and charcoal were reported in the narrow chamber behind the staircase. The finds included pottery jar VS 3541.',
        use:'A cooking area is plausible. The hearth illustrates the hypothesis without asserting a fixed hearth was excavated.',locator:'p. 216',
        objects:[{kind:'hearth',x:1.5,y:10.3,scale:.65,label:'Illustrative hearth',illustrative:true},{kind:'jar',x:2.8,y:10.4,scale:.56,label:'Schematic pointed jar based on VS 3541',illustrative:true}]},
      {id:'r25',label:'Room 25 · stair room',bounds:[4.8,8.75,3.55,2.75],
        evidence:'Five treads of the staircase survived in the south room.',
        use:'The staircase provided access above the ground floor. The upper rooms are not reconstructed.',locator:'p. 216',
        objects:[{kind:'stairs',x:6.5,y:10.3,scale:.9,label:'Surviving stair flight, schematic position',illustrative:true}]}
    ]
  },
  {
    id:'mohenjo-vs-a-1-iii',title:'VS Area, Block 1 · House III',site:'Mohenjo-daro',
    planNote:'Two connected paved rooms west of First Street. The eastern entrance room and the smaller room behind it follow the plan relationship; the subdivision proposed by the excavator remains uncertain.',
    sources:[{id:'marshall-report',locator:'Vol. I, p. 216'},{id:'marshall-plates',locator:'Vol. III, pl. LIII'}],
    walls:[[0,0,11,.35],[0,0,.35,4.7],[0,4.35,11,.35],[10.65,0,.35,1.55],[10.65,2.75,.35,1.95],
      [3.8,.35,.3,1.4],[3.8,3,.3,1.35]],
    rooms:[
      {id:'r1',label:'Room 1 · entrance and wastewater chute',bounds:[4.2,.45,6.3,3.8],
        evidence:'Paving, an east-wall chute draining to a covered cesspit under the doorstep, and small finds including a broken ivory die and chert knives.',
        use:'The chute establishes a wastewater connection. The portable finds leave the room’s broader function uncertain.',locator:'p. 216',
        objects:[{kind:'drain',x:9.9,y:2.18,scale:.65,label:'Chute and outlet, simplified',illustrative:true}]},
      {id:'r4',label:'Room 4 · jars and stone weight',bounds:[.45,.45,3.2,3.8],
        evidence:'Paving, pottery jars and lids, a cubical stone weight (VS 3287), red ochre and a seal.',
        use:'The finds provide evidence for household equipment. They do not establish a dedicated weighing or storeroom function.',locator:'p. 216',
        objects:[{kind:'jar',x:1.25,y:2.7,scale:.64,label:'Pottery container, form and placement illustrative',illustrative:true},{kind:'weight',x:2.43,y:2.2,scale:.62,label:'Cubical weight based on VS 3287',illustrative:true}]}
    ]
  },
  {
    id:'mohenjo-vs-a-2-viii',title:'VS Area, Block 2 · House VIII',site:'Mohenjo-daro',
    planNote:'Selected spaces from the narrow north–south building beside First Street. Later additions complicate the excavated plan, and no original east entrances survived. The model omits unassigned partitions and does not infer doors in the street wall.',
    sources:[{id:'marshall-report',locator:'Vol. I, p. 218'},{id:'marshall-plates',locator:'Vol. III, pl. LIII (plan), pl. LVI(a) (House VIII)'}],
    visualReferences:[{url:MOHENJO_PLATES.url,title:'House VIII excavation photograph, Plate LVI(a)',note:'The report and photograph document the brick-lined well and surrounding paving.'}],
    walls:[[0,0,9.7,.36],[0,0,.36,32],[9.34,0,.36,32],[0,31.64,9.7,.36],
      [0,7,3.75,.34],[4.8,7,4.6,.34],[3.4,7.3,.34,4.5],[0,11.85,3.4,.34],
      [4,14,.35,3.6],[4,14,2.7,.34],[7.9,14,1.5,.34],[0,20.4,4.7,.34],[6.1,20.4,3.3,.34],
      [1.35,26.4,5.5,.32],[8.1,26.4,1.4,.32]],
    rooms:[
      {id:'r15',label:'Room 15 · probable courtyard',bounds:[3.9,.48,5.3,6.32],
        evidence:'A fragmentary seal and a conical slate weight with a lifting hole (VS 1899) came from the space.',
        use:'The report interpreted it as a likely courtyard. The weight is a find from the space, rather than proof of a trade counter.',locator:'p. 218',
        objects:[{kind:'weight',x:6.9,y:4.4,scale:.7,label:'Representative weight marking the VS 1899 find',illustrative:true}]},
      {id:'r14',label:'Room 14 · ash-covered floor',bounds:[.45,7.5,2.8,4.18],
        evidence:'The narrow room was reported to have ash covering its floor.',
        use:'Ash is evidence of burning or removed hearth waste. A kitchen or other permanent activity is unconfirmed.',locator:'p. 218',
        objects:[]},
      {id:'r6',label:'Room 6 · well beside First Street',bounds:[4.5,14.5,4.7,5.8],
        evidence:'A round well lined with wedge-shaped bricks stood within brick paving. A drain carried waste into a brick-lined tank outside.',
        use:'Water supply within the building and removal of excess water are supported by the installations.',locator:'p. 218, pl. LVI(a)',
        objects:[{kind:'well',x:7.43,y:16.5,scale:1.24,label:'Wedge-brick well, schematic form'},{kind:'drain',x:8.66,y:17.9,scale:.66,label:'Outlet connection represented schematically',illustrative:true}]},
      {id:'r1',label:'Room 1 · grinding and tool finds',bounds:[.45,26.85,8.72,4.53],
        evidence:'Finds include a grindstone (VS 3347), copper chisel (VS 3388), copper pin or awl and seals.',
        use:'Grinding and hand tools suggest several possible activities. A workshop or kitchen is not securely identified.',locator:'p. 218',
        objects:[{kind:'mortar',x:3,y:29.1,scale:.95,label:'Representative grinding implement based on VS 3347',illustrative:true}]}
    ]
  },
  {
    id:'mohenjo-vs-a-2-xiii',title:'VS Area, Block 2 · House XIII',site:'Mohenjo-daro',
    planNote:'Three entrances faced First Street. The model uses the room numbers on Plates VI and LIII. The caption to Plate LV(c) gives a different number for the window beside Court 57. Wall heights and the top of the window are schematic.',
    sources:[{id:'marshall-report',locator:'Vol. I, pp. 20–22 and 218–219, pl. VI (oblique view)'},{id:'marshall-plates',locator:'Vol. III, p. viii, pls. LIII, LV(a, c), LVI(c)'}],
    visualReferences:[
      {url:MOHENJO_SOURCE.url+'/page/n54/mode/1up',title:'House XIII description, p. 20',note:'The text places the large window between Court 57 and paved Room 59.'},
      {url:MOHENJO_SOURCE.url+'/page/n55/mode/1up',title:'House XIII, Plate VI',note:'The projection looks from First Street into the three courts.'},
      {url:'https://ignca.gov.in/Asi_data/48270.pdf#page=84',title:'VS Area plan, Plate LIII',note:'Room 59 lies west of Court 57. Room 58 adjoins Vestibule 68 near the street.'},
      {url:'https://ignca.gov.in/Asi_data/48270.pdf#page=11',title:'Photograph index, p. viii',note:'The entry for Plate LV(c) names Room 58.'},
      {id:'plate-lv-c',url:'https://ignca.gov.in/Asi_data/48270.pdf#page=88',title:'Court 57 photograph, Plate LV(c)',note:'At lower right, compare the raised window sill with the full-height opening beside it. The caption also names Room 58.'}
    ],
    walls:[[0,0,22,.43],[0,0,.43,27],[0,26.57,22,.43],[21.57,0,.43,5.5],[21.57,6.8,.43,7.7],[21.57,16,.43,7.6],[21.57,25,.43,2],
      [0,10,5.7,.4],[7.1,10,2.6,.4],[9.7,0,.4,11.4],[9.7,12.7,.4,3.9],[9.7,18,.4,2.38],
      [10,5.3,4,.38],[15.2,5.3,6.5,.38],[10,11.55,6.5,.38],[18,11.55,4,.38],
      [9.8,19.5,6,.38],[17.3,19.5,4.3,.38],[0,20,4.2,.38],[5.3,20,4.4,.38],[4.7,20.38,.38,6.19],
      // Vestibule 68 and the oblique street-side wall of Room 58.
      [17.3,11.55,.38,2.95],[17.3,16,.38,3.5],[19.1,16.1,2.5,.34],[19.97,16.31,.35,3.35,17],
      // The passage south of Room 59 remains open to Court 57.
      [5.08,24.46,2.24,.34],[8.5,24.46,1.2,.34],[19.75,23.28,1.82,.32]],
    detail:{room:'r57',reference:'plate-lv-c',label:'Inspect the Court 57 window',center:[11.7,23.32,.75],width:8.8,yaw:90,pitch:23,
      caption:'View from Court 57 towards Room 59. Compare the raised sill and the passage beside it. The caption calls this Room 58.'},
    surfaces:[[5.08,20.38,16.49,6.19],[17.68,16,3.89,3.5]],
    windows:[{x:9.7,y:20.38,w:.4,d:4.42,offset:1.4,span:1.74,sill:.58,head:1.65,height:1.96}],
    rooms:[
      {id:'r76',label:'Room 76 · deep wall niches',bounds:[.5,.48,9.05,9.28],
        evidence:'Five deep niches with double reveals were recorded. Fragments of a pierced alabaster lattice (VS 2766) also came from this room.',
        use:'The report suggested the lattice may have belonged to a window or ventilator. The role of the niches remains open.',locator:'p. 219, pl. VI',
        objects:[]},
      {id:'r72',label:'Room 72 · paved bath',bounds:[10.2,.45,4.22,4.66],
        evidence:'The report documents a finely paved space and a covered drain flowing toward First Street to the east.',
        use:'Paving and wastewater disposal supported the excavator’s interpretation of a bath.',locator:'p. 218, pl. VI',
        objects:[{kind:'platform',x:11.65,y:2.2,scale:1,label:'Bath paving, schematic position',illustrative:true},{kind:'drain',x:13.35,y:3.45,scale:.6,label:'Covered drain, schematic position',illustrative:true}]},
      {id:'r69',label:'Court 69 · street-side court',bounds:[10.28,5.8,11.15,5.62],
        evidence:'Strips of brick-on-edge paving survive. Plate LV(a) records the court looking west.',
        use:'The court is a major circulation space. Possible use of adjoining rooms by visitors was the excavator’s suggestion.',locator:'p. 218, pl. LV(a)',
        objects:[]},
      {id:'r75',label:'Room 75 · stair to roof',bounds:[.5,10.6,9.05,9.2],
        evidence:'Nine stair treads survived in good condition. The excavator inferred the room may have been open to the sky.',
        use:'The stair gave access above the ground floor. An open stair court is plausible.',locator:'p. 219, pl. VI',
        objects:[{kind:'stairs',x:5.8,y:16.4,scale:1.25,label:'Schematic stair flight',illustrative:true}]},
      {id:'r67',label:'Court 67 · middle forecourt',bounds:[10.3,12.05,6.82,7.24],
        evidence:'A doorway led from Vestibule 68 into the middle court. A stair lay to the west.',
        use:'The court connected the entrance to interior spaces. The excavator suggested that it also admitted light and air.',locator:'p. 20, pl. VI',
        objects:[]},
      {id:'r68',label:'Vestibule 68 · street entrance',bounds:[17.76,12.05,3.72,3.95],
        evidence:'The central entrance from First Street opened into this small vestibule, with another doorway opposite it into Court 67.',
        use:'A visitor could enter Court 67 through this space. Court 57 had its own street entrance.',locator:'p. 20, pl. VI',
        objects:[]},
      {id:'r58',label:'Room 58 · beside the vestibule',bounds:[17.76,16.54,1.65,2.83],
        evidence:'Plates VI and LIII place 58 beside Vestibule 68, with an angled east wall. The caption of Plate LV(c) also uses 58 for the room beyond the Court 57 window, where the text names Room 59.',
        use:'The excavator interpreted the small room by the main entrance as a porter’s lodge. The plan alone cannot establish who occupied it.',locator:'p. 20, pl. VI and vol. III, pls. LIII, LV(c)',
        objects:[]},
      {id:'r59',label:'Room 59 · window to Court 57',bounds:[5.18,20.48,4.42,3.88],paving:'edge-brick',
        evidence:'The written account describes a brick-on-edge floor and a large window between Room 59 and Court 57. Plate LV(c) shows a raised sill beside an open passage, but its caption and the index say Room 58.',
        use:'Light could enter from Court 57. The excavator considered a kitchen and storeroom in this part of the house, but the window cannot establish either use.',locator:'p. 20, pl. VI and vol. III, pls. LIII, LV(c)',
        objects:[]},
      {id:'r57',label:'Court 57 · window and jar hollows',bounds:[10.2,20.05,11.2,6.4],paving:'edge-brick',
        evidence:'Strips of brick-on-edge paving and two brick-lined hollows survived. The window in the west wall has a raised sill. The adjacent passage opens at floor level.',
        use:'The hollows may have supported large jars. Hide illustrative objects to see both sockets. The model follows the text and plan for Room 59, although Plate LV(c) names Room 58.',locator:'pp. 20 and 218, vol. III, pl. LV(c)',
        objects:[
          {kind:'jar-socket',x:12.06,y:21.3,label:'Northern brick-lined hollow, schematic position'},
          {kind:'jar-socket',x:12.91,y:24.02,label:'Southern brick-lined hollow, schematic position'},
          {kind:'jar',x:12.06,y:21.3,scale:1.11,label:'Illustrative jar over the northern hollow',illustrative:true},
          {kind:'jar',x:12.91,y:24.02,scale:1.05,label:'Illustrative jar over the southern hollow',illustrative:true}
        ]}
    ]
  },
  {
    id:'mohenjo-hr-a-2-ii',title:'HR Area, Block 2 · House II',site:'Mohenjo-daro',
    planNote:'Selected courts and western water-service rooms rectified from the HR Area plan and the written account. The connection between this house and neighboring House III is intentionally omitted.',
    sources:[{id:'marshall-report',locator:'Vol. I, pp. 179–180'},{id:'marshall-plates',locator:'Vol. III, pl. XXXIX (plan), pls. XL–XLIII'}],
    walls:[[0,0,15,.4],[0,0,.4,17.5],[14.6,0,.4,17.5],[0,17.1,11,.4],[12.5,17.1,2.5,.4],
      [0,3.1,4.2,.34],[0,6.65,4.2,.34],[4.2,.4,.35,4.8],[4.2,6.3,.35,3.1],[0,9.45,6.1,.35],
      [7.6,9.45,3.5,.35],[12.45,9.45,2.2,.35],[7.45,9.75,.35,5.1],[7.45,16,.35,1.15]],
    rooms:[
      {id:'r9',label:'Room 9 · small pottery vessels',bounds:[.45,.45,3.6,2.55],
        evidence:'The small chamber north of the well yielded numerous small earthenware vessels and a double-sided rhinoceros sealing.',
        use:'The vessel group is documented. Room storage is possible though its primary function is not proven.',locator:'p. 180',
        objects:[{kind:'jar',x:1.35,y:1.65,scale:.56,label:'Representative earthenware vessel',illustrative:true},{kind:'bowl',x:2.6,y:1.5,scale:.58,label:'Illustrative smaller ceramic form',illustrative:true}]},
      {id:'well1',label:'Well 1 · paved water point',bounds:[.45,3.55,3.6,2.95],
        evidence:'The well was lined with wedge-shaped baked bricks. The excavator recorded depressions in the surrounding pavement and grooves worn by ropes.',
        use:'A water-drawing station. No pottery find from the well is claimed.',locator:'pp. 179–180, pl. XLIII(b)',
        objects:[{kind:'well',x:1.7,y:4.85,scale:.92,label:'Brick-lined well, schematic form'}]},
      {id:'r11',label:'Room 11 · possible bathroom',bounds:[.45,7.1,3.6,2.17],
        evidence:'One of two carefully paved rooms south of the well. A drain from this room entered the drain in Deadman Lane.',
        use:'The paving and drain support a possible bathing area.',locator:'p. 180, pl. XLII(d)',
        objects:[{kind:'platform',x:1.55,y:8.15,scale:.7,label:'Paved floor, schematic form',illustrative:true},{kind:'drain',x:2.85,y:8.15,scale:.55,label:'Schematic drain outlet',illustrative:true}]},
      {id:'r6',label:'Courtyard 6 · access to well',bounds:[4.72,3.2,9.7,6.08],
        evidence:'A flight of eight steps on the west side led up to Well 1.',
        use:'A court provided circulation and vertical access to the well. Its additional domestic activities are unresolved.',locator:'pp. 179–180, pl. XLIII(b)',
        objects:[{kind:'stairs',x:5.55,y:5.8,scale:1.0,label:'Steps up to the well, schematic position',illustrative:true}]},
      {id:'r2',label:'Courtyard 2 · southwest court',bounds:[.5,10,6.65,6.95],
        evidence:'The report identifies a large courtyard west of the South Lane entrance passage, with a small room at its northwest corner.',
        use:'Open circulation space. Dedicated household activities were not identified.',locator:'p. 179, pl. XXXIX',
        objects:[]}
    ]
  }
,
  {
    id:'mohenjo-hr-a-2-iii',title:'HR Area, Block 2 · House III',site:'Mohenjo-daro',
    planNote:'Selected parts of the plan north of HR House II. Well 2 sits south of Passage 17, and Passage 14 leads north from Court 13. Doorways later blocked by fill, upper rooms and the late courtyard deposit are omitted.',
    sources:[{id:'marshall-report',locator:'Vol. I, pp. 180–181'},{id:'marshall-plates',locator:'Vol. III, pl. XXXIX (plan), pls. XLII(a) and XLIV(a) (drain)'}],
    walls:[[0,0,20,.42],[0,0,.42,12.3],[0,13.6,.42,2.9],[0,16.2,20,.42],[19.6,0,.42,16.2],
      [.4,6.1,7.7,.35],[6.4,.4,.35,5.6],[0,10,3.2,.35],[4.55,10,3.5,.35],
      [7.9,.4,.42,7.2],[10.2,.4,.4,5.8],[8,8.3,3,.35],[12.1,8.3,7.6,.35]],
    rooms:[
      {id:'r19',label:'Room 19 · stone pedestal find',bounds:[.55,.55,5.65,5.25],
        evidence:'A stone pedestal with a headless seated, sphinx-like bull (HR 1072) was found in the room.',
        use:'The object context is documented. The report does not establish the room as a shrine or a specific domestic workspace.',locator:'p. 181, pl. C(7)',
        objects:[{kind:'platform',x:3.2,y:3.1,scale:.68,label:'Pedestal marker for HR 1072, sculpture omitted',illustrative:true}]},
      {id:'r15',label:'Room 15 · vertical pipe',bounds:[8.45,.55,1.6,5.56],
        evidence:'Jointed earthenware pipes embedded in gypsum-laid brickwork connected to a horizontal brick drain.',
        use:'The pipe supports drainage from above. The specific installation on the upper level is unknown.',locator:'p. 180, pl. XLIV(a)',
        objects:[{kind:'drain',x:9.15,y:3.4,scale:.54,label:'Embedded pipe, schematic marker',illustrative:true}]},
      {id:'r17',label:'Passage 17 · brick drain',bounds:[.56,6.62,7.16,3.14],
        evidence:'The horizontal brick drain ran through rooms 14 and 17 and curved past the well chamber into Deadman Lane.',
        use:'A connected wastewater route serves multiple parts of the building.',locator:'p. 180, pl. XLII(a)',
        objects:[{kind:'drain',x:4.4,y:8.1,scale:1.17,label:'Schematic segment of the horizontal drain',illustrative:true}]},
      {id:'r18',label:'Room 18 · Well 2',bounds:[.6,10.65,7.15,5.3],
        evidence:'A brick-lined well was recorded in the small room south of Passage 17. Its shaft had not then been cleared.',
        use:'A household water point, distinct from the adjoining drain.',locator:'p. 180, pl. XXXIX',
        objects:[{kind:'well',x:4.3,y:12.7,scale:.9,label:'Well 2, schematic ring'}]},
      {id:'r13',label:'Court 13 · central open space',bounds:[8.18,8.82,11.2,7.09],
        evidence:'Passages led north and west from the courtyard. Pottery and associated objects found in a late deposit belong to a distinct context.',
        use:'The ground-floor model shows circulation. It leaves out the later deposit because the report suggests the court was then out of use.',locator:'pp. 180–181',
        objects:[]}
    ]
  }
];
