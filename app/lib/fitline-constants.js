export const COUNTRY_DEFAULTS = [
  { name: "India", unit: "cm", sizeStandard: "IN" },
  { name: "United States", unit: "inches", sizeStandard: "US" },
  { name: "United Kingdom", unit: "cm", sizeStandard: "UK" },
  { name: "Canada", unit: "inches", sizeStandard: "US" },
  { name: "Australia", unit: "cm", sizeStandard: "AU" },
  { name: "Germany", unit: "cm", sizeStandard: "EU" },
  { name: "France", unit: "cm", sizeStandard: "EU" },
  { name: "Japan", unit: "cm", sizeStandard: "JP" },
];

export const INTERNATIONAL_COUNTRIES = [
  { code: "US", name: "United States" },
  { code: "UK", name: "United Kingdom" },
  { code: "EU", name: "Europe" },
  { code: "IN", name: "India" },
  { code: "JP", name: "Japan" },
  { code: "AU", name: "Australia" },
  { code: "CN", name: "China" },
  { code: "KR", name: "South Korea" },
  { code: "BR", name: "Brazil" },
  { code: "MX", name: "Mexico" },
  { code: "FR", name: "France" },
  { code: "IT", name: "Italy" },
  { code: "DE", name: "Germany" },
  { code: "AE", name: "UAE" },
  { code: "CA", name: "Canada" },
];

export const TEMPLATES = [
  {
    id: "apparel",
    title: "Apparel",
    subtitle: "tops & tees",
    measurements: ["Chest", "Waist", "Length"],
    rows: [
      {
        id: "xxs",
        size: "XXS",
        intl: {
          US: "0",
          UK: "4",
          EU: "32",
          IN: "32",
          JP: "3",
          AU: "4",
          CN: "155/76A",
          KR: "44",
          BR: "34",
          MX: "26",
          FR: "32",
          IT: "36",
          DE: "32",
          AE: "32",
          CA: "0",
        },
        values: { Chest: "81 to 86", Waist: "66", Length: "64" },
      },
      {
        id: "xs",
        size: "XS",
        intl: {
          US: "2",
          UK: "6",
          EU: "34",
          IN: "34",
          JP: "5",
          AU: "6",
          CN: "160/80A",
          KR: "55",
          BR: "36",
          MX: "28",
          FR: "34",
          IT: "38",
          DE: "34",
          AE: "34",
          CA: "2",
        },
        values: { Chest: "86 to 91", Waist: "71", Length: "66" },
      },
      {
        id: "s",
        size: "S",
        intl: {
          US: "4",
          UK: "8",
          EU: "36",
          IN: "36",
          JP: "7",
          AU: "8",
          CN: "165/84A",
          KR: "66",
          BR: "38",
          MX: "30",
          FR: "36",
          IT: "40",
          DE: "36",
          AE: "36",
          CA: "4",
        },
        values: { Chest: "91 to 96", Waist: "76", Length: "69" },
      },
      {
        id: "m",
        size: "M",
        intl: {
          US: "6",
          UK: "10",
          EU: "38",
          IN: "38",
          JP: "9",
          AU: "10",
          CN: "170/88A",
          KR: "77",
          BR: "40",
          MX: "32",
          FR: "38",
          IT: "42",
          DE: "38",
          AE: "38",
          CA: "6",
        },
        values: { Chest: "96 to 101", Waist: "81", Length: "72" },
      },
      {
        id: "l",
        size: "L",
        intl: {
          US: "8",
          UK: "12",
          EU: "40",
          IN: "40",
          JP: "11",
          AU: "12",
          CN: "175/92A",
          KR: "88",
          BR: "42",
          MX: "34",
          FR: "40",
          IT: "44",
          DE: "40",
          AE: "40",
          CA: "8",
        },
        values: { Chest: "101 to 106", Waist: "86", Length: "74" },
      },
      {
        id: "xl",
        size: "XL",
        intl: {
          US: "10",
          UK: "14",
          EU: "42",
          IN: "42",
          JP: "13",
          AU: "14",
          CN: "180/96A",
          KR: "99",
          BR: "44",
          MX: "36",
          FR: "42",
          IT: "46",
          DE: "42",
          AE: "42",
          CA: "10",
        },
        values: { Chest: "106 to 112", Waist: "91", Length: "76" },
      },
      {
        id: "xxl",
        size: "XXL",
        intl: {
          US: "12",
          UK: "16",
          EU: "44",
          IN: "44",
          JP: "15",
          AU: "16",
          CN: "185/100A",
          KR: "105",
          BR: "46",
          MX: "38",
          FR: "44",
          IT: "48",
          DE: "44",
          AE: "44",
          CA: "12",
        },
        values: { Chest: "112 to 118", Waist: "97", Length: "78" },
      },
      {
        id: "3xl",
        size: "3XL",
        intl: {
          US: "14",
          UK: "18",
          EU: "46",
          IN: "46",
          JP: "17",
          AU: "18",
          CN: "190/104A",
          KR: "110",
          BR: "48",
          MX: "40",
          FR: "46",
          IT: "50",
          DE: "46",
          AE: "46",
          CA: "14",
        },
        values: { Chest: "118 to 124", Waist: "103", Length: "80" },
      },
    ],
  },
  {
    id: "footwear",
    title: "Footwear",
    subtitle: "US / EU / cm",
    measurements: ["Foot length"],
    rows: [
      {
        id: "f0",
        size: "6",
        intl: {
          US: "6",
          UK: "5",
          EU: "39",
          IN: "5",
          JP: "24",
          AU: "6",
          CN: "38",
          KR: "240",
          BR: "37",
          MX: "24",
          FR: "39",
          IT: "39",
          DE: "39",
          AE: "39",
          CA: "6",
        },
        values: { "Foot length": "24" },
      },
      {
        id: "f1",
        size: "7",
        intl: {
          US: "7",
          UK: "6",
          EU: "40",
          IN: "6",
          JP: "25",
          AU: "7",
          CN: "40",
          KR: "250",
          BR: "38",
          MX: "25",
          FR: "40",
          IT: "40",
          DE: "40",
          AE: "40",
          CA: "7",
        },
        values: { "Foot length": "25" },
      },
      {
        id: "f2",
        size: "8",
        intl: {
          US: "8",
          UK: "7",
          EU: "41",
          IN: "7",
          JP: "26",
          AU: "8",
          CN: "41",
          KR: "260",
          BR: "39",
          MX: "26",
          FR: "41",
          IT: "41",
          DE: "41",
          AE: "41",
          CA: "8",
        },
        values: { "Foot length": "26" },
      },
      {
        id: "f3",
        size: "9",
        intl: {
          US: "9",
          UK: "8",
          EU: "42",
          IN: "8",
          JP: "27",
          AU: "9",
          CN: "42",
          KR: "270",
          BR: "40",
          MX: "27",
          FR: "42",
          IT: "42",
          DE: "42",
          AE: "42",
          CA: "9",
        },
        values: { "Foot length": "27" },
      },
      {
        id: "f4",
        size: "10",
        intl: {
          US: "10",
          UK: "9",
          EU: "43",
          IN: "9",
          JP: "28",
          AU: "10",
          CN: "43",
          KR: "280",
          BR: "41",
          MX: "28",
          FR: "43",
          IT: "43",
          DE: "43",
          AE: "43",
          CA: "10",
        },
        values: { "Foot length": "28" },
      },
      {
        id: "f5",
        size: "11",
        intl: {
          US: "11",
          UK: "10",
          EU: "44",
          IN: "10",
          JP: "29",
          AU: "11",
          CN: "44",
          KR: "290",
          BR: "42",
          MX: "29",
          FR: "44",
          IT: "44",
          DE: "44",
          AE: "44",
          CA: "11",
        },
        values: { "Foot length": "29" },
      },
      {
        id: "f6",
        size: "12",
        intl: {
          US: "12",
          UK: "11",
          EU: "45",
          IN: "11",
          JP: "30",
          AU: "12",
          CN: "45",
          KR: "300",
          BR: "43",
          MX: "30",
          FR: "45",
          IT: "45",
          DE: "45",
          AE: "45",
          CA: "12",
        },
        values: { "Foot length": "30" },
      },
      {
        id: "f7",
        size: "13",
        intl: {
          US: "13",
          UK: "12",
          EU: "46",
          IN: "12",
          JP: "31",
          AU: "13",
          CN: "46",
          KR: "310",
          BR: "44",
          MX: "31",
          FR: "46",
          IT: "46",
          DE: "46",
          AE: "46",
          CA: "13",
        },
        values: { "Foot length": "31" },
      },
    ],
  },
  {
    id: "rings",
    title: "Rings",
    subtitle: "inner diameter",
    measurements: ["Diameter", "Circumference"],
    rows: [
      {
        id: "r0",
        size: "4",
        intl: {
          US: "4",
          UK: "H 1/2",
          EU: "47",
          IN: "7",
          JP: "7",
          AU: "H 1/2",
          CN: "7",
          KR: "7",
          BR: "10",
          MX: "4",
          FR: "47",
          IT: "7",
          DE: "14.9",
          AE: "7",
          CA: "4",
        },
        values: { Diameter: "1.5", Circumference: "4.7" },
      },
      {
        id: "r1",
        size: "5",
        intl: {
          US: "5",
          UK: "J 1/2",
          EU: "49",
          IN: "9",
          JP: "9",
          AU: "J 1/2",
          CN: "9",
          KR: "9",
          BR: "12",
          MX: "5",
          FR: "49",
          IT: "9",
          DE: "15.7",
          AE: "9",
          CA: "5",
        },
        values: { Diameter: "1.6", Circumference: "4.9" },
      },
      {
        id: "r2",
        size: "6",
        intl: {
          US: "6",
          UK: "L 1/2",
          EU: "52",
          IN: "12",
          JP: "11",
          AU: "L 1/2",
          CN: "12",
          KR: "11",
          BR: "14",
          MX: "6",
          FR: "52",
          IT: "12",
          DE: "16.5",
          AE: "12",
          CA: "6",
        },
        values: { Diameter: "1.7", Circumference: "5.2" },
      },
      {
        id: "r3",
        size: "7",
        intl: {
          US: "7",
          UK: "N 1/2",
          EU: "54",
          IN: "14",
          JP: "14",
          AU: "N 1/2",
          CN: "14",
          KR: "13",
          BR: "16",
          MX: "7",
          FR: "54",
          IT: "14",
          DE: "17.3",
          AE: "14",
          CA: "7",
        },
        values: { Diameter: "1.7", Circumference: "5.4" },
      },
      {
        id: "r4",
        size: "8",
        intl: {
          US: "8",
          UK: "P 1/2",
          EU: "57",
          IN: "17",
          JP: "16",
          AU: "P 1/2",
          CN: "17",
          KR: "16",
          BR: "18",
          MX: "8",
          FR: "57",
          IT: "17",
          DE: "18.1",
          AE: "17",
          CA: "8",
        },
        values: { Diameter: "1.8", Circumference: "5.7" },
      },
      {
        id: "r5",
        size: "9",
        intl: {
          US: "9",
          UK: "R 1/2",
          EU: "60",
          IN: "19",
          JP: "18",
          AU: "R 1/2",
          CN: "19",
          KR: "18",
          BR: "21",
          MX: "9",
          FR: "60",
          IT: "19",
          DE: "19.0",
          AE: "19",
          CA: "9",
        },
        values: { Diameter: "1.9", Circumference: "6.0" },
      },
      {
        id: "r6",
        size: "10",
        intl: {
          US: "10",
          UK: "T 1/2",
          EU: "62",
          IN: "22",
          JP: "20",
          AU: "T 1/2",
          CN: "21",
          KR: "21",
          BR: "24",
          MX: "10",
          FR: "62",
          IT: "22",
          DE: "19.8",
          AE: "22",
          CA: "10",
        },
        values: { Diameter: "2.0", Circumference: "6.2" },
      },
      {
        id: "r7",
        size: "11",
        intl: {
          US: "11",
          UK: "V 1/2",
          EU: "65",
          IN: "25",
          JP: "23",
          AU: "V 1/2",
          CN: "23",
          KR: "23",
          BR: "26",
          MX: "11",
          FR: "65",
          IT: "25",
          DE: "20.6",
          AE: "25",
          CA: "11",
        },
        values: { Diameter: "2.1", Circumference: "6.5" },
      },
      {
        id: "r8",
        size: "12",
        intl: {
          US: "12",
          UK: "X 1/2",
          EU: "67",
          IN: "27",
          JP: "25",
          AU: "X 1/2",
          CN: "25",
          KR: "26",
          BR: "29",
          MX: "12",
          FR: "67",
          IT: "27",
          DE: "21.4",
          AE: "27",
          CA: "12",
        },
        values: { Diameter: "2.1", Circumference: "6.8" },
      },
    ],
  },
  {
    id: "kids",
    title: "Kids",
    subtitle: "by age",
    measurements: ["Height", "Chest"],
    rows: [
      {
        id: "k1",
        size: "2Y",
        intl: {
          US: "2T",
          UK: "2-3",
          EU: "92",
          IN: "2-3Y",
          JP: "90",
          AU: "2",
          CN: "90/52",
          KR: "90",
          BR: "2",
          MX: "2",
          FR: "2A",
          IT: "2A",
          DE: "92",
          AE: "2-3",
          CA: "2T",
        },
        values: { Height: "86 to 92", Chest: "53" },
      },
      {
        id: "k2",
        size: "4Y",
        intl: {
          US: "4T",
          UK: "3-4",
          EU: "104",
          IN: "3-4Y",
          JP: "100",
          AU: "4",
          CN: "100/56",
          KR: "100",
          BR: "4",
          MX: "4",
          FR: "4A",
          IT: "4A",
          DE: "104",
          AE: "3-4",
          CA: "4T",
        },
        values: { Height: "98 to 104", Chest: "56" },
      },
      {
        id: "k3",
        size: "6Y",
        intl: {
          US: "6",
          UK: "5-6",
          EU: "116",
          IN: "5-6Y",
          JP: "120",
          AU: "6",
          CN: "120/60",
          KR: "120",
          BR: "6",
          MX: "6",
          FR: "6A",
          IT: "6A",
          DE: "116",
          AE: "5-6",
          CA: "6",
        },
        values: { Height: "110 to 116", Chest: "60" },
      },
      {
        id: "k4",
        size: "8Y",
        intl: {
          US: "8",
          UK: "7-8",
          EU: "128",
          IN: "7-8Y",
          JP: "130",
          AU: "8",
          CN: "130/64",
          KR: "130",
          BR: "8",
          MX: "8",
          FR: "8A",
          IT: "8A",
          DE: "128",
          AE: "7-8",
          CA: "8",
        },
        values: { Height: "122 to 128", Chest: "64" },
      },
      {
        id: "k5",
        size: "10Y",
        intl: {
          US: "10",
          UK: "9-10",
          EU: "140",
          IN: "9-10Y",
          JP: "140",
          AU: "10",
          CN: "140/68",
          KR: "140",
          BR: "10",
          MX: "10",
          FR: "10A",
          IT: "10A",
          DE: "140",
          AE: "9-10",
          CA: "10",
        },
        values: { Height: "134 to 140", Chest: "70" },
      },
      {
        id: "k6",
        size: "12Y",
        intl: {
          US: "12",
          UK: "11-12",
          EU: "152",
          IN: "11-12Y",
          JP: "150",
          AU: "12",
          CN: "150/72",
          KR: "150",
          BR: "12",
          MX: "12",
          FR: "12A",
          IT: "12A",
          DE: "152",
          AE: "11-12",
          CA: "12",
        },
        values: { Height: "146 to 152", Chest: "76" },
      },
      {
        id: "k7",
        size: "14Y",
        intl: {
          US: "14",
          UK: "13-14",
          EU: "164",
          IN: "13-14Y",
          JP: "160",
          AU: "14",
          CN: "160/78",
          KR: "160",
          BR: "14",
          MX: "14",
          FR: "14A",
          IT: "14A",
          DE: "164",
          AE: "13-14",
          CA: "14",
        },
        values: { Height: "158 to 164", Chest: "82" },
      },
    ],
  },
  {
    id: "intimates",
    title: "Intimates",
    subtitle: "band & cup",
    measurements: ["Underbust", "Bust"],
    rows: [
      {
        id: "i0",
        size: "30A",
        intl: {
          US: "30A",
          UK: "30A",
          EU: "65A",
          IN: "30A",
          JP: "A65",
          AU: "8A",
          CN: "65A",
          KR: "65A",
          BR: "38",
          MX: "30A",
          FR: "80A",
          IT: "1A",
          DE: "65A",
          AE: "30A",
          CA: "30A",
        },
        values: { Underbust: "63 to 67", Bust: "76 to 78" },
      },
      {
        id: "i1",
        size: "32A",
        intl: {
          US: "32A",
          UK: "32A",
          EU: "70A",
          IN: "32A",
          JP: "A70",
          AU: "10A",
          CN: "70A",
          KR: "70A",
          BR: "40",
          MX: "32A",
          FR: "85A",
          IT: "2A",
          DE: "70A",
          AE: "32A",
          CA: "32A",
        },
        values: { Underbust: "68 to 72", Bust: "81 to 83" },
      },
      {
        id: "i2",
        size: "32B",
        intl: {
          US: "32B",
          UK: "32B",
          EU: "70B",
          IN: "32B",
          JP: "B70",
          AU: "10B",
          CN: "70B",
          KR: "70B",
          BR: "40",
          MX: "32B",
          FR: "85B",
          IT: "2B",
          DE: "70B",
          AE: "32B",
          CA: "32B",
        },
        values: { Underbust: "68 to 72", Bust: "83 to 85" },
      },
      {
        id: "i3",
        size: "34B",
        intl: {
          US: "34B",
          UK: "34B",
          EU: "75B",
          IN: "34B",
          JP: "B75",
          AU: "12B",
          CN: "75B",
          KR: "75B",
          BR: "42",
          MX: "34B",
          FR: "90B",
          IT: "3B",
          DE: "75B",
          AE: "34B",
          CA: "34B",
        },
        values: { Underbust: "73 to 77", Bust: "88 to 90" },
      },
      {
        id: "i4",
        size: "34C",
        intl: {
          US: "34C",
          UK: "34C",
          EU: "75C",
          IN: "34C",
          JP: "C75",
          AU: "12C",
          CN: "75C",
          KR: "75C",
          BR: "42",
          MX: "34C",
          FR: "90C",
          IT: "3C",
          DE: "75C",
          AE: "34C",
          CA: "34C",
        },
        values: { Underbust: "73 to 77", Bust: "90 to 92" },
      },
      {
        id: "i5",
        size: "36C",
        intl: {
          US: "36C",
          UK: "36C",
          EU: "80C",
          IN: "36C",
          JP: "C80",
          AU: "14C",
          CN: "80C",
          KR: "80C",
          BR: "44",
          MX: "36C",
          FR: "95C",
          IT: "4C",
          DE: "80C",
          AE: "36C",
          CA: "36C",
        },
        values: { Underbust: "78 to 82", Bust: "95 to 97" },
      },
      {
        id: "i6",
        size: "36D",
        intl: {
          US: "36D",
          UK: "36D",
          EU: "80D",
          IN: "36D",
          JP: "D80",
          AU: "14D",
          CN: "80D",
          KR: "80D",
          BR: "44",
          MX: "36D",
          FR: "95D",
          IT: "4D",
          DE: "80D",
          AE: "36D",
          CA: "36D",
        },
        values: { Underbust: "78 to 82", Bust: "97 to 99" },
      },
      {
        id: "i7",
        size: "38D",
        intl: {
          US: "38D",
          UK: "38D",
          EU: "85D",
          IN: "38D",
          JP: "D85",
          AU: "16D",
          CN: "85D",
          KR: "85D",
          BR: "46",
          MX: "38D",
          FR: "100D",
          IT: "5D",
          DE: "85D",
          AE: "38D",
          CA: "38D",
        },
        values: { Underbust: "83 to 87", Bust: "102 to 104" },
      },
    ],
  },
  {
    id: "custom",
    title: "Custom",
    subtitle: "your own product",
    measurements: ["Width", "Length"],
    rows: [
      {
        id: "c0",
        size: "XS",
        intl: {
          US: "XS",
          UK: "XS",
          EU: "XS",
          IN: "XS",
          JP: "XS",
          AU: "XS",
          CN: "160/80A",
          KR: "55",
          BR: "PP",
          MX: "XS",
          FR: "XS",
          IT: "XS",
          DE: "XS",
          AE: "XS",
          CA: "XS",
        },
        values: { Width: "44", Length: "65" },
      },
      {
        id: "c1",
        size: "S",
        intl: {
          US: "S",
          UK: "S",
          EU: "S",
          IN: "S",
          JP: "S",
          AU: "S",
          CN: "165/84A",
          KR: "66",
          BR: "P",
          MX: "S",
          FR: "S",
          IT: "S",
          DE: "S",
          AE: "S",
          CA: "S",
        },
        values: { Width: "48", Length: "68" },
      },
      {
        id: "c2",
        size: "M",
        intl: {
          US: "M",
          UK: "M",
          EU: "M",
          IN: "M",
          JP: "M",
          AU: "M",
          CN: "170/88A",
          KR: "77",
          BR: "M",
          MX: "M",
          FR: "M",
          IT: "M",
          DE: "M",
          AE: "M",
          CA: "M",
        },
        values: { Width: "52", Length: "71" },
      },
      {
        id: "c3",
        size: "L",
        intl: {
          US: "L",
          UK: "L",
          EU: "L",
          IN: "L",
          JP: "L",
          AU: "L",
          CN: "175/92A",
          KR: "88",
          BR: "G",
          MX: "L",
          FR: "L",
          IT: "L",
          DE: "L",
          AE: "L",
          CA: "L",
        },
        values: { Width: "56", Length: "74" },
      },
      {
        id: "c4",
        size: "XL",
        intl: {
          US: "XL",
          UK: "XL",
          EU: "XL",
          IN: "XL",
          JP: "XL",
          AU: "XL",
          CN: "180/96A",
          KR: "99",
          BR: "GG",
          MX: "XL",
          FR: "XL",
          IT: "XL",
          DE: "XL",
          AE: "XL",
          CA: "XL",
        },
        values: { Width: "60", Length: "77" },
      },
      {
        id: "c5",
        size: "XXL",
        intl: {
          US: "XXL",
          UK: "XXL",
          EU: "XXL",
          IN: "XXL",
          JP: "XXL",
          AU: "XXL",
          CN: "185/100A",
          KR: "105",
          BR: "XGG",
          MX: "XXL",
          FR: "XXL",
          IT: "XXL",
          DE: "XXL",
          AE: "XXL",
          CA: "XXL",
        },
        values: { Width: "64", Length: "80" },
      },
    ],
  },
];

function normalizeSizeKey(sizeLabel) {
  const key = String(sizeLabel || "")
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "");
  if (key === "2XL") return "XXL";
  if (key === "XXXL") return "3XL";
  return key;
}

export function getIntlSizesForRow(templateId, sizeLabel, rowIndex = 0) {
  const normalizedSize = normalizeSizeKey(sizeLabel);
  const preferredTemplate =
    TEMPLATES.find((t) => t.id === templateId) || TEMPLATES[0];

  const matchInPreferred = preferredTemplate.rows.find(
    (r) => normalizeSizeKey(r.size) === normalizedSize,
  );
  if (matchInPreferred?.intl) {
    return { ...matchInPreferred.intl };
  }

  for (const tmpl of TEMPLATES) {
    const matchInAny = tmpl.rows.find(
      (r) => normalizeSizeKey(r.size) === normalizedSize,
    );
    if (matchInAny?.intl) {
      return { ...matchInAny.intl };
    }
  }

  // Fallback progressive sizing for newly added custom sizes
  const idx = Math.max(0, Number(rowIndex) || 0);
  const baseEven = (idx + 1) * 2;
  const fallbackLabel = String(sizeLabel || `Size ${idx + 1}`).trim();
  const baseMap = {
    US: String(baseEven),
    UK: String(baseEven + 4),
    EU: String(32 + baseEven),
    IN: String(32 + baseEven),
    JP: String(3 + baseEven),
    AU: String(baseEven + 4),
    CN: fallbackLabel,
    KR: String(44 + idx * 11),
    BR: String(34 + baseEven),
    MX: String(26 + baseEven),
    FR: String(32 + baseEven),
    IT: String(36 + baseEven),
    DE: String(32 + baseEven),
    AE: String(32 + baseEven),
    CA: String(baseEven),
  };

  const result = {};
  INTERNATIONAL_COUNTRIES.forEach(({ code }) => {
    result[code] = baseMap[code] || fallbackLabel;
  });
  return result;
}

export function populateRowIntl(row, templateId = "apparel", rowIndex = 0) {
  const defaults = getIntlSizesForRow(templateId, row?.size, rowIndex);
  const currentIntl = row?.intl || {};
  const merged = { ...defaults };

  INTERNATIONAL_COUNTRIES.forEach(({ code }) => {
    const existing = currentIntl[code];
    if (
      existing !== undefined &&
      existing !== null &&
      String(existing).trim() !== "" &&
      String(existing).trim() !== "-"
    ) {
      merged[code] = String(existing);
    }
  });

  return {
    ...row,
    intl: merged,
  };
}

const SLIM_ALPHA_SIZES = ["XXS", "XS", "S", "M", "L", "XL", "XXL"];
const STANDARD_ALPHA_SIZES = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "3XL"];
const EXTENDED_ALPHA_SIZES = ["XS", "S", "M", "L", "XL", "XXL", "3XL", "4XL"];

const FIT_NOTE_BY_OFFSET = {
  "-1": "Runs small",
  0: "True to size",
  1: "Runs relaxed",
};

const RAW_BRAND_CATALOG = [
  // Top 6 default selected
  { id: "zara", name: "Zara", selected: true, offset: -1, sizes: SLIM_ALPHA_SIZES },
  { id: "hm", name: "H&M", selected: true, offset: 1, sizes: EXTENDED_ALPHA_SIZES },
  { id: "uniqlo", name: "Uniqlo", selected: true, offset: 0, sizes: STANDARD_ALPHA_SIZES },
  { id: "nike", name: "Nike", selected: true, offset: 0, sizes: EXTENDED_ALPHA_SIZES },
  { id: "adidas", name: "Adidas", selected: true, offset: 0, sizes: EXTENDED_ALPHA_SIZES },
  { id: "levis", name: "Levi's", selected: true, offset: 0, sizes: STANDARD_ALPHA_SIZES },

  // Global High Street & Fast Fashion
  { id: "mango", name: "Mango", offset: -1, sizes: SLIM_ALPHA_SIZES },
  { id: "gap", name: "Gap", offset: 1, sizes: EXTENDED_ALPHA_SIZES },
  { id: "asos", name: "ASOS", offset: 0, sizes: EXTENDED_ALPHA_SIZES },
  { id: "shein", name: "Shein", offset: -1, sizes: SLIM_ALPHA_SIZES },
  { id: "pull_bear", name: "Pull&Bear", offset: -1, sizes: SLIM_ALPHA_SIZES },
  { id: "bershka", name: "Bershka", offset: -1, sizes: SLIM_ALPHA_SIZES },
  { id: "stradivarius", name: "Stradivarius", offset: -1, sizes: SLIM_ALPHA_SIZES },
  { id: "massimo_dutti", name: "Massimo Dutti", offset: -1, sizes: SLIM_ALPHA_SIZES },
  { id: "cos", name: "COS", offset: 1, sizes: STANDARD_ALPHA_SIZES },
  { id: "arket", name: "Arket", offset: 1, sizes: STANDARD_ALPHA_SIZES },
  { id: "other_stories", name: "& Other Stories", offset: 0, sizes: SLIM_ALPHA_SIZES },
  { id: "weekday", name: "Weekday", offset: 1, sizes: STANDARD_ALPHA_SIZES },
  { id: "monki", name: "Monki", offset: 1, sizes: STANDARD_ALPHA_SIZES },
  { id: "oysho", name: "Oysho", offset: -1, sizes: SLIM_ALPHA_SIZES },
  { id: "forever_21", name: "Forever 21", offset: -1, sizes: EXTENDED_ALPHA_SIZES },
  { id: "old_navy", name: "Old Navy", offset: 1, sizes: EXTENDED_ALPHA_SIZES },
  { id: "banana_republic", name: "Banana Republic", offset: 1, sizes: STANDARD_ALPHA_SIZES },
  { id: "express", name: "Express", offset: 0, sizes: STANDARD_ALPHA_SIZES },
  { id: "marks_spencer", name: "Marks & Spencer", offset: 1, sizes: EXTENDED_ALPHA_SIZES },
  { id: "next", name: "Next", offset: 0, sizes: STANDARD_ALPHA_SIZES },
  { id: "topshop", name: "Topshop", offset: -1, sizes: SLIM_ALPHA_SIZES },
  { id: "river_island", name: "River Island", offset: 0, sizes: STANDARD_ALPHA_SIZES },
  { id: "boohoo", name: "Boohoo", offset: -1, sizes: EXTENDED_ALPHA_SIZES },
  { id: "prettylittlething", name: "PrettyLittleThing", offset: -1, sizes: EXTENDED_ALPHA_SIZES },
  { id: "fashion_nova", name: "Fashion Nova", offset: -1, sizes: EXTENDED_ALPHA_SIZES },
  { id: "new_look", name: "New Look", offset: 0, sizes: STANDARD_ALPHA_SIZES },
  { id: "primark", name: "Primark", offset: 0, sizes: STANDARD_ALPHA_SIZES },

  // US & Casual Classics
  { id: "abercrombie", name: "Abercrombie & Fitch", offset: 0, sizes: STANDARD_ALPHA_SIZES },
  { id: "hollister", name: "Hollister", offset: -1, sizes: SLIM_ALPHA_SIZES },
  { id: "american_eagle", name: "American Eagle", offset: 1, sizes: EXTENDED_ALPHA_SIZES },
  { id: "aerie", name: "Aerie", offset: 1, sizes: EXTENDED_ALPHA_SIZES },
  { id: "j_crew", name: "J.Crew", offset: 0, sizes: STANDARD_ALPHA_SIZES },
  { id: "madewell", name: "Madewell", offset: 1, sizes: STANDARD_ALPHA_SIZES },
  { id: "urban_outfitters", name: "Urban Outfitters", offset: 0, sizes: STANDARD_ALPHA_SIZES },
  { id: "free_people", name: "Free People", offset: 1, sizes: STANDARD_ALPHA_SIZES },
  { id: "anthropologie", name: "Anthropologie", offset: 0, sizes: STANDARD_ALPHA_SIZES },
  { id: "everlane", name: "Everlane", offset: 0, sizes: STANDARD_ALPHA_SIZES },
  { id: "reformation", name: "Reformation", offset: -1, sizes: SLIM_ALPHA_SIZES },
  { id: "aritzia", name: "Aritzia", offset: -1, sizes: SLIM_ALPHA_SIZES },
  { id: "skims", name: "Skims", offset: -1, sizes: EXTENDED_ALPHA_SIZES },
  { id: "victorias_secret", name: "Victoria's Secret", offset: 0, sizes: STANDARD_ALPHA_SIZES },
  { id: "savage_x_fenty", name: "Savage X Fenty", offset: 0, sizes: EXTENDED_ALPHA_SIZES },
  { id: "lucky_brand", name: "Lucky Brand", offset: 1, sizes: STANDARD_ALPHA_SIZES },
  { id: "eddie_bauer", name: "Eddie Bauer", offset: 1, sizes: EXTENDED_ALPHA_SIZES },
  { id: "ll_bean", name: "L.L.Bean", offset: 1, sizes: EXTENDED_ALPHA_SIZES },
  { id: "aeropostale", name: "Aeropostale", offset: 0, sizes: STANDARD_ALPHA_SIZES },

  // Athleisure, Sportswear & Outdoor
  { id: "puma", name: "Puma", offset: 0, sizes: STANDARD_ALPHA_SIZES },
  { id: "reebok", name: "Reebok", offset: 0, sizes: STANDARD_ALPHA_SIZES },
  { id: "new_balance", name: "New Balance", offset: 0, sizes: EXTENDED_ALPHA_SIZES },
  { id: "under_armour", name: "Under Armour", offset: 0, sizes: EXTENDED_ALPHA_SIZES },
  { id: "lululemon", name: "Lululemon", offset: -1, sizes: SLIM_ALPHA_SIZES },
  { id: "gymshark", name: "Gymshark", offset: -1, sizes: SLIM_ALPHA_SIZES },
  { id: "alo_yoga", name: "Alo Yoga", offset: -1, sizes: SLIM_ALPHA_SIZES },
  { id: "fabletics", name: "Fabletics", offset: 0, sizes: EXTENDED_ALPHA_SIZES },
  { id: "vuori", name: "Vuori", offset: 0, sizes: STANDARD_ALPHA_SIZES },
  { id: "patagonia", name: "Patagonia", offset: 1, sizes: STANDARD_ALPHA_SIZES },
  { id: "north_face", name: "The North Face", offset: 0, sizes: STANDARD_ALPHA_SIZES },
  { id: "columbia", name: "Columbia", offset: 1, sizes: EXTENDED_ALPHA_SIZES },
  { id: "arcteryx", name: "Arc'teryx", offset: 0, sizes: STANDARD_ALPHA_SIZES },
  { id: "salomon", name: "Salomon", offset: -1, sizes: SLIM_ALPHA_SIZES },
  { id: "asics", name: "ASICS", offset: -1, sizes: SLIM_ALPHA_SIZES },
  { id: "hoka", name: "Hoka", offset: 0, sizes: STANDARD_ALPHA_SIZES },
  { id: "on_running", name: "On Running", offset: 0, sizes: STANDARD_ALPHA_SIZES },
  { id: "brooks", name: "Brooks", offset: 0, sizes: STANDARD_ALPHA_SIZES },
  { id: "saucony", name: "Saucony", offset: 0, sizes: STANDARD_ALPHA_SIZES },
  { id: "fila", name: "Fila", offset: 0, sizes: STANDARD_ALPHA_SIZES },
  { id: "champion", name: "Champion", offset: 1, sizes: EXTENDED_ALPHA_SIZES },
  { id: "kappa", name: "Kappa", offset: -1, sizes: SLIM_ALPHA_SIZES },
  { id: "umbro", name: "Umbro", offset: 0, sizes: STANDARD_ALPHA_SIZES },
  { id: "oakley", name: "Oakley", offset: 0, sizes: STANDARD_ALPHA_SIZES },
  { id: "mizuno", name: "Mizuno", offset: -1, sizes: SLIM_ALPHA_SIZES },

  // Footwear & Skate / Surf Heritage
  { id: "converse", name: "Converse", offset: 1, sizes: STANDARD_ALPHA_SIZES },
  { id: "vans", name: "Vans", offset: 0, sizes: STANDARD_ALPHA_SIZES },
  { id: "timberland", name: "Timberland", offset: 1, sizes: STANDARD_ALPHA_SIZES },
  { id: "dr_martens", name: "Dr. Martens", offset: 1, sizes: STANDARD_ALPHA_SIZES },
  { id: "birkenstock", name: "Birkenstock", offset: 1, sizes: STANDARD_ALPHA_SIZES },
  { id: "crocs", name: "Crocs", offset: 1, sizes: STANDARD_ALPHA_SIZES },
  { id: "skechers", name: "Skechers", offset: 0, sizes: STANDARD_ALPHA_SIZES },
  { id: "ugg", name: "UGG", offset: 1, sizes: STANDARD_ALPHA_SIZES },
  { id: "clarks", name: "Clarks", offset: 0, sizes: STANDARD_ALPHA_SIZES },
  { id: "aldo", name: "Aldo", offset: 0, sizes: STANDARD_ALPHA_SIZES },
  { id: "steve_madden", name: "Steve Madden", offset: 0, sizes: STANDARD_ALPHA_SIZES },
  { id: "cole_haan", name: "Cole Haan", offset: 0, sizes: STANDARD_ALPHA_SIZES },
  { id: "allbirds", name: "Allbirds", offset: 0, sizes: STANDARD_ALPHA_SIZES },
  { id: "merrell", name: "Merrell", offset: 0, sizes: STANDARD_ALPHA_SIZES },
  { id: "quiksilver", name: "Quiksilver", offset: 0, sizes: STANDARD_ALPHA_SIZES },
  { id: "billabong", name: "Billabong", offset: 0, sizes: STANDARD_ALPHA_SIZES },
  { id: "roxy", name: "Roxy", offset: -1, sizes: SLIM_ALPHA_SIZES },
  { id: "volcom", name: "Volcom", offset: 0, sizes: STANDARD_ALPHA_SIZES },

  // Denim & Streetwear
  { id: "carhartt_wip", name: "Carhartt WIP", offset: 1, sizes: STANDARD_ALPHA_SIZES },
  { id: "dickies", name: "Dickies", offset: 1, sizes: EXTENDED_ALPHA_SIZES },
  { id: "wrangler", name: "Wrangler", offset: 0, sizes: EXTENDED_ALPHA_SIZES },
  { id: "lee", name: "Lee", offset: 0, sizes: STANDARD_ALPHA_SIZES },
  { id: "diesel", name: "Diesel", offset: -1, sizes: SLIM_ALPHA_SIZES },
  { id: "gstar_raw", name: "G-Star RAW", offset: -1, sizes: SLIM_ALPHA_SIZES },
  { id: "guess", name: "Guess", offset: -1, sizes: SLIM_ALPHA_SIZES },
  { id: "true_religion", name: "True Religion", offset: 0, sizes: STANDARD_ALPHA_SIZES },
  { id: "pepe_jeans", name: "Pepe Jeans", offset: 0, sizes: STANDARD_ALPHA_SIZES },
  { id: "superdry", name: "Superdry", offset: -1, sizes: SLIM_ALPHA_SIZES },
  { id: "stussy", name: "Stussy", offset: 1, sizes: STANDARD_ALPHA_SIZES },
  { id: "supreme", name: "Supreme", offset: 1, sizes: STANDARD_ALPHA_SIZES },
  { id: "palace", name: "Palace", offset: 1, sizes: STANDARD_ALPHA_SIZES },
  { id: "kith", name: "Kith", offset: 1, sizes: STANDARD_ALPHA_SIZES },
  { id: "fog_essentials", name: "Fear of God Essentials", offset: 1, sizes: STANDARD_ALPHA_SIZES },
  { id: "bape", name: "A Bathing Ape", offset: -1, sizes: SLIM_ALPHA_SIZES },

  // Contemporary, Tailoring & Luxury
  { id: "ralph_lauren", name: "Ralph Lauren", offset: 0, sizes: STANDARD_ALPHA_SIZES },
  { id: "tommy_hilfiger", name: "Tommy Hilfiger", offset: 1, sizes: STANDARD_ALPHA_SIZES },
  { id: "calvin_klein", name: "Calvin Klein", offset: 0, sizes: STANDARD_ALPHA_SIZES },
  { id: "hugo_boss", name: "Hugo Boss", offset: 0, sizes: STANDARD_ALPHA_SIZES },
  { id: "lacoste", name: "Lacoste", offset: -1, sizes: SLIM_ALPHA_SIZES },
  { id: "jack_jones", name: "Jack & Jones", offset: 0, sizes: STANDARD_ALPHA_SIZES },
  { id: "only", name: "Only", offset: 0, sizes: SLIM_ALPHA_SIZES },
  { id: "vero_moda", name: "Vero Moda", offset: 0, sizes: SLIM_ALPHA_SIZES },
  { id: "selected_homme", name: "Selected Homme", offset: 0, sizes: STANDARD_ALPHA_SIZES },
  { id: "allsaints", name: "AllSaints", offset: -1, sizes: SLIM_ALPHA_SIZES },
  { id: "ted_baker", name: "Ted Baker", offset: -1, sizes: SLIM_ALPHA_SIZES },
  { id: "reiss", name: "Reiss", offset: -1, sizes: SLIM_ALPHA_SIZES },
  { id: "sandro", name: "Sandro", offset: -1, sizes: SLIM_ALPHA_SIZES },
  { id: "maje", name: "Maje", offset: -1, sizes: SLIM_ALPHA_SIZES },
  { id: "acne_studios", name: "Acne Studios", offset: 1, sizes: SLIM_ALPHA_SIZES },
  { id: "ami_paris", name: "AMI Paris", offset: 0, sizes: SLIM_ALPHA_SIZES },
  { id: "stone_island", name: "Stone Island", offset: -1, sizes: STANDARD_ALPHA_SIZES },
  { id: "burberry", name: "Burberry", offset: 0, sizes: SLIM_ALPHA_SIZES },
  { id: "coach", name: "Coach", offset: 0, sizes: STANDARD_ALPHA_SIZES },
  { id: "michael_kors", name: "Michael Kors", offset: 0, sizes: STANDARD_ALPHA_SIZES },

  // Global & Indian Apparel Favorites
  { id: "muji", name: "Muji", offset: -1, sizes: SLIM_ALPHA_SIZES },
  { id: "fabindia", name: "Fabindia", offset: 1, sizes: EXTENDED_ALPHA_SIZES },
  { id: "biba", name: "Biba", offset: 0, sizes: STANDARD_ALPHA_SIZES },
  { id: "w_woman", name: "W for Woman", offset: 0, sizes: STANDARD_ALPHA_SIZES },
  { id: "allen_solly", name: "Allen Solly", offset: 0, sizes: STANDARD_ALPHA_SIZES },
  { id: "van_heusen", name: "Van Heusen", offset: 0, sizes: STANDARD_ALPHA_SIZES },
  { id: "louis_philippe", name: "Louis Philippe", offset: 0, sizes: STANDARD_ALPHA_SIZES },
  { id: "peter_england", name: "Peter England", offset: 0, sizes: STANDARD_ALPHA_SIZES },
  { id: "rare_rabbit", name: "Rare Rabbit", offset: -1, sizes: SLIM_ALPHA_SIZES },
  { id: "snitch", name: "Snitch", offset: -1, sizes: SLIM_ALPHA_SIZES },
  { id: "souled_store", name: "The Souled Store", offset: 1, sizes: EXTENDED_ALPHA_SIZES },
  { id: "hrx", name: "HRX", offset: 0, sizes: STANDARD_ALPHA_SIZES },
];

export const BRAND_CATALOG = RAW_BRAND_CATALOG.map((brand) => ({
  id: brand.id,
  name: brand.name,
  selected: Boolean(brand.selected),
  offset: brand.offset ?? 0,
  fitNote: FIT_NOTE_BY_OFFSET[String(brand.offset ?? 0)] || "True to size",
  sizes: [...brand.sizes],
}));

export const INITIAL_BRANDS = BRAND_CATALOG.map((brand) => ({ ...brand }));

// Negative offset means this brand runs smaller than standard (matched down one size when converting from it),
// positive offset means this brand runs larger/relaxed. Used to shift recommended row index.
export const BRAND_FIT_OFFSETS = Object.fromEntries(
  BRAND_CATALOG.map((brand) => [brand.name, brand.offset]),
);

const BRAND_CATALOG_BY_ID = new Map(BRAND_CATALOG.map((b) => [b.id, b]));

export function mergeBrandsWithCatalog(savedBrands) {
  if (!Array.isArray(savedBrands) || savedBrands.length === 0) {
    return INITIAL_BRANDS.map((b) => ({ ...b, sizes: [...b.sizes] }));
  }

  const seenIds = new Set();
  const merged = [];

  savedBrands.forEach((saved) => {
    const id = String(saved?.id || "").trim();
    if (!id || seenIds.has(id)) return;
    seenIds.add(id);
    const catalogEntry = BRAND_CATALOG_BY_ID.get(id);
    const offset =
      typeof saved?.offset === "number"
        ? saved.offset
        : (catalogEntry?.offset ?? 0);
    merged.push({
      id,
      name: String(saved?.name || catalogEntry?.name || id),
      selected: Boolean(saved?.selected),
      offset,
      fitNote:
        saved?.fitNote ||
        catalogEntry?.fitNote ||
        FIT_NOTE_BY_OFFSET[String(offset)] ||
        "True to size",
      sizes:
        Array.isArray(saved?.sizes) && saved.sizes.length > 0
          ? saved.sizes
          : [...(catalogEntry?.sizes || STANDARD_ALPHA_SIZES)],
    });
  });

  BRAND_CATALOG.forEach((catalogEntry) => {
    if (seenIds.has(catalogEntry.id)) return;
    merged.push({
      id: catalogEntry.id,
      name: catalogEntry.name,
      selected: false,
      offset: catalogEntry.offset,
      fitNote: catalogEntry.fitNote,
      sizes: [...catalogEntry.sizes],
    });
  });

  return merged;
}

export function getBrandSizesForGuide(brand, guide) {
  const templateId = guide?.templateId || "apparel";
  const rowSizes = (guide?.rows || []).map((r) => r.size).filter(Boolean);
  if (["footwear", "rings", "kids", "intimates"].includes(templateId)) {
    return rowSizes.length > 0 ? rowSizes : STANDARD_ALPHA_SIZES;
  }
  if (Array.isArray(brand?.sizes) && brand.sizes.length > 0) {
    return brand.sizes;
  }
  return rowSizes.length > 0 ? rowSizes : STANDARD_ALPHA_SIZES;
}

export function computeBrandMatchRecommendation(guide, brand, brandSize) {
  const rows = guide?.rows || [];
  const brandName = brand?.name || "Zara";
  const offset =
    typeof brand?.offset === "number"
      ? brand.offset
      : (BRAND_FIT_OFFSETS[brandName] ?? 0);

  if (rows.length === 0) {
    return {
      size: brandSize || "M",
      confidence: "High confidence",
      note: `Matched from ${brandName} size ${brandSize || "M"} on ${guide?.title || "your chart"}.`,
    };
  }

  let idx = rows.findIndex(
    (r) =>
      String(r.size).trim().toLowerCase() ===
      String(brandSize || "").trim().toLowerCase(),
  );

  if (idx === -1) {
    const brandSizes = getBrandSizesForGuide(brand, guide);
    const brandIdx = brandSizes.findIndex(
      (s) =>
        String(s).trim().toLowerCase() ===
        String(brandSize || "").trim().toLowerCase(),
    );
    if (brandIdx !== -1 && brandSizes.length > 1) {
      idx = Math.round((brandIdx / (brandSizes.length - 1)) * (rows.length - 1));
    } else {
      idx = Math.floor(rows.length / 2);
    }
  }

  const targetIdx = Math.max(0, Math.min(rows.length - 1, idx + offset));
  const targetSize = rows[targetIdx]?.size || brandSize;

  return {
    size: targetSize,
    confidence: "High confidence",
    note:
      offset < 0
        ? `${brandName} runs small — matched ${targetSize} on ${guide.title}.`
        : offset > 0
          ? `${brandName} runs relaxed — matched ${targetSize} on ${guide.title}.`
          : `Matched from ${brandName} size ${brandSize} on ${guide.title}.`,
  };
}

function makeDiagramDataUrl(svgInner) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 150" fill="none">${svgInner}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const DIAGRAM_LIBRARY = [
  {
    id: "apparel-measure",
    title: "Tops & Tees",
    subtitle: "Chest · Waist · Length",
    templateId: "apparel",
    url: makeDiagramDataUrl(
      '<rect width="260" height="150" rx="10" fill="#F8FAFC"/>' +
        '<path d="M90 28L70 42L79 60L92 52V122H168V52L181 60L190 42L170 28C163 36 149 41 130 41C111 41 97 36 90 28Z" fill="#FFFFFF" stroke="#1E293B" stroke-width="2" stroke-linejoin="round"/>' +
        '<line x1="92" y1="68" x2="168" y2="68" stroke="#2563EB" stroke-width="2" stroke-dasharray="4 3"/>' +
        '<line x1="92" y1="96" x2="168" y2="96" stroke="#0EA5E9" stroke-width="2" stroke-dasharray="4 3"/>' +
        '<line x1="184" y1="30" x2="184" y2="122" stroke="#64748B" stroke-width="1.6" stroke-dasharray="3 3"/>' +
        '<circle cx="130" cy="68" r="9" fill="#2563EB"/><text x="130" y="71.5" font-family="sans-serif" font-size="10" font-weight="700" fill="#FFF" text-anchor="middle">A</text>' +
        '<circle cx="130" cy="96" r="9" fill="#0EA5E9"/><text x="130" y="99.5" font-family="sans-serif" font-size="10" font-weight="700" fill="#FFF" text-anchor="middle">B</text>' +
        '<circle cx="184" cy="76" r="9" fill="#475569"/><text x="184" y="79.5" font-family="sans-serif" font-size="10" font-weight="700" fill="#FFF" text-anchor="middle">C</text>' +
        '<text x="16" y="138" font-family="sans-serif" font-size="10" fill="#475569">A: Chest   B: Waist   C: Length</text>',
    ),
  },
  {
    id: "bottoms-measure",
    title: "Pants & Jeans",
    subtitle: "Waist · Hip · Inseam",
    templateId: "apparel",
    url: makeDiagramDataUrl(
      '<rect width="260" height="150" rx="10" fill="#F8FAFC"/>' +
        '<path d="M96 24H164L172 122H142L130 68L118 122H88L96 24Z" fill="#FFFFFF" stroke="#1E293B" stroke-width="2" stroke-linejoin="round"/>' +
        '<line x1="96" y1="32" x2="164" y2="32" stroke="#2563EB" stroke-width="2" stroke-dasharray="4 3"/>' +
        '<line x1="92" y1="54" x2="168" y2="54" stroke="#0EA5E9" stroke-width="2" stroke-dasharray="4 3"/>' +
        '<line x1="138" y1="70" x2="145" y2="122" stroke="#64748B" stroke-width="1.8" stroke-dasharray="3 3"/>' +
        '<circle cx="130" cy="32" r="9" fill="#2563EB"/><text x="130" y="35.5" font-family="sans-serif" font-size="10" font-weight="700" fill="#FFF" text-anchor="middle">A</text>' +
        '<circle cx="130" cy="54" r="9" fill="#0EA5E9"/><text x="130" y="57.5" font-family="sans-serif" font-size="10" font-weight="700" fill="#FFF" text-anchor="middle">B</text>' +
        '<circle cx="152" cy="96" r="9" fill="#475569"/><text x="152" y="99.5" font-family="sans-serif" font-size="10" font-weight="700" fill="#FFF" text-anchor="middle">C</text>' +
        '<text x="16" y="138" font-family="sans-serif" font-size="10" fill="#475569">A: Waist   B: Hip   C: Inseam</text>',
    ),
  },
  {
    id: "dresses-measure",
    title: "Dresses",
    subtitle: "Bust · Waist · Length",
    templateId: "dresses",
    url: makeDiagramDataUrl(
      '<rect width="260" height="150" rx="10" fill="#F8FAFC"/>' +
        '<path d="M104 22L94 56L76 122H184L166 56L156 22C149 28 140 31 130 31C120 31 111 28 104 22Z" fill="#FFFFFF" stroke="#1E293B" stroke-width="2" stroke-linejoin="round"/>' +
        '<line x1="97" y1="45" x2="163" y2="45" stroke="#2563EB" stroke-width="2" stroke-dasharray="4 3"/>' +
        '<line x1="94" y1="64" x2="166" y2="64" stroke="#0EA5E9" stroke-width="2" stroke-dasharray="4 3"/>' +
        '<line x1="192" y1="24" x2="192" y2="122" stroke="#64748B" stroke-width="1.6" stroke-dasharray="3 3"/>' +
        '<circle cx="130" cy="45" r="9" fill="#2563EB"/><text x="130" y="48.5" font-family="sans-serif" font-size="10" font-weight="700" fill="#FFF" text-anchor="middle">A</text>' +
        '<circle cx="130" cy="64" r="9" fill="#0EA5E9"/><text x="130" y="67.5" font-family="sans-serif" font-size="10" font-weight="700" fill="#FFF" text-anchor="middle">B</text>' +
        '<circle cx="192" cy="74" r="9" fill="#475569"/><text x="192" y="77.5" font-family="sans-serif" font-size="10" font-weight="700" fill="#FFF" text-anchor="middle">C</text>' +
        '<text x="16" y="138" font-family="sans-serif" font-size="10" fill="#475569">A: Bust   B: Waist   C: Length</text>',
    ),
  },
  {
    id: "footwear-measure",
    title: "Footwear",
    subtitle: "Heel to toe length",
    templateId: "footwear",
    url: makeDiagramDataUrl(
      '<rect width="260" height="150" rx="10" fill="#F8FAFC"/>' +
        '<path d="M58 96C52 82 60 58 84 54C102 51 116 62 142 64C172 67 204 72 206 90C208 106 184 110 144 110C106 110 66 112 58 96Z" fill="#FFFFFF" stroke="#1E293B" stroke-width="2" stroke-linejoin="round"/>' +
        '<line x1="56" y1="122" x2="206" y2="122" stroke="#2563EB" stroke-width="2"/>' +
        '<line x1="56" y1="115" x2="56" y2="128" stroke="#2563EB" stroke-width="2"/>' +
        '<line x1="206" y1="115" x2="206" y2="128" stroke="#2563EB" stroke-width="2"/>' +
        '<circle cx="131" cy="122" r="9" fill="#2563EB"/><text x="131" y="125.5" font-family="sans-serif" font-size="10" font-weight="700" fill="#FFF" text-anchor="middle">A</text>' +
        '<text x="130" y="34" font-family="sans-serif" font-size="11" font-weight="600" fill="#1E293B" text-anchor="middle">Measure heel to longest toe</text>' +
        '<text x="130" y="142" font-family="sans-serif" font-size="10" fill="#475569" text-anchor="middle">A: Foot length (stand flat on paper)</text>',
    ),
  },
  {
    id: "outerwear-measure",
    title: "Hoodies & Jackets",
    subtitle: "Chest · Sleeve · Length",
    templateId: "apparel",
    url: makeDiagramDataUrl(
      '<rect width="260" height="150" rx="10" fill="#F8FAFC"/>' +
        '<path d="M98 28L56 54L68 106L88 98V122H172V98L192 106L204 54L162 28L148 20H112L98 28Z" fill="#FFFFFF" stroke="#1E293B" stroke-width="2" stroke-linejoin="round"/>' +
        '<line x1="88" y1="68" x2="172" y2="68" stroke="#2563EB" stroke-width="2" stroke-dasharray="4 3"/>' +
        '<line x1="162" y1="28" x2="198" y2="100" stroke="#0EA5E9" stroke-width="2" stroke-dasharray="4 3"/>' +
        '<circle cx="130" cy="68" r="9" fill="#2563EB"/><text x="130" y="71.5" font-family="sans-serif" font-size="10" font-weight="700" fill="#FFF" text-anchor="middle">A</text>' +
        '<circle cx="182" cy="66" r="9" fill="#0EA5E9"/><text x="182" y="69.5" font-family="sans-serif" font-size="10" font-weight="700" fill="#FFF" text-anchor="middle">B</text>' +
        '<text x="16" y="138" font-family="sans-serif" font-size="10" fill="#475569">A: Chest width   B: Sleeve length</text>',
    ),
  },
  {
    id: "body-measure",
    title: "Body Measurements",
    subtitle: "Bust / Chest · Waist · Hips",
    templateId: "apparel",
    url: makeDiagramDataUrl(
      '<rect width="260" height="150" rx="10" fill="#F8FAFC"/>' +
        '<circle cx="130" cy="24" r="10" fill="#FFFFFF" stroke="#1E293B" stroke-width="2"/>' +
        '<path d="M104 42C112 37 148 37 156 42L164 78H150L154 124H106L110 78H96L104 42Z" fill="#FFFFFF" stroke="#1E293B" stroke-width="2" stroke-linejoin="round"/>' +
        '<line x1="102" y1="54" x2="158" y2="54" stroke="#2563EB" stroke-width="2" stroke-dasharray="4 3"/>' +
        '<line x1="108" y1="73" x2="152" y2="73" stroke="#0EA5E9" stroke-width="2" stroke-dasharray="4 3"/>' +
        '<line x1="105" y1="94" x2="155" y2="94" stroke="#64748B" stroke-width="2" stroke-dasharray="4 3"/>' +
        '<circle cx="130" cy="54" r="8" fill="#2563EB"/><text x="130" y="57" font-family="sans-serif" font-size="9.5" font-weight="700" fill="#FFF" text-anchor="middle">A</text>' +
        '<circle cx="130" cy="73" r="8" fill="#0EA5E9"/><text x="130" y="76" font-family="sans-serif" font-size="9.5" font-weight="700" fill="#FFF" text-anchor="middle">B</text>' +
        '<circle cx="130" cy="94" r="8" fill="#475569"/><text x="130" y="97" font-family="sans-serif" font-size="9.5" font-weight="700" fill="#FFF" text-anchor="middle">C</text>' +
        '<text x="16" y="140" font-family="sans-serif" font-size="10" fill="#475569">A: Chest   B: Natural waist   C: Hips</text>',
    ),
  },
];

export function getDefaultDiagramUrl(templateId) {
  return (
    DIAGRAM_LIBRARY.find((item) => item.templateId === templateId)?.url ||
    DIAGRAM_LIBRARY[0].url
  );
}

export function formatMoney(amountRaw, currencyCode = "USD") {
  const num = Number.parseFloat(amountRaw);
  if (Number.isNaN(num)) return "$0.00";
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currencyCode || "USD",
    }).format(num);
  } catch {
    return `$${num.toFixed(2)}`;
  }
}

export function safeJsonParse(raw, fallback) {
  if (!raw || typeof raw !== "string") return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function parseCellMidpoint(raw) {
  const nums = String(raw || "")
    .match(/\d+(\.\d+)?/g)
    ?.map((n) => Number.parseFloat(n))
    .filter((n) => !Number.isNaN(n));
  if (!nums || nums.length === 0) return null;
  if (nums.length === 1) return nums[0];
  return (nums[0] + nums[1]) / 2;
}

export function recommendRowByMeasurements(rows, cols, inputValues, transformCell) {
  if (!Array.isArray(rows) || rows.length === 0) return null;
  let bestRow = null;
  let bestDist = Infinity;

  for (const row of rows) {
    let dist = 0;
    let count = 0;
    for (const col of cols) {
      const val = Number.parseFloat(inputValues?.[col]);
      const rawCell = row.values?.[col] || "";
      const cell = transformCell ? transformCell(rawCell) : rawCell;
      const mid = parseCellMidpoint(cell);
      if (!Number.isNaN(val) && val > 0 && mid != null) {
        dist += Math.abs(val - mid);
        count += 1;
      }
    }
    if (count > 0 && dist < bestDist) {
      bestDist = dist;
      bestRow = row;
    }
  }
  return bestRow?.size || null;
}

export const FONT_OPTIONS = [
  { label: "Use theme font", value: "inherit", googleFont: null },
  {
    label: "System UI",
    value: "-apple-system, BlinkMacSystemFont, sans-serif",
    googleFont: null,
  },
  { label: "Inter", value: '"Inter", sans-serif', googleFont: "Inter:wght@400;500;600;700" },
  { label: "DM Sans", value: '"DM Sans", sans-serif', googleFont: "DM+Sans:wght@400;500;600;700" },
  {
    label: "Plus Jakarta Sans",
    value: '"Plus Jakarta Sans", sans-serif',
    googleFont: "Plus+Jakarta+Sans:wght@400;500;600;700",
  },
  { label: "Poppins", value: '"Poppins", sans-serif', googleFont: "Poppins:wght@400;500;600;700" },
  {
    label: "Montserrat",
    value: '"Montserrat", sans-serif',
    googleFont: "Montserrat:wght@400;500;600;700",
  },
  { label: "Lato", value: '"Lato", sans-serif', googleFont: "Lato:wght@400;700" },
  {
    label: "Open Sans",
    value: '"Open Sans", sans-serif',
    googleFont: "Open+Sans:wght@400;500;600;700",
  },
  { label: "Roboto", value: '"Roboto", sans-serif', googleFont: "Roboto:wght@400;500;700" },
  { label: "Manrope", value: '"Manrope", sans-serif', googleFont: "Manrope:wght@400;500;600;700" },
  {
    label: "Work Sans",
    value: '"Work Sans", sans-serif',
    googleFont: "Work+Sans:wght@400;500;600;700",
  },
  { label: "Nunito", value: '"Nunito", sans-serif', googleFont: "Nunito:wght@400;600;700" },
  {
    label: "Playfair Display",
    value: '"Playfair Display", serif',
    googleFont: "Playfair+Display:wght@400;600;700",
  },
  {
    label: "Merriweather",
    value: '"Merriweather", serif',
    googleFont: "Merriweather:wght@400;700",
  },
  { label: "Lora", value: '"Lora", serif', googleFont: "Lora:wght@400;600;700" },
  { label: "Georgia", value: "Georgia, serif", googleFont: null },
  {
    label: "Times New Roman",
    value: '"Times New Roman", Times, serif',
    googleFont: null,
  },
  {
    label: "JetBrains Mono",
    value: '"JetBrains Mono", monospace',
    googleFont: "JetBrains+Mono:wght@400;500;600",
  },
];

export function getGoogleFontStylesheet(fontFamilyValue) {
  const match = FONT_OPTIONS.find((item) => item.value === fontFamilyValue);
  if (!match?.googleFont) return null;
  return `https://fonts.googleapis.com/css2?family=${match.googleFont}&display=swap`;
}
