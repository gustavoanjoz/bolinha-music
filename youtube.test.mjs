import test from 'node:test'
import assert from 'node:assert/strict'
import {youtubeReply,searchLink} from './youtube.mjs'
test('preserva acentos e separadores',()=>{
  const q='João & Maria #1 + 2'
  const button=youtubeReply(q).components[0].components[0]
  assert.equal(button.style,5)
  assert.equal(new URL(button.url).searchParams.get('search_query'),q)
})
test('destino fixo mesmo com um link como termo',()=>{
  assert.equal(new URL(searchLink('https://example.com')).origin,'https://www.youtube.com')
})
test('limita o tamanho e trata entrada vazia',()=>{
  assert.ok(searchLink('🎵'.repeat(300)).length<=480)
  assert.equal(typeof youtubeReply('   '),'string')
})
