"""엑셀(xlsx) 읽기. 추가 설치 없이 Python 표준 라이브러리(zipfile, xml)만 씀.

xlsx 파일은 XML 파일 여러 개를 묶은 압축 파일이라 표준 라이브러리로 읽을 수 있다.
글자·숫자 값만 읽는다(서식·수식은 보지 않음).
"""
import re
import zipfile
import xml.etree.ElementTree as ET

NS = {"m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main",
      "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships"}
RELNS = "{http://schemas.openxmlformats.org/package/2006/relationships}"


def col_letter(ci):
    s = ""
    while ci:
        ci, rem = divmod(ci - 1, 26)
        s = chr(65 + rem) + s
    return s


class Sheet:
    def __init__(self, title, cells):
        self.title = title
        self.cells = cells  # {(행, 열): 값}
        self.max_row = max((r for r, _ in cells), default=0)
        self.max_col = max((c for _, c in cells), default=0)

    def value(self, row, col):
        return self.cells.get((row, col))


def read_workbook(path):
    """시트 목록(Sheet)을 엑셀에 있는 순서대로 반환."""
    z = zipfile.ZipFile(path)
    shared = []
    if "xl/sharedStrings.xml" in z.namelist():
        for si in ET.fromstring(z.read("xl/sharedStrings.xml")).findall("m:si", NS):
            shared.append("".join(t.text or "" for t in si.iter(f"{{{NS['m']}}}t")))
    rels = {r.get("Id"): r.get("Target")
            for r in ET.fromstring(z.read("xl/_rels/workbook.xml.rels")).iter(f"{RELNS}Relationship")}
    sheets = []
    for sh in ET.fromstring(z.read("xl/workbook.xml")).find("m:sheets", NS):
        target = rels[sh.get(f"{{{NS['r']}}}id")].lstrip("/")
        target = target if target.startswith("xl/") else "xl/" + target
        cells = {}
        for c in ET.fromstring(z.read(target)).iter(f"{{{NS['m']}}}c"):
            letters, row = re.match(r"([A-Z]+)(\d+)", c.get("r")).groups()
            col = 0
            for ch in letters:
                col = col * 26 + ord(ch) - 64
            kind, v = c.get("t"), c.find("m:v", NS)
            if kind == "s":
                value = shared[int(v.text)]
            elif kind == "inlineStr":
                value = "".join(x.text or "" for x in c.iter(f"{{{NS['m']}}}t"))
            elif v is not None:
                value = v.text
            else:
                continue
            cells[(int(row), col)] = value
        sheets.append(Sheet(sh.get("name"), cells))
    return sheets
