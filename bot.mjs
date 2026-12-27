import {commands,voice,checkEmpty} from './voice.mjs'
import {Client,Events,GatewayIntentBits,MessageFlags,escapeMarkdown} from 'discord.js'
import {catalog} from './spotify.mjs'
import {youtubeCommand,youtubeReply,searchLink} from './youtube.mjs'
const {DISCORD_APPLICATION_ID:id,DISCORD_TOKEN:token,DISCORD_GUILD_ID:guild,DISCORD_CHANNEL_ID:channel}=process.env
const client=new Client({intents:[GatewayIntentBits.Guilds,GatewayIntentBits.GuildVoiceStates]})
const search=catalog()
client.once(Events.ClientReady,async bot=>{
  if(bot.user.id!==id)throw Error('ID do aplicativo incorreto')
  const server=await bot.guilds.fetch(guild)
  const target=await server.channels.fetch(channel)
  await server.commands.set([...commands,youtubeCommand,{name:'buscar',description:'Encontre músicas no Spotify',options:[
    {type:3,name:'termo',description:'Música ou artista',required:true,min_length:1,max_length:120}
  ]}])
  console.log('Online',server.name,target.name,commands.length+2)
})
client.on(Events.InteractionCreate,async i=>{
  if(!i.isChatInputCommand()||i.guildId!==guild)return
  try{
    await i.deferReply({flags:MessageFlags.Ephemeral})
    if(i.channelId!==channel)return await i.editReply('Use este comando em <#'+channel+'>.')
    if(i.commandName==='youtube')return await i.editReply(youtubeReply(i.options.getString('termo',true)))
    if(i.commandName!=='buscar')return await i.editReply({content:await voice(i),allowedMentions:{parse:[]}})
    const tracks=await search(i.options.getString('termo',true))
    if(!tracks.length)return await i.editReply('Nenhuma faixa encontrada no Spotify.')
    const description=tracks.map((t,n)=>(n+1)+'. ['+escapeMarkdown((t.title+' — '+t.artist).slice(0,95))+']('+t.url+') · [Pesquisar no YouTube]('+searchLink(t.title+' '+t.artist)+')').join('\n')
    await i.editReply({embeds:[{title:'Resultados no Spotify',url:'https://open.spotify.com/',description,color:0x1db954}]})
  }catch{
    if(i.commandName.endsWith("cadastrar"))return i.editReply("Falha ao acessar o arquivo ou a biblioteca.").catch(()=>{})
    if(i.commandName==='youtube')return i.editReply('Não consegui criar o link do YouTube.').catch(()=>{})
    if(i.deferred)await i.editReply(i.commandName!=='buscar'?'Falha ao abrir o áudio ou conectar à chamada.':'Não consegui consultar o Spotify agora. Tente de novo em instantes.').catch(()=>{})
  }
})
client.on(Events.VoiceStateUpdate,checkEmpty)
client.on(Events.Error,()=>console.error('Falha na conexão com o Discord'))
await client.login(token)
