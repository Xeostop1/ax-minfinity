# 자동 반복 기록: IMU 데이터시트 → 표준 사양표

- 작성 AI: demo / 평가 AI: demo / 최대 5회
- 입력: datasheets/A-imu.md, datasheets/B-imu.md, datasheets/C-imu.md

## 1회차

**자동 검사:** 실패 3건
- datasheets/B-imu.md / 각도 랜덤워크(gyro_arw): 값 14.4 ≠ 다시 계산한 값 0.24 (0.004 °/s/√Hz)
- datasheets/C-imu.md / 가속도계 바이어스 안정도(accel_bias_instability): 원래 값 '0.05'이 datasheets/C-imu.md:17 줄에 없음 (지어낸 값 의심)
- datasheets/C-imu.md / 최고 동작 온도(temp_max): 값 185 ≠ 다시 계산한 값 85 (185 °F)

**평가 AI:** revise (지적 4건)
- datasheets/B-imu.md / gyro_arw: °/s/√Hz → °/√h는 ×60인데 ×3600으로 계산함. 0.24가 맞음 (근거 datasheets/B-imu.md:11)
- datasheets/B-imu.md / gyro_bias_instability: 원문 비고의 1σ 기준이 basis에 없음 (근거 datasheets/B-imu.md:10)
- datasheets/C-imu.md / temp_max: 185 °F를 변환하지 않음. 85 °C가 맞음 (근거 datasheets/C-imu.md:23)
- datasheets/C-imu.md / accel_bias_instability: 원문에 가속도계 바이어스 내용이 없음. 미기재여야 함 (근거 datasheets/C-imu.md:17)

## 2회차

**자동 검사:** 통과

**평가 AI:** revise (지적 1건)
- datasheets/C-imu.md / gyro_bias_instability: 원문은 zero-rate offset(바이어스 값)이고 bias instability(안정도)가 아님. 다른 항목이라 미기재여야 함 (근거 datasheets/C-imu.md:12)

## 3회차

**자동 검사:** 통과

**평가 AI:** approve (지적 0건)

## 결과: 성공 (3회차에서 승인)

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
