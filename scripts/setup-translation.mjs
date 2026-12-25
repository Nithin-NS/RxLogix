import{existsSync,statSync,createWriteStream,mkdirSync,renameSync}from 'node:fs'
import{pipeline}from 'node:stream/promises'
const model='Xenova/m2m100_418M'
const rev='9c374f0b7aca709787cea97b047bfbbd1559d177'
const dir='.data/translation/'+model
mkdirSync(dir+'/onnx',{recursive:true})
const metadata=await (await fetch('https://huggingface.co/api/models/'+model+'/revision/'+rev+'?blobs=true')).json()
await Promise.all(['config.json','generation_config.json','tokenizer_config.json','tokenizer.json','onnx/encoder_model_quantized.onnx','onnx/decoder_model_merged_quantized.onnx'].map(async name=>{
  const target=dir+'/'+name
  const size=metadata.siblings.find(f=>f.rfilename===name)?.size
  if(existsSync(target)&&statSync(target).size===size)return
  for(let i=0;i<3;i++)try{
    const res=await fetch('https://huggingface.co/'+model+'/resolve/'+rev+'/'+name)
    if(!res.ok)throw Error(name+' '+res.status)
    await pipeline(res.body,createWriteStream(target+'.part'))
    if(size&&statSync(target+'.part').size!==size)throw Error('Incomplete download')
    renameSync(target+'.part',target)
    console.log('Installed '+name)
    return
  }catch(e){if(i===2)throw e}
}))
