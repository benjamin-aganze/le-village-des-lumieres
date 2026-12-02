const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const window={};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../src/v2-integrated/calendar.js'),'utf8'),{window,Date,Intl});
const calendar=window.RecoveryCalendar;
for(const [instant,kind,year] of [
 ['2026-12-24T23:59:59','to-christmas',2026],['2026-12-25T00:00:00','christmas',2026],
 ['2026-12-25T12:00:00','christmas',2026],['2026-12-25T23:59:59','christmas',2026],
 ['2026-12-26T00:00:00','to-newyear',2027],['2026-12-31T23:59:59','to-newyear',2027],
 ['2027-01-01T00:00:00','newyear',2027],['2027-01-01T12:00:00','newyear',2027],
 ['2027-01-01T23:59:59','newyear',2027],['2027-01-02T00:00:00','to-christmas',2027]
])test('Toronto '+instant,()=>{const date=new Date(instant+'-05:00'),state=calendar.bannerAt(date);assert.equal(state.kind,kind);assert.equal(state.year,year);if(kind.startsWith('to-'))assert(state.target>date.getTime());else assert.equal(state.target,undefined);});
