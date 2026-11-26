import json, sys
d = json.load(open(sys.argv[1]))
t = d.get('text', '')
mode = sys.argv[2] if len(sys.argv) > 2 else 'scan'
lines = t.split('\n')
print('canvases:', [(c['w'], c['h'], c['context'], c['parent']) for c in d.get('canvases', [])])
if mode == 'draft':
    low = t.lower()
    marks = [l for l in lines if 'draft' in l.lower() or 'asset slots' in l.lower() or 'empty business' in l.lower() or 'fssailicence' in l.lower()]
    print('DRAFT MARKERS:', marks[:10] or 'none')
    print('has panel copy:', 'empty business' in low, '| asset slots:', 'asset slots' in low, '| fssai warning:', 'fssailicence is required' in low)
else:
    marks = [l for l in lines if 'draft' in l.lower() or 'asset slots' in l.lower() or 'empty business' in l.lower()]
    print('DRAFT MARKERS (should be empty):', marks or 'none')
    bad = ['[', 'placeholder', 'Placeholder', 'replace', 'confirm with', '72-hour', 'three days', 'BATCH NO', 'ILLUSTRATION', 'PORTRAIT']
    for pat in bad:
        n = t.count(pat)
        if n:
            ctx = []
            start = 0
            for _ in range(min(n, 3)):
                i = t.find(pat, start)
                ctx.append(t[max(0, i - 50):i + 50].replace('\n', ' '))
                start = i + 1
            print(f'  {pat!r}: {n}', ctx)
    print('forbidden scan done')
wt = d.get('walkthrough') or []
if wt:
    print('walkthrough:')
    for s in wt:
        print('  ', {k: s.get(k) for k in ('y', 'archTop', 'archBottom', 'underHeader', 'archText')})
