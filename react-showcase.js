(function () {
  "use strict";

  const root = document.getElementById("react-showcase-root");
  if (!root || !window.React || !window.ReactDOM) return;

  const e = React.createElement;
  const useState = React.useState;
  const base = "https://eric2626.github.io/Web-programming-live-site/";
  const topics = [
    {
      id: "components",
      label: "Components",
      week: "Week 11",
      title: "Student Directory",
      description: "I made reusable student cards with React components and props.",
      skills: ["Components", "Props", "Lists"],
      url: base + "week11/task11/live/index.html"
    },
    {
      id: "state",
      label: "State",
      week: "Week 12",
      title: "Live Word Counter",
      description: "I used React state to update the page while the user types.",
      skills: ["useState", "Events", "Live updates"],
      url: base + "week12/word-counter.html"
    },
    {
      id: "forms",
      label: "Forms",
      week: "Week 13",
      title: "Student Profile Editor",
      description: "I built a controlled form with validation and a profile preview.",
      skills: ["useState", "Validation", "Forms"],
      url: base + "week13/student-profile-editor.html"
    }
  ];

  function ReactShowcase() {
    const [active, setActive] = useState("forms");
    const [note, setNote] = useState("I am learning React at Gachon University.");
    const project = topics.find(item => item.id === active) || topics[0];

    return e("div", {className: "react-showcase"},
      e("div", {className: "react-showcase-heading"},
        e("p", {className: "react-showcase-label"}, "React practice"),
        e("p", {className: "react-showcase-subtitle"},
          "Choose a topic. This page changes without reloading.")
      ),
      e("div", {className: "react-showcase-tabs", role: "group", "aria-label": "Choose a React topic"},
        topics.map(item => e("button", {
          key: item.id,
          type: "button",
          className: active === item.id ? "react-showcase-tab selected" : "react-showcase-tab",
          "aria-pressed": active === item.id,
          onClick: () => setActive(item.id)
        }, item.label))
      ),
      e("article", {className: "react-showcase-card", "aria-live": "polite"},
        e("span", {className: "react-showcase-week"}, project.week),
        e("h3", null, project.title),
        e("p", null, project.description),
        e("div", {className: "react-showcase-skills"},
          project.skills.map(skill => e("span", {key: skill}, skill))
        ),
        e("a", {
          href: project.url,
          target: "_blank",
          rel: "noopener noreferrer"
        }, "Try this project ↗")
      ),
      e("div", {className: "react-showcase-note"},
        e("div", {className: "react-showcase-note-head"},
          e("label", {htmlFor: "react-short-note"}, "My short note"),
          e("span", null, note.length + " / 100")
        ),
        e("input", {
          id: "react-short-note",
          type: "text",
          value: note,
          maxLength: 100,
          onChange: event => setNote(event.target.value),
          placeholder: "Write a short note..."
        }),
        e("p", {className: "react-showcase-note-preview", "aria-live": "polite"},
          note.trim() ? note : "Your note will appear here."
        ),
        e("p", {className: "react-showcase-help"},
          "The preview updates as you type using React state.")
      )
    );
  }

  ReactDOM.createRoot(root).render(e(ReactShowcase));
}());
