import {chromium} from 'playwright'
import fs from 'node:fs'
let browser=await chromium.launch({channel:'chrome'})
let page=await browser.newPage({viewport:{width:256,height:256}})
await page.setContent('<body style="margin:0"><div style="height:256px;display:grid;place-items:center;background:linear-gradient(140deg,#163454,#06091a);border-radius:59px">'+fs.readFileSync('public/mark.svg','utf8').replace('<svg','<svg width="194"')+'</div></body>')
let data=await page.screenshot({omitBackground:true})
let header=Buffer.alloc(22)
header[2]=1;header[4]=1;header[10]=1;header[12]=32;header.writeUInt32LE(data.length,14);header[18]=22
fs.writeFileSync('desktop/Game.ico',Buffer.concat([header,data]))
await browser.close()
