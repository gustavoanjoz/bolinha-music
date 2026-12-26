export function catalog(env=process.env,request=fetch){
  let token,expires=0
  return async function search(query){
    if(!query.trim())return []
    if(Date.now()>=expires){
      const {SPOTIFY_CLIENT_ID:id,SPOTIFY_CLIENT_SECRET:secret}=env
      if(!id||!secret)throw Error('Faltam as credenciais do Spotify')
      const auth=Buffer.from(id+':'+secret).toString('base64')
      const res=await request('https://accounts.spotify.com/api/token',{
        method:'POST',headers:{Authorization:'Basic '+auth},
        body:new URLSearchParams({grant_type:'client_credentials'}),
        signal:AbortSignal.timeout(8000),redirect:'error'
      })
      if(!res.ok)throw Error('Autenticação Spotify HTTP '+res.status)
      const data=await res.json()
      token=data.access_token
      expires=Date.now()+(data.expires_in-60)*1000
    }
    const params=new URLSearchParams({q:query.trim(),market:'BR',type:'track',limit:'5'})
    const res=await request('https://api.spotify.com/v1/search?'+params,{
      headers:{Authorization:'Bearer '+token},signal:AbortSignal.timeout(8000),redirect:'error'
    })
    if(res.status===401)expires=0
    if(!res.ok)throw Error('Busca Spotify HTTP '+res.status)
    return (await res.json()).tracks.items.filter(Boolean).map(t=>({
      title:t.name,artist:t.artists.map(a=>a.name).join(', '),url:t.external_urls.spotify
    }))
  }
}
