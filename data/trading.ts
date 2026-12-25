export type Market = "gbpusd" | "xauusd";
export const playbooks = {
  gbpusd: {
    name: "GBPUSD",
    title: "London liquidity sweep",
    period: "Pre-London and London",
    priority: "Primary",
    summary:
      "I look for an intraday reversal after price takes liquidity beyond the Asian range. I need confirmation on two timeframes before I enter.",
    prep: [
      "Review the change in GBP futures open interest and the previous daily candle. Both inform my initial read. Open interest alone can’t determine direction, and historical examples set no fixed entry threshold.",
      "Mark the Asian session high and low, then identify the relevant swing highs and lows.",
      "Wait for a sweep and rejection. A wick through a level alone doesn’t qualify.",
    ],
    setups: [
      {
        name: "Bullish reversal",
        short: "Bullish",
        up: true,
        steps: [
          ["Asian low", "Identify the Asian session low and wait for a move below it."],
          ["Sweep", "Price sweeps liquidity below the Asian low. Watch for rejection of lower prices."],
          [
            "M3 confirmation",
            "Wait for a bullish M3 engulfing candle to close on relatively low volume.",
          ],
          [
            "M1 execution",
            "Switch to M1. Enter only after the low-volume bullish engulfing confirmation.",
          ],
          [
            "Targets",
            "The first position targets 2R or 3R. The second targets the last relevant swing high.",
          ],
        ],
      },
      {
        name: "Bearish reversal",
        short: "Bearish",
        up: false,
        steps: [
          ["Asian high", "Identify the Asian session high and wait for a move above it."],
          [
            "Sweep",
            "Price sweeps liquidity above the Asian high. Watch for rejection of higher prices.",
          ],
          [
            "M3 confirmation",
            "Wait for a bearish M3 engulfing candle to close on relatively low volume.",
          ],
          [
            "M1 execution",
            "Switch to M1. Enter only after the low-volume bearish engulfing confirmation.",
          ],
          [
            "Targets",
            "The first position targets 2R or 3R. The second targets the last relevant swing low.",
          ],
        ],
      },
    ],
    risk: "I plan a maximum of 1% of equity per setup. Two positions at 0.5% each still count as one setup. I consider moving both to break-even around 1R–1.2R. The exact trigger remains open.",
    pending: [
      "Quantitative low-volume thresholds",
      "Exact stop-loss placement",
      "Order execution type",
      "Exact session boundaries",
      "Final break-even trigger",
      "Conditions for choosing 2R versus 3R",
    ],
  },
  xauusd: {
    name: "XAUUSD",
    title: "New York liquidity and volume profile",
    period: "New York",
    priority: "Secondary",
    summary:
      "I evaluate gold in New York only if I took no GBPUSD trade that day. I study how price behaves around London liquidity and the value area.",
    prep: [
      "Mark the London high and low and review the context for New York.",
      "Identify the relevant volume profile. Mark Value Area High (VAH), Value Area Low (VAL) and Point of Control (POC).",
      "Watch for a sweep and follow the confirmation sequence for that specific setup.",
    ],
    setups: [
      {
        name: "London high sweep and failed auction",
        short: "High sweep",
        up: false,
        steps: [
          ["London high", "Mark the London session high, low and the value area."],
          [
            "Sweep",
            "Price sweeps the London high. On M1, look for absorption as buying meets opposing orders with little further progress.",
          ],
          ["Failed auction", "Watch for a failure to sustain trade above the range."],
          [
            "M5 close",
            "Wait for an M5 candle to close back inside the value area before applying the documented execution conditions.",
          ],
          [
            "London low",
            "Target the London session low. Planned risk for this bearish setup is 1% of equity.",
          ],
        ],
      },
      {
        name: "London low sweep, VAL consolidation and retest",
        short: "Low sweep",
        up: true,
        steps: [
          ["London low", "Mark the London low and the lower edge of the value area."],
          ["Sweep", "Wait for price to sweep the London session low."],
          ["Consolidation", "Observe consolidation around Value Area Low."],
          [
            "Retest",
            "Wait for a retest of VAL. The precise confirmation required for execution is still open.",
          ],
          [
            "Planned reward",
            "The documented risk-to-reward relationship is 1 to 2. Risk allocation for this setup is still open.",
          ],
        ],
      },
    ],
    risk: "The high sweep has a planned risk of 1% of equity and targets the London low. The low sweep has a 1 to 2 risk-to-reward plan. The manual leaves its risk allocation open.",
    pending: [
      "Exact volume profile configuration",
      "Exact stop-loss placement",
      "Final break-even rules",
      "Risk allocation for the low sweep",
      "Precise execution confirmation for the low sweep",
      "Any additional mirrored setups",
    ],
  },
};
export const daily = [
  [
    "Before the session",
    "Review the economic calendar for high-impact news and bank holidays. Establish context and mark important liquidity levels.",
  ],
  [
    "Asia into London",
    "Prepare GBPUSD first. Mark the Asian range and wait for the documented confirmations during pre-London and London.",
  ],
  [
    "London into New York",
    "If I took GBPUSD, I stop for the day regardless of the result. Otherwise I can evaluate XAUUSD during New York.",
  ],
  [
    "Review",
    "Record the decision and the quality of execution, including a decision to stay out. No same-day re-entry or revenge trading.",
  ],
];
