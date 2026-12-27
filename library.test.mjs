import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,rm} from 'node:fs/promises'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {videoId,library} from './library.mjs'
import {commands} from './voice.mjs'
test('links oficiais e compartilhados',()=>{
 for(const link of ['youtu.be/Abcdefghi_0?si=1','www.youtube.com/watch?v=Abcdefghi_0&t=45','music.youtube.com/watch?v=Abcdefghi_0','youtube.com/shorts/Abcdefghi_0'])
   assert.equal(videoId('https://'+link),'Abcdefghi_0')
 for(const link of ['https://youtube.com.fake.net/watch?v=Abcdefghi_0','https://youtu.be/../x','file:///tmp','http://localhost','https://youtube.com/playlist?list=foo'])assert.equal(videoId(link),null)
})
test('biblioteca persiste e impede sobrescrita',async t=>{
 const dir=await mkdtemp(join(tmpdir(),'bolinha-'))
 t.after(()=>rm(dir,{recursive:true,force:true}))
 const id='Abcdefghi_0',track={title:'Teste',format:'mp3',bytes:Buffer.from([0,10,11,255])}
 await library(dir).add(id,track)
 assert.match(await library(dir).add(id,track),/já/)
 assert.deepEqual(await library(dir).get(id),track)
 await library(dir).remove(id)
 assert.equal(await library(dir).get(id),null)
})
test('comandos aceitam link ou arquivo',()=>{
 for(const name of ['play','insert'])assert.deepEqual(commands.find(c=>c.name===name).options.map(o=>[o.name,o.required]),[['link',false],['arquivo',false]])
})
