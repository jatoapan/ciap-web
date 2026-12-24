/** Todo el contenido publicado en una sola consulta: así cada compilación usa una misma foto del CMS. */
const photo = `{ "url": asset->url, "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height, alt }`;
const person = `{ name, career, group, linkedin, github, "photo": photo { "url": asset->url, crop, hotspot } }`;

export const contentQuery = `{
  "events": *[_type == "event"] | order(_createdAt asc) {
    _id, title, type, mode, startsAt, endsAt, place, summary, registrationUrl, "image": image ${photo}
  },
  "albums": *[_type == "album"] | order(_createdAt asc) {
    title, category, year, "event": event._ref, "photos": photos[] ${photo}
  },
  "projects": *[_type == "project"] | order(_createdAt asc) {
    title, area, summary, problem, solution, authors, alsoIn, technologies, repoUrl, demoUrl, "image": image ${photo}
  },
  "people": *[_type == "person"] | order(name asc) ${person},
  "boards": *[_type == "board"] | order(period desc) {
    period, "members": members[] { role, "person": person-> ${person} }
  },
  "partners": *[_type == "partner"] | order(_createdAt asc) { name, "logo": logo ${photo} },
  "recruitment": *[_id == "recruitment"][0] { period, opensAt, closesAt, formUrl },
  "home": *[_id == "home"][0] { followers, people, activities, "photos": photos[] ${photo} },
  "about": *[_id == "about"][0] { mission, vision, "history": history[] { period, title, description } }
}`;
