# IMU 표준 사양표

출처: `output/spec.json` (runs/run-1, 2회차 승인)

## datasheets/A-imu.md — 가상 A사 ALPHA-IMU 300

| 항목 | 상태 | 값 | 단위 | 근거 | 기준 | 메모 |
|---|---|---|---|---|---|---|
| gyro_range | ok | 400 | °/s | datasheets/A-imu.md:9 | typ |  |
| gyro_bias_instability | ok | 5 | °/h | datasheets/A-imu.md:10 | typ |  |
| gyro_arw | ok | 0.3 | °/√h | datasheets/A-imu.md:11 | typ |  |
| gyro_scale_factor_error | ok | 500 | ppm | datasheets/A-imu.md:12 | typ | 0.05 % = 500 ppm 환산 |
| accel_range | ok | 8 | g | datasheets/A-imu.md:18 | typ |  |
| accel_bias_instability | ok | 0.05 | mg | datasheets/A-imu.md:19 | typ |  |
| accel_vrw | ok | 0.06 | m/s/√h | datasheets/A-imu.md:20 | typ |  |
| output_rate | ok | 1000 | Hz | datasheets/A-imu.md:26 |  | 1 kHz = 1000 Hz 환산 |
| temp_min | ok | -40 | °C | datasheets/A-imu.md:27 |  |  |
| temp_max | ok | 85 | °C | datasheets/A-imu.md:27 |  |  |
| supply_voltage | ok | 3.3 | V | datasheets/A-imu.md:28 |  |  |

## datasheets/B-imu.md — 가상 B사 BS-6

| 항목 | 상태 | 값 | 단위 | 근거 | 기준 | 메모 |
|---|---|---|---|---|---|---|
| gyro_range | ok | 450 | °/s | datasheets/B-imu.md:9 |  |  |
| gyro_bias_instability | ok | 6.48 | °/h | datasheets/B-imu.md:10 | 1σ | °/s를 °/h로 환산(×3600). 기준이 1σ이므로 A사(typ)와 기준이 다름 |
| gyro_arw | ok | 0.24 | °/√h | datasheets/B-imu.md:11 |  | °/s/√Hz를 °/√h로 환산(×60) |
| gyro_scale_factor_error | ok | 1000 | ppm | datasheets/B-imu.md:12 |  | 0.1 % = 1000 ppm 환산 |
| accel_range | ok | 16 | g | datasheets/B-imu.md:18 |  |  |
| accel_bias_instability | ok | 0.05 | mg | datasheets/B-imu.md:19 | 1σ | 50 µg = 0.05 mg 환산. 기준이 1σ |
| accel_vrw | ok | 0.08 | m/s/√h | datasheets/B-imu.md:20 |  |  |
| output_rate | ok | 400 | Hz | datasheets/B-imu.md:26 |  |  |
| temp_min | ok | -40 | °C | datasheets/B-imu.md:27 |  |  |
| temp_max | ok | 85 | °C | datasheets/B-imu.md:27 |  |  |
| supply_voltage | ok | 5 | V | datasheets/B-imu.md:28 |  |  |

## datasheets/C-imu.md — 가상 C사 GM-2

| 항목 | 상태 | 값 | 단위 | 근거 | 기준 | 메모 |
|---|---|---|---|---|---|---|
| gyro_range | ok | 300 | °/s | datasheets/C-imu.md:11 |  |  |
| gyro_bias_instability | 확인 필요 | null | °/h | datasheets/C-imu.md:12 | typ | 'zero-rate offset'(영점 오프셋)은 시간에 따른 안정도인 바이어스 안정도와 같은 항목인지 원문만으로 확실하지 않아 값을 확정하지 않음 |
| gyro_arw | ok | 0.25 | °/√h | datasheets/C-imu.md:13 |  |  |
| gyro_scale_factor_error | ok | 300 | ppm | datasheets/C-imu.md:13 | max | 원문 'within 300 ppm'은 상한(최대값) 표현이므로 기준은 max |
| accel_range | ok | 4 | g | datasheets/C-imu.md:17 |  |  |
| accel_bias_instability | 미기재 | null | mg | null |  |  |
| accel_vrw | ok | 0.06096 | m/s/√h | datasheets/C-imu.md:18 |  | 1 ft = 0.3048 m로 환산(0.2 × 0.3048) |
| output_rate | ok | 200 | Hz | datasheets/C-imu.md:22 |  |  |
| temp_min | ok | -40 | °C | datasheets/C-imu.md:23 |  | -40 °F = -40 °C 환산 |
| temp_max | ok | 85 | °C | datasheets/C-imu.md:23 |  | 185 °F = 85 °C 환산 |
| supply_voltage | ok | 5 | V | datasheets/C-imu.md:23 |  |  |
