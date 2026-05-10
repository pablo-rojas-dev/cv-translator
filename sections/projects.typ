#import "../styles.typ": section-title, project

#let projects(data) = [
  #section-title(data.projects.title)

  #for item in data.projects.items [
    #project(
      item.name,
      tech-used: item.tech-used,
      url: item.url
    )

    #item.description

    #v(0.6em)
  ]
]