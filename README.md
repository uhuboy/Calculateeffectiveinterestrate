# CalculateEffectiveInterestRate

ไฟล์นี้เก็บสคริปต์ JavaScript สำหรับคำนวณอัตราดอกเบี้ยที่มีผลจริง (effective rate) และสร้างตารางการผ่อน (amortization schedule)

## ความต้องการ
- Node.js (แนะนำเวอร์ชัน LTS)

## ไฟล์สำคัญ
- `effectiveRate.js` — ฟังก์ชันแปลงอัตรา (nominal ↔ effective, continuous) และฟังก์ชันสร้างตารางการผ่อนพร้อมตัวอย่าง CLI

## การใช้งาน (CLI)
เปิด VS Code terminal หรือ PowerShell แล้วรันคำสั่ง:
```powershell
cd 'C:\Users\chaiwat\source\repos\Calculateeffectiveinterestrate'
node effectiveRate.js <principal> <annualRate> <years> <paymentsPerYear> [paymentAmount]
```

ตัวอย่าง:
```powershell
node effectiveRate.js 100000 0.06 5 12
```

พารามิเตอร์:
- principal — จำนวนเงินกู้ (เช่น `100000`)
- annualRate — อัตราต่อปีในรูปทศนิยม (เช่น `0.06` = 6%)
- years — จำนวนปี (เช่น `5`)
- paymentsPerYear — จำนวนงวดต่อปี (เช่น `12`)
- paymentAmount — (ไม่บังคับ) ยอดชำระต่องวด ถ้าไม่ใส่จะคำนวณให้อัตโนมัติ

ผลลัพธ์: สรุปยอดและตาราง (period, payment, interest, principal, balance)

## ฟังก์ชันที่ส่งออก (API)
ไฟล์ `effectiveRate.js` export ฟังก์ชันต่อไปนี้:
- nominalToEffectiveAnnual(nominalAnnualRate, compoundingPeriodsPerYear)
- nominalToPeriodic(nominalAnnualRate, compoundingPeriodsPerYear)
- continuousToEffectiveAnnual(continuousRate)
- effectiveToNominal(effectiveAnnualRate, compoundingPeriodsPerYear)
- generateAmortizationSchedule(principal, annualRate, paymentsPerYear, years, paymentAmount)
- computePeriodicPayment(principal, annualRate, paymentsPerYear, years)

ตัวอย่างใช้งานใน Node REPL หรือสคริปต์:
```powershell
node
> const r = require('./effectiveRate.js');
> r.computePeriodicPayment(100000, 0.06, 12, 5);
> r.generateAmortizationSchedule(100000, 0.06, 12, 5);
```

## หมายเหตุ
- ระบุอัตราเป็นทศนิยม เช่น 6% = `0.06`
- สคริปต์จะจัดปัดค่าแสดงผลเป็น 2 ตำแหน่ง (บาท/หน่วยเงินตามอินพุต)

ต้องการให้เพิ่มตัวอย่างหน้าเว็บ, unit tests หรือสคริปต์ npm