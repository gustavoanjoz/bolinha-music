import test from 'node:test'
import assert from 'node:assert/strict'
import {Session,command} from './session.mjs'
const make=(names='ABC')=>{
  const s=new Session()
  for(const title of names)s.add({title})
  return s
}
const order=s=>s.queue.map(t=>t.title).join('')
test('insert preserva a ordem e não interrompe',()=>{
  const s=make()
  s.add({title:'X'},true)
  s.add({title:'D'})
  s.add({title:'Y'},true)
  assert.equal(s.current.title,'A')
  assert.equal(order(s),'XYBCD')
  assert.equal(s.next().title,'X')
  s.add({title:'Z'},true)
  assert.equal(order(s),'YZBCD')
})
test('dez opções e escolha pela lista exibida mesmo com outro insert',()=>{
  const s=make('ABCDEFGHIJKL')
  const p=s.picker()
  assert.equal(p.message.embeds[0].description.split('\n').length,10)
  assert.throws(()=>p.choose(11))
  s.add({title:'Q'},true)
  assert.equal(p.choose('10').title,'K')
  assert.equal(order(s),'L')
  assert.throws(()=>p.choose('10'))
})
test('fila curta, vazia e entradas repetidas',()=>{
  const s=make('ABB')
  const p=s.picker()
  assert.throws(()=>p.choose(3))
  assert.equal(p.choose(2).title,'B')
  assert.throws(()=>s.picker())
  assert.equal(s.next(),null)
  s.add({title:'X'},true)
  assert.equal(s.current.title,'X')
})
test('comandos e atalhos',()=>{
  for(const cmd of ['/play','m!play','m!p','/insert','m!insert','m!i'])
    assert.deepEqual(command(cmd+' Nome da banda'),{action:cmd.includes('i')?'insert':'play',query:'Nome da banda'})
})
