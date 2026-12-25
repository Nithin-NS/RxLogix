<script setup lang="ts">
import { EditorContent,useEditor } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import TextAlign from '@tiptap/extension-text-align'
import Highlight from '@tiptap/extension-highlight'
import {TableKit} from '@tiptap/extension-table'
import { Undo2,Redo2,Bold,Italic,Underline,Strikethrough,Highlighter,List,ListOrdered,Quote,Code,Link2,ImagePlus,Table2,AlignLeft,AlignCenter,AlignRight,Minus,RemoveFormatting,Maximize2,Minimize2,Eye,Pencil } from 'lucide-vue-next'
import {parseArticle,encodeArticle,validLink,picturePattern} from '~~/shared/article'
const props=defineProps<{value:string;section:string;label:string;required?:boolean}>()
const emit=defineEmits<{update:[value:string]}>()
const panel=ref(''),url=ref(''),alt=ref(''),caption=ref(''),width=ref(960),source=ref(''),error=ref('')
const full=ref(false),preview=ref(false),pending=ref(false),file=shallowRef<File>(),selected=ref(false)
const uploads=ref<{src:string}[]>([])
const inputKey=ref(0)
async function gallery(){
  uploads.value=[]
  try{uploads.value=await $fetch('/api/admin/pictures',{query:{section:props.section}})}
  catch{error.value='Could not load images.'}
}
function reuse(src:string){
  inputKey.value++
  file.value=undefined
  source.value=src
}
const editor=useEditor({
  extensions:[StarterKit.configure({heading:{levels:[2,3,4]},link:{openOnClick:false,autolink:false,linkOnPaste:false,isAllowedUri:validLink}}),
    Image.configure({allowBase64:false}),Highlight,TextAlign.configure({types:['heading','paragraph']}),TableKit.configure({table:{resizable:false}})],
  content:parseArticle(props.value),
  editorProps:{
    attributes:{class:'article-copy',role:'textbox','aria-label':props.label,'aria-multiline':'true'},
    transformPastedHTML(html){
      const doc=new DOMParser().parseFromString(html,'text/html')
      doc.querySelectorAll('img').forEach(i=>i.remove())
      doc.querySelectorAll('a').forEach(a=>{if(!validLink(a.getAttribute('href')||''))a.removeAttribute('href')})
      return doc.body.innerHTML
    },
    handlePaste(_,ev){const f=ev.clipboardData?.files[0];if(!f)return false;openImage(f);return true},
    handleDrop(_,ev){const f=ev.dataTransfer?.files[0];if(!f)return false;openImage(f);return true}
  },
  onUpdate({editor:e}){
    try{emit('update',encodeArticle(e.getJSON()));error.value=''}
    catch{error.value='Unsupported formatting. Undo the last edit or paste as plain text.'}
  }
})
const actions=[
  {title:'Undo',icon:Undo2,run:()=>editor.value?.chain().focus().undo().run()},
  {title:'Redo',icon:Redo2,run:()=>editor.value?.chain().focus().redo().run()},
  {title:'Bold',icon:Bold,key:'bold',run:()=>editor.value?.chain().focus().toggleBold().run()},
  {title:'Italic',icon:Italic,key:'italic',run:()=>editor.value?.chain().focus().toggleItalic().run()},
  {title:'Underline',icon:Underline,key:'underline',run:()=>editor.value?.chain().focus().toggleUnderline().run()},
  {title:'Strike',icon:Strikethrough,key:'strike',run:()=>editor.value?.chain().focus().toggleStrike().run()},
  {title:'Highlight',icon:Highlighter,key:'highlight',run:()=>editor.value?.chain().focus().toggleHighlight().run()},
  {title:'Bulleted list',icon:List,key:'bulletList',run:()=>editor.value?.chain().focus().toggleBulletList().run()},
  {title:'Numbered list',icon:ListOrdered,key:'orderedList',run:()=>editor.value?.chain().focus().toggleOrderedList().run()},
  {title:'Quote',icon:Quote,key:'blockquote',run:()=>editor.value?.chain().focus().toggleBlockquote().run()},
  {title:'Code block',icon:Code,key:'codeBlock',run:()=>editor.value?.chain().focus().toggleCodeBlock().run()},
  ...['left','center','right'].map((align,i)=>({title:'Align '+align,icon:[AlignLeft,AlignCenter,AlignRight][i]!,key:{textAlign:align},run:()=>editor.value?.chain().focus().setTextAlign(align).run()})),
  {title:'Divider',icon:Minus,run:()=>editor.value?.chain().focus().setHorizontalRule().run()},
  {title:'Link',icon:Link2,key:'link',run:()=>{url.value=String(editor.value?.getAttributes('link').href||'');panel.value='link';error.value=''}},
  {title:'Table',icon:Table2,key:'table',run:()=>editor.value?.chain().focus().insertTable({rows:3,cols:3,withHeaderRow:true}).run()},
  {title:'Clear formatting',icon:RemoveFormatting,run:()=>editor.value?.chain().focus().unsetAllMarks().clearNodes().run()}
]
function heading(v:string){
  const chain=editor.value?.chain().focus()
  if(v)chain?.setHeading({level:Number(v) as 2|3|4}).run()
  else chain?.setParagraph().run()
}
function link(remove=false){
  const href=url.value.trim(),e=editor.value
  if(!e)return
  if(!remove&&!validLink(href)){error.value='Enter an https:// link, an email link or a site path starting with /.';return}
  const chain=e.chain().focus().extendMarkRange('link')
  if(remove)chain.unsetLink().run()
  else if(e.state.selection.empty&&!e.isActive('link'))chain.insertContent({type:'text',text:href,marks:[{type:'link',attrs:{href}}]}).run()
  else chain.setLink({href}).run()
  close()
}
function close(){panel.value='';file.value=undefined;error.value=''}
function openImage(f?:File){
  close()
  selected.value=!f&&!!editor.value?.isActive('image')
  const attrs=selected.value?editor.value!.getAttributes('image'):{}
  source.value=attrs.src||'';alt.value=attrs.alt||'';caption.value=attrs.title||'';width.value=Number(attrs.width)||960
  file.value=f;panel.value='image';void gallery()
}
async function insert(){
  if(pending.value)return
  if(!alt.value.trim()){error.value='Describe the image for people using screen readers.';return}
  if(!file.value&&!source.value){error.value='Choose an image.';return}
  pending.value=true
  try{
    if(file.value){
      const data=new FormData()
      data.append('image',file.value)
      const result=await $fetch('/api/admin/pictures',{method:'POST',query:{section:props.section},body:data})
      source.value=result.src
    }
    if(!picturePattern.test(source.value))throw Error()
    const attrs={src:source.value,alt:alt.value.trim(),title:caption.value.trim(),width:width.value}
    const chain=editor.value?.chain().focus()
    if(selected.value)chain?.updateAttributes('image',attrs).run()
    else chain?.setImage(attrs).run()
    close()
  }catch{error.value='Upload failed. Choose a PNG, JPEG or WebP under 8 MB and try again.'}
  finally{pending.value=false}
}
const words=computed(()=>editor.value?.getText().trim().split(/\s+/).filter(Boolean).length||0)
</script>
<template>
  <div v-if="editor" class="article-field span" :class="{full}" @keydown.esc.stop="panel?close():full=false">
    <div class="article-bar">
      <strong>{{ label }}{{ required?' *':'' }}</strong>
      <button type="button" @click="preview=!preview"><component :is="preview?Pencil:Eye" :size="16"/>{{ preview?'Edit':'Preview' }}</button>
      <button type="button" :aria-label="full?'Exit full screen':'Full screen'" @click="full=!full"><component :is="full?Minimize2:Maximize2" :size="16"/></button>
    </div>
    <div class="article-box">
      <div v-if="!preview" class="article-tools" role="group" :aria-label="label+' formatting'">
        <select aria-label="Text style" :value="editor.getAttributes('heading').level||''" @change="heading(($event.target as HTMLSelectElement).value)">
          <option value="">Paragraph</option><option v-for="l in [2,3,4]" :key="l" :value="l">Heading {{ l }}</option>
        </select>
        <button v-for="a in actions" :key="a.title" type="button" :title="a.title" :aria-label="a.title"
          :aria-pressed="a.key?(typeof a.key==='string'?editor.isActive(a.key):editor.isActive(a.key)):undefined" @mousedown.prevent @click="a.run()"><component :is="a.icon" :size="17"/></button>
        <button type="button" class="add-image" @mousedown.prevent @click="openImage()"><ImagePlus :size="17"/>{{ editor.isActive('image')?'Edit image':'Image' }}</button>
      </div>
      <div v-if="!preview&&editor.isActive('table')" class="article-tools">
        <button type="button" @click="editor.chain().focus().addRowAfter().run()">+ Row</button>
        <button type="button" @click="editor.chain().focus().addColumnAfter().run()">+ Column</button>
        <button type="button" @click="editor.chain().focus().deleteRow().run()">Remove row</button>
        <button type="button" @click="editor.chain().focus().deleteColumn().run()">Remove column</button>
        <button type="button" @click="editor.chain().focus().deleteTable().run()">Remove table</button>
      </div>
      <div v-if="panel==='link'" class="article-panel" @keydown.enter.prevent="link()">
        <label>Link address<input v-model="url" type="text" placeholder="https://"></label>
        <button type="button" class="button primary" @click="link()">Apply link</button>
        <button type="button" @click="link(true)">Remove link</button><button type="button" @click="close">Cancel</button>
      </div>
      <div v-if="panel==='image'" class="article-panel" @keydown.enter.prevent="insert">
        <details v-if="uploads.length" class="image-library">
          <summary>Reuse an image from this section ({{ uploads.length }})</summary>
          <div><button v-for="(image,i) in uploads" :key="image.src" type="button" :aria-pressed="image.src===source&&!file" :aria-label="'Choose image '+(i+1)" @click="reuse(image.src)"><img loading="lazy" :src="image.src" alt=""></button></div>
        </details>
        <label>Image file<input :key="inputKey" type="file" accept="image/png,image/jpeg,image/webp" @change="file=($event.target as HTMLInputElement).files?.[0]"><small>{{ file?.name||'PNG, JPEG or WebP under 8 MB' }}</small></label>
        <img v-if="source&&!file" class="image-choice" :src="source" alt="Selected image">
        <label>Alternative text<input v-model="alt" type="text" maxlength="500"></label>
        <label>Caption<input v-model="caption" type="text" maxlength="500"></label>
        <label>Display width<select v-model="width"><option v-for="w in [320,480,720,960]" :key="w" :value="w">{{ w }} px</option></select></label>
        <small class="article-rights">Use images you have permission to publish. They become visible with this content.</small>
        <button type="button" class="button primary" :disabled="pending" @click="insert">{{ pending?'Uploading…':selected?'Update image':'Insert image' }}</button>
        <button type="button" :disabled="pending" @click="close">Cancel</button>
      </div>
      <p v-if="error" role="alert">{{ error }}</p>
      <div v-if="preview" class="article-preview"><RichBody :value="value" preview/></div>
      <EditorContent v-show="!preview" :editor="editor"/>
      <div class="article-foot"><small>Paste or drop an image to add it</small><small>{{ words }} words</small></div>
      <input v-if="pending||panel||error||required&&!value.trim()" class="sr-only" required value="" aria-label="Complete the editor field" @invalid.prevent="error=error||(panel?'Apply or cancel your pending edit.':'Complete this field before saving.')">
    </div>
  </div>
</template>
<style>
.image-library{width:100%}.image-library summary{cursor:pointer;font-weight:600}
.image-library div{display:flex;flex-wrap:wrap;max-height:230px;overflow:auto;gap:5px;padding:5px 0}
.image-library img,.image-choice{width:92px;height:70px;object-fit:contain;background:white}
.article-field{min-width:0;font-size:14px;font-weight:400}
.article-field.full{position:fixed;inset:0;z-index:110;background:white;overflow:auto;padding:20px max(16px,calc((100vw - 1050px)/2))}
body:has(.article-field.full){overflow:hidden}
.article-bar,.article-tools,.article-panel,.article-foot,.article-field button{display:flex;align-items:center;gap:6px}
.article-bar{margin-bottom:6px}.article-bar strong{margin-right:auto}
.article-box{border:1px solid #bdcad8;border-radius:9px;background:white}
.article-box:focus-within{border-color:#4278a6;box-shadow:0 0 0 2px #4278a618}
.article-tools,.article-panel{padding:7px;gap:3px;flex-wrap:wrap;background:#f5f8fb;border-bottom:1px solid #dce4ed;border-radius:8px 8px 0 0}
.article-tools:first-child{position:sticky;top:0;z-index:2}
.studio .article-field button:not(.button){padding:7px;min-height:34px;border-radius:5px;font-size:13px;color:#25415e;justify-content:center}
.studio .article-field button:not(.button):hover,.studio .article-field button[aria-pressed=true]{background:#dae8f6;color:#0d477c}
.studio .article-tools select{width:118px;padding:6px;font-size:13px;margin-right:4px}
.article-field .add-image{background:white;border:1px solid #cbd6e2;font-weight:600}
.article-panel{gap:12px;padding:16px;align-items:flex-start}
.article-panel label{flex:1 1 200px}.article-rights{width:100%}
.article-field .tiptap,.article-preview{min-height:235px;padding:22px;font-size:16px}
.article-field.full .tiptap,.article-field.full .article-preview{min-height:65vh}
.article-field .tiptap:focus-visible{outline:none}
.article-field .tiptap img.ProseMirror-selectednode{outline:3px solid #3680bd;outline-offset:3px}
.article-field .tiptap .selectedCell{background:#dae8f6}
.article-foot{padding:10px 14px;border-top:1px solid #dce4ed;justify-content:space-between;flex-wrap:wrap}
@media(max-width:600px){.article-tools:first-child{position:static}.article-field .tiptap,.article-preview{padding:14px}.studio .article-field button:not(.button){min-height:40px;min-width:38px}}
</style>
