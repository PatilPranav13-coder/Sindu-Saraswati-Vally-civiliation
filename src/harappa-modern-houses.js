'use strict';

const HARAPPA_MODERN_SOURCE={
  author:'Richard H. Meadow and Jonathan Mark Kenoyer',
  year:1997,
  title:'Excavations at Harappa 1994–1995: New Perspectives on the Indus Script, Craft Activities, and City Organization',
  url:'https://www.harappa.com/sites/default/files/pdf/Kenoyer1997_Excavations%20at%20Harappa%201994-1995%20New%20Perspective.pdf'
};

const HARAPPA_MODERN_HOUSES=[
  {
    id:'harappa-trench-10w',title:'Harappa Trench 10W: house on Street 95',site:'Harappa',
    planNote:'Rooms 92 and 93 are shown as a simplified local plan from Fig. 6, regularizing the stepped and irregular excavated outlines. Room 93 continues south to the limit of exposure. Occupation is assigned to Period 3B.',
    sources:[{id:'harappa-1997',locator:'pp. 151–153, Fig. 6'}],
    visualReferences:[{url:HARAPPA_MODERN_SOURCE.url,title:'Excavation plan and section, Fig. 6',note:'The plan shows the grouping and outlines of the hearths along Street 95.'}],
    walls:[[1,1,3.24,.28],[.76,1.28,.24,3.34],[4.24,1.28,.28,3.34],[1,4.62,3.24,.28],
      [1.26,4.9,.25,6.46],[4.24,4.9,.28,6.46]],
    rooms:[
      {id:'92',label:'Room 92 · Hearths and bins',bounds:[1,1.28,3.24,3.34],
        evidence:'The northern room had three hearths of different shapes, along with bins and pots. Fig. 6 shows the hearths grouped near the north wall and a dust bin toward the street side.',
        use:'Repeated heating or food-related work and storage or discard are plausible. The findings give no basis for assigning the room a single specialized function.',
        locator:'pp. 151 and 153, Fig. 6',
        objects:[{kind:'hearth',x:1.66,y:2.04,scale:.48,label:'Western hearth in the northern group'},
          {kind:'hearth',x:2.50,y:1.95,scale:.61,depth:.67,label:'Oval central hearth in the northern group'},
          {kind:'hearth',x:3.27,y:1.80,scale:.51,label:'Eastern hearth in the northern group'},
          {kind:'bin',x:3.93,y:2.21,scale:.40,label:'Bin on the Street 95 side'}]},
      {id:'93',label:'Room 93 · Hearths and containers',bounds:[1.51,4.90,2.73,6.46],
        evidence:'The excavators describe three hearths and additional containers in Room 93, south of Room 92, along the west side of Street 95.',
        use:'Repeated heating and container-based storage or discard are indicated. The sample vessel represents a reported object class at a schematic position.',
        locator:'pp. 151 and 153, Fig. 6',
        objects:[{kind:'hearth',x:2.18,y:5.83,scale:.54,label:'Northern hearth'},
          {kind:'hearth',x:3.08,y:6.82,scale:.70,depth:1.31,label:'Elongated hearth farther south'},
          {kind:'hearth',x:2.02,y:7.42,scale:.48,label:'Third reported hearth'},
          {kind:'jar',x:3.50,y:9.12,scale:.59,label:'Example room vessel',illustrative:true}]}
    ]
  },
  {
    id:'harappa-trench-10e',title:'Harappa Trench 10E: courtyard house',site:'Harappa',
    planNote:'The paper places this Period 3B house east of Street 95 and describes two rooms north of its courtyard. The display preserves that relationship without claiming measured interior dimensions or roof form.',
    sources:[{id:'harappa-1997',locator:'p. 150, Figs. 2, 7.4 and 7.6'}],
    walls:[[1,1,7.7,.27],[.75,1,.25,3.6],[4.43,1.27,.27,3.05],[8.70,1,.25,3.6],
      [1,4.33,1.27,.27],[3.16,4.33,2.54,.27],[6.48,4.33,2.22,.27],
      [.75,4.6,.25,5.7],[8.70,4.6,.25,5.7],[1,10.30,7.7,.25]],
    rooms:[
      {id:'north-west',label:'Northern room · Hearth and grinding bin',bounds:[1,1.27,3.43,3.06],
        evidence:'One of the rooms north of the courtyard contained a small hearth with a central column and a rectangular mud-brick corner bin containing a broken grindstone. A unicorn seal was also recorded in the room.',
        use:'Heating and possible food preparation fit the installations. The position of this room within the northern range and the placement of the small objects are schematic.',
        locator:'p. 150, Fig. 7.4 for the seal',
        objects:[{kind:'column-hearth',x:2.05,y:2.75,scale:.58,label:'Central-column hearth'},
          {kind:'bin',x:3.63,y:1.88,scale:.55,label:'Mud-brick corner bin'},
          {kind:'mortar',x:3.45,y:2.17,scale:.45,label:'Grinding stone represented from a fragment',illustrative:true}]},
      {id:'north-east',label:'Northern room · Use unresolved',bounds:[4.7,1.27,4,3.06],
        evidence:'The report describes at least two rooms north of the courtyard, but does not assign particular installations or artefacts to the second room.',
        use:'Its use remains unresolved and no furnishings are assigned here.',
        locator:'p. 150, Trench 10E',objects:[]},
      {id:'court',label:'Courtyard · Heating and work area',bounds:[1,4.61,7.7,5.69],outside:true,
        evidence:'The excavations reported courtyard hearths, a semicircular brick bin, and three or four square mud-brick blocks near the northern rooms. A unicorn seal came from the court floor.',
        use:'The row may have supported a veranda or served as small platforms. The hearths and bin suggest domestic work. The court floor did not yield primary evidence of craft manufacture.',
        locator:'p. 150, Fig. 7.6 for the seal',
        objects:[{kind:'platform',x:2.3,y:5.13,scale:.36,label:'Square mud-brick block'},
          {kind:'platform',x:4.8,y:5.13,scale:.36,label:'Square mud-brick block'},
          {kind:'platform',x:7.3,y:5.13,scale:.36,label:'Square mud-brick block'},
          {kind:'hearth',x:2.18,y:7.51,scale:.82,label:'Courtyard hearth'},
          {kind:'hearth',x:5.89,y:8.34,scale:.70,label:'Another reported courtyard hearth'},
          {kind:'curved-bin',x:7.86,y:6.77,scale:.60,label:'Semicircular brick bin'}]}
    ]
  },
  {
    id:'harappa-mound-et-court',title:'Harappa Mound ET: courtyard and work rooms',site:'Harappa',
    planNote:'Simplified excerpt of the building in Trench 27 in the Fig. 5 plan of Trenches 27, 28 and 32. The north–south and east–west courtyard dimensions and the southern room follow the text; the neighbouring walls and western room are schematized. Full house boundaries were not established.',
    sources:[{id:'harappa-1997',locator:'pp. 148–149, Fig. 5'}],
    visualReferences:[
      {url:'https://www.harappa.com/slide/harappa-domestic-structures-hearths-and-large-jar',title:'Domestic hearths and large jars at Harappa',note:'Excavation photograph of Trench 41 NE, a separate domestic context used to study partly buried vessels.'},
      {url:'https://www.harappa.com/slide/detail-harappa-domestic-structures',title:'Close view of hearth brickwork and a floor jar',note:'The exposed jar rim in this comparison guided the schematic rim above the floor.'}
    ],
    walls:[[.8,2.4,4.72,.28],[.52,2.68,.28,3.18],[.8,5.86,4.72,.27],
      [5.52,1.14,6.5,.28],[5.52,1.42,.28,6.0],[11.74,1.42,.28,6.25],
      [5.52,7.42,5.12,.27],[11.49,7.42,.53,.27],[10.8,2.34,.22,2.04],
      [6.28,7.7,.26,2.26],[11.28,7.7,.26,2.26],[6.28,9.69,5.26,.27]],
    rooms:[
      {id:'western-room',label:'Western room or court · Hearth and storage pot',bounds:[.8,2.68,4.72,3.18],
        evidence:'Fig. 5 and the description place a circular hearth, a storage pot set into the floor, and a semicircular brick bin in the western room or court.',
        use:'The bin may have contained a grinding stone for processing food. That interpretation does not establish the presence of a grinding tool here.',
        locator:'p. 149, Fig. 5 on p. 148',
        objects:[{kind:'hearth',x:4.65,y:4.14,scale:.71,label:'Circular hearth'},
          {kind:'floorjar',x:3.31,y:3.42,scale:.66,label:'Storage pot set into the floor'},
          {kind:'curved-bin',x:3.42,y:4.96,scale:.65,label:'Semicircular brick bin'}]},
      {id:'main-court',label:'Main courtyard · Open work area',bounds:[5.52,1.42,6.5,6],outside:true,
        evidence:'The irregular court measured about 6.5 × 8 m overall; the excavation noted a dividing wall in the east and burnt patches near the center. Fig. 5 marks a hearth. This schematic truncates the irregular outline.',
        use:'Heating and work took place in the court. The excavators distinguish nearby workshops from debris deposited in later fill over this building.',
        locator:'pp. 148–149, Fig. 5',
        objects:[{kind:'hearth',x:8.15,y:3.27,scale:.79,label:'Hearth marked on the excavation plan'}]},
      {id:'south-room',label:'Southern room · Use unresolved',bounds:[6.54,7.7,4.74,1.99],
        evidence:'The report describes a southern room about 5 × 2 m, beside a gap considered a possible doorway.',
        use:'No specific use can be assigned to this room from the published description. No furnishings are shown.',
        locator:'p. 149, Fig. 5 on p. 148',objects:[]}
    ]
  }
];
