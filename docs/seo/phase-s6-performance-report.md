# Phase S6: performance

Status: targets met in lab tests. INP needs real visitors.

## Before and after

Lighthouse 12, local server with gzip, performance / accessibility / best practices / SEO.

| Page                   | Version                    | Scores                | LCP   | TBT     | CLS   |
| ---------------------- | -------------------------- | --------------------- | ----- | ------- | ----- |
| Home, mobile           | Before (2 runs)            | 99 / 100 / 100 / 100  | 2.0 s | 0–60 ms | 0     |
| Home, mobile           | After (2 runs)             | 99 / 100 / 100 / 100  | 2.0 s | 0 ms    | 0     |
| Home, desktop          | Before                     | 100 / 100 / 100 / 100 | 0.4 s | 0 ms    | 0     |
| Home, desktop          | After                      | 100 / 100 / 100 / 100 | 0.4 s | 0 ms    | 0     |
| Projects, mobile       | After                      | 99 / 100 / 100 / 100  | 1.8 s | 0 ms    | 0     |
| About, mobile          | After, before the font fix | 98 / 100 / 100 / 100  | 2.0 s | 0 ms    | 0.046 |
| RAG case study, mobile | After, before the font fix | 95 / 100 / 100 / 100  | 1.8 s | 0 ms    | 0.112 |

The final version was then measured once with the Lighthouse CI tool (version 13, so don't compare it directly with the table above):

| Page, mobile   | Scores                | LCP   | TBT   | CLS |
| -------------- | --------------------- | ----- | ----- | --- |
| Home           | 99 / 100 / 100 / 100  | 2.0 s | 90 ms | 0   |
| About          | 100 / 100 / 100 / 100 | 0.8 s | 0 ms  | 0   |
| RAG case study | 100 / 100 / 100 / 100 | 0.8 s | 0 ms  | 0   |

| Homepage size, gzip | Before   | After    |
| ------------------- | -------- | -------- |
| HTML                | 7,461 B  | 7,980 B  |
| CSS                 | 5,509 B  | 5,829 B  |
| JavaScript          | 13,112 B | 13,112 B |

## The problem found and fixed

On phones, text on the case study pages moved when the web fonts arrived (CLS 0.112, limit 0.1). The temporary fonts had different letter widths, so lines wrapped differently.

`clean.css` now has temporary fonts with matching widths. With fonts delayed by 0.7 s, the shift is 0.001 or less on the five pages tested, at phone and desktop width. The finished page looks the same.

## Tried and not kept

- **CSS inside the HTML:** LCP was 1.8–2.0 s instead of 2.0 s. That's too small to justify HTML twice the size on every page.
- **Loading fonts early:** the text shift stayed at 0.109, so it didn't solve the problem.

## Limits

These are lab results from one computer. Real speed depends on the visitor's phone and network. INP can only be measured with real visitors; low TBT is a good sign, not proof.
