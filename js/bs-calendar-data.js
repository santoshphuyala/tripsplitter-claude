// User-provided BS calendar dataset, including its provenance and projection metadata.
const BSCalendarData = {
  "meta": {
    "title": "Bikram Sambat calendar month-length dataset, 2000-2099 BS",
    "anchor_bs": "2000-01-01",
    "anchor_ad": "1943-04-14",
    "anchor_weekday": "Wednesday",
    "month_names_en": [
      "Baishakh",
      "Jestha",
      "Ashadh",
      "Shrawan",
      "Bhadra",
      "Ashwin",
      "Kartik",
      "Mangsir",
      "Poush",
      "Magh",
      "Falgun",
      "Chaitra"
    ],
    "month_names_ne": [
      "बैशाख",
      "जेठ",
      "असार",
      "साउन",
      "भदौ",
      "असोज",
      "कार्तिक",
      "मंसिर",
      "पुष",
      "माघ",
      "फाल्गुन",
      "चैत"
    ],
    "weekday_names_en": [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday"
    ],
    "weekday_names_ne": [
      "आइतबार",
      "सोमबार",
      "मंगलबार",
      "बुधबार",
      "बिहीबार",
      "शुक्रबार",
      "शनिबार"
    ],
    "year_range": [
      2000,
      2099
    ],
    "tiers": {
      "attested": "2000-2083 BS - Nepal Panchanga Nirnayak Samiti has published these years; multiple independent sources agree.",
      "corroborated_projection": "2084 BS - two independent projections agree (Hamro Patro + nepali-datetime, per django-bikram-sambat); official ratification expected ~Magh 2083 (Jan-Feb 2027). Re-verify on publication.",
      "projection": "2085-2099 BS - not yet determined by the Samiti; all tables are projections. Agreement between projections is not attestation."
    },
    "sources": {
      "subeshb1_Nepali-Date": "https://github.com/subeshb1/Nepali-Date (MIT), dateConfigMap 2000-2090",
      "remotemerge_nepali-date-converter": "https://github.com/remotemerge/nepali-date-converter (MIT), years[] 1975-2099",
      "nepali-date-pro-max": "https://github.com/l3lackcurtains/nepali-date-pro-max (MIT), Y[] 1975-2099",
      "nepalicalendar-py": "https://github.com/nepalicalendar/nepalicalendar-py (MIT), NEPALI_MONTH_DAY_DATA 2000-2090",
      "django-bikram-sambat": "https://github.com/anishbhimgc/django-bikram-sambat (MIT), VERIFIED_BS_MONTH_DAYS 1975-2084",
      "nepali-datetime": "https://pypi.org/project/nepali-datetime/ (Apache-2.0), calendar_bs.csv 1975-2100"
    },
    "built_on": "2026-12-06"
  },
  "years": {
    "2000": {
      "month_days": [
        30,
        32,
        31,
        32,
        31,
        30,
        30,
        30,
        29,
        30,
        29,
        31
      ],
      "year_days": 365,
      "first_baishakh_ad": "1943-04-14",
      "first_baishakh_weekday": "Tuesday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2001": {
      "month_days": [
        31,
        31,
        32,
        31,
        31,
        31,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "1944-04-13",
      "first_baishakh_weekday": "Wednesday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2002": {
      "month_days": [
        31,
        31,
        32,
        32,
        31,
        30,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "1945-04-13",
      "first_baishakh_weekday": "Thursday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2003": {
      "month_days": [
        31,
        32,
        31,
        32,
        31,
        30,
        30,
        30,
        29,
        29,
        30,
        31
      ],
      "year_days": 366,
      "first_baishakh_ad": "1946-04-13",
      "first_baishakh_weekday": "Friday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2004": {
      "month_days": [
        30,
        32,
        31,
        32,
        31,
        30,
        30,
        30,
        29,
        30,
        29,
        31
      ],
      "year_days": 365,
      "first_baishakh_ad": "1947-04-14",
      "first_baishakh_weekday": "Sunday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2005": {
      "month_days": [
        31,
        31,
        32,
        31,
        31,
        31,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "1948-04-13",
      "first_baishakh_weekday": "Monday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2006": {
      "month_days": [
        31,
        31,
        32,
        32,
        31,
        30,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "1949-04-13",
      "first_baishakh_weekday": "Tuesday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2007": {
      "month_days": [
        31,
        32,
        31,
        32,
        31,
        30,
        30,
        30,
        29,
        29,
        30,
        31
      ],
      "year_days": 366,
      "first_baishakh_ad": "1950-04-13",
      "first_baishakh_weekday": "Wednesday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2008": {
      "month_days": [
        31,
        31,
        31,
        32,
        31,
        31,
        29,
        30,
        30,
        29,
        29,
        31
      ],
      "year_days": 365,
      "first_baishakh_ad": "1951-04-14",
      "first_baishakh_weekday": "Friday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2009": {
      "month_days": [
        31,
        31,
        32,
        31,
        31,
        31,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "1952-04-13",
      "first_baishakh_weekday": "Saturday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2010": {
      "month_days": [
        31,
        31,
        32,
        32,
        31,
        30,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "1953-04-13",
      "first_baishakh_weekday": "Sunday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2011": {
      "month_days": [
        31,
        32,
        31,
        32,
        31,
        30,
        30,
        30,
        29,
        29,
        30,
        31
      ],
      "year_days": 366,
      "first_baishakh_ad": "1954-04-13",
      "first_baishakh_weekday": "Monday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2012": {
      "month_days": [
        31,
        31,
        31,
        32,
        31,
        31,
        29,
        30,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "1955-04-14",
      "first_baishakh_weekday": "Wednesday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2013": {
      "month_days": [
        31,
        31,
        32,
        31,
        31,
        31,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "1956-04-13",
      "first_baishakh_weekday": "Thursday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2014": {
      "month_days": [
        31,
        31,
        32,
        32,
        31,
        30,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "1957-04-13",
      "first_baishakh_weekday": "Friday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2015": {
      "month_days": [
        31,
        32,
        31,
        32,
        31,
        30,
        30,
        30,
        29,
        29,
        30,
        31
      ],
      "year_days": 366,
      "first_baishakh_ad": "1958-04-13",
      "first_baishakh_weekday": "Saturday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2016": {
      "month_days": [
        31,
        31,
        31,
        32,
        31,
        31,
        29,
        30,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "1959-04-14",
      "first_baishakh_weekday": "Monday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2017": {
      "month_days": [
        31,
        31,
        32,
        31,
        31,
        31,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "1960-04-13",
      "first_baishakh_weekday": "Tuesday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2018": {
      "month_days": [
        31,
        32,
        31,
        32,
        31,
        30,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "1961-04-13",
      "first_baishakh_weekday": "Wednesday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2019": {
      "month_days": [
        31,
        32,
        31,
        32,
        31,
        30,
        30,
        30,
        29,
        30,
        29,
        31
      ],
      "year_days": 366,
      "first_baishakh_ad": "1962-04-13",
      "first_baishakh_weekday": "Thursday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2020": {
      "month_days": [
        31,
        31,
        31,
        32,
        31,
        31,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "1963-04-14",
      "first_baishakh_weekday": "Saturday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2021": {
      "month_days": [
        31,
        31,
        32,
        31,
        31,
        31,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "1964-04-13",
      "first_baishakh_weekday": "Sunday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2022": {
      "month_days": [
        31,
        32,
        31,
        32,
        31,
        30,
        30,
        30,
        29,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "1965-04-13",
      "first_baishakh_weekday": "Monday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2023": {
      "month_days": [
        31,
        32,
        31,
        32,
        31,
        30,
        30,
        30,
        29,
        30,
        29,
        31
      ],
      "year_days": 366,
      "first_baishakh_ad": "1966-04-13",
      "first_baishakh_weekday": "Tuesday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2024": {
      "month_days": [
        31,
        31,
        31,
        32,
        31,
        31,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "1967-04-14",
      "first_baishakh_weekday": "Thursday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2025": {
      "month_days": [
        31,
        31,
        32,
        31,
        31,
        31,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "1968-04-13",
      "first_baishakh_weekday": "Friday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2026": {
      "month_days": [
        31,
        32,
        31,
        32,
        31,
        30,
        30,
        30,
        29,
        29,
        30,
        31
      ],
      "year_days": 366,
      "first_baishakh_ad": "1969-04-13",
      "first_baishakh_weekday": "Saturday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2027": {
      "month_days": [
        30,
        32,
        31,
        32,
        31,
        30,
        30,
        30,
        29,
        30,
        29,
        31
      ],
      "year_days": 365,
      "first_baishakh_ad": "1970-04-14",
      "first_baishakh_weekday": "Monday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2028": {
      "month_days": [
        31,
        31,
        32,
        31,
        31,
        31,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "1971-04-14",
      "first_baishakh_weekday": "Tuesday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2029": {
      "month_days": [
        31,
        31,
        32,
        31,
        32,
        30,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "1972-04-13",
      "first_baishakh_weekday": "Wednesday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2030": {
      "month_days": [
        31,
        32,
        31,
        32,
        31,
        30,
        30,
        30,
        29,
        29,
        30,
        31
      ],
      "year_days": 366,
      "first_baishakh_ad": "1973-04-13",
      "first_baishakh_weekday": "Thursday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2031": {
      "month_days": [
        30,
        32,
        31,
        32,
        31,
        30,
        30,
        30,
        29,
        30,
        29,
        31
      ],
      "year_days": 365,
      "first_baishakh_ad": "1974-04-14",
      "first_baishakh_weekday": "Saturday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2032": {
      "month_days": [
        31,
        31,
        32,
        31,
        31,
        31,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "1975-04-14",
      "first_baishakh_weekday": "Sunday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2033": {
      "month_days": [
        31,
        31,
        32,
        32,
        31,
        30,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "1976-04-13",
      "first_baishakh_weekday": "Monday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2034": {
      "month_days": [
        31,
        32,
        31,
        32,
        31,
        30,
        30,
        30,
        29,
        29,
        30,
        31
      ],
      "year_days": 366,
      "first_baishakh_ad": "1977-04-13",
      "first_baishakh_weekday": "Tuesday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2035": {
      "month_days": [
        30,
        32,
        31,
        32,
        31,
        31,
        29,
        30,
        30,
        29,
        29,
        31
      ],
      "year_days": 365,
      "first_baishakh_ad": "1978-04-14",
      "first_baishakh_weekday": "Thursday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2036": {
      "month_days": [
        31,
        31,
        32,
        31,
        31,
        31,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "1979-04-14",
      "first_baishakh_weekday": "Friday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2037": {
      "month_days": [
        31,
        31,
        32,
        32,
        31,
        30,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "1980-04-13",
      "first_baishakh_weekday": "Saturday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2038": {
      "month_days": [
        31,
        32,
        31,
        32,
        31,
        30,
        30,
        30,
        29,
        29,
        30,
        31
      ],
      "year_days": 366,
      "first_baishakh_ad": "1981-04-13",
      "first_baishakh_weekday": "Sunday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2039": {
      "month_days": [
        31,
        31,
        31,
        32,
        31,
        31,
        29,
        30,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "1982-04-14",
      "first_baishakh_weekday": "Tuesday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2040": {
      "month_days": [
        31,
        31,
        32,
        31,
        31,
        31,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "1983-04-14",
      "first_baishakh_weekday": "Wednesday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2041": {
      "month_days": [
        31,
        31,
        32,
        32,
        31,
        30,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "1984-04-13",
      "first_baishakh_weekday": "Thursday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2042": {
      "month_days": [
        31,
        32,
        31,
        32,
        31,
        30,
        30,
        30,
        29,
        29,
        30,
        31
      ],
      "year_days": 366,
      "first_baishakh_ad": "1985-04-13",
      "first_baishakh_weekday": "Friday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2043": {
      "month_days": [
        31,
        31,
        31,
        32,
        31,
        31,
        29,
        30,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "1986-04-14",
      "first_baishakh_weekday": "Sunday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2044": {
      "month_days": [
        31,
        31,
        32,
        31,
        31,
        31,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "1987-04-14",
      "first_baishakh_weekday": "Monday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2045": {
      "month_days": [
        31,
        32,
        31,
        32,
        31,
        30,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "1988-04-13",
      "first_baishakh_weekday": "Tuesday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2046": {
      "month_days": [
        31,
        32,
        31,
        32,
        31,
        30,
        30,
        30,
        29,
        29,
        30,
        31
      ],
      "year_days": 366,
      "first_baishakh_ad": "1989-04-13",
      "first_baishakh_weekday": "Wednesday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2047": {
      "month_days": [
        31,
        31,
        31,
        32,
        31,
        31,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "1990-04-14",
      "first_baishakh_weekday": "Friday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2048": {
      "month_days": [
        31,
        31,
        32,
        31,
        31,
        31,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "1991-04-14",
      "first_baishakh_weekday": "Saturday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2049": {
      "month_days": [
        31,
        32,
        31,
        32,
        31,
        30,
        30,
        30,
        29,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "1992-04-13",
      "first_baishakh_weekday": "Sunday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2050": {
      "month_days": [
        31,
        32,
        31,
        32,
        31,
        30,
        30,
        30,
        29,
        30,
        29,
        31
      ],
      "year_days": 366,
      "first_baishakh_ad": "1993-04-13",
      "first_baishakh_weekday": "Monday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2051": {
      "month_days": [
        31,
        31,
        31,
        32,
        31,
        31,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "1994-04-14",
      "first_baishakh_weekday": "Wednesday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2052": {
      "month_days": [
        31,
        31,
        32,
        31,
        31,
        31,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "1995-04-14",
      "first_baishakh_weekday": "Thursday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2053": {
      "month_days": [
        31,
        32,
        31,
        32,
        31,
        30,
        30,
        30,
        29,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "1996-04-13",
      "first_baishakh_weekday": "Friday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2054": {
      "month_days": [
        31,
        32,
        31,
        32,
        31,
        30,
        30,
        30,
        29,
        30,
        29,
        31
      ],
      "year_days": 366,
      "first_baishakh_ad": "1997-04-13",
      "first_baishakh_weekday": "Saturday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2055": {
      "month_days": [
        31,
        31,
        32,
        31,
        31,
        31,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "1998-04-14",
      "first_baishakh_weekday": "Monday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2056": {
      "month_days": [
        31,
        31,
        32,
        31,
        32,
        30,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "1999-04-14",
      "first_baishakh_weekday": "Tuesday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2057": {
      "month_days": [
        31,
        32,
        31,
        32,
        31,
        30,
        30,
        30,
        29,
        29,
        30,
        31
      ],
      "year_days": 366,
      "first_baishakh_ad": "2000-04-13",
      "first_baishakh_weekday": "Wednesday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2058": {
      "month_days": [
        30,
        32,
        31,
        32,
        31,
        30,
        30,
        30,
        29,
        30,
        29,
        31
      ],
      "year_days": 365,
      "first_baishakh_ad": "2001-04-14",
      "first_baishakh_weekday": "Friday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2059": {
      "month_days": [
        31,
        31,
        32,
        31,
        31,
        31,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "2002-04-14",
      "first_baishakh_weekday": "Saturday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2060": {
      "month_days": [
        31,
        31,
        32,
        32,
        31,
        30,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "2003-04-14",
      "first_baishakh_weekday": "Sunday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2061": {
      "month_days": [
        31,
        32,
        31,
        32,
        31,
        30,
        30,
        30,
        29,
        29,
        30,
        31
      ],
      "year_days": 366,
      "first_baishakh_ad": "2004-04-13",
      "first_baishakh_weekday": "Monday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2062": {
      "month_days": [
        31,
        31,
        31,
        32,
        31,
        31,
        29,
        30,
        29,
        30,
        29,
        31
      ],
      "year_days": 365,
      "first_baishakh_ad": "2005-04-14",
      "first_baishakh_weekday": "Wednesday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": false
    },
    "2063": {
      "month_days": [
        31,
        31,
        32,
        31,
        31,
        31,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "2006-04-14",
      "first_baishakh_weekday": "Thursday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2064": {
      "month_days": [
        31,
        31,
        32,
        32,
        31,
        30,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "2007-04-14",
      "first_baishakh_weekday": "Friday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2065": {
      "month_days": [
        31,
        32,
        31,
        32,
        31,
        30,
        30,
        30,
        29,
        29,
        30,
        31
      ],
      "year_days": 366,
      "first_baishakh_ad": "2008-04-13",
      "first_baishakh_weekday": "Saturday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2066": {
      "month_days": [
        31,
        31,
        31,
        32,
        31,
        31,
        29,
        30,
        30,
        29,
        29,
        31
      ],
      "year_days": 365,
      "first_baishakh_ad": "2009-04-14",
      "first_baishakh_weekday": "Monday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2067": {
      "month_days": [
        31,
        31,
        32,
        31,
        31,
        31,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "2010-04-14",
      "first_baishakh_weekday": "Tuesday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2068": {
      "month_days": [
        31,
        31,
        32,
        32,
        31,
        30,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "2011-04-14",
      "first_baishakh_weekday": "Wednesday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2069": {
      "month_days": [
        31,
        32,
        31,
        32,
        31,
        30,
        30,
        30,
        29,
        29,
        30,
        31
      ],
      "year_days": 366,
      "first_baishakh_ad": "2012-04-13",
      "first_baishakh_weekday": "Thursday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2070": {
      "month_days": [
        31,
        31,
        31,
        32,
        31,
        31,
        29,
        30,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "2013-04-14",
      "first_baishakh_weekday": "Saturday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2071": {
      "month_days": [
        31,
        31,
        32,
        31,
        31,
        31,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "2014-04-14",
      "first_baishakh_weekday": "Sunday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2072": {
      "month_days": [
        31,
        32,
        31,
        32,
        31,
        30,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "2015-04-14",
      "first_baishakh_weekday": "Monday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2073": {
      "month_days": [
        31,
        32,
        31,
        32,
        31,
        30,
        30,
        30,
        29,
        29,
        30,
        31
      ],
      "year_days": 366,
      "first_baishakh_ad": "2016-04-13",
      "first_baishakh_weekday": "Tuesday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2074": {
      "month_days": [
        31,
        31,
        31,
        32,
        31,
        31,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "2017-04-14",
      "first_baishakh_weekday": "Thursday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2075": {
      "month_days": [
        31,
        31,
        32,
        31,
        31,
        31,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "2018-04-14",
      "first_baishakh_weekday": "Friday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2076": {
      "month_days": [
        31,
        32,
        31,
        32,
        31,
        30,
        30,
        30,
        29,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "2019-04-14",
      "first_baishakh_weekday": "Saturday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2077": {
      "month_days": [
        31,
        32,
        31,
        32,
        31,
        30,
        30,
        30,
        29,
        30,
        29,
        31
      ],
      "year_days": 366,
      "first_baishakh_ad": "2020-04-13",
      "first_baishakh_weekday": "Sunday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2078": {
      "month_days": [
        31,
        31,
        31,
        32,
        31,
        31,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "2021-04-14",
      "first_baishakh_weekday": "Tuesday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2079": {
      "month_days": [
        31,
        31,
        32,
        31,
        31,
        31,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "2022-04-14",
      "first_baishakh_weekday": "Wednesday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2080": {
      "month_days": [
        31,
        32,
        31,
        32,
        31,
        30,
        30,
        30,
        29,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "2023-04-14",
      "first_baishakh_weekday": "Thursday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": true
    },
    "2081": {
      "month_days": [
        31,
        32,
        31,
        32,
        31,
        30,
        30,
        30,
        29,
        30,
        29,
        31
      ],
      "year_days": 366,
      "first_baishakh_ad": "2024-04-13",
      "first_baishakh_weekday": "Friday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": false
    },
    "2082": {
      "month_days": [
        31,
        31,
        32,
        31,
        31,
        31,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "2025-04-14",
      "first_baishakh_weekday": "Sunday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": false
    },
    "2083": {
      "month_days": [
        31,
        31,
        32,
        31,
        31,
        31,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "2026-04-14",
      "first_baishakh_weekday": "Monday",
      "tier": "attested",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": false
    },
    "2084": {
      "month_days": [
        31,
        31,
        32,
        31,
        31,
        30,
        30,
        30,
        29,
        30,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "2027-04-14",
      "first_baishakh_weekday": "Tuesday",
      "tier": "corroborated_projection",
      "sources": [
        "django-bikram-sambat",
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": false
    },
    "2085": {
      "month_days": [
        31,
        32,
        31,
        32,
        30,
        31,
        30,
        30,
        29,
        30,
        30,
        30
      ],
      "year_days": 366,
      "first_baishakh_ad": "2028-04-13",
      "first_baishakh_weekday": "Wednesday",
      "tier": "projection",
      "sources": [
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": false
    },
    "2086": {
      "month_days": [
        30,
        32,
        31,
        32,
        31,
        30,
        30,
        30,
        29,
        30,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "2029-04-14",
      "first_baishakh_weekday": "Friday",
      "tier": "projection",
      "sources": [
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": false
    },
    "2087": {
      "month_days": [
        31,
        31,
        32,
        31,
        31,
        31,
        30,
        30,
        29,
        30,
        30,
        30
      ],
      "year_days": 366,
      "first_baishakh_ad": "2030-04-14",
      "first_baishakh_weekday": "Saturday",
      "tier": "projection",
      "sources": [
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": false
    },
    "2088": {
      "month_days": [
        30,
        31,
        32,
        32,
        30,
        31,
        30,
        30,
        29,
        30,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "2031-04-15",
      "first_baishakh_weekday": "Monday",
      "tier": "projection",
      "sources": [
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": false
    },
    "2089": {
      "month_days": [
        30,
        32,
        31,
        32,
        31,
        30,
        30,
        30,
        29,
        30,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "2032-04-14",
      "first_baishakh_weekday": "Tuesday",
      "tier": "projection",
      "sources": [
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": false
    },
    "2090": {
      "month_days": [
        30,
        32,
        31,
        32,
        31,
        30,
        30,
        30,
        29,
        30,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "2033-04-14",
      "first_baishakh_weekday": "Wednesday",
      "tier": "projection",
      "sources": [
        "nepali-date-pro-max",
        "nepali-datetime",
        "nepalicalendar-py",
        "remotemerge_nepali-date-converter",
        "subeshb1_Nepali-Date"
      ],
      "unanimous": false
    },
    "2091": {
      "month_days": [
        31,
        31,
        32,
        32,
        31,
        30,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "2034-04-14",
      "first_baishakh_weekday": "Thursday",
      "tier": "projection",
      "sources": [
        "nepali-date-pro-max",
        "nepali-datetime",
        "remotemerge_nepali-date-converter"
      ],
      "unanimous": false
    },
    "2092": {
      "month_days": [
        31,
        32,
        31,
        32,
        31,
        30,
        30,
        30,
        29,
        29,
        30,
        31
      ],
      "year_days": 366,
      "first_baishakh_ad": "2035-04-14",
      "first_baishakh_weekday": "Friday",
      "tier": "projection",
      "sources": [
        "nepali-date-pro-max",
        "nepali-datetime",
        "remotemerge_nepali-date-converter"
      ],
      "unanimous": false
    },
    "2093": {
      "month_days": [
        31,
        31,
        31,
        32,
        31,
        31,
        29,
        30,
        30,
        29,
        29,
        31
      ],
      "year_days": 365,
      "first_baishakh_ad": "2036-04-14",
      "first_baishakh_weekday": "Sunday",
      "tier": "projection",
      "sources": [
        "nepali-date-pro-max",
        "nepali-datetime",
        "remotemerge_nepali-date-converter"
      ],
      "unanimous": false
    },
    "2094": {
      "month_days": [
        31,
        31,
        32,
        31,
        31,
        31,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "2037-04-14",
      "first_baishakh_weekday": "Monday",
      "tier": "projection",
      "sources": [
        "nepali-date-pro-max",
        "nepali-datetime",
        "remotemerge_nepali-date-converter"
      ],
      "unanimous": false
    },
    "2095": {
      "month_days": [
        31,
        31,
        32,
        32,
        31,
        30,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "2038-04-14",
      "first_baishakh_weekday": "Tuesday",
      "tier": "projection",
      "sources": [
        "nepali-date-pro-max",
        "nepali-datetime",
        "remotemerge_nepali-date-converter"
      ],
      "unanimous": false
    },
    "2096": {
      "month_days": [
        31,
        32,
        31,
        32,
        31,
        30,
        30,
        30,
        29,
        29,
        30,
        31
      ],
      "year_days": 366,
      "first_baishakh_ad": "2039-04-14",
      "first_baishakh_weekday": "Wednesday",
      "tier": "projection",
      "sources": [
        "nepali-date-pro-max",
        "nepali-datetime",
        "remotemerge_nepali-date-converter"
      ],
      "unanimous": false
    },
    "2097": {
      "month_days": [
        31,
        31,
        31,
        32,
        31,
        31,
        29,
        30,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "2040-04-14",
      "first_baishakh_weekday": "Friday",
      "tier": "projection",
      "sources": [
        "nepali-date-pro-max",
        "nepali-datetime",
        "remotemerge_nepali-date-converter"
      ],
      "unanimous": false
    },
    "2098": {
      "month_days": [
        31,
        31,
        32,
        31,
        31,
        31,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "2041-04-14",
      "first_baishakh_weekday": "Saturday",
      "tier": "projection",
      "sources": [
        "nepali-date-pro-max",
        "nepali-datetime",
        "remotemerge_nepali-date-converter"
      ],
      "unanimous": false
    },
    "2099": {
      "month_days": [
        31,
        31,
        32,
        32,
        31,
        30,
        30,
        29,
        30,
        29,
        30,
        30
      ],
      "year_days": 365,
      "first_baishakh_ad": "2042-04-14",
      "first_baishakh_weekday": "Sunday",
      "tier": "projection",
      "sources": [
        "nepali-date-pro-max",
        "nepali-datetime",
        "remotemerge_nepali-date-converter"
      ],
      "unanimous": false
    }
  }
};
if (typeof module !== "undefined") module.exports = BSCalendarData;
