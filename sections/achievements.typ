#import "../styles.typ": section-title, achievement

#let achievements(data) = [
  #section-title(data.achievements.title)

  #for item in data.achievements.items [
    #achievement(
      item.title,
      item.organization,
      item.date,
    )

    #v(0.4em)
  ]
]