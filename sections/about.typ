#import "../styles.typ": section-title

#let about(data) = [
  #section-title(data.about.title)

  #data.about.description
]