# 苹果内核里，一个网址的 localStorage 到底能放多少字。模拟主档加保护副本各一份。
import asyncio,json,sys
from playwright.async_api import async_playwright
async def main(a=None):
    out={}
    async with async_playwright() as p:
        b=await p.webkit.launch();c=await b.new_context();await c.route('**/*',lambda r:r.fulfill(body='<html></html>',content_type='text/html'))
        g=await c.new_page();await g.goto('https://quota.test/')
        js='''(ch)=>{localStorage.clear();let lo=0,hi=12e6;while(hi-lo>20000){const m=Math.floor((lo+hi)/2);try{localStorage.setItem('k',ch.repeat(m));lo=m}catch{hi=m}localStorage.clear()}return lo}'''
        out['ascii']=await g.evaluate(js,'a');out['中文']=await g.evaluate(js,'甲');out['ua']=await g.evaluate('navigator.userAgent');await b.close()
    return out
if __name__=='__main__':print(json.dumps(asyncio.run(main()),ensure_ascii=False))
