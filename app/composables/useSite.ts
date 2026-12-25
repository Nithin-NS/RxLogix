import { basePath, localPath, type Locale } from '~~/shared/registry'
import { ui } from '~~/shared/ui'

export function useSite() {
  const route = useRoute()
  const locale = computed<Locale>(() => /^\/ja(?:\/|$)/.test(route.path) ? 'ja' : 'en')
  const settings = useState<Record<string,string>>('site-settings',()=>({}))
  const words = computed(() => {
    const base = {...ui(locale.value),trust:locale.value==='ja'?'トラストセンター':'Trust Center',tagline:locale.value==='ja'?'医薬品の安全性を支える技術。':'Technology for drug safety.',copyright:'© RxLogix'}
    for(const key of Object.keys(base) as (keyof typeof base)[]){
      const text=settings.value[key+(locale.value==='ja'?'_ja':'')]
      if(text)base[key]=text
    }
    return base
  })
  const path = (value: string) => localPath(value, locale.value)
  const current = computed(() => basePath(route.path))
  const alternate = computed(() => localPath(current.value, locale.value === 'en' ? 'ja' : 'en') + route.fullPath.slice(route.path.length))
  return { locale, words, path, current, alternate }
}
