// ==UserScript==
// @name         Emby danmaku extension (魔改版适配)
// @description  Emby弹幕插件 - 适配魔改版Emby
// @namespace    https://github.com/RyoLee
// @author       RyoLee
// @version      1.11-modified
// @copyright    2022, RyoLee (https://github.com/RyoLee/emby-danmaku)
// @license      MIT; https://raw.githubusercontent.com/RyoLee/emby-danmaku/master/LICENSE
// @icon         https://github.githubassets.com/pinned-octocat.svg
// @grant        none
// @match        */web/index.html
// ==/UserScript==

(async function () {
    'use strict';
    // 【改动1】meta 检测放宽：魔改版 Emby 的 meta application-name 是哈希(如 237697297cf3)，不是 'Emby'
    // if (document.querySelector('meta[name="application-name"]').content == 'Emby') {
    if (location.pathname.indexOf('/web/') === 0) {
        // ------ configs start------
        const check_interval = 200;
        const chConverTtitle = ['当前状态: 未启用', '当前状态: 转换为简体', '当前状态: 转换为繁体'];
        // 0:当前状态关闭 1:当前状态打开
        const danmaku_icons = ['\uE0B9', '\uE7A2'];
        const search_icon = '\uE881';
        const translate_icon = '\uE927';
        const info_icon = '\uE0E0';
        const filter_icons = ['\uE3E0', '\uE3D0', '\uE3D1', '\uE3D2'];
        const buttonOptions = {
            class: 'paper-icon-button-light',
            is: 'paper-icon-button-light',
        };
        const uiAnchorStr = '\uE034';
        // 【改动2】容器选择器保留但不再直接使用（魔改版没有 video-osd 层），改用下方 wrapper 方案
        const mediaContainerQueryStr = "div[data-type='video-osd']";
        const mediaQueryStr = 'video';
        const displayButtonOpts = {
            title: '弹幕开关',
            id: 'displayDanmaku',
            innerText: null,
            onclick: () => {
                if (window.ede.loading) {
                    console.log('正在加载,请稍后再试');
                    return;
                }
                console.log('切换弹幕开关');
                window.ede.danmakuSwitch = (window.ede.danmakuSwitch + 1) % 2;
                window.localStorage.setItem('danmakuSwitch', window.ede.danmakuSwitch);
                document.querySelector('#displayDanmaku').children[0].innerText = danmaku_icons[window.ede.danmakuSwitch];
                if (window.ede.danmaku) {
                    window.ede.danmakuSwitch == 1 ? window.ede.danmaku.show() : window.ede.danmaku.hide();
                }
            },
        };
        const searchButtonOpts = {
            title: '搜索弹幕',
            id: 'searchDanmaku',
            innerText: search_icon,
            onclick: () => {
                if (window.ede.loading) {
                    console.log('正在加载,请稍后再试');
                    return;
                }
                console.log('手动匹配弹幕');
                reloadDanmaku('search');
            },
        };
        const translateButtonOpts = {
            title: null,
            id: 'translateDanmaku',
            innerText: translate_icon,
            onclick: () => {
                if (window.ede.loading) {
                    console.log('正在加载,请稍后再试');
                    return;
                }
                console.log('切换简繁转换');
                window.ede.chConvert = (window.ede.chConvert + 1) % 3;
                window.localStorage.setItem('chConvert', window.ede.chConvert);
                document.querySelector('#translateDanmaku').setAttribute('title', chConverTtitle[window.ede.chConvert]);
                reloadDanmaku('reload');
                console.log(document.querySelector('#translateDanmaku').getAttribute('title'));
            },
        };
        const infoButtonOpts = {
            title: '弹幕信息',
            id: 'printDanmakuInfo',
            innerText: info_icon,
            onclick: () => {
                if (!window.ede.episode_info || window.ede.loading) {
                    console.log('正在加载,请稍后再试');
                    return;
                }
                console.log('显示当前信息');
                let msg = '动画名称:' + window.ede.episode_info.animeTitle;
                if (window.ede.episode_info.episodeTitle) {
                    msg += '\n分集名称:' + window.ede.episode_info.episodeTitle;
                }
                sendNotification('当前弹幕匹配', msg);
            },
        };

        const filterButtonOpts = {
            title: '过滤等级(下次加载生效)',
            id: 'filteringDanmaku',
            innerText: null,
            onclick: () => {
                console.log('切换弹幕过滤等级');
                let level = window.localStorage.getItem('danmakuFilterLevel');
                level = ((level ? parseInt(level) : 0) + 1) % 4;
                window.localStorage.setItem('danmakuFilterLevel', level);
                document.querySelector('#filteringDanmaku').children[0].innerText = filter_icons[level];
            },
        };
        // 【新增】设置入口按钮 - 打开浮动设置面板（仿 Jellyfin 风格）
        const settingsButtonOpts = {
            title: '弹幕设置',
            id: 'settingsDanmaku',
            innerText: '\uE8B8',
            onclick: () => {
                let panel = document.getElementById('danmakuPanel');
                if (panel) panel.classList.toggle('show');
            },
        };
        // ------ configs end------
        /* eslint-disable */
        /* https://cdn.jsdelivr.net/npm/danmaku/dist/danmaku.min.js */
        // prettier-ignore
        !function(t,e){"object"==typeof exports&&"undefined"!=typeof module?module.exports=e():"function"==typeof define&&define.amd?define(e):(t="undefined"!=typeof globalThis?globalThis:t||self).Danmaku=e()}(this,(function(){"use strict";var t=function(){for(var t=["oTransform","msTransform","mozTransform","webkitTransform","transform"],e=document.createElement("div").style,i=0;i<t.length;i++)if(t[i]in e)return t[i];return"transform"}();function e(t){var e=document.createElement("div");if(e.style.cssText="position:absolute;","function"==typeof t.render){var i=t.render();if(i instanceof HTMLElement)return e.appendChild(i),e}if(e.textContent=t.text,t.style)for(var n in t.style)e.style[n]=t.style[n];return e}var i={name:"dom",init:function(){var t=document.createElement("div");return t.style.cssText="overflow:hidden;white-space:nowrap;transform:translateZ(0);",t},clear:function(t){for(var e=t.lastChild;e;)t.removeChild(e),e=t.lastChild},resize:function(t,e,i){t.style.width=e+"px",t.style.height=i+"px"},framing:function(){},setup:function(t,i){var n=document.createDocumentFragment(),s=0,r=null;for(s=0;s<i.length;s++)(r=i[s]).node=r.node||e(r),n.appendChild(r.node);for(i.length&&t.appendChild(n),s=0;s<i.length;s++)(r=i[s]).width=r.width||r.node.offsetWidth,r.height=r.height||r.node.offsetHeight},render:function(e,i){i.node.style[t]="translate("+i.x+"px,"+i.y+"px)"},remove:function(t,e){t.removeChild(e.node),this.media||(e.node=null)}};const n=window.devicePixelRatio||1;var s=Object.create(null);function r(t,e){if("function"==typeof t.render){var i=t.render();if(i instanceof HTMLCanvasElement)return t.width=i.width,t.height=i.height,i}var r=document.createElement("canvas"),h=r.getContext("2d"),o=t.style||{};o.font=o.font||"10px sans-serif",o.textBaseline=o.textBaseline||"bottom";var a=1*o.lineWidth;for(var d in a=a>0&&a!==1/0?Math.ceil(a):1*!!o.strokeStyle,h.font=o.font,t.width=t.width||Math.max(1,Math.ceil(h.measureText(t.text).width)+2*a),t.height=t.height||Math.ceil(function(t,e){if(s[t])return s[t];var i=12,n=t.match(/(\d+(?:\.\d+)?)(px|%|em|rem)(?:\s*\/\s*(\d+(?:\.\d+)?)(px|%|em|rem)?)?/);if(n){var r=1*n[1]||10,h=n[2],o=1*n[3]||1.2,a=n[4];"%"===h&&(r*=e.container/100),"em"===h&&(r*=e.container),"rem"===h&&(r*=e.root),"px"===a&&(i=o),"%"===a&&(i=r*o/100),"em"===a&&(i=r*o),"rem"===a&&(i=e.root*o),void 0===a&&(i=r*o)}return s[t]=i,i}(o.font,e))+2*a,r.width=t.width*n,r.height=t.height*n,h.scale(n,n),o)h[d]=o[d];var u=0;switch(o.textBaseline){case"top":case"hanging":u=a;break;case"middle":u=t.height>>1;break;default:u=t.height-a}return o.strokeStyle&&h.strokeText(t.text,a,u),h.fillText(t.text,a,u),r}function h(t){return 1*window.getComputedStyle(t,null).getPropertyValue("font-size").match(/(.+)px/)[1]}var o={name:"canvas",init:function(t){var e=document.createElement("canvas");return e.context=e.getContext("2d"),e._fontSize={root:h(document.getElementsByTagName("html")[0]),container:h(t)},e},clear:function(t,e){t.context.clearRect(0,0,t.width,t.height);for(var i=0;i<e.length;i++)e[i].canvas=null},resize:function(t,e,i){t.width=e*n,t.height=i*n,t.style.width=e+"px",t.style.height=i+"px"},framing:function(t){t.context.clearRect(0,0,t.width,t.height)},setup:function(t,e){for(var i=0;i<e.length;i++){var n=e[i];n.canvas=r(n,t._fontSize)}},render:function(t,e){t.context.drawImage(e.canvas,e.x*n,e.y*n)},remove:function(t,e){e.canvas=null}};function a(t){var e=this,i=this.media?this.media.currentTime:Date.now()/1e3,n=this.media?this.media.playbackRate:1;function s(t,s){if("top"===s.mode||"bottom"===s.mode)return i-t.time<e._.duration;var r=(e._.width+t.width)*(i-t.time)*n/e._.duration;if(t.width>r)return!0;var h=e._.duration+t.time-i,o=e._.width+s.width,a=e.media?s.time:s._utc,d=o*(i-a)*n/e._.duration,u=e._.width-d;return h>e._.duration*u/(e._.width+s.width)}for(var r=this._.space[t.mode],h=0,o=0,a=1;a<r.length;a++){var d=r[a],u=t.height;if("top"!==t.mode&&"bottom"!==t.mode||(u+=d.height),d.range-d.height-r[h].range>=u){o=a;break}s(d,t)&&(h=a)}var m=r[h].range,c={range:m+t.height,time:this.media?t.time:t._utc,width:t.width,height:t.height};return r.splice(h+1,o-h-1,c),"bottom"===t.mode?this._.height-t.height-m%this._.height:m%(this._.height-t.height)}var d=window.requestAnimationFrame||window.mozRequestAnimationFrame||window.webkitRequestAnimationFrame||function(t){return setTimeout(t,50/3)},u=window.cancelAnimationFrame||window.mozCancelAnimationFrame||window.webkitCancelAnimationFrame||clearTimeout;function m(t,e,i){for(var n=0,s=0,r=t.length;s<r-1;)i>=t[n=s+r>>1][e]?s=n:r=n;return t[s]&&i<t[s][e]?s:r}function c(t){return/^(ltr|top|bottom)$/i.test(t)?t.toLowerCase():"rtl"}function l(){var t=9007199254740991;return[{range:0,time:-t,width:t,height:0},{range:t,time:t,width:0,height:0}]}function f(t){t.ltr=l(),t.rtl=l(),t.top=l(),t.bottom=l()}function p(){if(!this._.visible||!this._.paused)return this;if(this._.paused=!1,this.media)for(var t=0;t<this._.runningList.length;t++){var e=this._.runningList[t];e._utc=Date.now()/1e3-(this.media.currentTime-e.time)}var i=this,n=function(t,e,i,n){return function(){t(this._.stage);var s=Date.now()/1e3,r=this.media?this.media.currentTime:s,h=this.media?this.media.playbackRate:1,o=null,d=0,u=0;for(u=this._.runningList.length-1;u>=0;u--)o=this._.runningList[u],r-(d=this.media?o.time:o._utc)>this._.duration&&(n(this._.stage,o),this._.runningList.splice(u,1));for(var m=[];this._.position<this.comments.length&&(o=this.comments[this._.position],!((d=this.media?o.time:o._utc)>=r));)r-d>this._.duration||(this.media&&(o._utc=s-(this.media.currentTime-o.time)),m.push(o)),++this._.position;for(e(this._.stage,m),u=0;u<m.length;u++)(o=m[u]).y=a.call(this,o),this._.runningList.push(o);for(u=0;u<this._.runningList.length;u++){o=this._.runningList[u];var c=(this._.width+o.width)*(s-o._utc)*h/this._.duration;"ltr"===o.mode&&(o.x=c-o.width+.5|0),"rtl"===o.mode&&(o.x=this._.width-c+.5|0),"top"!==o.mode&&"bottom"!==o.mode||(o.x=this._.width-o.width>>1),i(this._.stage,o)}}}(this._.engine.framing.bind(this),this._.engine.setup.bind(this),this._.engine.render.bind(this),this._.engine.remove.bind(this));return this._.requestID=d((function t(){n.call(i),i._.requestID=d(t)})),this}function g(){return!this._.visible||!this._.paused||(this._.paused=!0,u(this._.requestID),this._.requestID=0),this}function _(){if(!this.media)return this;this.clear(),f(this._.space);var t=m(this.comments,"time",this.media.currentTime);return this._.position=Math.max(0,t-1),this}function v(t){t.play=p.bind(this),t.pause=g.bind(this),t.seeking=_.bind(this),this.media.addEventListener("play",t.play),this.media.addEventListener("pause",t.pause),this.media.addEventListener("playing",t.play),this.media.addEventListener("waiting",t.pause),this.media.addEventListener("seeking",t.seeking)}function w(t){this.media.removeEventListener("play",t.play),this.media.removeEventListener("pause",t.pause),this.media.removeEventListener("playing",t.play),this.media.removeEventListener("waiting",t.pause),this.media.removeEventListener("seeking",t.seeking),t.play=null,t.pause=null,t.seeking=null}function y(t){this._={},this.container=t.container||document.createElement("div"),this.media=t.media,this._.visible=!0,this.engine=(t.engine||"DOM").toLowerCase(),this._.engine="canvas"===this.engine?o:i,this._.requestID=0,this._.speed=Math.max(0,t.speed)||144,this._.duration=4,this.comments=t.comments||[],this.comments.sort((function(t,e){return t.time-e.time}));for(var e=0;e<this.comments.length;e++)this.comments[e].mode=c(this.comments[e].mode);return this._.runningList=[],this._.position=0,this._.paused=!0,this.media&&(this._.listener={},v.call(this,this._.listener)),this._.stage=this._.engine.init(this.container),this._.stage.style.cssText+="position:relative;pointer-events:none;",this.resize(),this.container.appendChild(this._.stage),this._.space={},f(this._.space),this.media&&this.media.paused||(_.call(this),p.call(this)),this}function x(){if(!this.container)return this;for(var t in g.call(this),this.clear(),this.container.removeChild(this._.stage),this.media&&w.call(this,this._.listener),this)Object.prototype.hasOwnProperty.call(this,t)&&(this[t]=null);return this}var b=["mode","time","text","render","style"];function L(t){if(!t||"[object Object]"!==Object.prototype.toString.call(t))return this;for(var e={},i=0;i<b.length;i++)void 0!==t[b[i]]&&(e[b[i]]=t[b[i]]);if(e.text=(e.text||"").toString(),e.mode=c(e.mode),e._utc=Date.now()/1e3,this.media){var n=0;void 0===e.time?(e.time=this.media.currentTime,n=this._.position):(n=m(this.comments,"time",e.time))<this._.position&&(this._.position+=1),this.comments.splice(n,0,e)}else this.comments.push(e);return this}function T(){return this._.visible?this:(this._.visible=!0,this.media&&this.media.paused||(_.call(this),p.call(this)),this)}function E(){return this._.visible?(g.call(this),this.clear(),this._.visible=!1,this):this}function k(){return this._.engine.clear(this._.stage,this._.runningList),this._.runningList=[],this}function C(){return this._.width=this.container.offsetWidth,this._.height=this.container.offsetHeight,this._.engine.resize(this._.stage,this._.width,this._.height),this._.duration=this._.width/this._.speed,this}var D={get:function(){return this._.speed},set:function(t){return"number"!=typeof t||isNaN(t)||!isFinite(t)||t<=0?this._.speed:(this._.speed=t,this._.width&&(this._.duration=this._.width/t),t)}};function z(t){t&&y.call(this,t)}return z.prototype.destroy=function(){return x.call(this)},z.prototype.emit=function(t){return L.call(this,t)},z.prototype.show=function(){return T.call(this)},z.prototype.hide=function(){return E.call(this)},z.prototype.clear=function(){return k.call(this)},z.prototype.resize=function(){return C.call(this)},Object.defineProperty(z.prototype,"speed",D),z}));
        /* eslint-enable */

        class EDE {
            constructor() {
                this.chConvert = 1;
                if (window.localStorage.getItem('chConvert')) {
                    this.chConvert = window.localStorage.getItem('chConvert');
                }
                // 0:当前状态关闭 1:当前状态打开
                this.danmakuSwitch = 1;
                if (window.localStorage.getItem('danmakuSwitch')) {
                    this.danmakuSwitch = parseInt(window.localStorage.getItem('danmakuSwitch'));
                }
                // 【新增·仿Jellyfin】弹幕来源过滤（位掩码：1=B站 2=巴哈 4=弹弹 8=其他）
                this.danmakuFilter = parseInt(window.localStorage.getItem('danmakuFilter')) || 0;
                // 【新增·仿Jellyfin】弹幕类型过滤（位掩码：1=底部 2=顶部 4=滚动）
                this.danmakuModeFilter = parseInt(window.localStorage.getItem('danmakuModeFilter')) || 0;
                // 【新增】弹幕显示参数
                this.opacity = parseFloat(window.localStorage.getItem('danmakuopacity'));
                if (isNaN(this.opacity)) this.opacity = 0.7;
                this.fontSize = parseFloat(window.localStorage.getItem('danmakusize'));
                if (isNaN(this.fontSize)) this.fontSize = 18;
                this.danmaku = null;
                this.episode_info = null;
                this.ob = null;
                this.loading = false;
            }
        }

        function createButton(opt) {
            let button = document.createElement('button', buttonOptions);
            button.setAttribute('title', opt.title);
            button.setAttribute('id', opt.id);
            let icon = document.createElement('span');
            icon.className = 'md-icon';
            icon.innerText = opt.innerText;
            button.appendChild(icon);
            button.onclick = opt.onclick;
            return button;
        }

        function initListener() {
            let container = document.querySelector(mediaQueryStr);
            // 页面未加载
            if (!container) {
                // 【改动5】video 消失（退出播放）时清理弹幕，防止继续滚动
                if (window.ede.danmaku) {
                    console.log('video 消失，销毁弹幕');
                    try {
                        window.ede.danmaku.clear();
                        window.ede.danmaku.destroy();
                    } catch (e) {}
                    window.ede.danmaku = null;
                }
                let wrapper = document.getElementById('danmakuWrapper');
                if (wrapper) wrapper.remove();
                let ctr = document.getElementById('danmakuCtr');
                if (ctr) ctr.remove();
                let panel = document.getElementById('danmakuPanel');
                if (panel) panel.remove();
                if (window.ede.episode_info) {
                    window.ede.episode_info = null;
                }
                window.ede.loading = false;
                return;
            }
            if (!container.getAttribute('ede_listening')) {
                console.log('正在初始化Listener');
                container.setAttribute('ede_listening', true);
                container.addEventListener('play', reloadDanmaku);
                console.log('Listener初始化完成');
            }
        }

        function getElementsByInnerText(tagType, innerStr, excludeChildNode = true) {
            var temp = [];
            var elements = document.getElementsByTagName(tagType);
            if (!elements || 0 == elements.length) {
                return temp;
            }
            for (let index = 0; index < elements.length; index++) {
                var e = elements[index];
                if (e.innerText.includes(innerStr)) {
                    temp.push(e);
                }
            }
            if (!excludeChildNode) {
                return temp;
            }
            var res = [];
            temp.forEach((e) => {
                var e_copy = e.cloneNode(true);
                while (e_copy.firstChild != e_copy.lastChild) {
                    e_copy.removeChild(e_copy.lastChild);
                }
                if (e_copy.innerText.includes(innerStr)) {
                    res.push(e);
                }
            });
            return res;
        }

        function initUI() {
            // 页面未加载
            let uiAnchor = getElementsByInnerText('i', uiAnchorStr);
            if (!uiAnchor || !uiAnchor[0]) {
                return;
            }
            // 已初始化
            if (document.getElementById('danmakuCtr')) {
                return;
            }
            console.log('正在初始化UI');
            // 弹幕按钮容器div
            let parent = uiAnchor[0].parentNode.parentNode.parentNode;
            let menubar = document.createElement('div');
            menubar.id = 'danmakuCtr';
            if (!window.ede.episode_info) {
                menubar.style.opacity = 0.5;
            }
            parent.append(menubar);
            // 弹幕开关
            displayButtonOpts.innerText = danmaku_icons[window.ede.danmakuSwitch];
            menubar.appendChild(createButton(displayButtonOpts));
            // 手动匹配
            menubar.appendChild(createButton(searchButtonOpts));
            // 弹幕设置（点击打开浮动面板）
            menubar.appendChild(createButton(settingsButtonOpts));
            // 弹幕信息
            menubar.appendChild(createButton(infoButtonOpts));
            // 创建设置面板（简繁/过滤等功能移到这里）
            createDanmakuPanel();
            console.log('UI初始化完成');
        }

        // 【新增】弹幕设置浮动面板（仿 Jellyfin 风格，简繁/过滤等功能集中在这里）
        function createDanmakuPanel() {
            if (document.getElementById('danmakuPanel')) return;

            // 注入 CSS（只一次）
            if (!document.getElementById('emby-danmaku-style')) {
                let style = document.createElement('style');
                style.id = 'emby-danmaku-style';
                style.textContent = `
                    #danmakuPanel {
                        position: fixed; right: 24px; bottom: 90px;
                        width: 260px; background: rgba(20,20,25,0.95);
                        backdrop-filter: blur(12px); border-radius: 12px;
                        border: 1px solid rgba(255,255,255,0.12);
                        box-shadow: 0 8px 32px rgba(0,0,0,0.5);
                        color: #fff; font-family: sans-serif; font-size: 13px;
                        z-index: 99999; padding: 14px 16px; display: none;
                    }
                    #danmakuPanel.show { display: block; }
                    #danmakuPanel .dp-header {
                        display:flex; justify-content:space-between; align-items:center;
                        margin-bottom: 12px; font-size: 14px; font-weight: 600;
                    }
                    #danmakuPanel .dp-close {
                        background:none; border:none; color:#888; font-size:22px;
                        cursor:pointer; line-height:1; padding:0;
                    }
                    #danmakuPanel .dp-row { margin-bottom: 14px; }
                    #danmakuPanel .dp-row:last-of-type { margin-bottom: 0; }
                    #danmakuPanel .dp-label {
                        display:block; margin-bottom: 6px; color: rgba(255,255,255,0.8);
                    }
                    #danmakuPanel .dp-btn-group { display:flex; gap:4px; }
                    #danmakuPanel .dp-btn {
                        flex:1; padding:7px 0; background: rgba(255,255,255,0.08);
                        border:1px solid rgba(255,255,255,0.12); border-radius:6px;
                        color:#fff; cursor:pointer; font-size:12px; transition: all .2s;
                    }
                    #danmakuPanel .dp-btn:hover { background: rgba(255,255,255,0.15); }
                    #danmakuPanel .dp-btn.active {
                        background: rgba(0,164,220,1); border-color: transparent;
                    }
                    #danmakuPanel .dp-apply {
                        width:100%; padding:9px; margin-top:10px;
                        background: rgba(0,164,220,1); border:none; border-radius:8px;
                        color:#fff; font-size:13px; font-weight:600; cursor:pointer;
                    }
                    #danmakuPanel .dp-apply:hover { background: rgba(0,150,200,1); }
                    #danmakuPanel input[type="range"] {
                        width: 100%; -webkit-appearance: none; appearance: none;
                        height: 4px; background: rgba(255,255,255,0.2); border-radius: 2px; outline: none;
                    }
                    #danmakuPanel input[type="range"]::-webkit-slider-thumb {
                        -webkit-appearance: none; width: 14px; height: 14px; border-radius: 50%;
                        background: rgba(0,164,220,1); cursor: pointer;
                    }
                    #danmakuPanel .dp-val { color: rgba(0,164,220,1); font-weight: 600; }
                `;
                document.head.appendChild(style);
            }

            let curCh = parseInt(window.ede.chConvert) || 0;
            let curSrcFilter = parseInt(window.ede.danmakuFilter) || 0;
            let curModeFilter = parseInt(window.ede.danmakuModeFilter) || 0;
            let curOpacity = window.ede.opacity;
            let curFontSize = window.ede.fontSize;

            let panel = document.createElement('div');
            panel.id = 'danmakuPanel';
            panel.innerHTML = `
                <div class="dp-header">
                    <span>弹幕设置</span>
                    <button class="dp-close" title="关闭">&times;</button>
                </div>
                <div class="dp-row">
                    <span class="dp-label">透明度: <span class="dp-val" id="dp-opacity-val">${curOpacity.toFixed(1)}</span></span>
                    <input type="range" id="dp-opacity" min="0.1" max="1" step="0.1" value="${curOpacity}">
                </div>
                <div class="dp-row">
                    <span class="dp-label">字号: <span class="dp-val" id="dp-fontsize-val">${curFontSize}</span></span>
                    <input type="range" id="dp-fontsize" min="10" max="40" step="1" value="${curFontSize}">
                </div>
                <div class="dp-row">
                    <span class="dp-label">简繁转换</span>
                    <div class="dp-btn-group" id="dp-chConvert">
                        <button class="dp-btn" data-v="0">不转</button>
                        <button class="dp-btn" data-v="1">简体</button>
                        <button class="dp-btn" data-v="2">繁体</button>
                    </div>
                </div>
                <div class="dp-row">
                    <span class="dp-label">来源屏蔽（可多选）</span>
                    <div class="dp-btn-group" id="dp-srcFilter">
                        <button class="dp-btn" data-v="1">B站</button>
                        <button class="dp-btn" data-v="2">巴哈</button>
                        <button class="dp-btn" data-v="4">弹弹</button>
                        <button class="dp-btn" data-v="8">其他</button>
                    </div>
                </div>
                <div class="dp-row">
                    <span class="dp-label">类型屏蔽（可多选）</span>
                    <div class="dp-btn-group" id="dp-modeFilter">
                        <button class="dp-btn" data-v="1">底部</button>
                        <button class="dp-btn" data-v="2">顶部</button>
                        <button class="dp-btn" data-v="4">滚动</button>
                    </div>
                </div>
                <button class="dp-apply" id="dp-applyBtn">应用并重载弹幕</button>
            `;
            document.body.appendChild(panel);

            const refreshActive = () => {
                panel.querySelectorAll('#dp-chConvert .dp-btn').forEach(b => {
                    b.classList.toggle('active', parseInt(b.dataset.v) === curCh);
                });
                panel.querySelectorAll('#dp-srcFilter .dp-btn').forEach(b => {
                    b.classList.toggle('active', (curSrcFilter & parseInt(b.dataset.v)) === parseInt(b.dataset.v));
                });
                panel.querySelectorAll('#dp-modeFilter .dp-btn').forEach(b => {
                    b.classList.toggle('active', (curModeFilter & parseInt(b.dataset.v)) === parseInt(b.dataset.v));
                });
            };
            refreshActive();

            // 透明度滑块 - 拖动时实时生效（直接改 wrapper opacity，无需重载）
            panel.querySelector('#dp-opacity').addEventListener('input', (e) => {
                curOpacity = parseFloat(e.target.value);
                panel.querySelector('#dp-opacity-val').textContent = curOpacity.toFixed(1);
                let wrapper = document.getElementById('danmakuWrapper');
                if (wrapper) wrapper.style.opacity = curOpacity;
                window.ede.opacity = curOpacity;
                window.localStorage.setItem('danmakuopacity', curOpacity.toString());
            });
            // 字号滑块 - 拖动时只更新数字显示，松开(change)时自动保存并重载
            panel.querySelector('#dp-fontsize').addEventListener('input', (e) => {
                curFontSize = parseInt(e.target.value);
                panel.querySelector('#dp-fontsize-val').textContent = curFontSize;
            });
            panel.querySelector('#dp-fontsize').addEventListener('change', (e) => {
                window.ede.fontSize = curFontSize;
                window.localStorage.setItem('danmakusize', curFontSize.toString());
                reloadDanmaku('reload');
            });

            panel.querySelectorAll('#dp-chConvert .dp-btn').forEach(b => {
                b.addEventListener('click', () => {
                    curCh = parseInt(b.dataset.v);
                    refreshActive();
                });
            });
            panel.querySelectorAll('#dp-srcFilter .dp-btn').forEach(b => {
                b.addEventListener('click', () => {
                    curSrcFilter ^= parseInt(b.dataset.v);
                    refreshActive();
                });
            });
            panel.querySelectorAll('#dp-modeFilter .dp-btn').forEach(b => {
                b.addEventListener('click', () => {
                    curModeFilter ^= parseInt(b.dataset.v);
                    refreshActive();
                });
            });
            panel.querySelector('.dp-close').addEventListener('click', () => {
                panel.classList.remove('show');
            });
            panel.querySelector('#dp-applyBtn').addEventListener('click', () => {
                window.ede.chConvert = curCh;
                window.ede.danmakuFilter = curSrcFilter;
                window.ede.danmakuModeFilter = curModeFilter;
                window.ede.opacity = curOpacity;
                window.ede.fontSize = curFontSize;
                window.localStorage.setItem('chConvert', curCh);
                window.localStorage.setItem('danmakuFilter', curSrcFilter);
                window.localStorage.setItem('danmakuModeFilter', curModeFilter);
                window.localStorage.setItem('danmakuopacity', curOpacity.toString());
                window.localStorage.setItem('danmakusize', curFontSize.toString());
                panel.classList.remove('show');
                reloadDanmaku('reload');
            });
        }

        function sendNotification(title, msg) {
            const Notification = window.Notification || window.webkitNotifications;
            console.log(msg);
            if (Notification.permission === 'granted') {
                return new Notification(title, {
                    body: msg,
                });
            } else {
                Notification.requestPermission((permission) => {
                    if (permission === 'granted') {
                        return new Notification(title, {
                            body: msg,
                        });
                    }
                });
            }
        }

        function getEmbyItemInfo() {
            return window.require(['pluginManager']).then((items) => {
                if (items) {
                    for (let i = 0; i < items.length; i++) {
                        const item = items[i];
                        if (item.pluginsList) {
                            for (let j = 0; j < item.pluginsList.length; j++) {
                                const plugin = item.pluginsList[j];
                                if (plugin && plugin.id == 'htmlvideoplayer') {
                                    return plugin._currentPlayOptions ? plugin._currentPlayOptions.item : null;
                                }
                            }
                        }
                    }
                }
                return null;
            });
        }

        async function getEpisodeInfo(is_auto = true) {
            let item = await getEmbyItemInfo();
            if (!item) {
                return null;
            }
            let _id;
            let animeName;
            let anime_id = -1;
            let episode;
            if (item.Type == 'Episode') {
                _id = item.SeasonId;
                animeName = item.SeriesName;
                episode = item.IndexNumber;
                let session = item.ParentIndexNumber;
                if (session != 1) {
                    animeName += ' ' + session;
                }
            } else {
                _id = item.Id;
                animeName = item.Name;
                episode = 'movie';
            }
            let _id_key = '_anime_id_rel_' + _id;
            let _name_key = '_anime_name_rel_' + _id;
            let _episode_key = '_episode_id_rel_' + _id + '_' + episode;
            if (is_auto) {
                if (window.localStorage.getItem(_episode_key)) {
                    return JSON.parse(window.localStorage.getItem(_episode_key));
                }
            }
            if (window.localStorage.getItem(_id_key)) {
                anime_id = window.localStorage.getItem(_id_key);
            }
            if (window.localStorage.getItem(_name_key)) {
                animeName = window.localStorage.getItem(_name_key);
            }
            if (!is_auto) {
                animeName = prompt('确认动画名:', animeName);
            }

            // 【改动3】搜索接口加 ddplay CORS 反代（弹弹play 直连会被拦）
            let searchUrl = 'https://ddplay-api.930524.xyz/cors/https://api.dandanplay.net/api/v2/search/episodes?anime=' + encodeURIComponent(animeName) + '&withRelated=true';
            if (is_auto) {
                searchUrl += '&episode=' + episode;
            }
            let animaInfo = await fetch(searchUrl, {
                method: 'GET',
                headers: {
                    'Accept-Encoding': 'gzip',
                    Accept: 'application/json',
                    'User-Agent': navigator.userAgent,
                },
            })
                .then((response) => response.json())
                .catch((error) => {
                    console.log('查询失败:', error);
                    return null;
                });
            if (!animaInfo || !animaInfo.animes || animaInfo.animes.length === 0) {
                console.log('无查询结果');
                return null;
            }
            console.log('查询成功');
            console.log(animaInfo);
            let selecAnime_id = 1;
            if (anime_id != -1) {
                for (let index = 0; index < animaInfo.animes.length; index++) {
                    if (animaInfo.animes[index].animeId == anime_id) {
                        selecAnime_id = index + 1;
                    }
                }
            }
            if (!is_auto) {
                let anime_lists_str = list2string(animaInfo);
                console.log(anime_lists_str);
                selecAnime_id = prompt('选择:\n' + anime_lists_str, selecAnime_id);
                selecAnime_id = parseInt(selecAnime_id) - 1;
                window.localStorage.setItem(_id_key, animaInfo.animes[selecAnime_id].animeId);
                window.localStorage.setItem(_name_key, animaInfo.animes[selecAnime_id].animeTitle);
                let episode_lists_str = ep2string(animaInfo.animes[selecAnime_id].episodes);
                episode = prompt('确认集数:\n' + episode_lists_str, parseInt(episode));
                episode = parseInt(episode) - 1;
            } else {
                selecAnime_id = parseInt(selecAnime_id) - 1;
                episode = 0;
            }
            let episodeInfo = {
                episodeId: animaInfo.animes[selecAnime_id].episodes[episode].episodeId,
                animeTitle: animaInfo.animes[selecAnime_id].animeTitle,
                episodeTitle: animaInfo.animes[selecAnime_id].type == 'tvseries' ? animaInfo.animes[selecAnime_id].episodes[episode].episodeTitle : null,
            };
            window.localStorage.setItem(_episode_key, JSON.stringify(episodeInfo));
            return episodeInfo;
        }

        function getComments(episodeId) {
            // 【改动4】弹幕接口也统一走 ddplay 反代（原 api.9-ch.com 不稳定）
            let url = 'https://ddplay-api.930524.xyz/cors/https://api.dandanplay.net/api/v2/comment/' + episodeId + '?withRelated=true&chConvert=' + window.ede.chConvert;
            return fetch(url, {
                method: 'GET',
                headers: {
                    'Accept-Encoding': 'gzip',
                    Accept: 'application/json',
                    'User-Agent': navigator.userAgent,
                },
            })
                .then((response) => response.json())
                .then((data) => {
                    console.log('弹幕下载成功: ' + data.comments.length);
                    return data.comments;
                })
                .catch((error) => {
                    console.log('获取弹幕失败:', error);
                    return null;
                });
        }

        async function createDanmaku(comments) {
            if (!comments) {
                return;
            }
            if (window.ede.danmaku != null) {
                window.ede.danmaku.clear();
                window.ede.danmaku.destroy();
                window.ede.danmaku = null;
            }
            let _comments = danmakuFilter(danmakuParser(comments));
            console.log('弹幕加载成功: ' + _comments.length);

            while (!document.querySelector(mediaQueryStr)) {
                await new Promise((resolve) => setTimeout(resolve, 200));
            }

            // 【改动6】魔改版 Emby 没有 div[data-type='video-osd'] 覆盖层
            // 创建 wrapper (position:fixed + z-index:9999) 覆盖在 video 上方，解决 canvas 被 video 遮挡的问题
            let oldWrapper = document.getElementById('danmakuWrapper');
            if (oldWrapper) oldWrapper.remove();
            let _wrapper = document.createElement('div');
            _wrapper.id = 'danmakuWrapper';
            _wrapper.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:90%;pointer-events:none;z-index:9999;opacity:' + window.ede.opacity + ';';
            document.body.appendChild(_wrapper);

            let _media = document.querySelector(mediaQueryStr);
            window.ede.danmaku = new Danmaku({
                container: _wrapper,
                media: _media,
                comments: _comments,
                engine: 'canvas',
            });
            window.ede.danmakuSwitch == 1 ? window.ede.danmaku.show() : window.ede.danmaku.hide();
            if (window.ede.ob) {
                window.ede.ob.disconnect();
            }
            window.ede.ob = new ResizeObserver(() => {
                if (window.ede.danmaku) {
                    console.log('Resizing');
                    window.ede.danmaku.resize();
                }
            });
            window.ede.ob.observe(_wrapper);
        }

        function reloadDanmaku(type = 'check') {
            if (window.ede.loading) {
                console.log('正在重新加载');
                return;
            }
            window.ede.loading = true;
            getEpisodeInfo(type != 'search')
                .then((info) => {
                    return new Promise((resolve, reject) => {
                        if (!info) {
                            if (type != 'init') {
                                reject('播放器未完成加载');
                            } else {
                                reject(null);
                            }
                        }
                        if (type != 'search' && type != 'reload' && window.ede.danmaku && window.ede.episode_info && window.ede.episode_info.episodeId == info.episodeId) {
                            reject('当前播放视频未变动');
                        } else {
                            window.ede.episode_info = info;
                            resolve(info.episodeId);
                        }
                    });
                })
                .then(
                    (episodeId) =>
                        getComments(episodeId).then((comments) =>
                            createDanmaku(comments).then(() => {
                                console.log('弹幕就位');
                            }),
                        ),
                    (msg) => {
                        if (msg) {
                            console.log(msg);
                        }
                    },
                )
                .then(() => {
                    window.ede.loading = false;
                    let ctr = document.getElementById('danmakuCtr');
                    if (ctr && ctr.style.opacity != 1) {
                        ctr.style.opacity = 1;
                    }
                });
        }

        function danmakuFilter(comments) {
            let level = parseInt(window.localStorage.getItem('danmakuFilterLevel') ? window.localStorage.getItem('danmakuFilterLevel') : 0);
            if (level == 0) {
                return comments;
            }
            let limit = 9 - level * 2;
            let vertical_limit = 6;
            let arr_comments = [];
            let vertical_comments = [];
            for (let index = 0; index < comments.length; index++) {
                let element = comments[index];
                let i = Math.ceil(element.time);
                let i_v = Math.ceil(element.time / 3);
                if (!arr_comments[i]) {
                    arr_comments[i] = [];
                }
                if (!vertical_comments[i_v]) {
                    vertical_comments[i_v] = [];
                }
                // TODO: 屏蔽过滤
                if (vertical_comments[i_v].length < vertical_limit) {
                    vertical_comments[i_v].push(element);
                } else {
                    element.mode = 'rtl';
                }
                if (arr_comments[i].length < limit) {
                    arr_comments[i].push(element);
                }
            }
            return arr_comments.flat();
        }

        function danmakuParser($obj) {
            // 【仿Jellyfin】来源/类型过滤规则
            const df = window.ede.danmakuFilter || 0;
            const dmf = window.ede.danmakuModeFilter || 0;
            const disableBilibili = (df & 1) === 1;
            const disableGamer = (df & 2) === 2;
            const disableDandan = (df & 4) === 4;
            const disableOther = (df & 8) === 8;
            const dandanRegex = disableDandan ? /^(?!\[)|^.{0,3}\]/ : null;
            const otherRegex = disableOther ? /^\[(?!(BiliBili|Gamer)).{3,}\]/ : null;

            //const $xml = new DOMParser().parseFromString(string, 'text/xml')
            return $obj
                .map(($comment) => {
                    const p = $comment.p;
                    //if (p === null || $comment.childNodes[0] === undefined) return null
                    const values = p.split(',');
                    const modeId = parseInt(values[1]);
                    const mode = { 6: 'ltr', 1: 'rtl', 5: 'top', 4: 'bottom' }[modeId];
                    if (!mode) return null;

                    // 类型过滤（位掩码：1=底部 2=顶部 4=滚动）
                    if ((dmf & 1) === 1 && modeId === 4) return null;
                    if ((dmf & 2) === 2 && modeId === 5) return null;
                    if ((dmf & 4) === 4 && (modeId === 1 || modeId === 6)) return null;

                    // 来源过滤（检查 user 字段 values[3]）
                    const user = values[3] || '';
                    if (disableBilibili && user.startsWith('[BiliBili]')) return null;
                    if (disableGamer && user.startsWith('[Gamer]')) return null;
                    if (dandanRegex && dandanRegex.test(user)) return null;
                    if (otherRegex && otherRegex.test(user)) return null;

                    //const fontSize = Number(values[2]) || 25
                    const baseFont = window.ede.fontSize || 18;
                    const fontSize = Math.round((window.screen.height > window.screen.width ? window.screen.width : window.screen.height / 1080) * baseFont);
                    const color = `000000${Number(values[2]).toString(16)}`.slice(-6);
                    return {
                        text: $comment.m,
                        mode,
                        time: values[0] * 1,
                        style: {
                            fontSize: `${fontSize}px`,
                            color: `#${color}`,
                            textShadow:
                                color === '00000' ? '-1px -1px #fff, -1px 1px #fff, 1px -1px #fff, 1px 1px #fff' : '-1px -1px #000, -1px 1px #000, 1px -1px #000, 1px 1px #000',

                            font: `${fontSize}px sans-serif`,
                            fillStyle: `#${color}`,
                            strokeStyle: color === '000000' ? '#fff' : '#000',
                            lineWidth: 2.0,
                        },
                    };
                })
                .filter((x) => x);
        }

        function list2string($obj2) {
            const $animes = $obj2.animes;
            let anime_lists = $animes.map(($single_anime) => {
                return $single_anime.animeTitle + ' 类型:' + $single_anime.typeDescription;
            });
            let anime_lists_str = '1:' + anime_lists[0];
            for (let i = 1; i < anime_lists.length; i++) {
                anime_lists_str = anime_lists_str + '\n' + (i + 1).toString() + ':' + anime_lists[i];
            }
            return anime_lists_str;
        }

        function ep2string($obj3) {
            const $animes = $obj3;
            let anime_lists = $animes.map(($single_ep) => {
                return $single_ep.episodeTitle;
            });
            let ep_lists_str = '1:' + anime_lists[0];
            for (let i = 1; i < anime_lists.length; i++) {
                ep_lists_str = ep_lists_str + '\n' + (i + 1).toString() + ':' + anime_lists[i];
            }
            return ep_lists_str;
        }

        while (!window.require) {
            await new Promise((resolve) => setTimeout(resolve, 200));
        }
        if (!window.ede) {
            window.ede = new EDE();
            setInterval(() => {
                initUI();
            }, check_interval);
            while (!(await getEmbyItemInfo())) {
                await new Promise((resolve) => setTimeout(resolve, 200));
            }
            reloadDanmaku('init');
            setInterval(() => {
                initListener();
            }, check_interval);
        }
    }
})();
