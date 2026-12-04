export function inactivityMs(value:string|undefined){const minutes=Number(value);return Number.isFinite(minutes)&&minutes>=1&&minutes<=1440?minutes*60000:0}
export function confirmedExpiry(code:string|undefined){return ['session_not_found','refresh_token_not_found','refresh_token_already_used','session_expired','refresh_token_expired','user_banned'].includes(code||'')}
