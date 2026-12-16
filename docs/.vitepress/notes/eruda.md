#### Eruda 提示

适用于移动浏览器的 Eruda 控制台[小书签](https://wikipedia.org/wiki/Bookmarklet)：
```js
javascript:(function () { var script = document.createElement('script'); script.src="//cdn.jsdelivr.net/npm/eruda"; document.body.appendChild(script); script.onload = function () { eruda.init() } })();
```
