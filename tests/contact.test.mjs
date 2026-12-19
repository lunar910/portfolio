import test from 'node:test'
import assert from 'node:assert/strict'
import contact from '../api/contact.js'

test('Le formulaire valide les données et gère les erreurs sans envoyer de courriel réel',async t=>{
 const before={...process.env}
 const out=[]
 t.mock.method(globalThis,'fetch',async (url,options)=>{
   out.push({url,body:JSON.parse(options.body)})
   return {ok:true,status:200}
 })
 const request=async (method='POST',data={})=>{
   const res={headers:{},setHeader(k,v){this.headers[k]=v},status(n){this.code=n;return this},json(obj){return {...this,body:obj}}}
   return contact({headers:{'x-forwarded-for':'192.0.2.1'},method,body:data},res)
 }
 try{
   delete process.env.RESEND_API_KEY
   delete process.env.CONTACT_TO
   assert.equal((await request('GET')).code,405)
   assert.equal((await request()).code,503)
   process.env.RESEND_API_KEY='test'
   process.env.CONTACT_TO='destinataire@example.invalid'
   process.env.CONTACT_FROM='test@example.invalid'
   const payload={name:'  Nom    de test ',email:'test@example.invalid',message:'Message de test'}
   assert.equal((await request('POST',{...payload,email:'malformé'})).code,400)
   assert.equal((await request('POST',{...payload,website:'robot'})).code,200)
   assert.equal(out.length,0)
   assert.equal((await request('POST',JSON.stringify(payload))).code,200)
   assert.deepEqual(out[0].body.to,['destinataire@example.invalid'])
   assert.equal(out[0].body.reply_to,payload.email)
   assert.ok(out[0].body.subject.includes('Nom de test'))
   for(let i=1;i<5;i++)assert.equal((await request('POST',payload)).code,200)
   assert.equal((await request('POST',payload)).code,429)
   assert.equal(out.length,5)
 }finally{
   for(const name of ['RESEND_API_KEY','CONTACT_TO','CONTACT_FROM']){
     if(before[name]===undefined)delete process.env[name]
     else process.env[name]=before[name]
   }
 }
})
