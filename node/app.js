(function(){
  "use strict";
  const e=React.createElement;
  const {useState}=React;
  const {HashRouter,Routes,Route,Link,NavLink,Outlet,useParams}=ReactRouterDOM;
  const useFetch=window.useFetch;
  const username="eric2626";
  const api="https://api.github.com";
  const profileUrl=api+"/users/"+username;
  const repoListUrl=profileUrl+"/repos?sort=updated&per_page=10";
  const date=value=>new Date(value).toLocaleDateString();
  function Pending(){return e("p",{role:"status",className:"fetch-status"},e("span",{className:"spinner","aria-hidden":true}),"Loading...");}
  function Failure({message}){return e("p",{className:"error",role:"alert"},message);}
  function RepoStats({repo}){return e("p",{className:"muted"},"★ "+repo.stargazers_count+"  ·  Forks "+repo.forks_count);}
  function RepoTags({repo}){return e("div",null,...[...new Set([repo.language,...(repo.topics||[])].filter(Boolean))].map(tag=>e("span",{className:"tag",key:tag},tag)));}
  function RepoLinks({repo}){return e("div",{className:"actions"},
    e("a",{className:"btn secondary",href:repo.html_url,target:"_blank",rel:"noopener noreferrer"},"GitHub ↗"),
    repo.homepage&&/^https?:\/\//i.test(repo.homepage)?e("a",{className:"btn secondary",href:repo.homepage,target:"_blank",rel:"noopener noreferrer"},"Live Demo ↗"):null);
  }

  function Layout(){
    return e(React.Fragment,null,
      e("header",{className:"masthead"},
        e("div",{className:"wrap"},
          e("div",{className:"mastline"},
            e(Link,{to:"/",className:"brand"},"Eric Munkhtulga Davaasuren"),
            e("nav",{className:"nav","aria-label":"Main navigation"},
              ...[["/","Home"],["/about","About"],["/projects","Projects"],["/server","Server"],["/contact","Contact"]].map(([to,label])=>
                e(NavLink,{key:to,to,end:to==="/",className:({isActive})=>isActive?"active":""},label)
              )
            )
          )
        )
      ),
      e("main",{className:"wrap"},e(Outlet)),
      e("footer",null,e("div",{className:"wrap"},
        "Eric Munkhtulga Davaasuren · Gachon University · ",
        e("a",{href:"https://eric2626.github.io/Portfolio/"},"Original portfolio"),
        " · Web Programming"
      ))
    );
  }
  function Home(){
    const {data:profile}=useFetch(profileUrl);
    return e(React.Fragment,null,
      e("section",{className:"hero"},
        e("div",null,
          e("p",{className:"eyebrow"},"Gachon University / Computer Engineering"),
          e("h1",null,"Eric Munkhtulga Davaasuren"),
          e("p",{className:"muted"},"Hi, I'm Eric. I like building websites and learning new tools in my Web Programming class."),
          e("div",{className:"actions"},
            e(Link,{to:"/projects",className:"btn"},"See my projects"),
            e(Link,{to:"/about",className:"btn secondary"},"About me")
          )
        ),
        profile&&e("img",{className:"photo",src:profile.avatar_url,alt:"GitHub profile picture"})
      ),
      e("section",{className:"stats","aria-label":"Project statistics"},
        ...[[profile?String(profile.public_repos):"—","Projects"],["6","Technologies"],["1","Year coding"]].map(([number,label])=>
          e("div",{className:"stat",key:label},e("strong",null,number),e("span",null,label))
        )
      )
    );
  }
  function About(){
    const {data:profile,loading,error}=useFetch(profileUrl);
    return e("section",null,
      e("h1",null,"About me"),
      e("div",{className:"grid"},
        e("article",{className:"card"},
          e("h2",null,"My Story"),
          e("p",null,"I study Computer Engineering at Gachon University. I enjoy web design, music, and learning about computer systems."),
          e("h3",null,"Education"),
          e("p",null,"Gachon University · Computer Engineering"),
          e("h3",null,"Skills"),
          e("div",null,...["HTML","CSS","JavaScript","React","Git & GitHub","SQL"].map(skill=>e("span",{className:"tag",key:skill},skill)))),
        e("article",{className:"card"},
          loading?e(Pending):error?e(Failure,{message:error}):profile?e(React.Fragment,null,
            e("img",{className:"photo avatar",src:profile.avatar_url,alt:"GitHub avatar"}),
            e("h3",null,profile.name||profile.login),
            e("p",{className:"muted"},"@"+profile.login),
            e("p",null,profile.bio||"No bio"),
            e("p",null,profile.followers+" followers · "+profile.public_repos+" repositories"),
            e("a",{className:"btn secondary",href:profile.html_url,target:"_blank",rel:"noopener noreferrer"},"GitHub Profile ↗")):null)));
  }
  function ProjectCard({repo}){
    return e("article",{className:"card repo-card"},
      e("h3",null,e(Link,{to:"/projects/"+encodeURIComponent(repo.name)},repo.name)),
      e("p",{className:"muted"},repo.description||"No description"),
      e(RepoTags,{repo}),e(RepoStats,{repo}),
      e("p",{className:"muted"},"Updated "+date(repo.updated_at)),
      e("div",{className:"actions"},e(Link,{className:"btn",to:"/projects/"+encodeURIComponent(repo.name)},"Project Details")),
      e(RepoLinks,{repo}));
  }
  function Projects(){
    const {data,loading,error}=useFetch(repoListUrl);
    const [filter,setFilter]=useState("All");
    const repos=Array.isArray(data)?data:[];
    const languages=["All",...new Set(["JavaScript","CSS","Python",...repos.map(repo=>repo.language).filter(Boolean)])];
    const list=filter==="All"?repos:repos.filter(repo=>repo.language===filter);
    return e("section",null,e("h1",null,"Projects"),
      loading?e(Pending):error?e(Failure,{message:error}):e(React.Fragment,null,
        e("div",{className:"filter-row"},
          e("label",{htmlFor:"language-filter"},"Language"),
          e("select",{id:"language-filter",value:filter,onChange:event=>setFilter(event.target.value)},...languages.map(language=>e("option",{key:language},language))),
          e("span",{className:"muted","aria-live":"polite"},list.length+" of "+repos.length+" projects")),
        list.length?e("div",{className:"grid"},...list.map(repo=>e(ProjectCard,{key:repo.id,repo}))):e("p",null,"No projects found.")));
  }
  function ProjectDetail(){
    const {name}=useParams();
    const url=api+"/repos/"+username+"/"+encodeURIComponent(name);
    const {data:repo,loading,error}=useFetch(url);
    const commits=useFetch(url+"/commits?per_page=5");
    const [expanded,setExpanded]=useState(false);
    React.useEffect(()=>setExpanded(false),[name]);
    return e("section",null,
      e(Link,{to:"/projects"},"← All projects"),
      loading?e(Pending):error?e(Failure,{message:error}):repo?e(React.Fragment,null,
        e("article",{className:"card"},e("h1",null,repo.name),
          e("p",null,repo.description||"No description"),e(RepoTags,{repo}),e(RepoStats,{repo}),
          e("p",{className:"muted"},"Updated "+date(repo.updated_at)),e(RepoLinks,{repo})),
        e("article",{className:"card"},e("h2",null,"Recent Commits"),
          commits.loading?e(Pending):commits.error?e(Failure,{message:commits.error}):
            Array.isArray(commits.data)&&commits.data.length?e(React.Fragment,null,
              e("ul",{className:"commits"},...commits.data.slice(0,expanded?5:3).map(commit=>e("li",{key:commit.sha},
                e("a",{href:commit.html_url,target:"_blank",rel:"noopener noreferrer"},e("code",null,commit.sha.slice(0,7))),
                e("span",null,commit.commit.message),e("small",{className:"muted"},date(commit.commit.author.date))))),
              commits.data.length>3&&e("button",{className:"secondary",onClick:()=>setExpanded(v=>!v)},expanded?"Show less":"Show more")):e("p",null,"No commits found."))):null);
  }
  function Server(){
    const local=["localhost","127.0.0.1","::1","[::1]"].includes(location.hostname);
    const {data,loading,error}=useFetch(local?"/api/profile":"profile.json");
    const [time,setTime]=useState("");
    const [pending,setPending]=useState(false);
    const [failure,setFailure]=useState("");
    async function refresh(){
      setPending(true);setFailure("");
      try{
        const res=await fetch("/api/time",{cache:"no-store"});
        if(!res.ok)throw Error("HTTP "+res.status);
        const result=await res.json();
        setTime(result.time);
      }catch(err){setFailure(err.message);}
      finally{setPending(false);}
    }
    return e("section",null,e("h1",null,"Server"),
      e("article",{className:"card"},
        loading?e(Pending):error?e(Failure,{message:error}):data?e(React.Fragment,null,
          e("h2",null,data.name),
          e("p",null,data.major+" · "+data.university),
          e("div",null,...data.skills.map(skill=>e("span",{className:"tag",key:skill},skill))),
          e("p",{className:"muted"},local?"Node.js API · "+data.runtime:"Node.js profile data · Static preview")):null),
      e("article",{className:"card"},
        e("h2",null,"Server Time"),
        local?e(React.Fragment,null,
          e("button",{onClick:refresh,disabled:pending},pending?"Loading...":"Get Server Time"),
          time&&e("p",{role:"status"},new Date(time).toLocaleString()),
          failure&&e(Failure,{message:failure})):
          e(React.Fragment,null,e("p",{className:"muted"},"Start the Node.js server locally."),
            e("pre",null,"cd node\nnpm start"),
            e("a",{className:"btn",href:"http://localhost:3001/Portfolio/node/#/server",target:"_blank",rel:"noopener noreferrer"},"Open Local Server"))));
  }
  function Contact(){
    const [form,setForm]=useState({name:"",email:"",message:""});
    const [errors,setErrors]=useState({});
    const [submitted,setSubmitted]=useState("");
    function change(event){
      const {name,value}=event.target;
      setForm(old=>({...old,[name]:value}));
      setErrors(old=>({...old,[name]:undefined}));
      setSubmitted("");
    }
    function submit(event){
      event.preventDefault();
      const found={};
      if(!form.name.trim())found.name="Please enter your name.";
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))found.email="Please enter a valid email.";
      if(!form.message.trim())found.message="Please write a message.";
      setErrors(found);
      if(Object.keys(found).length)return;
      console.log("Portfolio contact form:",{...form});
      setSubmitted(form.name.trim());
      setForm({name:"",email:"",message:""});
    }
    const field=(id,name,label,type,error)=>{
      const inputArgs={id,name,value:form[name],onChange:change,"aria-invalid":Boolean(error),"aria-describedby":error?id+"-error":undefined};
      return e("div",{className:"field",key:id},
        e("label",{htmlFor:id},label),
        type==="textarea"
          ?e("textarea",{...inputArgs,rows:5,placeholder:"Write your message"})
          :e("input",{...inputArgs,type,placeholder:label}),
        error&&e("p",{className:"error",id:id+"-error",role:"alert"},error)
      );
    };
    return e("section",null,
      e("p",{className:"eyebrow"},"Contact"),
      e("h1",null,"Get in touch"),
      e("div",{className:"card"},
        e("form",{noValidate:true,onSubmit:submit},
          field("name","name","Your name","text",errors.name),
          field("email","email","Email","email",errors.email),
          field("message","message","Message","textarea",errors.message),
          e("button",{type:"submit"},"Submit")
        ),
        submitted&&e("p",{className:"success",role:"status"},"Thank you, "+submitted+"! Your message was printed to the browser console.")
      )
    );
  }
  function NotFound(){
    return e("section",{className:"card"},
      e("p",{className:"eyebrow"},"404"),
      e("h1",null,"Page not found"),
      e("p",null,"This page does not exist."),
      e(Link,{to:"/"},"Back to Home")
    );
  }
  function App(){
    return e(HashRouter,null,
      e(Routes,null,
        e(Route,{path:"/",element:e(Layout)},
          e(Route,{index:true,element:e(Home)}),
          e(Route,{path:"about",element:e(About)}),
          e(Route,{path:"projects",element:e(Projects)}),
          e(Route,{path:"projects/:name",element:e(ProjectDetail)}),
          e(Route,{path:"server",element:e(Server)}),
          e(Route,{path:"contact",element:e(Contact)})
        ),
        e(Route,{path:"*",element:e(NotFound)})
      )
    );
  }
  ReactDOM.createRoot(document.getElementById("root")).render(e(App));
}());