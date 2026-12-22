// Photo layout for the magazine (hand-tuned; edit directly). Each row is a justified row: h = row height, ratio = width/height.
export type LaidPhoto = { src?: string; ratio: number; caption?: string; pos?: string };
export type PhotoRow = { h: number; items: LaidPhoto[] };
export type PhotoBlock = { rows: PhotoRow[]; height: number; scale: number };
export type ChapterPhotos = { left: PhotoBlock; right: PhotoBlock; album: PhotoBlock[] };

export const chapterPhotos: Record<number, ChapterPhotos> = {
 1: {
  left: {
   rows: [
    {
     h: 233.5,
     items: [
      {
       src: "/neha-mukesh-anniversary/photos/c1-05.jpg",
       ratio: 1.504
      },
      {
       src: "/neha-mukesh-anniversary/photos/c1-06.jpg",
       ratio: 1.306
      }
     ]
    },
    {
     h: 194,
     items: [
      {
       src: "/neha-mukesh-anniversary/photos/c1-01.jpg",
       ratio: 0.612
      },
      {
       src: "/neha-mukesh-anniversary/photos/c1-02.jpg",
       ratio: 1.022,
       caption: "Dubai · 1999"
      },
      {
       src: "/neha-mukesh-anniversary/photos/c1-03.jpg",
       ratio: 0.859,
       caption: "2000"
      },
      {
       src: "/neha-mukesh-anniversary/photos/c1-04.jpg",
       ratio: 0.785,
       caption: "2001"
      }
     ]
    }
   ],
   height: 436,
   scale: 1
  },
  right: {
   rows: [
    {
     h: 216.1,
     items: [
      {
       src: "/neha-mukesh-anniversary/photos/c1-07.jpg",
       ratio: 1.508
      },
      {
       src: "/neha-mukesh-anniversary/photos/c1-08.jpg",
       ratio: 1.527
      }
     ]
    }
   ],
   height: 281,
   scale: 1.3
  },
  album: []
 },
 2: {
  left: {
   rows: [
    {
     h: 161.5,
     items: [
      {
       src: "/neha-mukesh-anniversary/photos/c2-12.jpg",
       ratio: 1.333
      },
      {
       src: "/neha-mukesh-anniversary/photos/c2-13.jpg",
       ratio: 1.333
      },
      {
       src: "/neha-mukesh-anniversary/photos/c2-14.jpg",
       ratio: 1.333
      }
     ]
    },
    {
     h: 151,
     items: [
      {
       src: "/neha-mukesh-anniversary/photos/c2-01.jpg",
       ratio: 1.778,
       caption: "2002"
      },
      {
       src: "/neha-mukesh-anniversary/photos/c2-02.jpg",
       ratio: 1.501,
       caption: "2002"
      },
      {
       src: "/neha-mukesh-anniversary/photos/c2-05.jpg",
       ratio: 1,
       caption: "2004"
      }
     ]
    }
   ],
   height: 400,
   scale: 1.24
  },
  right: {
   rows: [
    {
     h: 155.3,
     items: [
      {
       src: "/neha-mukesh-anniversary/photos/c2-06.jpg",
       ratio: 1.494
      },
      {
       src: "/neha-mukesh-anniversary/photos/c2-15.jpg",
       ratio: 1.333
      },
      {
       src: "/neha-mukesh-anniversary/photos/c2-16.jpg",
       ratio: 1.333
      }
     ]
    },
    {
     h: 133.9,
     items: [
      {
       src: "/neha-mukesh-anniversary/photos/c2-08.jpg",
       ratio: 0.75
      },
      {
       src: "/neha-mukesh-anniversary/photos/c2-09.jpg",
       ratio: 1.333,
       caption: "2006"
      },
      {
       src: "/neha-mukesh-anniversary/photos/c2-10.jpg",
       ratio: 1.333
      },
      {
       src: "/neha-mukesh-anniversary/photos/c2-11.jpg",
       ratio: 1.333
      }
     ]
    }
   ],
   height: 330,
   scale: 0.96
  },
  album: []
 },
 3: {
  left: {
   rows: [
    {
     h: 443.7,
     items: [
      {
       src: "/neha-mukesh-anniversary/photos/c3-01.jpg",
       ratio: 1.501,
       caption: "2007"
      }
     ]
    }
   ],
   height: 435,
   scale: 0.98
  },
  right: {
   rows: [
    {
     h: 119.5,
     items: [
      {
       src: "/neha-mukesh-anniversary/photos/c3-02.jpg",
       ratio: 1
      },
      {
       src: "/neha-mukesh-anniversary/photos/c3-03.jpg",
       ratio: 1.333,
       caption: "2009"
      },
      {
       src: "/neha-mukesh-anniversary/photos/c3-04.jpg",
       ratio: 1.494,
       caption: "2010"
      },
      {
       src: "/neha-mukesh-anniversary/photos/c3-05.jpg",
       ratio: 1.494,
       caption: "2011"
      }
     ]
    }
   ],
   height: 155,
   scale: 1.3
  },
  album: []
 },
 4: {
  left: {
   rows: [
    {
     h: 218.5,
     items: [
      {
       src: "/neha-mukesh-anniversary/photos/c4-01.jpg",
       ratio: 1.501,
       caption: "2012"
      },
      {
       src: "/neha-mukesh-anniversary/photos/c4-03.jpg",
       ratio: 1.501,
       caption: "2014"
      }
     ]
    },
    {
     h: 175.4,
     items: [
      {
       src: "/neha-mukesh-anniversary/photos/c4-06.jpg",
       ratio: 0.45
      },
      {
       src: "/neha-mukesh-anniversary/photos/c4-07.jpg",
       ratio: 2.234
      },
      {
       src: "/neha-mukesh-anniversary/photos/c4-08.jpg",
       ratio: 1
      }
     ]
    }
   ],
   height: 460,
   scale: 0.87
  },
  right: {
   rows: [
    {
     h: 303,
     items: [
      {
       src: "/neha-mukesh-anniversary/photos/c4-04.jpg",
       ratio: 1.501,
       caption: "2015"
      },
      {
       src: "/neha-mukesh-anniversary/photos/c4-05.jpg",
       ratio: 0.664,
       caption: "2016"
      }
     ]
    }
   ],
   height: 330,
   scale: 1.09
  },
  album: []
 },
 5: {
  left: {
   rows: [
    {
     h: 139.9,
     items: [
      {
       src: "/neha-mukesh-anniversary/photos/c5-01.jpg",
       ratio: 0.75
      },
      {
       src: "/neha-mukesh-anniversary/photos/c5-25.jpg",
       ratio: 0.795
      },
      {
       src: "/neha-mukesh-anniversary/photos/c5-03.jpg",
       ratio: 1.501
      },
      {
       src: "/neha-mukesh-anniversary/photos/c5-27.jpg",
       ratio: 1.501
      }
     ]
    },
    {
     h: 149,
     items: [
      {
       src: "/neha-mukesh-anniversary/photos/c5-02.jpg",
       ratio: 1.333,
       caption: "2019"
      },
      {
       src: "/neha-mukesh-anniversary/photos/c5-06.jpg",
       ratio: 1.501
      },
      {
       src: "/neha-mukesh-anniversary/photos/c3-01.jpg",
       ratio: 1.501
      }
     ]
    }
   ],
   height: 290,
   scale: 0.95
  },
  right: {
   rows: [
    {
     h: 147.6,
     items: [
      {
       src: "/neha-mukesh-anniversary/photos/c5-09.jpg",
       ratio: 2.222
      },
      {
       src: "/neha-mukesh-anniversary/photos/c5-10.jpg",
       ratio: 2.222
      }
     ]
    },
    {
     h: 155,
     items: [
      {
       src: "/neha-mukesh-anniversary/photos/c2-02.jpg",
       ratio: 1.501
      },
      {
       src: "/neha-mukesh-anniversary/photos/c5-26.jpg",
       ratio: 1.333
      },
      {
       src: "/neha-mukesh-anniversary/photos/c5-13.jpg",
       ratio: 1.333
      }
     ]
    }
   ],
   height: 290,
   scale: 1
  },
  album: [
   {
    rows: [
     {
      h: 732.1,
      items: [
       {
        src: "/neha-mukesh-anniversary/photos/c5-14.jpg",
        ratio: 0.448,
        caption: "Chintamani Theur"
       },
       {
        src: "/neha-mukesh-anniversary/photos/c5-15.jpg",
        ratio: 0.448,
        caption: "Jejuri"
       }
      ]
     }
    ],
    height: 912,
    scale: 1.25
   },
   {
    rows: [
     {
      h: 219.8,
      items: [
       {
        src: "/neha-mukesh-anniversary/photos/c5-16.jpg",
        ratio: 0.75,
        caption: "Lenyadri"
       },
       {
        src: "/neha-mukesh-anniversary/photos/c5-17.jpg",
        ratio: 2.234,
        caption: "Mahaganpati Ranjangaon"
       }
      ]
     },
     {
      h: 278.1,
      items: [
       {
        src: "/neha-mukesh-anniversary/photos/c5-18.jpg",
        ratio: 0.448
       },
       {
        src: "/neha-mukesh-anniversary/photos/c5-19.jpg",
        ratio: 0.641,
        caption: "Pali Ballaeshwar"
       },
       {
        src: "/neha-mukesh-anniversary/photos/c5-20.jpg",
        ratio: 0.75,
        caption: "Shegaon Mahalaxmi"
       },
       {
        src: "/neha-mukesh-anniversary/photos/c5-21.jpg",
        ratio: 0.448
       }
      ]
     },
     {
      h: 392,
      items: [
       {
        src: "/neha-mukesh-anniversary/photos/c5-22.jpg",
        ratio: 0.448,
        caption: "Siddhivinayak Siddhatek"
       },
       {
        src: "/neha-mukesh-anniversary/photos/c5-23.jpg",
        ratio: 0.75,
        caption: "Varadvinayak Mahad"
       },
       {
        src: "/neha-mukesh-anniversary/photos/c5-24.jpg",
        ratio: 0.45
       }
      ]
     }
    ],
    height: 912,
    scale: 1
   }
  ]
 },
 6: {
  left: {
   rows: [
    {
     h: 266,
     items: [
      {
       src: "/neha-mukesh-anniversary/photos/c6-01.jpg",
       ratio: 0.45
      },
      {
       src: "/neha-mukesh-anniversary/photos/c6-02.jpg",
       ratio: 0.646,
       caption: "2022"
      },
      {
       src: "/neha-mukesh-anniversary/photos/c6-03.jpg",
       ratio: 1.333,
       caption: "Maldives · 2023"
      }
     ]
    }
   ],
   height: 338,
   scale: 1.27
  },
  right: {
   rows: [
    {
     h: 181.6,
     items: [
      {
       src: "/neha-mukesh-anniversary/photos/c6-04.jpg",
       ratio: 0.75
      },
      {
       src: "/neha-mukesh-anniversary/photos/c6-05.jpg",
       ratio: 0.448
      },
      {
       src: "/neha-mukesh-anniversary/photos/c6-58.jpg",
       ratio: 0.75,
       pos: "50% 50%"
      },
      {
       src: "/neha-mukesh-anniversary/photos/c6-59.jpg",
       ratio: 0.75,
       pos: "50% 40%"
      },
      {
       src: "/neha-mukesh-anniversary/photos/c6-60.jpg",
       ratio: 0.75,
       pos: "50% 45%"
      }
     ]
    }
   ],
   height: 182,
   scale: 1
  },
  album: [
   {
    rows: [
     {
      h: 147.8,
      items: [
       {
        src: "/neha-mukesh-anniversary/photos/c6-07.jpg",
        ratio: 2.215,
        caption: "Dubai Eye · 2022"
       },
       {
        src: "/neha-mukesh-anniversary/photos/c6-08.jpg",
        ratio: 2.222,
        caption: "Dubai · 2022"
       }
      ]
     },
     {
      h: 188.8,
      items: [
       {
        src: "/neha-mukesh-anniversary/photos/c6-09.jpg",
        ratio: 2.222,
        caption: "2022"
       },
       {
        src: "/neha-mukesh-anniversary/photos/c6-10.jpg",
        ratio: 0.75
       },
       {
        src: "/neha-mukesh-anniversary/photos/c6-11.jpg",
        ratio: 0.45
       }
      ]
     },
     {
      h: 147.6,
      items: [
       {
        src: "/neha-mukesh-anniversary/photos/c6-12.jpg",
        ratio: 2.222,
        caption: "2023"
       },
       {
        src: "/neha-mukesh-anniversary/photos/c6-13.jpg",
        ratio: 2.222,
        caption: "2023"
       }
      ]
     },
     {
      h: 189.1,
      items: [
       {
        src: "/neha-mukesh-anniversary/photos/c6-61.jpg",
        ratio: 1.333,
        pos: "50% 50%"
       },
       {
        src: "/neha-mukesh-anniversary/photos/c6-15.jpg",
        ratio: 0.75
       },
       {
        src: "/neha-mukesh-anniversary/photos/c6-16.jpg",
        ratio: 1.333,
        caption: "2023"
       }
      ]
     },
     {
      h: 197.1,
      items: [
       {
        src: "/neha-mukesh-anniversary/photos/c6-17.jpg",
        ratio: 1.333,
        caption: "2023"
       },
       {
        src: "/neha-mukesh-anniversary/photos/c6-62.jpg",
        ratio: 1.494,
        pos: "40% 35%"
       },
       {
        src: "/neha-mukesh-anniversary/photos/c6-19.jpg",
        ratio: 0.45
       }
      ]
     }
    ],
    height: 910,
    scale: 0.99
   },
   {
    rows: [
     {
      h: 298.5,
      items: [
       {
        src: "/neha-mukesh-anniversary/photos/c6-20.jpg",
        ratio: 0.75
       },
       {
        src: "/neha-mukesh-anniversary/photos/c6-21.jpg",
        ratio: 0.75
       },
       {
        src: "/neha-mukesh-anniversary/photos/c4-05.jpg",
        ratio: 0.664,
        pos: "50% 40%"
       }
      ]
     },
     {
      h: 246.1,
      items: [
       {
        src: "/neha-mukesh-anniversary/photos/c6-63.jpg",
        ratio: 1.333,
        pos: "50% 60%"
       },
       {
        src: "/neha-mukesh-anniversary/photos/c6-29.jpg",
        ratio: 1.333,
        caption: "2024"
       }
      ]
     },
     {
      h: 301.9,
      items: [
       {
        src: "/neha-mukesh-anniversary/photos/c6-64.jpg",
        ratio: 0.75,
        pos: "50% 25%"
       },
       {
        src: "/neha-mukesh-anniversary/photos/c6-26.jpg",
        ratio: 0.448
       },
       {
        src: "/neha-mukesh-anniversary/photos/c6-27.jpg",
        ratio: 0.448
       },
       {
        src: "/neha-mukesh-anniversary/photos/c6-67.jpg",
        ratio: 0.461,
        pos: "50% 35%"
       }
      ]
     }
    ],
    height: 910,
    scale: 1.05
   },
   {
    rows: [
     {
      h: 228,
      items: [
       {
        src: "/neha-mukesh-anniversary/photos/c6-30.jpg",
        ratio: 1.333,
        caption: "2024"
       },
       {
        src: "/neha-mukesh-anniversary/photos/c6-31.jpg",
        ratio: 0.75,
        caption: "2024"
       },
       {
        src: "/neha-mukesh-anniversary/photos/c6-32.jpg",
        ratio: 0.75,
        caption: "2024"
       }
      ]
     },
     {
      h: 212,
      items: [
       {
        src: "/neha-mukesh-anniversary/photos/c6-33.jpg",
        ratio: 0.75,
        caption: "2024"
       },
       {
        src: "/neha-mukesh-anniversary/photos/c6-34.jpg",
        ratio: 0.75,
        caption: "2024"
       },
       {
        src: "/neha-mukesh-anniversary/photos/c6-35.jpg",
        ratio: 0.75,
        caption: "2024"
       },
       {
        src: "/neha-mukesh-anniversary/photos/c6-36.jpg",
        ratio: 0.75,
        caption: "2024"
       }
      ]
     },
     {
      h: 228,
      items: [
       {
        src: "/neha-mukesh-anniversary/photos/c6-37.jpg",
        ratio: 1.333,
        caption: "2024"
       },
       {
        src: "/neha-mukesh-anniversary/photos/c6-38.jpg",
        ratio: 0.75,
        caption: "2024"
       },
       {
        src: "/neha-mukesh-anniversary/photos/c6-39.jpg",
        ratio: 0.75,
        caption: "2024"
       }
      ]
     },
     {
      h: 212,
      items: [
       {
        src: "/neha-mukesh-anniversary/photos/c6-40.jpg",
        ratio: 0.75,
        caption: "2024"
       },
       {
        src: "/neha-mukesh-anniversary/photos/c6-41.jpg",
        ratio: 0.75,
        caption: "2024"
       },
       {
        src: "/neha-mukesh-anniversary/photos/c6-42.jpg",
        ratio: 0.75,
        caption: "2024"
       },
       {
        src: "/neha-mukesh-anniversary/photos/c6-43.jpg",
        ratio: 0.75,
        caption: "2024"
       }
      ]
     }
    ],
    height: 912,
    scale: 1
   },
   {
    rows: [
     {
      h: 177.5,
      items: [
       {
        src: "/neha-mukesh-anniversary/photos/c6-44.jpg",
        ratio: 0.75,
        caption: "2024"
       },
       {
        src: "/neha-mukesh-anniversary/photos/c6-45.jpg",
        ratio: 0.75,
        caption: "2024"
       },
       {
        src: "/neha-mukesh-anniversary/photos/c6-68.jpg",
        ratio: 1.333,
        pos: "50% 65%"
       },
       {
        src: "/neha-mukesh-anniversary/photos/c6-47.jpg",
        ratio: 0.75,
        caption: "2024"
       }
      ]
     },
     {
      h: 237.6,
      items: [
       {
        src: "/neha-mukesh-anniversary/photos/c6-48.jpg",
        ratio: 0.448
       },
       {
        src: "/neha-mukesh-anniversary/photos/c6-49.jpg",
        ratio: 1.333,
        caption: "2024"
       },
       {
        src: "/neha-mukesh-anniversary/photos/c6-50.jpg",
        ratio: 0.448
       },
       {
        src: "/neha-mukesh-anniversary/photos/c6-51.jpg",
        ratio: 0.448
       }
      ]
     },
     {
      h: 246.3,
      items: [
       {
        src: "/neha-mukesh-anniversary/photos/c6-52.jpg",
        ratio: 0.448
       },
       {
        src: "/neha-mukesh-anniversary/photos/c6-53.jpg",
        ratio: 0.448
       },
       {
        src: "/neha-mukesh-anniversary/photos/c6-54.jpg",
        ratio: 0.448
       },
       {
        src: "/neha-mukesh-anniversary/photos/c6-55.jpg",
        ratio: 0.448
       },
       {
        src: "/neha-mukesh-anniversary/photos/c6-56.jpg",
        ratio: 0.75,
        caption: "2025"
       }
      ]
     },
     {
      h: 298.1,
      items: [
       {
        src: "/neha-mukesh-anniversary/photos/c6-57.jpg",
        ratio: 2.234,
        caption: "2025"
       }
      ]
     }
    ],
    height: 912,
    scale: 0.89
   }
  ]
 }
};
