// Times are in simulation seconds. Length synchronizes the sprite with the
// hit frame. Cooldown controls the next attack and includes recovery.
export const LINK_WINDOW=.52
export const arts={
  punch:{keys:'P',name:'直突き',length:.21,contact:.30,cd:.224,reach:1.27,
    damage:2,stun:.39,stop:.034,points:240,qi:16,color:'#ffda63',trail:.12},
  cross:{keys:'PP',name:'胴突き',length:.24,contact:.35,cd:.24,reach:1.5,
    damage:1,stun:.48,stop:.048,points:160,qi:10,color:'#ffb735',trail:.15},
  upper:{keys:'PPP',name:'天衝拳',length:.38,contact:.41,cd:.42,reach:1.6,
    damage:3,stun:.63,stop:.085,points:420,qi:24,color:'#ff8046',trail:.24},
  kick:{keys:'K',name:'横蹴り',length:.38,contact:.35,cd:.49,reach:1.85,
    damage:1,stun:.67,stop:.058,points:90,qi:6,color:'#52fff2',trail:.18,multi:true,launch:true},
  sweep:{keys:'PK',name:'足払い',length:.36,contact:.4,cd:.41,reach:1.9,
    damage:2,stun:.86,stop:.058,points:130,qi:8,color:'#52fff2',trail:.22,multi:true},
  wheel:{keys:'PPK',name:'旋風脚',length:.42,contact:.44,cd:.56,reach:2.25,
    damage:2,stun:.72,stop:.082,points:160,qi:10,color:'#df9bff',trail:.25,multi:true,launch:true}
}
export function branch(prefix,button){
  const kick=button==='kick'
  if(prefix==='P')return kick?'sweep':'cross'
  if(prefix==='PP')return kick?'wheel':'upper'
  return kick?'kick':'punch'
}
export const canLink=keys=>keys==='P'||keys==='PP'
export const notation=keys=>Array.from(keys,k=>k==='P'?'拳':'蹴').join(' → ')
