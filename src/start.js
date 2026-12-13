sync();if(!mode)setInterval(()=>{if(tab===1)sync()},30000);if(mode)setInterval(()=>{if(me&&!busy&&!document.hidden&&(!liveFeed||Date.now()-lastFetch>23000))sync()},8000)
