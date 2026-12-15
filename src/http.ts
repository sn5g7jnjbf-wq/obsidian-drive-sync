import {requestUrl, type RequestUrlParam, type RequestUrlResponse} from 'obsidian';
export class HttpError extends Error {constructor(readonly status:number){super(`通信エラー (${status})。設定・権限・接続を確認してください。`);}}
const wait=(ms:number)=>new Promise(r=>setTimeout(r,ms));
export async function http(req:RequestUrlParam,retry=true):Promise<RequestUrlResponse> {
  for(let n=0;;n++) {
    let r:RequestUrlResponse;
    try {r=await requestUrl({...req,throw:false});}
    catch {throw new Error('ネットワークに接続できません。次回同期で再試行します。');}
    let rate=false;
    if(r.status===403) {try {rate=r.json.error?.errors?.some((e:{reason:string})=>['rateLimitExceeded','userRateLimitExceeded'].includes(e.reason));} catch { /* never expose response body */ }}
    if(retry&&n<4&&(r.status===429||r.status>=500||rate)) {
      const raw=r.headers['retry-after']; const seconds=raw?Number(raw):NaN;
      const requested=Number.isFinite(seconds)?seconds*1000:raw?Date.parse(raw)-Date.now():0;
      const ms=Math.max(requested||0,1000*2**n+Math.random()*500);
      if(ms>30000) throw new Error('APIの待機時間が長いため中断しました。後で再同期してください。');
      await wait(ms);continue;
    }
    if(r.status>=400){
      if(req.url==='https://oauth2.googleapis.com/token'&&[400,401].includes(r.status)){
        let code:unknown;
        try{code=r.json.error;}catch{/* Provider response is not JSON. */}
        if(code==='invalid_grant')throw Error('Googleの接続が失効しました。Google Cloudの公開ステータスを確認してから、接続設定を取り込み直してください。');
        if(code==='invalid_client'||code==='unauthorized_client')throw Error('GoogleがOAuthクライアントを拒否しました。Windowsの認証ツールでデスクトップ用クライアントの設定を確認してください。');
        throw Error('Google認証の更新に失敗しました（HTTP '+r.status+'）。');
      }
      if(new URL(req.url).hostname==='www.googleapis.com'&&r.status===400)
        throw Error('Google Driveが同期リクエストを拒否しました（HTTP 400）。接続解除の前に同期先と直前の操作を確認してください。');
      throw new HttpError(r.status);
    }
    return r;
  }
}
