#import "../styles.typ": section-title, edu

#let education(data) = [
  #section-title(data.education.title)

  #for item in data.education.items [
    #edu(
      item.degree,
      item.organization,
      item.dates,
      url: if "url" in item { item.url } else { none },
    )

    #v(0.4em)
  ]
]