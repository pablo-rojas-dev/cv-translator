#import "../styles.typ": accent, muted

#let header(data) = [
  #block(fill: accent, width: 100%, height: 10pt)
  #v(0.8em)

  #grid(
    columns: (1fr, 2.4cm),
    column-gutter: 1.2cm,

    align(top)[
      #text(size: 22pt, weight: "bold")[#data.name]\
      #text(size: 11pt, fill: muted)[#data.role - #data.location]\
      #v(0.35em)

      #link("mailto:" + data.mail)[#data.mail]
      
      #text(size: 9.5pt)[
        #link("https://" + data.linkedin)[#data.linkedin] |
        #link("https://" + data.github)[#data.github] |
        #link("https://" + data.portfolio)[#data.portfolio]
      ]
    ],

    align(center)[
      #link("https://" + data.qr-url)[
        #image(data.qr-image, width: 2.5cm)
        #text(size: 10pt, weight: "semibold")[Linktree]
      ]
    ],
  )
]