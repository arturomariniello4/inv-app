// Made by `inv-industries build` from config/industries/*.yaml. Do not edit by hand.
const INDUSTRIES = {
 "need": 4,
 "stages": [
  "lab",
  "trials",
  "departure",
  "rush",
  "settled"
 ],
 "list": [
  {
   "id": "quantum_computing",
   "stalled": false,
   "stage": "trials",
   "scored": "2027-01-02",
   "good": 1,
   "name": "Quantum computing",
   "what": "Computers that use quantum physics for problems ordinary ones cannot solve",
   "why": "Sales are growing fast but from a very small base, and both leaders still lose money on their operations.",
   "measure": "Machines sold or installed",
   "next_stage": "Machine sales are published and keep growing, and two more signals turn good.",
   "proven_wrong": "Sales fall at both IonQ and Quantinuum for two quarters in a row.",
   "own": "Listed names to study: IonQ (IONQ) and Quantinuum (QNT). No company has been through your two-stage checklist for this industry.",
   "signals": [
    {
     "k": "use",
     "state": "unknown",
     "line": "No agreed count of machines sold"
    },
    {
     "k": "customers",
     "state": "good",
     "line": "IonQ's sales rose 336% to $173.8m, partly from a chip factory it bought. Quantinuum's rose 233% to $9.1m",
     "sources": [
      {
       "label": "IonQ results",
       "url": "https://www.sec.gov/Archives/edgar/data/0001824920/000119312526449779/ionq-ex99_1.htm",
       "grade": "company"
      },
      {
       "label": "Quantinuum results",
       "url": "https://www.sec.gov/Archives/edgar/data/2110105/000162828026071000/q32026earningspressrelease.htm",
       "grade": "company"
      }
     ]
    },
    {
     "k": "cost",
     "state": "unknown",
     "line": "Not read yet"
    },
    {
     "k": "rules",
     "state": "unknown",
     "line": "Not read yet"
    },
    {
     "k": "money",
     "state": "mixed",
     "line": "Record $3.9bn of venture money in 2025, but also large share sales: IonQ alone raised $2bn in October",
     "sources": [
      {
       "label": "PitchBook",
       "url": "https://pitchbook.com/news/articles/inside-quantum-computings-record-setting-investment-run",
       "grade": "trade"
      },
      {
       "label": "IonQ results",
       "url": "https://www.sec.gov/Archives/edgar/data/0001824920/000119312526449779/ionq-ex99_1.htm",
       "grade": "company"
      }
     ]
    },
    {
     "k": "science",
     "state": "unknown",
     "line": "Not read yet"
    }
   ]
  },
  {
   "id": "quantum_safe",
   "stalled": false,
   "stage": "trials",
   "scored": "2027-01-02",
   "good": 1,
   "name": "Quantum-safe security",
   "what": "Encryption that a future quantum computer could not break",
   "why": "People already use it, but it mostly arrives free inside browsers and networks. No company INV follows says what it earns from it.",
   "measure": "Share of web traffic already protected",
   "next_stage": "Two listed companies report quantum-safe sales, and two more signals turn good.",
   "proven_wrong": "Official deadlines are dropped or pushed back by years.",
   "own": "INV's quantum module follows 13 listed companies, all much larger than this business or very speculative. No company has been through your two-stage checklist for this industry.",
   "signals": [
    {
     "k": "use",
     "state": "mixed",
     "line": "73% of human visits to Cloudflare were protected at the end of 2026, from about 60% a year before. Still growing, but under 30% a year",
     "sources": [
      {
       "label": "InfoQ on Cloudflare Radar",
       "url": "https://infoq.com/news/2026/12/cloudflare-radar-2026/",
       "grade": "trade"
      }
     ]
    },
    {
     "k": "customers",
     "state": "unknown",
     "line": "Quantum-safe sales are not disclosed"
    },
    {
     "k": "cost",
     "state": "unknown",
     "line": "Not read yet"
    },
    {
     "k": "rules",
     "state": "good",
     "line": "UK guidance sets steps for 2028, 2031 and 2035",
     "sources": [
      {
       "label": "UK NCSC",
       "url": "https://ncsc.gov.uk/guidance/pqc-migration-timelines",
       "grade": "official"
      }
     ]
    },
    {
     "k": "money",
     "state": "unknown",
     "line": "Not read yet"
    },
    {
     "k": "science",
     "state": "unknown",
     "line": "Not read yet"
    }
   ]
  },
  {
   "id": "tokenisation",
   "stalled": false,
   "stage": "trials",
   "scored": "2027-01-02",
   "good": 1,
   "name": "Tokenisation",
   "what": "Shares, bonds and funds recorded on a blockchain",
   "why": "Use is growing fast, but the law is unfinished and the main listed specialist is still small and losing money.",
   "measure": "Value recorded on a blockchain",
   "next_stage": "The EU reform becomes law, and two listed companies report fast-growing sales from it.",
   "proven_wrong": "The value on chain falls for two quarters in a row.",
   "own": "Listed specialist to study: Securitize (SECZ), on the stock market since July 2026. No company has been through your two-stage checklist for this industry.",
   "signals": [
    {
     "k": "use",
     "state": "good",
     "line": "$41.6bn in November 2026, from $25.1bn a year earlier. Trackers disagree on the total",
     "sources": [
      {
       "label": "FXStreet, RWA.xyz data",
       "url": "https://www.fxstreet.com/cryptocurrencies/news/on-chain-capital-markets-2026-rise-of-tokenized-real-world-assets-202612080900",
       "grade": "trade"
      }
     ]
    },
    {
     "k": "customers",
     "state": "mixed",
     "line": "Securitize's sales rose 13% to $18.6m last quarter, with a $66.3m loss. Only one company read so far",
     "sources": [
      {
       "label": "Securitize results",
       "url": "https://www.sec.gov/Archives/edgar/data/2094496/000162828026072194/exhibit991-secz3q26earning.htm",
       "grade": "company"
      }
     ]
    },
    {
     "k": "cost",
     "state": "unknown",
     "line": "No agreed cost measure"
    },
    {
     "k": "rules",
     "state": "mixed",
     "line": "EU ministers discussed raising the market limit to €300bn in October 2026. It is not law yet",
     "sources": [
      {
       "label": "Council of the EU",
       "url": "https://data.consilium.europa.eu/doc/document/ST-13777-2026-INIT/en/pdf",
       "grade": "official"
      }
     ]
    },
    {
     "k": "money",
     "state": "unknown",
     "line": "Not read yet"
    },
    {
     "k": "science",
     "state": "unknown",
     "line": "Not read yet"
    }
   ]
  },
  {
   "id": "blockchain_payments",
   "stalled": true,
   "stage": "departure",
   "scored": "2027-01-02",
   "good": 1,
   "name": "Blockchain payments",
   "what": "Stablecoins: digital dollars used to pay and settle",
   "why": "It had left, with real users and sales, but the amount in circulation has now fallen for a year. The new US rules may restart it.",
   "measure": "Stablecoins in circulation",
   "next_stage": "Circulation grows again for two quarters after the US rules start.",
   "proven_wrong": "Circulation keeps falling through the summer of 2027, even with clear rules.",
   "own": "Listed name to study: Circle (CRCL). No company has been through your two-stage checklist for this industry.",
   "signals": [
    {
     "k": "use",
     "state": "weak",
     "line": "$279bn in circulation, down 8% in a year",
     "sources": [
      {
       "label": "Castle Labs",
       "url": "https://castlelabs.io/research/stablecoins",
       "grade": "trade"
      }
     ]
    },
    {
     "k": "customers",
     "state": "mixed",
     "line": "Circle's sales rose 17%, but mostly from a one-off token sale. Its main income fell 8%",
     "sources": [
      {
       "label": "Circle filing (Last10K)",
       "url": "https://last10k.com/sec-filings/crcl/0001876042-26-000309.htm",
       "grade": "trade"
      }
     ]
    },
    {
     "k": "cost",
     "state": "unknown",
     "line": "Not read yet"
    },
    {
     "k": "rules",
     "state": "good",
     "line": "US rules for stablecoin issuers start on 18 January 2027",
     "sources": [
      {
       "label": "US bank regulator (OCC)",
       "url": "https://occ.gov/news-issuances/bulletins/2026/bulletin-2026-50.html",
       "grade": "official"
      }
     ]
    },
    {
     "k": "money",
     "state": "unknown",
     "line": "Not read yet"
    },
    {
     "k": "science",
     "state": "unknown",
     "line": "Not read yet"
    }
   ]
  },
  {
   "id": "battery_storage",
   "stalled": false,
   "stage": "rush",
   "scored": "2027-01-02",
   "good": 1,
   "name": "Battery storage",
   "what": "Large batteries that store power for the grid",
   "why": "Use is growing very fast, yet costs rose and company sales did not keep up. That is typical once many rivals are in.",
   "measure": "Storage added each year, in gigawatts",
   "next_stage": "Growth slows and the weaker makers leave. Then it is worth looking at who survived.",
   "proven_wrong": "New storage added falls for a full year.",
   "own": "Listed name to study: Fluence Energy (FLNC). No company has been through your two-stage checklist for this industry.",
   "signals": [
    {
     "k": "use",
     "state": "good",
     "line": "188 gigawatts expected in 2026, up 45%. The forecast for 2027 is 11% growth",
     "sources": [
      {
       "label": "BloombergNEF",
       "url": "https://about.bnef.com/insights/commodities/energy-storage-growth-surge-goes-global-three-things-to-know/",
       "grade": "trade"
      }
     ]
    },
    {
     "k": "customers",
     "state": "mixed",
     "line": "Fluence's order book rose to $8.9bn, but its yearly sales grew only 3%. Tesla's energy sales fell 16% last quarter",
     "sources": [
      {
       "label": "Fluence results",
       "url": "https://www.morningstar.com/news/globe-newswire/9883258/fluence-energy-inc-reports-2026-financial-results",
       "grade": "company"
      },
      {
       "label": "Energy-Storage.news",
       "url": "https://www.energy-storage.news/tesla-q3-2026-energy-storage-revenues-fall-despite-second-highest-quarterly-deployments/",
       "grade": "trade"
      }
     ]
    },
    {
     "k": "cost",
     "state": "weak",
     "line": "Storage battery prices rose 23% in 2026, to $89 per kilowatt-hour",
     "sources": [
      {
       "label": "BloombergNEF",
       "url": "https://about.bnef.com/insights/clean-transport/battery-pack-prices-rise-5-to-117-per-kilowatt-hour-as-storage-demand-and-policy-changes-push-up-costs-bloombergnef/",
       "grade": "trade"
      }
     ]
    },
    {
     "k": "rules",
     "state": "unknown",
     "line": "Not read yet"
    },
    {
     "k": "money",
     "state": "unknown",
     "line": "Not read yet"
    },
    {
     "k": "science",
     "state": "unknown",
     "line": "Not read yet"
    }
   ]
  },
  {
   "id": "power_grids",
   "stalled": false,
   "stage": "settled",
   "scored": "2027-01-02",
   "good": 1,
   "name": "Power grids",
   "what": "Cables, transformers and networks that carry electricity",
   "why": "An old industry with a few large suppliers, now growing quickly again.",
   "measure": "Money spent on grids each year",
   "next_stage": "It is already settled. Watch for spending growth above 30% a year, which would mean a new rush.",
   "proven_wrong": "World grid spending falls for a full year.",
   "own": "Large suppliers to study: Siemens Energy and Prysmian. No company has been through your two-stage checklist for this industry.",
   "signals": [
    {
     "k": "use",
     "state": "mixed",
     "line": "Close to $550bn in 2026, up nearly 20%. Strong for an old industry, but under the 30% line",
     "sources": [
      {
       "label": "International Energy Agency",
       "url": "https://iea.org/news/impacts-of-middle-east-conflict-set-to-reshape-energy-investment-plans-as-disruptions-put-focus-on-security",
       "grade": "official"
      }
     ]
    },
    {
     "k": "customers",
     "state": "good",
     "line": "Prysmian's transmission sales grew 23.1% last quarter. Siemens Energy expects 25% to 27% growth in grids for its 2026 year",
     "sources": [
      {
       "label": "Prysmian",
       "url": "https://www.prysmian.com/en/media/press-releases/prysmian-to-exceed-2028-financial-targets-two-years-early-raises-2026-guidance-again-after-its-best-quarter-to-date",
       "grade": "company"
      },
      {
       "label": "Siemens Energy",
       "url": "https://www.siemens-energy.com/global/en/home/press-releases/earnings-release-q3-fy-2026.html",
       "grade": "company"
      }
     ]
    },
    {
     "k": "cost",
     "state": "unknown",
     "line": "Not read yet"
    },
    {
     "k": "rules",
     "state": "unknown",
     "line": "Not read yet"
    },
    {
     "k": "money",
     "state": "unknown",
     "line": "Not read yet"
    },
    {
     "k": "science",
     "state": "unknown",
     "line": "Not read yet"
    }
   ]
  },
  {
   "id": "pfas_water",
   "stalled": false,
   "stage": "trials",
   "scored": "2027-01-02",
   "good": 0,
   "name": "PFAS water treatment",
   "what": "Removing “forever chemicals” from drinking water",
   "why": "Demand depends on the law, and the US may give water companies two more years.",
   "measure": "Water systems with treatment installed",
   "next_stage": "The US deadline is confirmed, and two listed companies report sales from it.",
   "proven_wrong": "The US limits are withdrawn.",
   "own": "Veolia treats PFAS but does not say how much it earns from it. No company has been through your two-stage checklist for this industry.",
   "signals": [
    {
     "k": "use",
     "state": "unknown",
     "line": "No count of treated systems found yet"
    },
    {
     "k": "customers",
     "state": "unknown",
     "line": "Veolia gives no separate PFAS sales",
     "sources": [
      {
       "label": "Veolia North America",
       "url": "https://www.veolianorthamerica.com/media/press-releases/veolia-posts-strong-yearly-results-advancing-environmental-security-us",
       "grade": "company"
      }
     ]
    },
    {
     "k": "cost",
     "state": "unknown",
     "line": "Not read yet"
    },
    {
     "k": "rules",
     "state": "mixed",
     "line": "The US deadline is April 2029. A delay to April 2031 was proposed in May 2026",
     "sources": [
      {
       "label": "US EPA",
       "url": "https://www.epa.gov/sdwa/proposed-pfoa-and-pfos-compliance-extension-rule",
       "grade": "official"
      }
     ]
    },
    {
     "k": "money",
     "state": "unknown",
     "line": "Not read yet"
    },
    {
     "k": "science",
     "state": "unknown",
     "line": "Not read yet"
    }
   ]
  },
  {
   "id": "water_networks",
   "stalled": false,
   "stage": "settled",
   "scored": "2027-01-02",
   "good": 1,
   "name": "Water networks",
   "what": "Pipes, pumps and sewage works run under regulated prices",
   "why": "Steady and regulated. Growth comes in waves, when regulators approve new spending.",
   "measure": "Spending approved by regulators",
   "next_stage": "It is already settled. Watch for other countries approving large increases too.",
   "proven_wrong": "Regulators cut approved spending at the next review.",
   "own": "Broad water funds exist, such as iShares Global Water (IE00B1TXK627). No company has been through your two-stage checklist for this industry.",
   "signals": [
    {
     "k": "use",
     "state": "mixed",
     "line": "England and Wales approved £104bn for 2025 to 2030, from £62bn for the five years before. One market only so far",
     "sources": [
      {
       "label": "Ofwat",
       "url": "https://assets.publishing.service.gov.uk/media/69afb3e2917847c0a4c89a23/PR24_Final_determinations_summary.pdf",
       "grade": "official"
      }
     ]
    },
    {
     "k": "customers",
     "state": "unknown",
     "line": "Not read yet"
    },
    {
     "k": "cost",
     "state": "unknown",
     "line": "Not read yet"
    },
    {
     "k": "rules",
     "state": "good",
     "line": "EU countries must write the new waste water rules into law by 31 July 2027",
     "sources": [
      {
       "label": "Smart Water Magazine",
       "url": "https://smartwatermagazine.com/landing/water-radar-2026",
       "grade": "trade"
      }
     ]
    },
    {
     "k": "money",
     "state": "unknown",
     "line": "Not read yet"
    },
    {
     "k": "science",
     "state": "unknown",
     "line": "Not read yet"
    }
   ]
  }
 ]
};
