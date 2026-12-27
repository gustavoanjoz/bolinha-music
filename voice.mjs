import {videoId,library} from './library.mjs'
const tracks=library()
import {createAudioPlayer,createAudioResource,joinVoiceChannel,entersState,VoiceConnectionStatus as V,AudioPlayerStatus as P,StreamType} from '@discordjs/voice'
import {spawn} from 'node:child_process'
import ffmpeg from 'ffmpeg-static'
import {Session} from './session.mjs'
import {ChannelType,PermissionFlagsBits as F,escapeMarkdown} from 'discord.js'

const names={cadastrar:'Vincule um áudio próprio ao vídeo de vocês',descadastrar:'Remova o vínculo de um vídeo',play:'Toque um áudio enviado ou um vídeo cadastrado',insert:'Insira um arquivo depois dos inserts anteriores',skip:'Pule a faixa atual',pause:'Pause a faixa',resume:'Retome a faixa',stop:'Esvazie a fila e saia da chamada',fila:'Veja as próximas faixas'}
export const commands=Object.entries(names).map(([name,description])=>({name,description,
  options:['play','insert','cadastrar','descadastrar'].includes(name)?[
    {type:3,name:'link',description:'Link do vídeo de vocês no YouTube',required:['cadastrar','descadastrar'].includes(name),max_length:512},
    ...(name==='descadastrar'?[]:[{type:11,name:'arquivo',description:'Áudio próprio MP3, WAV, FLAC ou OGG de até 20 MB',required:name==='cadastrar'}])
  ]:[]}))
export function decode(bytes,format){
  const p=spawn(ffmpeg,['-nostdin','-loglevel','error','-protocol_whitelist','pipe','-f',format,'-i','pipe:0','-vn','-t','7200','-ac','2','-ar','48000','-f','s16le','pipe:1'],{windowsHide:true,stdio:['pipe','pipe','ignore']})
  p.stdin.on('error',()=>{})
  p.on('error',()=>p.stdout.destroy())
  p.stdout.once('close',()=>p.kill())
  p.stdin.end(bytes)
  return p.stdout
}
let active,serial=Promise.resolve()
function close(s){
  if(active!==s)return
  active=null
  clearTimeout(s.timer)
  s.player.stop(true)
  if(s.conn.state.status!==V.Destroyed)s.conn.destroy()
}
function play(s){
  clearTimeout(s.timer)
  const t=s.q.current
  if(!t){s.timer=setTimeout(()=>close(s),120000);return}
  const stream=decode(t.bytes,t.format)
  s.player.play(createAudioResource(stream,{inputType:StreamType.Raw,metadata:t}))
}
async function connect(vc){
  const conn=joinVoiceChannel({guildId:vc.guild.id,channelId:vc.id,adapterCreator:vc.guild.voiceAdapterCreator,selfDeaf:true})
  const s=active={vc,conn,player:createAudioPlayer(),q:new Session()}
  conn.on('error',()=>close(s))
  conn.on(V.Disconnected,()=>close(s))
  s.player.on('error',()=>console.warn('Falha ao decodificar áudio'))
  s.player.on(P.Idle,()=>{if(active===s){s.q.next();play(s)}})
  conn.subscribe(s.player)
  try{await entersState(conn,V.Ready,20000);return s}
  catch{close(s);throw Error('Falha na conexão de voz')}
}
export function checkEmpty(){
  const s=active
  if(!s)return
  if(s.vc.members.some(m=>!m.user.bot))clearTimeout(s.empty),s.empty=null
  else s.empty??=setTimeout(()=>close(s),120000)
}
async function attachment(f){
    const format=f.name.split('.').pop().toLowerCase()
    if(!['mp3','flac','wav','ogg'].includes(format)||f.size>20*1024*1024||new URL(f.url).origin!=='https://cdn.discordapp.com')return 'Envie MP3, WAV, FLAC ou OGG de até 20 MB.'
    const r=await fetch(f.url,{redirect:'error',signal:AbortSignal.timeout(30000)})
    if(!r.ok||Number(r.headers.get('content-length'))!==f.size)throw Error('Anexo indisponível')
    const bytes=Buffer.from(await r.arrayBuffer())
    return {title:escapeMarkdown(f.name),bytes,format}
}
async function run(i){
  const cmd=i.commandName
  if(cmd==='cadastrar'||cmd==='descadastrar'){
    const id=videoId(i.options.getString('link',true))
    if(!id)return 'Envie um link HTTPS de vídeo do YouTube.'
    if(cmd==='descadastrar')return tracks.remove(id)
    const t=await attachment(i.options.getAttachment('arquivo',true))
    return typeof t==='string'?t:tracks.add(id,t)
  }
  const vc=i.guild.members.cache.get(i.user.id)?.voice.channel
  if(vc?.type!==ChannelType.GuildVoice)return 'Entre em um canal de voz primeiro.'
  if(active&&active.vc.id!==vc.id)return 'Já estou em outra chamada.'
  if(cmd==='play'||cmd==='insert'){
    if(!vc.permissionsFor(i.guild.members.me)?.has([F.Connect,F.Speak]))return 'Preciso de permissão para conectar e falar nesse canal.'
    if(active?.q.queue.length>=10)return 'A fila já tem dez arquivos. Aguarde uma vaga.'
    const f=i.options.getAttachment('arquivo')
    const link=i.options.getString('link')
    if(Boolean(f)===Boolean(link))return 'Escolha apenas link ou arquivo.'
    const id=videoId(link)
    if(link&&!id)return 'Envie um link HTTPS de vídeo do YouTube.'
    const t=f?await attachment(f):await tracks.get(id)
    if(typeof t==='string')return t
    if(!t)return 'Vídeo ainda sem áudio. Quem tem o arquivo pode usar /cadastrar link arquivo uma vez.'
    if(i.guild.members.cache.get(i.user.id)?.voice.channelId!==vc.id)return 'Você mudou de canal.'
    const s=active??await connect(vc)
    const start=!s.q.current
    s.q.add(t,cmd==='insert')
    if(!start)return 'Na fila, posição '+(s.q.queue.indexOf(t)+1)+' — '+t.title
    play(s)
    try{await entersState(s.player,P.Playing,8000)}
    catch{if(s.q.current===t)s.player.stop(true);return 'Não consegui iniciar esse áudio.'}
    return 'Tocando em <#'+vc.id+'> — '+t.title
  }
  if(!active)return 'Não há uma sessão ativa.'
  const {player,q}=active
  if(cmd==='stop'){close(active);return 'Sessão encerrada.'}
  if(!q.current)return 'Fila vazia.'
  if(cmd==='pause')return player.pause()?'Pausado.':'Já está pausado.'
  if(cmd==='resume')return player.unpause()?'Reprodução retomada.':'Não está pausado.'
  if(cmd==='skip'){player.stop(true);return 'Faixa pulada.'}
  return ['Agora — '+q.current.title,...q.queue.map((t,n)=>(n+1)+'. '+t.title)].join('\n').slice(0,1900)
}
export function voice(i){
  const job=serial.then(()=>run(i))
  serial=job.catch(()=>{})
  return job
}
