from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import simpleSplit
from pathlib import Path
root=Path(__file__).resolve().parents[1]
fonts=root/'dist/assets/fonts'
for name,file in [('Bebas','BebasNeue_400Regular.ttf'),('Space','SpaceGrotesk_400Regular.ttf'),('SpaceBold','SpaceGrotesk_700Bold.ttf'),('Mono','DMMono_400Regular.ttf')]: pdfmetrics.registerFont(TTFont(name,str(fonts/file)))
c=canvas.Canvas(str(root/'dist/reports/Zero_to_Pipeline_Case_Study.pdf'),pagesize=A4)
W,H=A4
ink='#111713'; lime='#CDEB37'; paper='#F6F7EB'; muted='#53624E'; line='#C7CCBF'
def rect(x,y,w,h,color): c.setFillColor(HexColor(color));c.rect(x,y,w,h,fill=1,stroke=0)
def txt(x,y,s,font='Space',size=11,color=ink):
    c.setFillColor(HexColor(color)); c.setFont(font,size);c.drawString(x,y,s)
def wrapped(x,y,s,w,font='Space',size=10.5,leading=15,color=ink):
    for l in simpleSplit(s,font,size,w):txt(x,y,l,font,size,color);y-=leading
    return y
rect(0,0,W,H,paper);rect(0,H-210,W,210,ink)
txt(35,H-32,'AAHANA AHIR  /  COMMERCIAL CASE STUDY','Mono',9,lime)
txt(35,H-89,'ZERO TO PIPELINE','Bebas',57,paper)
txt(35,H-124,'REAL-WORLD CUSTOMER ACQUISITION','Bebas',24,lime)
wrapped(35,H-148,'How independent prospecting and consultative discovery became a paid international B2B website engagement.',330,'Space',12,16,paper)
txt(400,H-102,'$800','Bebas',64,lime);txt(403,H-122,'REPORTED REVENUE','Mono',8,paper);txt(403,H-138,'ONE PAYING CLIENT','Mono',8,paper)
y=H-230
for i,(n,label) in enumerate([('100','Research pool'),('250','Unique outreach pitches'),('55','Positive replies'),('45','Discovery meetings'),('1','Paying customer')]):
    x=35+i*106;txt(x,y-27,n,'Bebas',31,ink);txt(x,y-41,label,'Space',8,muted)
rect(35,y-54,W-70,1,line)
y-=74;txt(35,y,'THE COMMERCIAL JOURNEY','Bebas',26)
rows=[('Research','Researched 100 prospective people. The original register is awaiting redacted evidence.'),('Outreach','Reported 250 unique LinkedIn outreach proposals and 55 positive replies (22% of reported outreach).'),('Discovery','Reported 45 meetings. The Dubai customer explained the B2B model and business idea and needed a technically capable partner.'),('Close & deliver','Translated the idea into a website solution and closed one USD 800 sale. Delivered FreeZone B2B after about one month, incorporating requested updates.')]
y-=24
for name,body in rows:
    txt(35,y,name,'SpaceBold',11);bottom=wrapped(145,y,body,W-180,'Space',10,14);y=min(bottom-12,y-40)
rect(35,y+4,W-70,1,line);y-=19
txt(35,y,'EVIDENCE & CHRONOLOGY','Bebas',23)
y-=20
y=wrapped(35,y,'October 2-10, 2026: eight calendar days to lock the deal; approximately one month of implementation followed. All figures are owner-reported. Outreach proposals are distinct from formal priced quotes; original records remain unverified.',W-70,'Space',10.5,15)
y-=13
txt(35,y,'DELIVERED PROJECT','Mono',9,muted);y-=16;txt(35,y,'https://freezoneb2b.vercel.app/','SpaceBold',11);c.linkURL('https://freezoneb2b.vercel.app/',(35,y-3,240,y+12),relative=0)
rect(0,0,W,38,ink);txt(35,14,'OWNER-REPORTED  /  SUPPORTING RECORDS PENDING','Mono',8,paper)
c.showPage();c.save()
