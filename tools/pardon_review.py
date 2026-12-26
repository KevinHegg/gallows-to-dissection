"""Validate the private petition review against a fresh master export. Print counts only."""
import sys
from collections import Counter
from openpyxl import load_workbook


def check(path):
    book = load_workbook(path, read_only=True, data_only=True)

    def rows(tab):
        it = iter(book[tab].values)
        fields = next(it)
        return [dict(zip(fields, row)) for row in it if row[0]]

    active = [r for r in rows('Executions') if r['Execution date']]
    eligible = [r for r in active if r['Sex'] == 'Male' and r['Race'] == 'Black'
                and 'rape' in str(r['Crime']).lower()]
    mixed = {r['ID'] for r in eligible if 'murder' in r['Crime'].lower()}
    seven = {r['ID'] for r in eligible if r['County / city'] == 'Martinsville City'
             and str(r['Execution date'])[:10] in ('1951-02-02', '1951-02-05')}
    expected = {r['ID'] for r in eligible} - mixed - seven - {'anat-18680724-51131-01'}
    if (len(expected), len(mixed), len(seven)) != (93, 8, 7):
        raise ValueError('Stop and reconcile the cohort before adding rows.')
    review = rows('Pardon review')
    related = rows('Related cases')
    ranked = rows('Review priorities')
    ids = Counter(r['Execution ID'] for r in review)
    assert ids == Counter(expected | seven)
    assert {r['Execution ID'] for r in review if str(r['Pardon status']).startswith('Already pardoned')} == seven
    assert {r['Execution ID'] for r in related if r['Group'] == 'Murder combination'} == mixed
    assert [r['Name'] for r in related if r['Group'] == 'Ambiguous verdict'] == ['Arthur Neal']
    assert len({r['Execution ID'] for r in ranked}) == len(ranked) == 15
    assert all(r['Execution ID'] in ids for r in ranked)
    assert all(r['Sources'] and r['Reason for rating'] and
               r['Strength of evidence'] in ('A', 'B', 'C') for r in review)
    print('Reviewed', len(ids), 'Attempts', sum(bool(r['What he was accused of doing']) for r in review), 'Murder combinations', len(mixed), 'Pardoned', len(seven))
    for col in ('Articles read (linked IDs)', 'Article before execution'):
        print(col, 'missing', sum(r[col] == 'Not found' for r in review))


if __name__ == '__main__':
    check(sys.argv[1])
