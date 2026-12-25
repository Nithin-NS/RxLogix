import { processMail } from '../services/mail'
export default defineNitroPlugin(app=>{
  const config=useRuntimeConfig()
  if(config.public.environment!=='development')return
  const timer=setInterval(()=>void processMail(config.databaseUrl).catch(()=>console.warn('Email retry deferred')),30000)
  timer.unref()
  app.hooks.hook('close',()=>{clearInterval(timer)})
})
