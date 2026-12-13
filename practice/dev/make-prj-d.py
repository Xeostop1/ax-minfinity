import openpyxl, sys
from openpyxl.styles import Font, Alignment, PatternFill
wb=openpyxl.Workbook(); ws=wb.active; ws.title="2026-11"
rows=[
 ["월간 진행표 — 시험 장비 관리 시스템 개선"],
 ["※ 교육용 가상 자료입니다. 실제 회사·과제·인물과 관계없습니다."],
 ["과제", "시험 장비 관리 시스템 개선"],
 ["번호", "PRJ-D"],
 ["담당", "가상 담당자 D"],
 [],
 ["업무", "1주차 (11/02~11/06)", "2주차 (11/09~11/13)", "3주차 (11/16~11/20)", "4주차 (11/23~11/27)"],
 ["장비 대장 DB 이관", "30%", "70%", "완료", ""],
 ["점검 일정 알림 기능", "", "착수 20%", "50%", "50%"],
 ["바코드 라벨 출력 기능", "", "", "", ""],
 ["사용자 교육 자료 작성", "", "", "", "착수 10%"],
 [],
 ["다음 주 할 일", "장비 대장 DB 이관\n점검 일정 알림 기능 착수", "장비 목록 DB 옮기기 마무리\n점검 일정 알림 기능\n바코드 라벨 출력 기능", "점검 일정 알림 기능\n바코드 라벨 출력 기능", "점검 일정 알림 기능 완료\n사용자 교육 자료 작성"],
 ["문제점", "없음", "라벨 프린터 드라이버 미지원 확인 중", "라벨 프린터 교체 결정 (납품 12/04로 연기)", "없음"],
]
for r in rows: ws.append(r)
ws["A1"].font=Font(bold=True,size=14)
for c in ws[7]: c.font=Font(bold=True); c.fill=PatternFill("solid",fgColor="DDEBF7")
for col,w in zip("ABCDE",[24,26,30,30,30]): ws.column_dimensions[col].width=w
for row in ws.iter_rows(min_row=8):
    for c in row: c.alignment=Alignment(wrap_text=True,vertical="top")
wb.save(sys.argv[1])
