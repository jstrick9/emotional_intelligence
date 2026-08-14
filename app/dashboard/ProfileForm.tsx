'use client';
import { useActionState } from 'react'; import { saveProfile, type ProfileState } from './actions';
const initial:ProfileState={};
export function ProfileForm({initialName}:{initialName:string}){const[state,action,pending]=useActionState(saveProfile,initial);return <form className="form" action={action}><div><label htmlFor="displayName">Display name <span className="hint">(optional)</span></label><input id="displayName" name="displayName" defaultValue={initialName} maxLength={80} autoComplete="name" /></div>{state.error&&<p className="error" role="alert">{state.error}</p>}{state.message&&<p className="badge" role="status">{state.message}</p>}<button className="button" disabled={pending}>{pending?'Saving…':'Save profile setting'}</button></form>}
