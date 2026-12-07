(function(){
  "use strict";
  const {useState,useEffect}=React;
  const cache=new Map();
  window.useFetch=function useFetch(url){
    const [state,setState]=useState(()=>({url,data:cache.get(url)||null,loading:!!url&&!cache.has(url),error:null}));
    useEffect(()=>{
      if(!url){setState({url,data:null,loading:false,error:null});return;}
      if(cache.has(url)){setState({url,data:cache.get(url),loading:false,error:null});return;}
      const controller=new AbortController();
      setState({url,data:null,loading:true,error:null});
      async function load(){
        try{
          const res=await fetch(url,{signal:controller.signal});
          if(res.status===403||res.status===429)throw new Error("GitHub API rate limit or access denied. Try again later.");
          if(!res.ok)throw new Error("HTTP "+res.status+(res.status===404?" — Not found":""));
          const data=res.status===204?null:await res.json();
          if(controller.signal.aborted)return;
          cache.set(url,data);
          setState({url,data,loading:false,error:null});
        }catch(err){
          if(!controller.signal.aborted&&err.name!=="AbortError")setState({url,data:null,loading:false,error:err.message});
        }
      }
      load();
      return ()=>controller.abort();
    },[url]);
    return state.url===url?state:{data:cache.get(url)||null,loading:!!url&&!cache.has(url),error:null};
  };
}());