import { getRow } from '../services/cms'
export default defineEventHandler(event=>{
  setHeader(event,'Cache-Control','no-store')
  if(useRuntimeConfig(event).public.environment!=='development')return {}
  const settings:Record<string,string>={}
  for(const section of ['homepage','navigation','footer'])for(const [k,v] of Object.entries(getRow(section,1)||{}))if(typeof v==='string'&&v)settings[k]=v
  return settings
})
