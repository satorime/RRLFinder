import { Paper } from "@/types";

function getLastName(name: string): string {
  const parts = name.trim().split(/\s+/);
  return parts[parts.length - 1];
}

function getFirstInitial(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length > 1) {
    return parts[0].charAt(0).toUpperCase() + ".";
  }
  return "";
}

function formatAuthorsAPA(authors: { name: string }[]): string {
  if (!authors || authors.length === 0) return "Unknown Author";

  if (authors.length === 1) {
    const a = authors[0];
    const last = getLastName(a.name);
    const initial = getFirstInitial(a.name);
    return initial ? `${last}, ${initial}` : last;
  }

  if (authors.length <= 6) {
    return authors
      .map((a) => {
        const last = getLastName(a.name);
        const initial = getFirstInitial(a.name);
        return initial ? `${last}, ${initial}` : last;
      })
      .join(", & ");
  }

  const firstSix = authors.slice(0, 6).map((a) => {
    const last = getLastName(a.name);
    const initial = getFirstInitial(a.name);
    return initial ? `${last}, ${initial}` : last;
  });
  return firstSix.join(", ") + ", ... " + getLastName(authors[authors.length - 1].name);
}

function formatAuthorsIEEE(authors: { name: string }[], index: number): string {
  if (!authors || authors.length === 0) return "Unknown Author";

  const formatted = authors.map((a) => {
    const initial = getFirstInitial(a.name);
    const last = getLastName(a.name);
    return initial ? `${initial} ${last}` : last;
  });

  if (formatted.length === 1) return formatted[0];
  if (formatted.length === 2) return formatted.join(" and ");
  return formatted.slice(0, -1).join(", ") + ", and " + formatted[formatted.length - 1];
}

function formatAuthorsMLA(authors: { name: string }[]): string {
  if (!authors || authors.length === 0) return "Unknown Author";

  if (authors.length === 1) {
    const a = authors[0];
    const parts = a.name.trim().split(/\s+/);
    if (parts.length > 1) {
      const last = parts[parts.length - 1];
      const first = parts.slice(0, -1).join(" ");
      return `${last}, ${first}`;
    }
    return a.name;
  }

  const first = authors[0];
  const firstParts = first.name.trim().split(/\s+/);
  let firstFormatted = first.name;
  if (firstParts.length > 1) {
    const last = firstParts[firstParts.length - 1];
    const fn = firstParts.slice(0, -1).join(" ");
    firstFormatted = `${last}, ${fn}`;
  }

  if (authors.length === 2) {
    return `${firstFormatted}, and ${authors[1].name}`;
  }

  return `${firstFormatted}, et al.`;
}

function formatAuthorsBibTeX(authors: { name: string }[]): string {
  if (!authors || authors.length === 0) return "Unknown Author";
  return authors.map((a) => a.name).join(" and ");
}

function slugify(title: string, year: number | null, author: string): string {
  const authorSlug = author.toLowerCase().replace(/[^a-z]/g, "").slice(0, 10);
  const titleSlug = title.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 15);
  const yearSlug = year ? year.toString() : "nd";
  return `${authorSlug}${yearSlug}${titleSlug}`;
}

export function generateAPA(paper: Paper): string {
  const authors = formatAuthorsAPA(paper.authors);
  const year = paper.year ? `(${paper.year})` : "(n.d.)";
  const title = paper.title;
  const url = paper.url ? ` Retrieved from ${paper.url}` : "";
  return `${authors} ${year}. ${title}.${url}`;
}

export function generateIEEE(paper: Paper, index: number = 1): string {
  const authors = formatAuthorsIEEE(paper.authors, index);
  const year = paper.year ? paper.year.toString() : "n.d.";
  const title = paper.title;
  const url = paper.url ? ` [Online]. Available: ${paper.url}` : "";
  return `[${index}] ${authors}, "${title}," ${year}.${url}`;
}

export function generateMLA(paper: Paper): string {
  const authors = formatAuthorsMLA(paper.authors);
  const title = `"${paper.title}."`;
  const year = paper.year ? paper.year.toString() : "n.d.";
  const url = paper.url ? ` ${paper.url}.` : "";
  return `${authors}. ${title} ${year},${url}`;
}

export function generateBibTeX(paper: Paper): string {
  const firstAuthorLastName =
    paper.authors.length > 0 ? getLastName(paper.authors[0].name) : "unknown";
  const key = slugify(paper.title, paper.year, firstAuthorLastName);
  const authors = formatAuthorsBibTeX(paper.authors);
  const year = paper.year ? paper.year.toString() : "";
  const url = paper.url || "";

  return `@article{${key},
  author = {${authors}},
  title = {${paper.title}},
  year = {${year}},
  url = {${url}}
}`;
}
