import test from 'node:test'
import assert from 'node:assert/strict'
import {address,iso,month,days,daily} from './src/core.js'
test('Адрес без протокола',()=>assert.equal(address(' localhost:5000/ '),'http://localhost:5000'))
test('Недопустимые адреса',()=>{
 for(const bad of ['','ftp://site','http://test/path','https://user:pass@test']) assert.throws(()=>address(bad))
})
test('Смена года',()=>assert.equal(iso(month(new Date(2025,11,31),1)),'2026-01-01'))
test('Високосный февраль начинается в сетке с понедельника',()=>{
 const grid=days(new Date(2024,1,1)).map(iso)
 assert.equal(grid[0],'2024-01-29')
 assert.equal(grid[31],'2024-02-29')
})
test('Отбор задач',()=>assert.equal(daily([{day:'2025-01-01'},{day:'2026-01-01'}],new Date(2025,0,1)).length,1))
