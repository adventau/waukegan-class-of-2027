var teamFixtures = {
  "Boys-Basketball": [
    [
      "2026-11-23",
      "Bulldogs at Leyden",
      "5:30 PM CT",
      "",
      "game-2026-11-23"
    ],
    [
      "2026-11-24",
      "Bulldogs vs. Dyett",
      "5:30 PM CT",
      "",
      "game-2026-11-24"
    ],
    [
      "2026-11-25",
      "Bulldogs at St. Patrick",
      "7:00 PM CT",
      "",
      "game-2026-11-25"
    ]
  ],
  "Girls-Basketball": [
    [
      "2026-12-01",
      "Bulldogs at Warren Township",
      "7:00 PM CT",
      "",
      "game-2026-12-01"
    ],
    [
      "2026-12-09",
      "Bulldogs vs. Mundelein",
      "5:30 PM CT",
      "",
      "game-2026-12-09"
    ],
    [
      "2026-12-18",
      "Bulldogs at Libertyville",
      "7:00 PM CT",
      "",
      "game-2026-12-18"
    ]
  ],
  "Boys-Wrestling": [
    [
      "2027-01-16",
      "Bulldogs vs. Dundee-Crown",
      "10:00 AM CT",
      "Carpentersville, IL",
      "boys-wrestling-jan16"
    ]
  ],
  "Girls-Wrestling": [
    [
      "2026-12-05",
      "Waukegan Girls Tournament",
      "Time pending",
      "Waukegan High School \u00b7 Brookside",
      "girls-wrestling-dec5"
    ]
  ]
};

var jvFixtures = {
  "Boys-Basketball": [
    [
      "2026-12-05",
      "Bulldogs vs. Phillips",
      "4:00 PM CT",
      "",
      "jv-Boys-Basketball-12-05"
    ],
    [
      "2026-12-09",
      "Bulldogs at Mundelein",
      "5:30 PM CT",
      "",
      "jv-Boys-Basketball-12-09"
    ],
    [
      "2026-12-12",
      "Bulldogs at Lake Zurich",
      "4:00 PM CT",
      "",
      "jv-Boys-Basketball-12-12"
    ],
    [
      "2026-12-14",
      "Bulldogs vs. Hoffman Estates",
      "5:30 PM CT",
      "",
      "jv-Boys-Basketball-12-14"
    ],
    [
      "2026-12-16",
      "Bulldogs vs. Stevenson",
      "5:30 PM CT",
      "",
      "jv-Boys-Basketball-12-16"
    ],
    [
      "2027-01-05",
      "Bulldogs vs. Lake Forest",
      "5:30 PM CT",
      "",
      "jv-Boys-Basketball-01-05"
    ],
    [
      "2027-01-13",
      "Bulldogs at Warren Township",
      "5:30 PM CT",
      "",
      "jv-Boys-Basketball-01-13"
    ],
    [
      "2027-01-16",
      "Bulldogs at Evanston",
      "4:30 PM CT",
      "",
      "jv-Boys-Basketball-01-16"
    ],
    [
      "2027-01-22",
      "Bulldogs vs. Mundelein",
      "5:30 PM CT",
      "",
      "jv-Boys-Basketball-01-22"
    ],
    [
      "2027-01-26",
      "Bulldogs vs. Lake Zurich",
      "5:30 PM CT",
      "",
      "jv-Boys-Basketball-01-26"
    ],
    [
      "2027-02-09",
      "Bulldogs vs. Warren Township",
      "5:30 PM CT",
      "",
      "jv-Boys-Basketball-02-09"
    ],
    [
      "2027-02-12",
      "Bulldogs at Stevenson",
      "5:30 PM CT",
      "",
      "jv-Boys-Basketball-02-12"
    ]
  ],
  "Girls-Basketball": [
    [
      "2026-12-18",
      "Bulldogs at Libertyville",
      "5:30 PM CT",
      "",
      "jv-Girls-Basketball-12-18"
    ],
    [
      "2027-01-06",
      "Bulldogs at Lake Forest",
      "5:30 PM CT",
      "",
      "jv-Girls-Basketball-01-06"
    ],
    [
      "2027-01-29",
      "Bulldogs vs. Libertyville",
      "5:30 PM CT",
      "",
      "jv-Girls-Basketball-01-29"
    ],
    [
      "2027-02-02",
      "Bulldogs at Lake Forest",
      "5:00 PM CT",
      "",
      "jv-Girls-Basketball-02-02"
    ]
  ]
};

// MaxPreps 2026-27 varsity schedules, checked 2026-11-30. Unconfirmed times remain pending.
teamFixtures["Boys-Basketball"] = teamFixtures["Boys-Basketball"].filter(g => g[0] < '2026-11-30').concat([
  [
    "2026-12-02",
    "Bulldogs at West Aurora",
    "7:30 PM CT",
    "",
    "game-Boys-Basketball-2026-12-02"
  ],
  [
    "2026-12-05",
    "Bulldogs vs Phillips",
    "5:30 PM CT",
    "",
    "game-Boys-Basketball-2026-12-05"
  ],
  [
    "2026-12-09",
    "Bulldogs vs Mundelein",
    "7:00 PM CT",
    "",
    "game-Boys-Basketball-2026-12-09"
  ],
  [
    "2026-12-12",
    "Bulldogs at Lake Zurich",
    "5:30 PM CT",
    "",
    "game-Boys-Basketball-2026-12-12"
  ],
  [
    "2026-12-14",
    "Bulldogs vs Hoffman Estates",
    "7:00 PM CT",
    "",
    "game-Boys-Basketball-2026-12-14"
  ],
  [
    "2026-12-16",
    "Bulldogs vs Stevenson",
    "7:00 PM CT",
    "",
    "game-Boys-Basketball-2026-12-16"
  ],
  [
    "2026-12-19",
    "Elgin Holiday Tournament",
    "Time pending",
    "",
    "game-Boys-Basketball-2026-12-19"
  ],
  [
    "2026-12-21",
    "Elgin Holiday Tournament",
    "Time pending",
    "",
    "game-Boys-Basketball-2026-12-21"
  ],
  [
    "2026-12-22",
    "Elgin Holiday Tournament",
    "Time pending",
    "",
    "game-Boys-Basketball-2026-12-22"
  ],
  [
    "2026-12-23",
    "Elgin Holiday Tournament",
    "Time pending",
    "",
    "game-Boys-Basketball-2026-12-23"
  ],
  [
    "2027-01-05",
    "Bulldogs vs Lake Forest",
    "7:00 PM CT",
    "",
    "game-Boys-Basketball-2027-01-05"
  ],
  [
    "2027-01-08",
    "Bulldogs vs Zion-Benton",
    "7:00 PM CT",
    "",
    "game-Boys-Basketball-2027-01-08"
  ],
  [
    "2027-01-09",
    "Bulldogs at Proviso West",
    "1:00 PM CT",
    "",
    "game-Boys-Basketball-2027-01-09"
  ],
  [
    "2027-01-13",
    "Bulldogs at Warren Township",
    "7:00 PM CT",
    "",
    "game-Boys-Basketball-2027-01-13"
  ],
  [
    "2027-01-16",
    "Bulldogs at Evanston",
    "3:00 PM CT",
    "",
    "game-Boys-Basketball-2027-01-16"
  ],
  [
    "2027-01-19",
    "Bulldogs at North Chicago",
    "7:00 PM CT",
    "",
    "game-Boys-Basketball-2027-01-19"
  ],
  [
    "2027-01-22",
    "Bulldogs at Mundelein",
    "7:00 PM CT",
    "",
    "game-Boys-Basketball-2027-01-22"
  ],
  [
    "2027-01-26",
    "Bulldogs vs Lake Zurich",
    "7:00 PM CT",
    "",
    "game-Boys-Basketball-2027-01-26"
  ],
  [
    "2027-01-29",
    "Bulldogs at Libertyville",
    "7:00 PM CT",
    "",
    "game-Boys-Basketball-2027-01-29"
  ],
  [
    "2027-01-30",
    "Bulldogs vs Oak Creek",
    "Time pending",
    "",
    "game-Boys-Basketball-2027-01-30"
  ],
  [
    "2027-02-03",
    "Bulldogs at Lake Forest",
    "7:00 PM CT",
    "",
    "game-Boys-Basketball-2027-02-03"
  ],
  [
    "2027-02-05",
    "Bulldogs at Zion-Benton",
    "5:30 PM CT",
    "",
    "game-Boys-Basketball-2027-02-05"
  ],
  [
    "2027-02-06",
    "Bulldogs vs Agricultural Science",
    "7:00 PM CT",
    "",
    "game-Boys-Basketball-2027-02-06"
  ],
  [
    "2027-02-09",
    "Bulldogs vs Warren Township",
    "7:00 PM CT",
    "",
    "game-Boys-Basketball-2027-02-09"
  ],
  [
    "2027-02-12",
    "Bulldogs at Stevenson",
    "7:00 PM CT",
    "",
    "game-Boys-Basketball-2027-02-12"
  ],
  [
    "2027-02-17",
    "Bulldogs vs Libertyville",
    "7:00 PM CT",
    "",
    "game-Boys-Basketball-2027-02-17"
  ]
]);
teamFixtures["Girls-Basketball"] = teamFixtures["Girls-Basketball"].filter(g => g[0] < '2026-11-30').concat([
  [
    "2026-12-01",
    "Bulldogs at Warren Township",
    "7:00 PM CT",
    "",
    "game-2026-12-01"
  ],
  [
    "2026-12-09",
    "Bulldogs vs Mundelein",
    "5:30 PM CT",
    "",
    "game-2026-12-09"
  ],
  [
    "2026-12-11",
    "Bulldogs vs Lake Zurich",
    "7:00 PM CT",
    "",
    "game-Girls-Basketball-2026-12-11"
  ],
  [
    "2026-12-18",
    "Bulldogs at Libertyville",
    "7:00 PM CT",
    "",
    "game-2026-12-18"
  ],
  [
    "2026-12-19",
    "Bulldogs at Niles North",
    "10:00 AM CT",
    "",
    "game-Girls-Basketball-2026-12-19"
  ],
  [
    "2026-12-21",
    "Bulldogs at Latin",
    "12:00 PM CT",
    "",
    "game-Girls-Basketball-2026-12-21"
  ],
  [
    "2026-12-22",
    "Bulldogs at Regina Dominican",
    "2:00 PM CT",
    "",
    "game-Girls-Basketball-2026-12-22"
  ],
  [
    "2026-12-23",
    "Bulldogs vs Niles West",
    "Time pending",
    "",
    "game-Girls-Basketball-2026-12-23"
  ],
  [
    "2026-12-28",
    "Bulldogs vs Hoffman Estates",
    "12:00 PM CT",
    "",
    "game-Girls-Basketball-2026-12-28"
  ],
  [
    "2027-01-02",
    "Bulldogs at Cristo Rey St. Martin",
    "6:15 PM CT",
    "",
    "game-Girls-Basketball-2027-01-02"
  ],
  [
    "2027-01-06",
    "Bulldogs at Lake Forest",
    "7:00 PM CT",
    "",
    "game-Girls-Basketball-2027-01-06"
  ],
  [
    "2027-01-08",
    "Bulldogs at Zion-Benton",
    "7:00 PM CT",
    "",
    "game-Girls-Basketball-2027-01-08"
  ],
  [
    "2027-01-09",
    "Bulldogs at Carmel",
    "2:30 PM CT",
    "",
    "game-Girls-Basketball-2027-01-09"
  ],
  [
    "2027-01-12",
    "Bulldogs vs Warren Township",
    "7:00 PM CT",
    "",
    "game-Girls-Basketball-2027-01-12"
  ],
  [
    "2027-01-27",
    "Bulldogs at Lake Zurich",
    "7:00 PM CT",
    "",
    "game-Girls-Basketball-2027-01-27"
  ],
  [
    "2027-01-29",
    "Bulldogs vs Libertyville",
    "7:00 PM CT",
    "",
    "game-Girls-Basketball-2027-01-29"
  ],
  [
    "2027-02-01",
    "Bulldogs vs Evanston",
    "7:00 PM CT",
    "",
    "game-Girls-Basketball-2027-02-01"
  ],
  [
    "2027-02-02",
    "Bulldogs vs Lake Forest",
    "7:00 PM CT",
    "",
    "game-Girls-Basketball-2027-02-02"
  ],
  [
    "2027-02-10",
    "Bulldogs vs Zion-Benton",
    "7:00 PM CT",
    "",
    "game-Girls-Basketball-2027-02-10"
  ]
]);
