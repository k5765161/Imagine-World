// The project homepage and its records service can move independently.
const service='https://yeorin-ent-records.wnldlsrks.chatgpt.site/v1/';
export function record(route,options={}){
  if(!/^(?:visits|grove|guestbook(?:\/\d+|\?before=\d+)?)$/.test(route))throw Error('Unknown request');
  return fetch(service+route,{
    ...options,mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',
    redirect:'error',cache:'no-store'
  });
}
