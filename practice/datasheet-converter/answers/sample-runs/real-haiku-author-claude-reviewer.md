# 자동 반복 기록: IMU 데이터시트 → 표준 사양표

- 작성 AI: claude / 평가 AI: claude / 최대 4회
- 입력: datasheets/A-imu.md, datasheets/B-imu.md, datasheets/C-imu.md

## 1회차

**자동 검사:** 통과

**평가 AI:** revise (지적 1건)
- datasheets/C-imu.md / gyro_bias_instability: 원문에 있는 값은 상온에서의 zero-rate offset(typ 0.1 °/s)이다. 이것은 바이어스의 크기이고, bias instability(시간에 따른 바이어스 안정도, Allan 기준)와는 다른 항목이다. 둘은 확실히 다르므로 '확인 필요'가 아니라 '미기재'로 처리해야 한다. 또 value가 null인데도 raw_value '0.1', raw_unit '°/s', basis 'typ'가 채워져 있다. 이 때문에 offset 값이 이 항목의 원문 값처럼 보인다. (근거 datasheets/C-imu.md:12)

## 2회차

**자동 검사:** 통과

**평가 AI:** approve (지적 0건)

## 결과: 성공 (2회차에서 승인)

| 항목 | 표준 단위 | 가상 A사 | 가상 B사 | 가상 C사 |
| --- | --- | --- | --- | --- |
| 자이로 측정 범위 | °/s | 400 (typ)<br>`datasheets/A-imu.md:9` | 450<br>`datasheets/B-imu.md:9` | 300<br>`datasheets/C-imu.md:11` |
| 자이로 바이어스 안정도 | °/h | 5 (typ)<br>`datasheets/A-imu.md:10` | 6.48 (1σ)<br>`datasheets/B-imu.md:10` | 미기재 |
| 각도 랜덤워크 | °/√h | 0.3 (typ)<br>`datasheets/A-imu.md:11` | 0.24<br>`datasheets/B-imu.md:11` | 0.25<br>`datasheets/C-imu.md:13` |
| 자이로 스케일 팩터 오차 | ppm | 500 (typ)<br>`datasheets/A-imu.md:12` | 1000<br>`datasheets/B-imu.md:12` | 300 (max)<br>`datasheets/C-imu.md:13` |
| 가속도계 측정 범위 | g | 8 (typ)<br>`datasheets/A-imu.md:18` | 16<br>`datasheets/B-imu.md:18` | 4<br>`datasheets/C-imu.md:17` |
| 가속도계 바이어스 안정도 | mg | 0.05 (typ)<br>`datasheets/A-imu.md:19` | 0.05 (1σ)<br>`datasheets/B-imu.md:19` | 미기재 |
| 속도 랜덤워크 | m/s/√h | 0.06 (typ)<br>`datasheets/A-imu.md:20` | 0.08<br>`datasheets/B-imu.md:20` | 0.06096<br>`datasheets/C-imu.md:18` |
| 출력 주기 | Hz | 1000<br>`datasheets/A-imu.md:26` | 400<br>`datasheets/B-imu.md:26` | 200<br>`datasheets/C-imu.md:22` |
| 최저 동작 온도 | °C | -40<br>`datasheets/A-imu.md:27` | -40<br>`datasheets/B-imu.md:27` | -40<br>`datasheets/C-imu.md:23` |
| 최고 동작 온도 | °C | 85<br>`datasheets/A-imu.md:27` | 85<br>`datasheets/B-imu.md:27` | 85<br>`datasheets/C-imu.md:23` |
| 전원 전압 | V | 3.3<br>`datasheets/A-imu.md:28` | 5<br>`datasheets/B-imu.md:28` | 5<br>`datasheets/C-imu.md:23` |
