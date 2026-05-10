// styles.typ

#let accent = rgb("#b3e73a")
#let muted = rgb("#555555")

#let section-title(title) = [
  #v(0.9em)

  #text(
    size: 13pt,
    weight: "bold",
  )[
    #title
  ]

  #line(
    length: 100%,
    stroke: 0.8pt + accent,
  )

  #v(0.25em)
]

#let entry-header(left, side: none) = grid(
  columns: (1fr, auto),
  column-gutter: 1em,

  left,

  if side != none {
    align(right)[
      #text(fill: muted)[#side]
    ]
  } else {
    []
  },
)

#let work(
  company,
  role,
  dates,
  location: none,
  tech-used: none,
) = [
  #entry-header(
    [
      #strong[#role] — #company

      #if tech-used != none {
        [
          #text(fill: muted)[#tech-used]
        ]
      }

      #if location != none {
        [
          #text(fill: muted)[#location]
        ]
      }
    ],

    side: dates,
  )
]

#let project(
  name,
  tech-used: none,
  url: none,
) = [
  #entry-header(
    [
      #strong[#name]

      #if tech-used != none {
        [
          #text(fill: muted)[#tech-used]
        ]
      }
    ],

    side: if url != none {
      link("https://" + url)[
        #text(fill: muted)[#url]
      ]
    } else {
      none
    },
  )
]

#let edu(
  degree,
  institution,
  dates,
  url: none
) = [
  #entry-header(
    [
      #strong[#degree] — #institution

      #if url != none {
        link("https://" + url)[
          #text(fill: muted)[#url]
        ]
      } else {
        none
      }
    ],

    side: dates,
  )
]

#let achievement(
  title,
  organization,
  date,
) = [
  #entry-header(
    [
      #strong[#title]

      #text(fill: muted)[#organization]
    ],

    side: date,
  )
]