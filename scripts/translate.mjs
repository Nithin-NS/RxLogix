import {env,pipeline} from '@huggingface/transformers'
import {resolve} from 'node:path'
env.allowRemoteModels=false
env.localModelPath=resolve('.data/translation')+'/'
const translator=await pipeline('translation','Xenova/m2m100_418M',{
  dtype:'q8',session_options:{intraOpNumThreads:4,interOpNumThreads:1}
})
const memo=new Map()
const options={src_lang:'en',tgt_lang:'ja',num_beams:1,max_new_tokens:210,no_repeat_ngram_size:4}
async function translate(text){
  if(!memo.has(text)){
    const [result]=await translator(text,options)
    const value=result.translation_text.trim()
    if(!value)throw Error('Empty translation')
    if(memo.size>2000)memo.clear()
    memo.set(text,value)
  }
  return memo.get(text)
}
if(process.send){
  process.on('message',async({id,parts})=>{
    try{
      const result=[]
      for(const text of parts)result.push(await translate(text))
      process.send({id,result})
    }catch{process.send({id,error:true})}
  })
}else{
  for(const s of process.argv.slice(2))console.log(s,await translate(s))
}
