# Wirebrain 30-day community retention calculator

**[Try the live demo →](https://onchainalpha.github.io/wirebrain-retention/)** · [All demos](https://onchainalpha.github.io/onchain-bureau-demos/)

150 people joined. **60 returned in their final week.** What could you have reported ten days earlier?

[See an attribution report ↗](https://wirebrain.onchainbureau.com/results.html) · [Read the calculation](model.js) · [See the tests](model.test.cjs)

![A completed sample of 150 members shows 90 activated and 60 retained, or 40 percent.](preview.png)

**Want the rest of the code?** Join [Web3 BD Hub](https://t.me/web3bdhub) by referral or email [info@onchainbureau.com](mailto:info@onchainbureau.com?subject=GitHub%20%2F%20wirebrain-retention) to request access. Mention `wirebrain-retention` and what you’re building.

## Try it locally

[Download the demo](https://github.com/OnchainAlpha/wirebrain-retention/archive/refs/heads/main.zip), unzip it and open `index.html`. It works offline without an install, login or API key.

Choose **day 30**. Just 50 of the 150 members have had the full follow-up period. Ten returned, so the rate is 20%. Dividing by all 150 would give roughly 7%.

## Count from each member’s first join

The fictional campaign adds 50 people on each of days 0, 10 and 20. The calculator only includes members with a full 30 days of follow-up in the activation and retention counts.

| Report day | Still waiting | Eligible | Activated | Returned | Retention |
| --- | ---: | ---: | ---: | ---: | ---: |
| 29 | 150 | 0 | 0 | 0 | — |
| 30 | 100 | 50 | 20 | 10 | 20% |
| 40 | 50 | 100 | 60 | 40 | 40% |
| 50 | 0 | 150 | 90 | 60 | 40% |

One qualifying action during days 0–30 activates a member. A later action on a different day during days 24–30 counts as a return. A duplicate join never resets the clock. [model.js](model.js) ignores future events and counts each member’s actions at most once per day.

```js
const { cohort, sampleEvents } = require("./model.js");
const report = cohort(sampleEvents(), 30);
console.log(report.mature, report.retained, report.rate); // 50 10 0.2
```

Run `node --test model.test.cjs` from this folder with Node.js 22 to check the examples.

## Go further

[Browse all Onchain Bureau and Wirebrain demos](https://github.com/OnchainAlpha/onchain-bureau-demos)

The demo starts from fictional events. [Wirebrain](https://wirebrain.onchainbureau.com/) connects campaign activity to outcomes. Explore [community acquisition costs](https://wirebrain.onchainbureau.com/tools/community-acquisition-cost-calculator.html) or see [Onchain Bureau’s launch tools](https://onchainbureau.com/).
