import sys, os
from docx import Document
from docx.shared import Pt
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
out = sys.argv[1]
NOTE = "교육용 가상 자료입니다. 실제 회사·제품과 관계없습니다."

def table(doc, header, rows):
    t = doc.add_table(rows=1, cols=len(header)); t.style = "Table Grid"
    for c, h in zip(t.rows[0].cells, header):
        c.text = h; c.paragraphs[0].runs[0].bold = True
    for r in rows:
        cells = t.add_row().cells
        for c, v in zip(cells, r): c.text = v

# A: Word
d = Document()
d.add_heading("ALPHA-IMU 300 Datasheet (가상 A사)", 0)
d.add_paragraph(NOTE)
d.add_heading("Gyroscope", 1)
table(d, ["Parameter", "Typ.", "Unit"], [["Measurement range","±400","dps"],["Bias instability (Allan)","5","°/h"],["Angle random walk","0.3","°/√h"],["Scale factor error","0.05","%"]])
d.add_heading("Accelerometer", 1)
table(d, ["Parameter", "Typ.", "Unit"], [["Measurement range","±8","g"],["Bias instability (Allan)","0.05","mg"],["Velocity random walk","0.06","m/s/√h"]])
d.add_heading("General", 1)
table(d, ["Parameter", "Value", "Unit"], [["Output data rate","1","kHz"],["Operating temperature","-40 to +85","°C"],["Supply voltage","3.3","V"]])
d.save(os.path.join(out, "A-alpha-imu300.docx"))

# B: Excel (sheet per section)
wb = Workbook(); first = True
hdr = Font(bold=True, color="FFFFFF"); fill = PatternFill("solid", fgColor="1F3A5F")
secs = [("자이로", [["측정 범위","±450","°/s",""],["바이어스 안정도","1.8×10⁻³","°/s","1σ"],["각도 랜덤워크","0.004","°/s/√Hz",""],["스케일 팩터 오차","0.1","%",""]]),
        ("가속도계", [["측정 범위","±16","g",""],["바이어스 안정도","50","µg","1σ"],["속도 랜덤워크","0.08","m/s/√h",""]]),
        ("일반", [["출력 주기","400","Hz",""],["동작 온도","-40 ~ 85","°C",""],["전원","5","V",""]])]
for name, rows in secs:
    ws = wb.active if first else wb.create_sheet(); first = False
    ws.title = name
    ws["A1"] = "베타센스 BS-6 관성센서 사양서 (가상 B사) — " + name; ws["A1"].font = Font(bold=True, size=13)
    ws["A2"] = NOTE
    for i, h in enumerate(["항목","값","단위","비고"], 1):
        c = ws.cell(row=4, column=i, value=h); c.font = hdr; c.fill = fill
    for r, row in enumerate(rows, 5):
        for i, v in enumerate(row, 1): ws.cell(row=r, column=i, value=v)
    for col, w in zip("ABCD", (20, 14, 12, 8)): ws.column_dimensions[col].width = w
wb.save(os.path.join(out, "B-betasense-bs6.xlsx"))

# C: docx -> PDF later
d = Document()
d.add_heading("GAMMA MOTION GM-2 Product Brief (가상 C사)", 0)
d.add_paragraph(NOTE)
for h, ps in [("Overview", ["The GM-2 is a compact six-axis motion module for robotics and industrial monitoring."]),
              ("Gyroscope", ["The gyroscope offers a full scale of ±300 degrees per second. Its zero-rate offset is typically 0.1 °/s at room temperature. Angle random walk is 0.25 °/√h, and the scale factor error is within 300 ppm."]),
              ("Accelerometer", ["The accelerometer covers ±4 g. Velocity random walk is 0.2 ft/s/√h."]),
              ("Electrical and Environmental", ["Data is streamed at 200 samples per second over SPI. The module operates from -40 °F to 185 °F and runs from a 5 V supply."])]:
    d.add_heading(h, 1)
    for p in ps: d.add_paragraph(p)
d.save(os.path.join(out, "C-gamma-gm2.docx"))
