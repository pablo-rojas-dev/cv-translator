#import "../styles.typ": section-title, work

#let experience(data) = [
  #section-title(data.experience.title)

  #for item in data.experience.items [
    #work(
      item.organization,
      item.role,
      item.dates,
    )

    #item.description

    #v(0.6em)
  ]
]



