import {observe} from "./sanctuary/time.mjs";
import * as config from './config.js'
const {endpoint,publishable}=config
export const guardianSync=!!config.guardianEndpoint
const storageKey='resolve.cloud.v1'
export function copySyncKey(){
const value=localStorage.getItem(storageKey)
if(!value)throw Error('Sign in first')
return navigator.clipboard.writeText('RR-'+value)
}
export async function remote(action,body){
if(action==='logout'){localStorage.removeItem(storageKey);return {}}
let token=localStorage.getItem(storageKey)
if(action==='register')token=Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('')
if(action==='login')token=body.password.trim().replace(/^RR-/i,'').toLowerCase()
if(!token||!/^[a-f0-9]{64}$/.test(token))throw Object.assign(Error('Use the private sync key, not the friend code.'),{status:401})
const {password,user,...payload}=body
const response=await fetch(action.startsWith("home_")?endpoint+"_home":guardianSync&&['save','guardian_start'].includes(action)?config.guardianEndpoint:endpoint,{method:'POST',headers:{apikey:publishable,'Content-Type':'application/json'},body:JSON.stringify({action,token,payload}),signal:AbortSignal.timeout(12000),credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'})
observe(response.headers.get('date'))
const data=await response.json()
if(!response.ok||data.error)throw Object.assign(Error(data.error||'Unable to sync. Try again.'),{status:data.status||response.status})
if(action==='register'||action==='login'){
localStorage.setItem(storageKey,token)
if(action==='register')sessionStorage.setItem('resolve.new','1')
}
return data
}
