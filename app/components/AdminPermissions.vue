<script setup lang="ts">
import {actions,allowedActions,groups} from '~~/shared/admin'
const props=defineProps<{value:string}>()
const emit=defineEmits<{update:[value:string]}>()
const grants=computed(()=>new Set(props.value.split(',').filter(Boolean)))
const categories=groups.map(g=>({name:g.name,items:Object.entries(g.items).filter(([k])=>allowedActions(k).length)})).filter(g=>g.items.length)
function toggle(k:string,a:string){
  const next=new Set(grants.value)
  const p=k+'.'+a
  if(next.has(p)){
    next.delete(p)
    if(a==='view'){next.delete(k+'.edit');next.delete(k+'.delete')}
    if(!next.has(k+'.create')&&!next.has(k+'.edit'))next.delete(k+'.publish')
  }else{
    next.add(p)
    if(a==='edit'||a==='delete')next.add(k+'.view')
    if(a==='publish'&&!next.has(k+'.create')&&!next.has(k+'.edit')){
      next.add(k+'.edit');next.add(k+'.view')
    }
  }
  emit('update',[...next].join(','))
}
</script>
<template>
  <section class="studio-card grants">
    <h2>Section permissions</h2>
    <p>Choose Create alone to let a contributor submit drafts without reading other records. Publish also allows changes to live records. Delete allows moving records to Trash. Only the administrator can restore or permanently delete them. Settings apply immediately.</p>
    <table v-for="g in categories" :key="g.name">
      <thead><tr><th scope="col">{{ g.name }}</th><th v-for="a in actions" :key="a" scope="col">{{ a }}</th></tr></thead>
      <tbody>
        <tr v-for="[k,label] in g.items" :key="k">
          <th scope="row">{{ label }}</th>
          <td v-for="a in actions" :key="a">
            <label v-if="allowedActions(k).includes(a)"><input type="checkbox" :aria-label="label+' '+a" :checked="grants.has(k+'.'+a)" @change="toggle(k,a)"></label>
            <span v-else>—</span>
          </td>
        </tr>
      </tbody>
    </table>
    <p>Only the administrator can manage users and roles, see the full overview and access revision history.</p>
  </section>
</template>
<style scoped>
.grants p{font-size:14px;color:var(--gray);margin:12px 0}
table{table-layout:fixed;width:100%;border-collapse:collapse;margin:22px 0;font-size:14px}
thead{background:#f2f6fa;text-transform:capitalize}
th{font-weight:550;padding:10px 0}
th:first-child{text-align:left;padding-left:12px;width:40%;overflow-wrap:anywhere}
td,th{text-align:center;border-bottom:1px solid var(--line)}
td span{color:#a1b0bf}
td label{place-items:center;height:44px;cursor:pointer}
input{accent-color:#173d65;cursor:pointer}
@media(max-width:560px){.grants{padding:10px}table{font-size:12px}th:first-child{padding-left:3px;width:28%}thead{font-size:10px}}
</style>
