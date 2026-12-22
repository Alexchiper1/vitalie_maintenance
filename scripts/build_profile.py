"""Build the public one-page painting profile with ReportLab on Windows."""
from pathlib import Path
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import ImageReader
from reportlab.graphics.barcode.qr import QrCodeWidget
from reportlab.graphics.shapes import Drawing
from reportlab.graphics import renderPDF
from reportlab.lib.colors import HexColor

root = Path(__file__).resolve().parents[1]
pdf = root / 'output/pdf/vitalie-painting-profile.pdf'
pdf.parent.mkdir(parents=True, exist_ok=True)
for font, filename in [('Body','arial'),('Bold','arialbd')]:
    pdfmetrics.registerFont(TTFont(font, 'C:/Windows/Fonts/'+filename+'.ttf'))
w,h = A4
c = Canvas(str(pdf), pagesize=A4)
c.setTitle('Painting subcontractor profile | Vitalie Maintenance Ltd')
c.setAuthor('Vitalie Maintenance Ltd')
navy, lime, white, ink = '#102f3b','#d4ed65','#ffffff','#28444b'
site = 'https://vitaliemaintenance.ie/'
quote = site+'contact.html?service=site&source=profile'
def box(x,y,width,height,colour):
    c.setFillColor(HexColor(colour))
    c.rect(x,h-y-height,width,height,stroke=0,fill=1)
def line(x,y,s,size=11,font='Body',colour=ink,url=None):
    width=pdfmetrics.stringWidth(s,font,size)
    assert x+width < w-12, s
    c.setFillColor(HexColor(colour))
    c.setFont(font,size)
    c.drawString(x,h-y,s)
    if url:
        c.linkURL(url,(x,h-y-4,x+width,h-y+size),relative=0,thickness=0)
def lines(x,y,items,leading=16,**style):
    for i,s in enumerate(items):
        line(x,y+i*leading,s,**style)

box(0,0,w,316,navy)
line(35,47,'VML',27,'Bold',lime)
line(110,44,'Vitalie Maintenance Ltd',13,'Bold',white)
line(385,43,'CONTRACTOR PROFILE',9,'Bold',white)
box(36,67,w-72,0.6,'#557078')
lines(35,119,['Labour-only','painting for','new homes'],39,size=37,font='Bold',colour=white)
lines(36,234,['We price full housing developments','and individual phases for builders','and main contractors.'],16,size=11.5,colour=white)
line(36,295,'Dublin   /   Meath   /   Kildare',11,'Bold',lime)
photo=ImageReader(str(root/'images/optimized/painting-480.webp'))
c.saveState()
path=c.beginPath()
path.rect(345,h-273,214,188)
c.clipPath(path,stroke=0)
c.drawImage(photo,345,h-322,214,285)
c.restoreState()
line(345,291,'Our team painting a shopfront',9,'Body',white)
box(0,316,w,149,'#edf1e7')
line(36,345,'BENNETSTOWN    /    DUNBOYNE, CO. MEATH',9,'Bold','#46602c')
line(35,383,'200 houses painted in three months',26,'Bold',navy)
lines(36,408,['Our team carried out the painting on a labour-only basis. Paint and materials were supplied', 'separately. We adjusted the size of our team as work progressed.'])
line(36,447,'View the Bennetstown project  >',10,'Bold',navy,site+'bennetstown-dunboyne.html')
line(36,503,'What we cover',18,'Bold',navy)
line(313,503,'What to send for pricing',18,'Bold',navy)
for x,items in [(36,[('Preparation and painting','Walls, ceilings and trim to the specified','finish and coat schedule.'),('Phased handovers','Painting, touch-ups and snagging around','site access and inspection dates.')]),(313,[('Drawings and quantities','Site location, unit count by house type,','paint specification and scope of work.'),('Programme and supply','Tender deadline, start and handover dates,','and who provides access equipment.')])]:
    for j,(title,a,b) in enumerate(items):
        y=533+j*65
        line(x,y,title,11.5,'Bold',navy)
        lines(x,y+17,[a,b],15,size=10.6)
box(36,650,w-72,0.6,'#b8c5c0')
line(36,671,'Clonee, Dublin 15    /    Fully insured    /    Company no. 765319',10,'Bold',navy)
line(36,690,'Our founder has worked in construction since 2006 and established Vitalie Maintenance Ltd in 2024.',10)
box(0,711,w,h-711,navy)
line(36,748,'Invite us to quote',21,'Bold',lime,quote)
line(36,774,'vitaliemaintenanceltd@gmail.com',13,'Bold',white,'mailto:vitaliemaintenanceltd@gmail.com?subject=Site%20painting%20enquiry')
line(36,798,'+353 85 730 1768',12,'Bold',white,'tel:+353857301768')
line(36,820,'vitaliemaintenance.ie',11,'Body',white,site)
box(466,724,92,92,white)
qr=QrCodeWidget(quote,barWidth=92,barHeight=92)
d=Drawing(92,92)
d.add(qr)
renderPDF.draw(d,c,466,h-816)
c.linkURL(quote,(466,h-816,558,h-724),thickness=0)
line(467,829,'Scan for a site quote',9,'Bold',white)
c.showPage()
c.save()
