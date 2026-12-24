"""Writes made-up health exports for the tests: python3 tests/phone_exports.py <folder>"""
import sqlite3, sys, zipfile, datetime as D, os
out = sys.argv[1]; IST = D.timezone(D.timedelta(hours=5, minutes=30)); ms = lambda s: int(D.datetime.fromisoformat(s).replace(tzinfo=IST).timestamp()*1000); p = lambda n: os.path.join(out, n)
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
common = 'row_id INTEGER PRIMARY KEY AUTOINCREMENT, uuid BLOB NOT NULL UNIQUE, last_modified_time INTEGER, client_record_id TEXT, app_info_id INTEGER, '
span = 'start_time INTEGER, start_zone_offset INTEGER, end_time INTEGER, end_zone_offset INTEGER, local_date INTEGER, '; inst = 'time INTEGER, zone_offset INTEGER, local_date INTEGER, '
def connect(name, kcal, page=4096, many=False):
    f = p(name); c = sqlite3.connect(f); c.execute(f'PRAGMA page_size={page}'); n = [0]
    def table(t, cols, kind): c.execute(f'CREATE TABLE {t} ({common}{span if kind else inst}{cols}, FOREIGN KEY (app_info_id) REFERENCES application_info_table(row_id))')
    def put(t, when, vals, app=1, note=None):
        n[0] += 1; a = [n[0], n[0].to_bytes(16,'big'), 1, note, app]; a += [ms(when[0]),19800,ms(when[1]),19800,1] if len(when) == 2 else [ms(when[0]),19800,1]; c.execute(f'INSERT INTO {t} VALUES ({",".join("?"*(len(a)+len(vals)))})', a+vals)
    c.execute('CREATE TABLE application_info_table (row_id INTEGER PRIMARY KEY, package_name TEXT)'); table('steps_record_table','count INTEGER',1)
    if many:
        for i in range(300):
            day = D.date(2026,1,1)+D.timedelta(days=i)
            for h in range(24): put('steps_record_table',(f'{day}T{h:02d}:00:00',f'{day}T{h:02d}:30:00'),[100],1,'x'*(9000 if i % 50 == 0 and h == 3 else 5))
    else:
        for t, col, kind in [('active_calories_burned_record_table','energy REAL',1),('distance_record_table','distance REAL',1),('weight_record_table','weight REAL',0),('body_fat_record_table','percentage REAL',0),('resting_heart_rate_record_table','beats_per_minute INTEGER',0),('blood_pressure_record_table','measurement_location INTEGER, systolic REAL, diastolic REAL',0),('sleep_session_record_table','notes TEXT, title TEXT',1)]: table(t,col,kind)
        S = 'steps_record_table'; put(S,('2020-01-01T08:00:00','2020-01-01T09:00:00'),[777]); put(S,(A0+'T08:00:00',A0+'T09:00:00'),[7000]); [put(S,(A0+'T10:00:00',A0+'T11:00:00'),[3000],2) for _ in range(3)]; put(S,(A1+'T00:10:00',A1+'T01:00:00'),[4000])
        A = 'active_calories_burned_record_table'; put(A,(A0+'T10:00:00',A0+'T11:00:00'),[520.0*kcal]); put(A,(A1+'T10:00:00',A1+'T11:00:00'),[210.0*kcal]); put('distance_record_table',(A0+'T10:00:00',A0+'T11:00:00'),[6200.0])
        put('weight_record_table',(A0+'T07:00:00',),[72500.0]); put('weight_record_table',(A0+'T21:00:00',),[71800.0]); put('body_fat_record_table',(A0+'T07:00:00',),[18.4]); put('resting_heart_rate_record_table',(A0+'T07:00:00',),[58]); put('blood_pressure_record_table',(A0+'T07:00:00',),[0,118.0,76.0]); put('sleep_session_record_table',(A0+'T22:45:00',A1+'T06:15:00'),['',None])
    c.commit(); c.close(); return f
connect('connect.db',1000)
with zipfile.ZipFile(p('connect.zip'),'w',zipfile.ZIP_DEFLATED) as z: z.write(p('connect.db'),'health_connect_export.db')
with zipfile.ZipFile(p('connect-small.zip'),'w') as z: z.write(connect('b.db',1,1024),'health_connect_export.db')
with zipfile.ZipFile(p('many.zip'),'w',zipfile.ZIP_DEFLATED) as z: z.write(connect('m.db',1,4096,True),'health_connect_export.db')
with zipfile.ZipFile(p('other.zip'),'w') as z: z.writestr('photo.txt','hello')
with zipfile.ZipFile(p('empty.zip'),'w') as z: pass
open(p('text.txt'),'w').write('hello there')
