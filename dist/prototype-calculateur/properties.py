"""Build the offline fluid data with CoolProp 8.1.0. Temperatures in °C."""
import json, CoolProp
from CoolProp.CoolProp import PropsSI
table={}
for code in ['Water','MPG','MEG']:
 for percent in ([0] if code=='Water' else [10,20,30,40,50]):
  name='Water' if not percent else f'INCOMP::{code}-{percent}%'
  rows=[]
  for t in range(5,96):
   # density kg/m³, cp J/kg/K, viscosity mPa.s, h kJ/kg
   rho,cp,mu,h=PropsSI(['D','C','V','H'],'T',273.15+t,'P',200000,name)
   rows.append([round(rho,5),round(cp,4),round(mu*1000,7),round(h/1000,7)])
  table[code+str(percent)]=rows
open('fluids.mjs','w',encoding='utf8').write('// CoolProp '+CoolProp.__version__+'; 2 bar absolute; 5–95 °C\nexport default '+json.dumps(table,allow_nan=False)+';\n')
