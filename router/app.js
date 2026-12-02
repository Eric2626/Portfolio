/* React Router v6 portfolio — Week 13 Friday.
   Shared Layout with NavLink + Outlet, Home, About, Projects, ProjectDetail, Contact, 404.
   Hosted at /Portfolio/router/ using BrowserRouter and GitHub Pages fallback. */
(function(){
  "use strict";
  const e=React.createElement;
  const {useState}=React;
  const {BrowserRouter,Routes,Route,Link,NavLink,Outlet,useParams,useNavigate}=ReactRouterDOM;
  const projects=window.ERIC_ROUTER_PROJECTS;
  const techList=["All",...new Set(projects.flatMap(project=>project.tech))];

  function Layout(){
    return e(React.Fragment,null,
      e("header",{className:"masthead"},
        e("div",{className:"wrap"},
          e("div",{className:"mastline"},
            e(Link,{to:"/",className:"brand"},"Eric Munkhtulga Davaasuren"),
            e("nav",{className:"nav","aria-label":"Main navigation"},
              ...[["/","Home"],["/about","About"],["/projects","Projects"],["/contact","Contact"]].map(([to,label])=>
                e(NavLink,{key:to,to,end:to==="/",className:({isActive})=>isActive?"active":""},label)
              )
            )
          )
        )
      ),
      e("main",{className:"wrap"},e(Outlet)),
      e("footer",null,e("div",{className:"wrap"},
        "Eric Munkhtulga Davaasuren · Gachon University · ",
        e("a",{href:"/Portfolio/"},"Original portfolio"),
        " · Web Programming"
      ))
    );
  }
  function Home(){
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
        e("img",{className:"photo",src:"/Portfolio/profile.png",alt:"Eric's portfolio photo"})
      ),
      e("section",{className:"stats","aria-label":"Project statistics"},
        ...[[""+projects.length,"Projects"],["6","Technologies"],["1","Year coding"]].map(([number,label])=>
          e("div",{className:"stat",key:label},e("strong",null,number),e("span",null,label))
        )
      )
    );
  }
  function About(){
    return e("section",null,
      e("p",{className:"eyebrow"},"About me"),
      e("h1",null,"Learning to build websites"),
      e("div",{className:"grid"},
        e("article",{className:"card"},
          e("h2",null,"My Story"),
          e("p",null,"I study Computer Engineering at Gachon University. I enjoy web design, music, and learning about computer systems."),
          e("p",null,"I started with HTML and CSS. Now I am learning JavaScript, React, and React Router."),
          e("h3",null,"Education"),
          e("p",null,"Gachon University · Computer Engineering · Class of 2026")
        ),
        e("article",{className:"card"},
          e("img",{className:"photo",src:"/Portfolio/profile.png",alt:"Eric in his portfolio"}),
          e("h3",null,"Skills"),
          e("div",null,...["HTML","CSS","JavaScript","React","Git & GitHub","SQL"].map(skill=>
            e("span",{className:"tag",key:skill},skill)
          ))
        )
      )
    );
  }
  function ProjectCard({project}){
    return e("article",{className:"card"},
      e("p",{className:"meta"},"Project / "+project.year),
      e("h3",null,project.title),
      e("p",{className:"muted"},project.description),
      e("div",null,...project.tech.map(t=>e("span",{className:"tag",key:t},t))),
      e("div",{className:"actions"},e(Link,{to:"/projects/"+encodeURIComponent(project.id)},"Project details →"))
    );
  }
  function Projects(){
    const [filter,setFilter]=useState("All");
    const list=filter==="All"?projects:projects.filter(project=>project.tech.includes(filter));
    return e("section",null,
      e("p",{className:"eyebrow"},"Projects"),
      e("h1",null,"Selected Work"),
      e("p",{className:"muted"},"These are projects I made in Web Programming."),
      e("div",{className:"filter-row"},
        e("label",{htmlFor:"tech-filter"},"Filter by technology"),
        e("select",{id:"tech-filter",value:filter,onChange:event=>setFilter(event.target.value)},
          ...techList.map(tech=>e("option",{key:tech,value:tech},tech))
        ),
        e("span",{className:"muted","aria-live":"polite"},list.length+" of "+projects.length+" projects")
      ),
      e("div",{className:"grid"},
        ...list.map(project=>e(ProjectCard,{project,key:project.id}))
      )
    );
  }
  function ProjectDetail(){
    const {id}=useParams();
    const navigate=useNavigate();
    const project=projects.find(p=>p.id===id);
    if(!project)return e("section",{className:"card"},
      e("h1",null,"Project not found"),e("p",null,"This project is not in the list."),
      e(Link,{to:"/projects"},"← Back to projects"));
    return e("section",null,
      e("p",{className:"eyebrow"},"Project Details"),
      e("article",{className:"card"},
        e("h1",null,project.title),
        e("p",{className:"meta"},"Year "+project.year),
        e("p",null,project.details),
        e("div",null,...project.tech.map(tag=>e("span",{className:"tag",key:tag},tag))),
        e("div",{className:"actions"},
          e("button",{type:"button",onClick:()=>navigate(-1)},"← Back"),
          e(Link,{to:"/projects",className:"btn secondary"},"All projects"),
          e("a",{className:"btn secondary",href:project.url,target:"_blank",rel:"noopener noreferrer"},"Open live project ↗")
        )
      )
    );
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
      console.log("Portfolio contact form (practice):",{...form});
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
      e("p",{className:"muted"},"This is a practice form for my React class. It does not send an email."),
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
    return e(BrowserRouter,{basename:"/Portfolio/router"},
      e(Routes,null,
        e(Route,{path:"/",element:e(Layout)},
          e(Route,{index:true,element:e(Home)}),
          e(Route,{path:"about",element:e(About)}),
          e(Route,{path:"projects",element:e(Projects)}),
          e(Route,{path:"projects/:id",element:e(ProjectDetail)}),
          e(Route,{path:"contact",element:e(Contact)})
        ),
        e(Route,{path:"*",element:e(NotFound)})
      )
    );
  }
  ReactDOM.createRoot(document.getElementById("root")).render(e(App));
}());