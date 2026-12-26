import test from 'node:test'
import assert from 'node:assert/strict'
import {catalog} from './spotify.mjs'
test('consulta apenas o catálogo com token do aplicativo',async()=>{
  let grants=0
  const search=catalog({SPOTIFY_CLIENT_ID:'test',SPOTIFY_CLIENT_SECRET:'fake'},async(url,options)=>{
    if(url==='https://accounts.spotify.com/api/token'){
      grants++
      assert.equal(String(options.body),'grant_type=client_credentials')
      return Response.json({access_token:'fake',expires_in:3600})
    }
    const u=new URL(url)
    assert.equal(u.origin+u.pathname,'https://api.spotify.com/v1/search')
    assert.equal(u.searchParams.get('q'),'A & B')
    assert.equal(options.headers.Authorization,'Bearer fake')
    return Response.json({tracks:{items:[{name:'A',artists:[{name:'B'}],external_urls:{spotify:'link'}}]}})
  })
  assert.deepEqual(await search('A & B'),[{title:'A',artist:'B',url:'link'}])
  await search('A & B')
  assert.equal(grants,1)
})
