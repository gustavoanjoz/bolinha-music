import {mkdir,readFile,readdir,stat,writeFile,rename,unlink} from 'node:fs/promises'
import {join} from 'node:path'
export function videoId(link){
  try{
    const u=new URL(link)
    if(u.protocol!=='https:'||u.username||u.password||u.port)return null
    let id
    if(u.hostname==='youtu.be')id=u.pathname.slice(1)
    if(['youtube.com','www.youtube.com','m.youtube.com','music.youtube.com'].includes(u.hostname))
      id=u.pathname==='/watch'?u.searchParams.get('v'):u.pathname.match(/^\/(?:live|shorts|embed)\/([^/]+)$/)?.[1]
    return /^[a-zA-Z0-9_-]{11}$/.test(id??'')?id:null
  }catch{return null}
}
export function library(root=process.env.BOLINHA_LIBRARY||'.bolinha-library'){
  function file(id){
    if(!/^[a-zA-Z0-9_-]{11}$/.test(id))throw Error('ID inválido')
    return join(root,Buffer.from(id).toString('hex')+'.track')
  }
  return {
    async get(id){
      let data
      try{data=await readFile(file(id))}catch(e){if(e.code==='ENOENT')return null;throw e}
      const split=data.indexOf(10)
      return {...JSON.parse(data.subarray(0,split)),bytes:data.subarray(split+1)}
    },
    async add(id,{title,format,bytes}){
      const dest=file(id)
      await mkdir(root,{recursive:true,mode:0o700})
      const names=(await readdir(root)).filter(n=>n.endsWith('.track'))
      if(names.some(n=>join(root,n)===dest))return 'Esse vídeo já está cadastrado.'
      const header=Buffer.from(JSON.stringify({title,format})+'\n')
      let total=header.length+bytes.length
      for(const n of names)total+=(await stat(join(root,n))).size
      if(total>512*1024*1024||names.length>=500)return 'Biblioteca cheia. Limite de 512 MB ou 500 faixas.'
      await writeFile(dest+'.tmp',Buffer.concat([header,bytes]),{mode:0o600})
      await rename(dest+'.tmp',dest)
      return 'Cadastro concluído. Agora todos podem usar /play link ou /insert link.'
    },
    async remove(id){
      try{await unlink(file(id));return 'Cadastro removido.'}
      catch(e){if(e.code==='ENOENT')return 'Vídeo sem cadastro.';throw e}
    }
  }
}
