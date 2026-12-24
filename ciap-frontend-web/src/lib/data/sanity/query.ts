/** Todo el contenido publicado en una sola consulta: así cada compilación usa una misma foto del CMS. */
const photo = `{ "url": asset->url, "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height, alt }`;
const person = `{ firstNames, lastNames, faculty, career, otherCareer, role, linkedin, github, "photo": photo { "url": asset->url, crop, hotspot } }`;

export const contentQuery = `{
  "events": *[_type == "event"] | order(_createdAt asc) {
    "createdAt": _createdAt, title, category, audience, startsAt, endsAt, place, summary, registrationUrl,
    "image": image ${photo}, "photos": photos[] ${photo}
  },
  "projects": *[_type == "project"] | order(_createdAt asc) {
    title, areas, status, date, summary, about, team, technologies, repoUrl, demoUrl, "images": images[] ${photo}
  },
  "people": *[_type == "person"] ${person},
  "boards": *[_type == "board"] | order(period desc) {
    period, "members": members[] { role, "person": person-> ${person} }
  },
  "partners": *[_type == "partner"] | order(_createdAt asc) { name, href, "logo": logo ${photo} },
  "recruitment": *[_id == "recruitment"][0] { period, opensAt, closesAt, formUrl },
  "metrics": *[_id == "metrics"][0] { followers, members, events },
  "texts": *[_id == "texts"][0] {
    home, about { ..., history[] { period, title, description } },
    join { ..., requirements[] { title, text }, benefits[] { title, text } },
    contact { ..., ways[] { title, text } },
    projects, events, past, gallery, board, members, footer
  }
}`;
