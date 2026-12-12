"""전체 실행: 엑셀 변환 → 추출 → 연결 → 대시보드 → 검증."""
import sys

import build_dashboard
import convert
import extract
import link
import verify

if __name__ == "__main__":
    convert.main()
    extract.main()
    link.main()
    build_dashboard.main()
    sys.exit(verify.main())
