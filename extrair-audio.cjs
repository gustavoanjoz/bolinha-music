const fs=require('node:fs'), path=require('node:path'), {spawnSync}=require('node:child_process')
const ffmpeg=require('ffmpeg-static')
const files=process.argv.slice(2)
if(!files.length) console.log('Arraste o MP4 do seu canal sobre Extrair-Audio.cmd.')
for(const file of files){
  try{
    const src=path.resolve(file)
    if(!/\.mp4$/i.test(src)||!fs.statSync(src).isFile()) throw Error('Escolha um MP4 local.')
    const dest=src.slice(0,-4)+'.mp3'
    const r=spawnSync(ffmpeg,['-nostdin','-v','error','-n','-protocol_whitelist','file','-f','mov','-i',src,'-map','0:a:0','-map_metadata','-1','-vn','-c:a','libmp3lame','-b:a','160k',dest],{stdio:'inherit'})
    if(r.status!==0) throw r.error||Error('Conversão falhou. Verifique o áudio e se já existe um MP3 com esse nome.')
    console.log(dest,fs.statSync(dest).size>20*1024*1024?'Acima de 20 MB. Divida o vídeo antes de enviar.':'Pronto para /play ou /insert.')
  }catch(e){console.error(e.message);process.exitCode=1}
}
