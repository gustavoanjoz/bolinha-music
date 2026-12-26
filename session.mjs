import {randomUUID} from 'node:crypto'

export class Session {
  #pending=[]
  #current=null
  get current(){return this.#current?.track??null}
  get queue(){return this.#pending.map(entry=>entry.track)}
  add(track,insert=false){
    const entry={track,id:randomUUID(),insert}
    if(!this.#current)this.#current=entry
    else if(insert){
      const firstRegular=this.#pending.findIndex(x=>!x.insert)
      this.#pending.splice(firstRegular<0?this.#pending.length:firstRegular,0,entry)
    }else this.#pending.push(entry)
  }
  next(){
    this.#current=this.#pending.shift()??null
    return this.current
  }
  picker(){
    const choices=this.#pending.slice(0,10)
    if(!choices.length)throw Error('A fila está vazia.')
    const description=choices.map(({track},i)=>
      (i+1)+'. '+[track.title,track.artist].filter(Boolean).join(' — ').replace(/[\r\n]+/g,' ').slice(0,160)
    ).join('\n')
    return {
      message:{flags:64,embeds:[{title:'Pular para',description,color:0xffcf38}],
        content:'Digite o número da música no chat.',allowed_mentions:{parse:[]}},
      choose:value=>{
        const text=String(value).trim()
        if(!/^(?:[1-9]|10)$/.test(text)||+text>choices.length)throw Error('Número fora da lista.')
        const index=this.#pending.indexOf(choices[+text-1])
        if(index<0)throw Error('Essa música já saiu da fila. Abra a lista novamente.')
        this.#pending.splice(0,index)
        return this.next()
      }
    }
  }
}

export function command(input){
  const match=/^(?:\/|m!)(play|p|insert|i)\s+(.+)$/i.exec(input.trim())
  if(!match)return null
  return {action:/^i/i.test(match[1])?'insert':'play',query:match[2].trim()}
}

export const panelRow={type:1,components:[
  ['jump','Pular para'],['queue','Fila'],['add','Adicionar']
].map(([custom_id,label])=>({type:2,style:2,custom_id,label}))}
