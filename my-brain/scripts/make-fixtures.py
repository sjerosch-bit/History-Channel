"""Erzeugt Testdateien für Upload/Extraktion:  python3 scripts/make-fixtures.py"""
import io, os
from PIL import Image, ImageDraw
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from docx import Document
from pptx import Presentation
from pptx.util import Inches

OUT = os.path.join(os.path.dirname(__file__), "..", "tests", "fixtures")
os.makedirs(OUT, exist_ok=True)
p = lambda n: os.path.join(OUT, n)

# PDF mit echtem Text (2 Seiten, Umlaute)
c = canvas.Canvas(p("weimarer-republik.pdf"), pagesize=A4)
c.setFont("Helvetica", 14)
c.drawString(72, 760, "Die Weimarer Republik (1918-1933)")
c.drawString(72, 736, "Die Verfassung trat am 11. August 1919 in Kraft.")
c.drawString(72, 712, "Artikel 48 gab dem Reichspräsidenten Notverordnungsrechte.")
c.showPage()
c.setFont("Helvetica", 14)
c.drawString(72, 760, "Krisenjahr 1923: Hyperinflation und Ruhrbesetzung.")
c.drawString(72, 736, "Gustav Stresemann wurde Reichskanzler und später Außenminister.")
c.save()

# "Gescanntes" PDF: nur ein Bild, kein Text
img = Image.new("RGB", (1240, 1754), "white")
ImageDraw.Draw(img).text((100, 100), "Gescanntes Arbeitsblatt", fill="black")
img.save(p("scan.pdf"), "PDF", resolution=150)

# Foto (JPG)
Image.new("RGB", (800, 600), (40, 90, 160)).save(p("tafelbild.jpg"), quality=80)

# Word
d = Document()
d.add_heading("Arbeitsblatt Industrialisierung", 1)
d.add_paragraph("Die Dampfmaschine von James Watt veränderte die Produktion grundlegend.")
d.add_paragraph("Soziale Frage: Arbeiterschutz, Gewerkschaften und Bismarcks Sozialgesetze.")
d.save(p("industrialisierung.docx"))

# PowerPoint mit Notizen
prs = Presentation()
for title, body, note in [
    ("Kalter Krieg", "Ost-West-Konflikt 1947-1991", "Truman-Doktrin erwähnen"),
    ("Kubakrise", "Oktober 1962: 13 Tage am Rand des Atomkriegs", ""),
    ("Mauerfall", "9. November 1989 in Berlin", ""),
]:
    s = prs.slides.add_slide(prs.slide_layouts[1])
    s.shapes.title.text = title
    s.placeholders[1].text = body
    if note:
        s.notes_slide.notes_text_frame.text = note
prs.save(p("kalter-krieg.pptx"))

# Markdown / Text
with open(p("notizen.md"), "w", encoding="utf-8") as f:
    f.write("# Lernzettel\n\n- Märzrevolution 1848\n- Paulskirchenverfassung\n- Reichsgründung 1871 in Versailles\n")

# Nicht unterstützt / gefälscht
with open(p("vortrag.key"), "wb") as f:
    f.write(b"Keynote-Platzhalter")
with open(p("gefaelscht.pdf"), "wb") as f:
    f.write(b"Das ist gar kein PDF, nur Text mit falscher Endung.")
print("Fixtures in", os.path.abspath(OUT))
