#import "./styles.typ": *

#import "./sections/header.typ": header
#import "sections/about.typ": about
#import "sections/skills.typ": skills
#import "sections/experience.typ": experience
#import "sections/projects.typ": projects
#import "sections/achievements.typ": achievements
#import "sections/education.typ": education

// #let lang = "en"
#let lang = sys.inputs.at("lang", default: "es")

#let header-data = json("data/header.json")
#let data = json("data/" + lang + "/data.json")

#set page(
  paper: "us-letter",
  margin: (x: 1.5cm, y: 1.5cm),
)

#set text(
  font: "Arial",
  size: 10pt,
  lang: data.meta.lang,
)

#set par(justify: true, leading: 0.55em)

#header(header-data)
#about(data)
#skills(data)
#experience(data)
#projects(data)
#pagebreak()
#achievements(data)
#education(data)