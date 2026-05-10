#import "../styles.typ": section-title

#let skills(data) = [
  #section-title(data.skills.title)

  #for skill in data.skills.items [
    #strong[#skill.category]: #skill.items.join(", ")
    #v(0.25em)
  ]
]