"""Summarise results.csv (one row per story) into the numbers for Stage 4.

Usage: python3 scripts/summarize_results.py results.csv

Cells may hold notes after the number, e.g. "18.2 (partial)" or "60 (lower bound)".
Only the leading number is used. Empty cells are skipped and reported as gaps,
never treated as zero.
"""
import csv
import re
import sys


def num(cell):
    m = re.match(r'\s*(-?\d+(?:\.\d+)?)', cell or '')
    return float(m.group(1)) if m else None


def total(rows, col):
    vals = [(r['story'], num(r[col])) for r in rows]
    known = [v for _, v in vals if v is not None]
    missing = [s for s, v in vals if v is None]
    return sum(known), len(known), missing


def fmt(x):
    return f'{x:.0f}' if x == int(x) else f'{x:.1f}'


def main(path):
    rows = list(csv.DictReader(open(path, newline='', encoding='utf-8')))
    n = len(rows)
    out = []

    def line(label, value, gaps=None):
        gap = f" (not recorded: {', '.join(gaps)})" if gaps else ''
        out.append(f'| {label} | {value}{gap} |')

    out.append('| Measure | Value |')
    out.append('|---|---|')

    tests, _, g = total(rows, 'tests_final')
    line('Stories', n)
    line('Final tests', fmt(tests), g)

    # Single runs and 5x runs are not pooled: a 5x run counts each test five times.
    single = [r for r in rows if num(r['first_run_total']) and '5x' not in r['first_run_note']]
    p = sum(num(r['first_run_pass']) for r in single)
    t = sum(num(r['first_run_total']) for r in single)
    gp = [r['story'] for r in rows if not num(r['first_run_total'])]
    line('First-run pass rate (generated, before any fix; single runs only)',
         f'{fmt(p)}/{fmt(t)} = {p / t:.0%} across {len(single)} stories' if t else 'n/a', gp)
    rates = sorted(num(r['first_run_pass']) / num(r['first_run_total'])
                   for r in rows if num(r['first_run_total']))
    mid = len(rates) // 2
    median = rates[mid] if len(rates) % 2 else (rates[mid - 1] + rates[mid]) / 2
    line('First-run pass rate, median of stories (incl. 5x runs)', f'{median:.0%}')

    per_story = ', '.join(
        f"{r['story'][:2]}: {fmt(num(r['first_run_pass']))}/{fmt(num(r['first_run_total']))}"
        for r in rows if num(r['first_run_total']))
    line('First-run per story', per_story)

    a, _, _ = total(rows, 'my_accepted')
    e, _, _ = total(rows, 'my_edited')
    rj, k, ge = total(rows, 'my_rejected')
    decided = a + e + rj
    if decided:
        line('My decisions per test (where recorded)',
             f'accepted {fmt(a)}, edited {fmt(e)}, rejected {fmt(rj)} of {fmt(decided)} '
             f'-> {(e + rj) / decided:.0%} needed a human change ({k} stories)', ge)

    cf, _, gcf = total(rows, 'cannot_fail')
    be, _, gbe = total(rows, 'bug_enshrined')
    line('Tests that could not fail (found in review)', fmt(cf), gcf)
    line('App bugs written down as correct behaviour', fmt(be), gbe)

    fp, _, gfp = total(rows, 'final_pass')
    ft, k, _ = total(rows, 'final_total')
    line('Final repeated runs', f'{fmt(fp)}/{fmt(ft)} passing across {k} stories', gfp)

    fa, _, _ = total(rows, 'findings_agent')
    fh, _, _ = total(rows, 'findings_human')
    fd, _, _ = total(rows, 'findings_disproved')
    line('App findings', f'{fmt(fa + fh)} total: {fmt(fa)} by agents, {fmt(fh)} by me')
    line('Agent claims disproved by manual checks', fmt(fd))

    hi, _, ghi = total(rows, 'human_interventions')
    line('Human interventions (stalls, manual edits, manual checks)', fmt(hi), ghi)

    am, k, gam = total(rows, 'agent_minutes_recorded')
    line('Agent minutes (recorded only, lower bound)', f'{fmt(am)} across {k} stories', gam)
    c, k, gc = total(rows, 'cost_usd_recorded')
    line('Cost, API-equivalent USD (recorded only, lower bound)', f'${c:.2f} across {k} stories', gc)

    el, k, gel = total(rows, 'elapsed_min_est')
    line('Elapsed time (git, breaks removed where visible)', f'{fmt(el)} min = {el / 60:.1f} h', gel)
    if tests:
        line('Elapsed minutes per final test', f'{el / tests:.1f}')

    print('\n'.join(out))


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'results.csv')
