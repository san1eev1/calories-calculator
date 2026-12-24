"""Writes made-up health exports for the tests: python3 tests/phone_exports.py <folder>"""
import sys, zipfile, os
out = sys.argv[1]; p = lambda n: os.path.join(out, n)
rec = lambda t, u, a, b, v, s='Phone': f' <Record type="HK{"Category" if "Sleep" in t else "Quantity"}TypeIdentifier{t}" sourceName="{s}" sourceVersion="26.1" device="&lt;&lt;HKDevice: 0x1&gt;, name:iPhone&gt;" ' + (f'unit="{u}" ' if u else '') + f'creationDate="{b} +0530" startDate="{a} +0530" endDate="{b} +0530" value="{v}"/>\n'
A0, A1 = (sys.argv[2:4] if len(sys.argv) > 3 else ('2026-03-01', '2026-03-02'))   # any two days in a row
d = A0+' '; e = A1+' '
x = '<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE HealthData [\n<!ELEMENT HealthData (ExportDate,Me,(Record|Correlation)*)>\n]>\n<HealthData locale="en_IN">\n' + rec('StepCount','count','2020-01-01 08:00:00','2020-01-01 09:00:00',777)
x += ''.join(rec('StepCount','count',d+f'{8+i}:00:00' if i > 1 else d+f'0{8+i}:00:00',d+'20:00:00',1000) for i in range(7)) + ''.join(rec('StepCount','count',d+'10:00:00',d+'11:00:00',3000,'Asha’s Watch') for _ in range(3)) + rec('StepCount','count',e+'00:10:00',e+'01:00:00',4000)
x += rec('ActiveEnergyBurned','kcal',d+'10:00:00',d+'11:00:00',300) + rec('ActiveEnergyBurned','kJ',e+'10:00:00',e+'11:00:00',878.64) + rec('DistanceWalkingRunning','mi',d+'10:00:00',d+'11:00:00',3.8525) + rec('BodyMass','kg',d+'07:00:00',d+'07:00:00',72.5) + rec('BodyMass','lb',d+'21:00:00',d+'21:00:00',158.29) + rec('BodyFatPercentage','%',d+'07:00:00',d+'07:00:00',0.184) + rec('RestingHeartRate','count/min',d+'07:00:00',d+'07:00:00',58) + rec('HeartRate','count/min',d+'07:00:00',d+'07:00:00',150)
x += rec('BloodPressureSystolic','mmHg',d+'07:00:00',d+'07:00:00',118) + rec('BloodPressureDiastolic','mmHg',d+'07:00:00',d+'07:00:00',76)
x += rec('SleepAnalysis','',d+'22:30:00',e+'06:30:00','HKCategoryValueSleepAnalysisInBed') + rec('SleepAnalysis','',d+'22:45:00',e+'02:00:00','HKCategoryValueSleepAnalysisAsleepCore') + rec('SleepAnalysis','',e+'01:45:00',e+'06:15:00','HKCategoryValueSleepAnalysisAsleepDeep') + rec('SleepAnalysis','',e+'03:00:00',e+'03:10:00','HKCategoryValueSleepAnalysisAwake')
x += ' <ActivitySummary dateComponents="'+A0+'" activeEnergyBurned="519.8" activeEnergyBurnedGoal="500" activeEnergyBurnedUnit="kcal" appleExerciseTime="31"/>\n</HealthData>\n'
open(p('apple.xml'),'w').write(x)
with zipfile.ZipFile(p('apple.zip'),'w',zipfile.ZIP_DEFLATED) as z: z.writestr('apple_health_export/export_cda.xml','<x/>'*9000); z.writestr('apple_health_export/export.xml',x)
with zipfile.ZipFile(p('other.zip'),'w') as z: z.writestr('photo.txt','hello')
with zipfile.ZipFile(p('empty.zip'),'w') as z: pass
open(p('text.txt'),'w').write('hello there')
