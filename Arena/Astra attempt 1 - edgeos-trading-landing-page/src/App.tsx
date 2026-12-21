import {useEffect,useState} from 'react'
import {ArrowRight,ArrowUpRight,ChevronDown,Menu,X,Sparkles,Play,Layers,ChartNoAxesCombined,Wallet,LayoutDashboard,BookOpen,Landmark,Building2} from 'lucide-react'
import Workspace,{pages,go,Logo} from './Workspace'

const features=[
 ['See the whole picture','Track equity, drawdown and strategy health from one overview.'],
 ['Find your next strategy','Explore ready-made strategies by market or trading style.'],
 ['Build from an idea','Turn a plain-language idea into editable rules or start manually.'],
 ['Test before you trade','Tune parameters and compare simulated performance and drawdown.'],
 ['Put sleeves to work','Combine strategies in books, check account limits and monitor paper deployments.']
]
const icons=[LayoutDashboard,Layers,Sparkles,ChartNoAxesCombined,Wallet,BookOpen,Landmark,Building2]
function Waves(){return <svg className="waves" viewBox="0 0 1440 590" preserveAspectRatio="none" aria-hidden="true">
 <defs><linearGradient id="ink"><stop stopColor="#04996d"/><stop offset=".52" stopColor="#1fba8b"/><stop offset="1" stopColor="#3ed7ad" stopOpacity="0"/></linearGradient><radialGradient id="glow"><stop stopColor="#61f1ba" stopOpacity=".32"/><stop offset="1" stopColor="#81ffd5" stopOpacity="0"/></radialGradient></defs>
 {[0,1].map(side=><g key={side} transform={side?'translate(1440 0) scale(-1 1)':''}>
 <ellipse cx="155" cy="418" rx="425" ry="215" fill="url(#glow)"/>
 {Array.from({length:56},(_,i)=>{const t=i/55;return <path key={i} d={side?`M-35 ${130+305*t} C145 ${330+200*t} 210 ${545-280*t} 350 ${434-46*t} S518 ${558+49*t} 710 440`:`M-40 ${220+250*t} C130 ${85+425*t} 185 ${506-217*t} 354 ${433-24*t} S535 ${365+165*t} 700 500`} stroke="url(#ink)" strokeWidth=".85" opacity={.52-t*.16} fill="none"/>})}
 {[[88,126],[336,287],[475,420],[52,493]].map(([x,y],i)=><path key={i} transform={`translate(${x} ${side?y-43:y})`} d="M-5 0H5M0 -5V5" stroke="#409e80" opacity=".6"/>)}
 {(side?[[98,302],[280,400],[410,416]]:[[126,285],[268,391],[418,422]]).map(([x,y],i)=><g key={i} transform={`translate(${x} ${y})`}><circle r="10" fill="#00ac74" opacity=".11"/><circle r="5.5" fill="#07ad7b" stroke="white" strokeWidth="2"/></g>)}</g>)}
 </svg>}
function App(){
 const [hash,update]=useState(location.hash),[menu,toggle]=useState(false),[drop,show]=useState(false),[tour,step]=useState(-1)
 const index=pages.findIndex(n=>'#'+n.toLowerCase().replace(' ','-')===hash)
 useEffect(()=>{const sync=()=>{update(location.hash);step(-1);toggle(false);show(false);window.scrollTo({top:0,behavior:'instant'})}; const close=(e:KeyboardEvent)=>{if(e.key==='Escape'){step(-1);show(false);toggle(false)}};window.addEventListener('hashchange',sync);window.addEventListener('keydown',close);return()=>{window.removeEventListener('hashchange',sync);window.removeEventListener('keydown',close)}},[])
 useEffect(()=>{if(index>=0)return;const observer=new IntersectionObserver(items=>items.forEach(item=>{if(item.isIntersecting)item.target.classList.add('visible')}),{threshold:.08});document.querySelectorAll('.reveal').forEach(n=>observer.observe(n));return()=>observer.disconnect()},[index])
 useEffect(()=>{document.body.style.overflow=tour>=0?'hidden':'';return()=>{document.body.style.overflow=''}},[tour])
 if(index>=0)return <Workspace page={index}/>
 return <div className="landing" onClick={()=>{if(drop)show(false)}}>
 <header><div className="nav between"><Logo/><nav className={menu?'open':''}>{pages.slice(0,4).map((name,i)=><button key={i} onClick={()=>go(i)}>{name}</button>)}<div className="dropdown"><button aria-expanded={drop} onClick={e=>{e.stopPropagation();show(!drop)}}>Portfolio <ChevronDown size={15}/></button>{drop&&<div>{pages.slice(4).map((name,i)=>{const Icon=icons[i+4];return <button key={name} onClick={()=>go(i+4)}><Icon size={17}/>{name}</button>})}</div>}</div></nav><div className="row"><button className="dark" onClick={()=>go(0)}>Launch app <ArrowUpRight/></button><button className="hamburger" aria-label="Toggle navigation" onClick={()=>toggle(!menu)}>{menu?<X/>:<Menu/>}</button></div></div></header>
 <section className="hero"><div className="gridbg"/><Waves/><div className="intro"><div className="badge"><Sparkles size={15} fill="currentColor"/>AI-powered trading platform</div>
 <h1>The operating system<br/><em>for modern traders.</em></h1>
 <p>Discover, build, and deploy trading strategies. Manage every<br className="wide"/> account and portfolio in one connected workspace.</p>
 <div className="actions row"><button className="primary" onClick={()=>go(0)}>Open workspace <ArrowRight/></button><button className="outline" onClick={()=>step(0)}><Play size={16} fill="currentColor"/> Take a tour</button></div></div>
 <div className="frame"><Workspace page={0} preview/></div></section>
 <section className="features reveal"><small>THE PLATFORM</small><h2>From idea to <em>execution.</em></h2><div className="featureGrid">{features.map(([title,desc],i)=>{const Icon=icons[i];return <button key={i} onClick={()=>go(i)}><div className="between"><Icon/><ArrowUpRight size={19}/></div><h3>{title}</h3><p>{desc}</p><b>{pages[i]} <ArrowRight size={16}/></b></button>})}</div></section>
 <footer className="between"><Logo/><span>Demo environment · Simulated data only</span><button onClick={()=>window.scrollTo({top:0,behavior:'smooth'})}>Back to top ↑</button></footer>
 {tour>=0&&<div className="overlay" onClick={()=>step(-1)}><div className="tour" role="dialog" aria-label="Workspace tour" onClick={e=>e.stopPropagation()}><div className="between"><small>PLATFORM TOUR · {tour+1} / 5</small><button aria-label="Close" onClick={()=>step(-1)}><X/></button></div><h2>{features[tour][0]}</h2><p>{features[tour][1]}</p><div className="sample" inert><Workspace key={tour} page={tour} preview/></div><div className="between"><button className="outline" onClick={()=>step(tour-1)}>{tour?'Previous':'Close'}</button><button className="primary" onClick={()=>tour===4?go(0):step(tour+1)}>{tour===4?'Open workspace':'Next'} <ArrowRight/></button></div></div></div>}
 </div>
}
export default App
