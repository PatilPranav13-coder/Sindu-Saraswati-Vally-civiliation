'use strict';
function parseCSV(s){let rows=[],row=[],v='',quoted=false;for(let i=0;i<s.length;i++){const c=s[i];if(quoted){if(c==='"'&&s[i+1]==='"'){v+='"';i++}else if(c==='"')quoted=false;else v+=c}else if(c==='"'&&v==='')quoted=true;else if(c===','){row.push(v);v=''}else if(c==='\n'){row.push(v.replace(/\r$/,''));rows.push(row);row=[];v=''}else v+=c}if(v||row.length){row.push(v.replace(/\r$/,''));rows.push(row)}if(quoted)throw Error('Unclosed CSV quote');return rows}

function parseCorpus(s){const rows=parseCSV(s);if(!rows.length)throw Error('Empty CSV');const head=rows.shift().map(x=>x.replace(/^\uFEFF/,'')),idx=Object.fromEntries(head.map((h,i)=>[h,i]));for(const k of ['id','site','text','type','dir.','cisi'])if(!(k in idx))throw Error('Missing required column: '+k);return rows.filter(r=>r[idx.id]&&r[idx.text]).map(r=>{const get=k=>r[idx[k]]||'';return {id:get('id'),cisi:get('cisi'),site:get('site')||'Unknown',region:get('region'),type:get('type')||'Unknown',material:get('material'),period:get('period'),dir:get('dir.'),complete:get('complete'),text:get('text'),segments:get('text').split('/').map(l=>l.match(/\d+/g)||[]).filter(a=>a.length)}})}

function usable(t){return /^\d{3}$/.test(t)&&t!=='000'&&t!=='999'}

function aggregate(rows){const freq=Object.create(null),initial=Object.create(null),final=Object.create(null),pairs=Object.create(null),lengths=Object.create(null),sites=Object.create(null),types=Object.create(null);let total=0,analyzable=0,unknown=0,edges=0,knownLines=0;const inc=(o,k)=>o[k]=(o[k]||0)+1;for(const r of rows){let n=0;inc(sites,r.site);inc(types,r.type.split(':')[0]);for(const a of r.segments){if(usable(a[0])){inc(initial,a[0]);knownLines++}if(usable(a[a.length-1]))inc(final,a[a.length-1]);for(let i=0;i<a.length;i++){let t=a[i];if(!usable(t)){unknown++;continue}n++;inc(freq,t);if(i&&usable(a[i-1])){inc(pairs,a[i-1]+' → '+t);edges++}}}if(n){total+=n;analyzable++;inc(lengths,n)}}const top=(o,n=15)=>Object.entries(o).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,n);return {records:rows.length,analyzable,tokens:total,unknown,distinct:Object.keys(freq).length,edges,knownLines,mean:analyzable?total/analyzable:0,topSigns:top(freq),initial:top(initial),final:top(final),pairs:top(pairs),lengths:top(lengths,1000).sort((a,b)=>+a[0]-+b[0]),sites:top(sites,1000),types:top(types,1000)}}

function permutation(rows,target,iterations=500,seed=740){let parts=String(target).trim().split(/[\s,→-]+/).filter(Boolean),isPair=parts.length===2;if(parts.length<1||parts.length>2||!parts.every(usable))throw Error('Enter one three-digit sign or two signs');if(!Number.isFinite(iterations)||!Number.isFinite(seed))throw Error('Finite iteration count and seed required');iterations=Math.max(10,Math.min(2000,Math.floor(iterations)));let state=(seed>>>0)||1;function rnd(){state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296}let lines=rows.flatMap(r=>r.segments).filter(a=>a.includes(parts[0])&&(!isPair||a.includes(parts[1])));function measure(a){if(!isPair)return +(a[0]===parts[0]);let n=0;for(let i=1;i<a.length;i++)if(a[i-1]===parts[0]&&a[i]===parts[1])n++;return n}const observed=lines.reduce((s,a)=>s+measure(a),0);let ge=0,sum=0;for(let it=0;it<iterations;it++){let n=0;for(const a of lines){const b=a.slice(),ix=b.map((t,i)=>usable(t)?i:-1).filter(i=>i>=0);for(let i=ix.length-1;i>0;i--){let j=Math.floor(rnd()*(i+1)),t=b[ix[i]];b[ix[i]]=b[ix[j]];b[ix[j]]=t}n+=measure(b)}sum+=n;if(n>=observed)ge++}return {target:parts.join(' '),statistic:isPair?'adjacent pair count':'line-initial sign count',observed,expected:sum/iterations,p:(ge+1)/(iterations+1),iterations,seed,eligibleLines:lines.length}}
const CORPUS_SNAPSHOT={
  "source": "https://github.com/sheoran1/indus_valley_script_corpus/blob/30308260d8da50151a79185c9e98404db9da331a/inscriptions.csv",
  "raw": "https://raw.githubusercontent.com/sheoran1/indus_valley_script_corpus/30308260d8da50151a79185c9e98404db9da331a/inscriptions.csv",
  "commit": "30308260d8da50151a79185c9e98404db9da331a",
  "blob": "8a8bc202fd2c7c9cf524c30a930e575dc640be49",
  "computed": "2026-12-06",
  "method": "Count numeric 3-digit ICIT codes as stored. Exclude 000 and 999 from known signs, preserve their positions and line breaks; do not reverse direction or collapse duplicates. Not a photographically verified corpus; translation columns ignored.",
  "summary": {
    "records": 5679,
    "analyzable": 5531,
    "tokens": 18044,
    "unknown": 1898,
    "distinct": 712,
    "edges": 12219,
    "knownLines": 5142,
    "mean": 3.2623395407702045,
    "topSigns": [
      [
        "740",
        1928
      ],
      [
        "002",
        851
      ],
      [
        "032",
        588
      ],
      [
        "700",
        578
      ],
      [
        "033",
        523
      ],
      [
        "400",
        502
      ],
      [
        "220",
        477
      ],
      [
        "240",
        354
      ],
      [
        "520",
        321
      ],
      [
        "390",
        290
      ],
      [
        "861",
        272
      ],
      [
        "003",
        259
      ],
      [
        "031",
        258
      ],
      [
        "235",
        250
      ],
      [
        "820",
        244
      ]
    ],
    "initial": [
      [
        "740",
        1347
      ],
      [
        "400",
        459
      ],
      [
        "700",
        440
      ],
      [
        "520",
        267
      ],
      [
        "390",
        144
      ],
      [
        "090",
        136
      ],
      [
        "033",
        110
      ],
      [
        "032",
        109
      ],
      [
        "156",
        87
      ],
      [
        "151",
        81
      ],
      [
        "407",
        79
      ],
      [
        "002",
        70
      ],
      [
        "220",
        64
      ],
      [
        "034",
        52
      ],
      [
        "527",
        52
      ]
    ],
    "final": [
      [
        "032",
        256
      ],
      [
        "033",
        245
      ],
      [
        "817",
        188
      ],
      [
        "820",
        187
      ],
      [
        "861",
        173
      ],
      [
        "003",
        150
      ],
      [
        "034",
        150
      ],
      [
        "700",
        130
      ],
      [
        "235",
        101
      ],
      [
        "240",
        101
      ],
      [
        "031",
        99
      ],
      [
        "220",
        90
      ],
      [
        "920",
        87
      ],
      [
        "176",
        83
      ],
      [
        "740",
        76
      ]
    ],
    "pairs": [
      [
        "400 → 740",
        246
      ],
      [
        "002 → 861",
        174
      ],
      [
        "002 → 817",
        156
      ],
      [
        "700 → 033",
        151
      ],
      [
        "740 → 176",
        142
      ],
      [
        "090 → 740",
        124
      ],
      [
        "740 → 760",
        122
      ],
      [
        "700 → 034",
        116
      ],
      [
        "740 → 100",
        112
      ],
      [
        "033 → 705",
        104
      ],
      [
        "002 → 820",
        102
      ],
      [
        "700 → 032",
        100
      ],
      [
        "220 → 415",
        91
      ],
      [
        "240 → 002",
        81
      ],
      [
        "390 → 590",
        73
      ]
    ],
    "lengths": [
      [
        "1",
        1033
      ],
      [
        "2",
        1511
      ],
      [
        "3",
        908
      ],
      [
        "4",
        742
      ],
      [
        "5",
        573
      ],
      [
        "6",
        327
      ],
      [
        "7",
        243
      ],
      [
        "8",
        88
      ],
      [
        "9",
        50
      ],
      [
        "10",
        24
      ],
      [
        "11",
        20
      ],
      [
        "12",
        5
      ],
      [
        "13",
        6
      ],
      [
        "17",
        1
      ]
    ],
    "sites": [
      [
        "Harappa",
        2717
      ],
      [
        "Mohenjo-daro",
        1923
      ],
      [
        "Dholavira",
        238
      ],
      [
        "Kalibangan",
        212
      ],
      [
        "Lothal",
        208
      ],
      [
        "Chanhu-daro",
        74
      ],
      [
        "Nausharo",
        38
      ],
      [
        "Unknown",
        28
      ],
      [
        "Banawali",
        26
      ],
      [
        "Lakhanjo-daro",
        15
      ],
      [
        "Rakhigarhi",
        13
      ],
      [
        "Allahdino",
        12
      ],
      [
        "Kot-Diji",
        11
      ],
      [
        "Kanmer",
        10
      ],
      [
        "Farmana",
        8
      ],
      [
        "Karanpura",
        8
      ],
      [
        "Shikarpur",
        8
      ],
      [
        "Bala-kot",
        7
      ],
      [
        "Bhirrana",
        6
      ],
      [
        "Gola Dhoro (Bagasra)",
        6
      ],
      [
        "Surkotada",
        6
      ],
      [
        "Amri",
        5
      ],
      [
        "Nuhato",
        5
      ],
      [
        "Rupar",
        5
      ],
      [
        "Ur",
        5
      ],
      [
        "Khirsara",
        4
      ],
      [
        "Ra's al-Junayz",
        4
      ],
      [
        "Rodji",
        4
      ],
      [
        "Alamgirpur",
        3
      ],
      [
        "Chandigarh",
        3
      ],
      [
        "Desalpur",
        3
      ],
      [
        "Karzakan",
        3
      ],
      [
        "Naru-Waro-dharo",
        3
      ],
      [
        "Tarkhanewala-dera",
        3
      ],
      [
        "Daimabad",
        2
      ],
      [
        "Failaka",
        2
      ],
      [
        "Ganweriwala",
        2
      ],
      [
        "Gumla",
        2
      ],
      [
        "Hissam-dheri",
        2
      ],
      [
        "Kish",
        2
      ],
      [
        "Miri Qalat",
        2
      ],
      [
        "Nindowari-damb",
        2
      ],
      [
        "Rahman-deri",
        2
      ],
      [
        "Rajanpur",
        2
      ],
      [
        "Salut",
        2
      ],
      [
        "Susa",
        2
      ],
      [
        "Altyn Depe",
        1
      ],
      [
        "Bakkar Buthi",
        1
      ],
      [
        "Baror",
        1
      ],
      [
        "Derawar Ther",
        1
      ],
      [
        "Gharo Bhiro",
        1
      ],
      [
        "Girsu",
        1
      ],
      [
        "Gonur Depe",
        1
      ],
      [
        "Guddal A",
        1
      ],
      [
        "Hajar",
        1
      ],
      [
        "Hulas",
        1
      ],
      [
        "Janabiyah",
        1
      ],
      [
        "Jhukar",
        1
      ],
      [
        "Juna Khatiya",
        1
      ],
      [
        "Kalba",
        1
      ],
      [
        "Lohumjo-daro",
        1
      ],
      [
        "Luristan",
        1
      ],
      [
        "Murda Sang",
        1
      ],
      [
        "Nippur",
        1
      ],
      [
        "Ornach area",
        1
      ],
      [
        "Pabumath",
        1
      ],
      [
        "Pirak",
        1
      ],
      [
        "Qala'at al-Bahrain",
        1
      ],
      [
        "Rappwala Ther",
        1
      ],
      [
        "Saar",
        1
      ],
      [
        "Shortughai",
        1
      ],
      [
        "Sibri",
        1
      ],
      [
        "Tell Umma",
        1
      ],
      [
        "Tello",
        1
      ],
      [
        "Tepe Yahya",
        1
      ],
      [
        "Tigrana",
        1
      ],
      [
        "Wattoowala",
        1
      ]
    ],
    "types": [
      [
        "SEAL",
        2290
      ],
      [
        "TAB",
        2290
      ],
      [
        "POT",
        635
      ],
      [
        "TAG",
        262
      ],
      [
        "MISC",
        81
      ],
      [
        "BNGL",
        50
      ],
      [
        "ROD",
        42
      ],
      [
        "IMPL",
        23
      ],
      [
        "BEAD",
        2
      ],
      [
        "MDLN",
        2
      ],
      [
        "POsT",
        1
      ],
      [
        "Unknown",
        1
      ]
    ]
  },
  "tests": [
    {
      "target": "740",
      "statistic": "line-initial sign count",
      "observed": 1347,
      "expected": 584.0133333333333,
      "p": 0.0033222591362126247,
      "iterations": 300,
      "seed": 740,
      "eligibleLines": 1909
    },
    {
      "target": "032 031",
      "statistic": "adjacent pair count",
      "observed": 10,
      "expected": 8.343333333333334,
      "p": 0.28903654485049834,
      "iterations": 300,
      "seed": 740,
      "eligibleLines": 31
    }
  ]
};
if(typeof module!=='undefined')module.exports={parseCSV,parseCorpus,usable,aggregate,permutation,CORPUS_SNAPSHOT};
