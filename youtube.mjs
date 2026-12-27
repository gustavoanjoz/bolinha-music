export const youtubeCommand = {
  name:'youtube', description:'Abra uma pesquisa no YouTube',
  options:[{type:3,name:'termo',description:'Artista ou música',required:true,min_length:1,max_length:120}]
}

export function searchLink(query){
  const url=new URL('https://www.youtube.com/results')
  let term=''
  for(const char of query.trim()){
    url.searchParams.set('search_query',term+char)
    if(url.href.length>480)break
    term+=char
  }
  if(!term.trim())throw Error('Busca vazia')
  url.searchParams.set('search_query',term)
  return url.href
}

export function youtubeReply(query){
  if(!query.trim())return 'Digite uma música ou um artista.'
  const button={type:2,style:5,label:'Pesquisar no YouTube',url:searchLink(query)}
  return {content:'A busca abre no seu dispositivo. A fila da call continua igual.',
    components:[{type:1,components:[button]}]}
}
