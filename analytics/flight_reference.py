"""Independent exact-binomial reference for the default scenario.
No external packages or campaign observations. Compare to the seeded Monte Carlo estimate.
"""
from math import comb
from pathlib import Path
import json, subprocess
root=Path(__file__).resolve().parents[1]
js=json.loads(subprocess.check_output(['node','-e',"const c=require('./dist/commercial');console.log(JSON.stringify(c.simulate(c.defaults)))"],cwd=root))
# Separately derive the conditional probabilities, capped count and profit in cents.
p=.22*1.15*.48*1.1*.5*1.1*.20
n=250
capacity=120//48
mass=[comb(n,k)*p**k*(1-p)**(n-k) for k in range(n+1)]
assert abs(sum(mass)-1)<1e-10
mean=sum(min(k,capacity)*v for k,v in enumerate(mass))
revenue=mean*(80000+12000)
contribution=mean*(92000-48*1200)-250*207-10000
loss=sum(v for k,v in enumerate(mass) if min(k,capacity)*34400<61750)
assert abs(js['meanWins']-mean)<.05
assert abs(js['meanRevenue']-revenue)<4600
assert abs(js['meanContribution']-contribution)<1720
assert abs(js['probLoss']-loss)<.04
print(f'Exact mean accepted wins {mean:.4f}; simulated {js["meanWins"]:.4f}; exact loss chance {loss:.4%}; simulated {js["probLoss"]:.4%}.')
