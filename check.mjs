import {catalog} from './spotify.mjs'
const {DISCORD_APPLICATION_ID:id,DISCORD_TOKEN:token}=process.env
try{
  if(!token||!id)throw Error('Discord ainda sem credenciais')
  const res=await fetch('https://discord.com/api/v10/users/@me',{headers:{Authorization:'Bot '+token},redirect:'error',signal:AbortSignal.timeout(8000)})
  if(!res.ok)throw Error('Discord HTTP '+res.status)
  const user=await res.json()
  if(!user.bot||user.id!==id)throw Error('Confira o ID do bot')
  console.log('Bot validado',user.username)
}catch(e){console.error(e.message);process.exitCode=1}
try{
  const tracks=await catalog()('505 Arctic Monkeys')
  if(!tracks.length)throw Error('Nenhum resultado')
  console.log('Spotify',tracks[0].title,tracks[0].artist)
}catch(e){console.error(e.message);process.exitCode=1}
