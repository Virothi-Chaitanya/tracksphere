export const plans = [
 {name:"Free", price:0, devices:1, history:"3 days", zones:2, storage:"100 MB", extra:"Basic sharing, device health and SOS"},
 {name:"Basic", price:149, devices:2, history:"15 days", zones:10, storage:"1 GB", extra:"Adds live GPS, timelines and battery alerts"},
 {name:"Premium", price:349, devices:5, history:"90 days", zones:50, storage:"5 GB", extra:"Adds family check-ins, route replay and 30 minutes of daily screen sharing"},
 {name:"Ultra", price:699, devices:10, history:"365 days by opt-in", zones:200, storage:"25 GB", extra:"Adds multiple family groups and 120 minutes of daily screen sharing"},
 {name:"Business", price:1499, devices:10, history:"Custom", zones:"Custom", storage:"Custom", extra:"Work-hour fleet management and SSO"}
] as const;
export function charge(monthly:number,annual:boolean){
 return monthly * (annual ? 12 * 80 : 100) / 100;
}
