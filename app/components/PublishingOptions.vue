<script setup lang="ts">
import type {FormRow} from '~~/shared/admin'
const props=defineProps<{cover?:boolean;section:string;record:FormRow;busy:boolean}>()
const emit=defineEmits<{update:[key:string,value:string];working:[value:boolean]}>()
const picker=ref<HTMLInputElement>()
const error=ref(''),uploading=ref(false)
const update=(key:string,event:Event)=>emit('update',key,(event.target as HTMLInputElement).value)
async function upload(event:Event){
  const input=event.target as HTMLInputElement
  const file=input.files?.[0]
  if(!file)return
  const body=new FormData()
  body.append('image',file)
  error.value='';uploading.value=true;emit('working',true)
  try{
    const {src}=await $fetch('/api/admin/pictures',{query:{section:props.section},method:'POST',body})
    emit('update','featured',src)
  }catch{error.value='Upload failed. Choose a PNG, JPEG or WebP under 8 MB.'}
  finally{input.value='';uploading.value=false;emit('working',false)}
}
</script>
<template>
  <fieldset v-if="cover" class="span cover-field" :disabled="busy">
    <legend>Featured image</legend>
    <div class="span cover-preview">
      <img v-if="record.featured" :src="String(record.featured)" alt="Featured image preview">
      <div class="cover-file">
        <input ref="picker" hidden type="file" aria-label="Featured image file" accept="image/jpeg,image/png,image/webp" @change="upload">
        <button class="button secondary" type="button" @click="picker?.click()">{{ uploading?'Uploading…':record.featured?'Replace image':'Upload featured image' }}</button>
        <button v-if="record.featured" class="danger-link" type="button" @click="emit('update','featured','')">Remove image</button>
        <small>16:9 · PNG, JPEG or WebP under 8 MB</small>
      </div>
    </div>
    <p v-if="error" role="alert">{{ error }}</p>
    <label v-for="lang in ['', 'Ja']" v-show="record.featured" :key="lang">Image description {{ lang?'(Japanese)':'' }}<input :value="record['featuredAlt'+lang]" @input="update('featuredAlt'+lang,$event)"></label>
  </fieldset>
  <fieldset v-else class="studio-card studio-fields" :disabled="busy">
    <legend>Search engine optimization</legend>
    <p class="span">Leave blank to generate titles and descriptions from each language’s content. Enter your own to override them.</p>
    <template v-for="lang in ['', 'Ja']" :key="lang">
      <label>SEO title {{ lang?'(Japanese)':'' }}<input :value="record['seoTitle'+lang]" :placeholder="String(record['metaTitle'+lang]||record.title||'Automatic')" @input="update('seoTitle'+lang,$event)"></label>
      <label>SEO description {{ lang?'(Japanese)':'' }}<textarea rows="3" :value="String(record['seoDescription'+lang]??'')" :placeholder="String(record['metaDescription'+lang]||'Automatic')" @input="update('seoDescription'+lang,$event)"/></label>
    </template>
  </fieldset>
</template>
<style scoped>
.cover-preview{display:flex;align-items:center;gap:16px;flex-wrap:wrap}.cover-preview img{width:min(100%,200px);aspect-ratio:16/9;object-fit:cover;border-radius:8px}
</style>
