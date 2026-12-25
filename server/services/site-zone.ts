import { getRow } from './cms'
export function siteZone(){
  const zone=String(getRow('site_zone',1)?.zone||Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC')
  return zone==='Asia/Calcutta'?'Asia/Kolkata':zone
}
