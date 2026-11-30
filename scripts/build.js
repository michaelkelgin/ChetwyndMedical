const fs = require("fs");
const path = require("path");
const { news, events, board, support } = require("../src/content");
function noticeOpen(item) {
  if (!item.until) return true;
  return new Date().toISOString().slice(0, 10) <= item.until;
}
const currentNews = news.filter(noticeOpen);
const bios = require("../src/data/bios");
const banners = require("../src/data/banners");
const { renderTown } = require("../src/town-pages");

const root = path.join(__dirname, "..");
const dist = path.join(root, "dist");
const SITE = "https://chetwyndmedical.ca";
const CONTACT_EMAIL = "Admin@chetwyndmedical.ca";
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const TAG_COLORS = {
  MSA: "#0f5f75",
  Executive: "#8a3b12",
  Holiday: "#4b5563",
  Education: "#5b21b6",
};

const nav = [
  {
    label: "About Us",
    href: "/about/",
    children: [
      ["Mission and Goals", "/about/mission-and-goals/"],
      ["Our Team", "/about/team/"],
      ["Healthcare Careers", "/about/healthcare-careers/"],
    ],
  },
  { label: "Careers", href: "/careers/" },
  { label: "Our People", href: "/our-people/" },
  { label: "Community", href: "/community/" },
  { label: "News", href: "/news/" },
  { label: "Calendar", href: "/calendar/" },
  { label: "Contact", href: "/contact/" },
  { label: "Members", href: "/members/" },
];

const footerLeft = [
  ["Home", "/"],
  ["About Us", "/about/"],
  ["Careers", "/careers/"],
  ["Our People", "/our-people/"],
  ["Community", "/community/"],
  ["Mission and Goals", "/about/mission-and-goals/"],
  ["Our Team", "/about/team/"],
  ["Healthcare Careers", "/about/healthcare-careers/"],
  ["Our People", "/our-people/"],
];
const footerRight = [
  ["News", "/news/"],
  ["Calendar", "/calendar/"],
  ["Contact", "/contact/"],
];

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, function (char) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
  });
}

function strip(html) {
  return String(html).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function teaser(html, limit) {
  const text = strip(html);
  if (text.length <= limit) return text;
  return text.slice(0, limit).replace(/\s+\S*$/, "") + "...";
}

function ordinal(day) {
  const teen = day % 100;
  if (teen >= 11 && teen <= 13) return day + "th";
  if (day % 10 === 1) return day + "st";
  if (day % 10 === 2) return day + "nd";
  if (day % 10 === 3) return day + "rd";
  return day + "th";
}

function parts(iso) {
  const bits = iso.split("-").map(Number);
  return { y: bits[0], m: bits[1], d: bits[2] };
}

function longDate(iso) {
  const { y, m, d } = parts(iso);
  return MONTHS[m - 1] + " " + ordinal(d) + " · " + y;
}

function shortDate(iso) {
  const { m, d } = parts(iso);
  return MONTHS[m - 1].slice(0, 3) + " " + d;
}

function current(href, path) {
  if (href === "/") return path === "/";
  return path === href || path.startsWith(href);
}

function renderNav(path) {
  const items = nav.map(function (item) {
    const section = current(item.href, path);
    const kids = (item.children || []).map(function (child) {
      const on = path === child[1];
      return `<li><a href="${child[1]}"${on ? ' aria-current="page"' : ""}>${esc(child[0])}</a></li>`;
    }).join("");
    const toggle = kids
      ? `<button class="submenu-toggle" type="button" aria-expanded="false" aria-label="Show ${esc(item.label)} pages">+</button>`
      : "";
    const submenu = kids ? `<ul class="submenu">${kids}</ul>` : "";
    const pageAttr = !item.children && path === item.href ? ' aria-current="page"' : "";
    const sectionClass = item.children && section ? " is-section" : "";
    return `<li class="nav-item${item.children ? " has-sub" : ""}">
      <div class="nav-row">
        <a class="nav-link${sectionClass}" href="${item.href}"${pageAttr}>${esc(item.label)}</a>
        ${toggle}
      </div>
      ${submenu}
    </li>`;
  }).join("");

  return `<nav id="site-nav" aria-label="Primary">
      <a class="drawer-sign-in" href="/login/">Member Sign In</a>
      <ul class="nav-list">${items}</ul>
    </nav>`;
}

function emailLink() {
  return `<a href="mailto:${CONTACT_EMAIL}">${esc(CONTACT_EMAIL)}</a>`;
}

function logoMarkup(priority) {
  const extra = priority ? ' fetchpriority="high"' : "";
  return `<picture>
      <source media="(max-width: 719px)" srcset="/assets/images/logo-360.webp" type="image/webp">
      <img src="/assets/images/logo-600.webp" width="600" height="316" alt="Chetwynd Medical Staff Association"${extra}>
    </picture>`;
}

function header(path) {
  return `<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="wrap header-bar">
    <a class="brand" href="/">
      ${logoMarkup(true)}
    </a>
    <div class="header-actions">
      <a class="sign-in-compact" href="/login/">Sign in</a>
      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-nav">
        <span class="bars" aria-hidden="true"></span>
        <span class="menu-label">Menu</span>
      </button>
    </div>
    <div class="header-right">
      <a class="member-tab" href="/login/">Member Sign In</a>
      ${renderNav(path)}
    </div>
  </div>
</header>
<div class="nav-overlay" aria-hidden="true"></div>`;
}

function footer() {
  function list(links) {
    return `<ul class="footer-list">${links.map(function (link) {
      return `<li><a href="${link[1]}">${esc(link[0])}</a></li>`;
    }).join("")}</ul>`;
  }
  return `<footer class="site-footer">
      <img class="footer-bg" src="/assets/images/banners/pine.jpg" alt="">
    <div class="wrap">
      <div class="footer-grid">
        <div>
          <a class="brand" href="/">
            ${logoMarkup(false)}
          </a>
          <p class="footer-email">${emailLink()}</p>
          <div class="footer-tools">
            <a href="/contact/">Contact us</a>
            <a href="/search/">Search site</a>
          </div>
        </div>
        <div>
          <h2 class="footer-label">Public pages</h2>
          <div class="footer-links">${list(footerLeft)}${list(footerRight)}</div>
        </div>
        <div>
          <h2 class="footer-label">Member pages</h2>
          <ul class="footer-list"><li><a href="/login/">Member sign in</a></li><li><a href="/members/">Members area</a></li></ul>
        </div>
      </div>
      <div class="legal">
        <div>
          <p>&copy; Chetwynd Medical Staff Association</p>
          <p>First public version of chetwyndmedical.ca. If we don't know a detail, we say so, or we mark it [TO CONFIRM].</p>
          <p><a href="/credits/">Image credits</a></p>
        </div>
        <p>We work on land that Northern Health describes as the traditional territory of the Treaty 8 Nations. Our own acknowledgement, written with local Nations, isn't ready yet.</p>
      </div>
    </div>
  </footer>`;
}

function heroCredit(key) {
  const photo = banners[key];
  if (!photo) return "";
  return `<p class="hero-credit">${esc(photo.alt)} Photo by <a href="${esc(photo.file)}">${esc(photo.author)}</a>, <a href="${esc(photo.license.href)}">${esc(photo.license.name)}</a>.</p>`;
}

function heroPicture(key) {
  const photo = banners[key];
  const alt = photo ? photo.alt : "";
  return `<picture>
      <source srcset="/assets/images/banners/${key}.webp" type="image/webp">
      <img src="/assets/images/banners/${key}.jpg" alt="${esc(alt)}">
    </picture>`;
}

function heroHome() {
  return `<section class="hero" aria-label="Introduction">
    <div class="hero-slides">${heroPicture("highway")}</div>
    <div class="hero-shade"></div>
    <div class="wrap hero-inner">
      <h1>We live in this valley, and we look after people at the hospital. If you are our patient, we want you to feel that we are trying. This site is us saying that, in plain words.</h1>
      ${heroCredit("highway")}
    </div>
  </section>`;
}

function heroPage(title, eyebrow, key) {
  const photoKey = key || "highway";
  return `<section class="hero hero-page">
    <div class="hero-slides">${heroPicture(photoKey)}</div>
    <div class="hero-shade"></div>
    <div class="wrap hero-inner">
      ${eyebrow ? `<p class="eyebrow">${esc(eyebrow)}</p>` : ""}
      <h1>${esc(title)}</h1>
      ${heroCredit(photoKey)}
    </div>
  </section>`;
}

function layout(opts) {
  const path = opts.path;
  const description = opts.description;
  const title = path === "/"
    ? "Chetwynd Medical Staff Association | Home"
    : opts.title + " | Chetwynd Medical Staff Association";
  const canonical = SITE + (path === "/" ? "/" : path);
  const image = SITE + "/assets/images/banners/highway.jpg";
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${canonical}">
  <link rel="icon" href="/assets/favicon.ico" sizes="any">
  <link rel="icon" href="/assets/favicon-32.png" type="image/png" sizes="32x32">
  <link rel="icon" href="/assets/favicon-16.png" type="image/png" sizes="16x16">
  <link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
  <meta name="theme-color" content="#005695">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${image}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:site_name" content="Chetwynd Medical Staff Association">
  <link rel="stylesheet" href="/assets/styles.css">
  <script type="application/ld+json">
  ${JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Chetwynd Medical Staff Association",
    url: SITE + "/",
    email: CONTACT_EMAIL,
    logo: SITE + "/assets/images/logo-hq.webp",
    areaServed: "Chetwynd, British Columbia, Canada",
  })}
  </script>
</head>
<body>
  ${header(path)}
  <hr class="rule">
  ${opts.hero}
  <hr class="rule">
  <main id="main">
    <div class="wrap">
      ${opts.lead || ""}
      <div class="layout${opts.solo ? " layout-solo" : ""}">
        <div class="main-col">${opts.main}</div>
        ${opts.sidebar ? `<aside class="sidebar${opts.sidebarFirst ? " sidebar-first" : ""}">${opts.sidebar}</aside>` : ""}
      </div>
      ${opts.after || ""}
    </div>
  </main>
  <hr class="rule">
  ${footer()}
  <script src="/assets/site.js"></script>
</body>
</html>`;
}

function newsCard(item) {
  const until = item.until ? ` data-until="${esc(item.until)}"` : "";
  return `<li data-news-item data-tags="${esc(item.tags.join(","))}"${until}>
    <a class="news-card" href="/news/${item.slug}/">
      <time class="news-date" datetime="${item.date}">${esc(longDate(item.date))}</time>
      <h3>${esc(item.title)}</h3>
      <p>${esc(teaser(item.html, 220))}</p>
      <span class="more">Read more +</span>
    </a>
  </li>`;
}

function eventRow(item) {
  const color = TAG_COLORS[item.tag] || "#005695";
  const heading = item.holiday
    ? esc(item.title)
    : `<a href="/calendar/${item.slug}/">${esc(item.title)}</a>`;
  return `<article class="event-row" id="event-${item.date}" data-date="${item.date}" data-tag="${esc(item.tag)}" style="--tag:${color}">
    <div class="event-date">
      <span class="event-month">${esc(MONTHS[parts(item.date).m - 1])}</span>
      <span class="event-day">${parts(item.date).d}</span>
    </div>
    <div class="event-main">
      <h3>${heading}</h3>
      <p class="event-time">${esc(item.time)}</p>
      <a class="event-tag" href="/calendar/?tag=${encodeURIComponent(item.tag)}">${esc(item.tag)}</a>
    </div>
  </article>`;
}

function aboutSidebar(path) {
  const links = [["About Us", "/about/"], ...nav[0].children];
  return `<div class="side-card">
      <h2>About us</h2>
      <ul class="side-links">${links.map(function (link) {
        const on = path === link[1] ? ' aria-current="page"' : "";
        return `<li><a href="${link[1]}"${on}>${esc(link[0])}</a></li>`;
      }).join("")}</ul>
    </div>
    ${contactCard()}`;
}

function newsSidebar(exceptSlug) {
  const items = currentNews.filter(function (item) { return item.slug !== exceptSlug; }).slice(0, 4);
  return `<div class="side-card">
      <h2>Recent news</h2>
      <ul class="side-links compact-news">${items.map(function (item) {
        const until = item.until ? ` data-until="${esc(item.until)}"` : "";
        return `<li${until}><a href="/news/${item.slug}/"><time datetime="${item.date}">${esc(shortDate(item.date))}</time>${esc(item.title)}</a></li>`;
      }).join("")}</ul>
    </div>
    ${contactCard()}`;
}

function contactCard() {
  return `<div class="side-card">
    <h2>Contact</h2>
    <p>Email ${emailLink()}</p>
    <p>Phone and mailing address aren't listed here yet.</p>
    <a class="btn" href="/contact/">Contact form</a>
  </div>`;
}

function careCallout() {
  return `<section class="care-band">
    <h2>Finding care in Chetwynd</h2>
    <p>If you need us tonight, don't wait on this website. Call 9-1-1 or come to the emergency department.</p>
    <p>Northern Health lists the Chetwynd Hospital and Health Centre at 5500 Hospital Road, Chetwynd, BC V0C 1J0, phone 250-788-2236, open 24 hours. We don't book appointments here, and this isn't the place for a patient's private details.</p>
    <p><a href="https://www.northernhealth.ca/find-a-facility/hospitals/chetwynd-hospital-and-health-centre">Northern Health facility page</a></p>
  </section>`;
}

function personCards(list) {
  return `<ul class="people">${list.map(function (person) {
    return `<li class="person">
      <div class="avatar" aria-hidden="true">${esc(person[2])}</div>
      <h3>[placeholder]</h3>
      <p class="role">${esc(person[1])}</p>
      <a class="more" href="/our-people/">More +</a>
    </li>`;
  }).join("")}</ul>`;
}

function madisonQuote() {
  return `<blockquote class="pullquote">
      <p>If men were angels, no government would be necessary. If angels were to govern men, neither external nor internal controls on government would be necessary. In framing a government which is to be administered by men over men, the great difficulty lies in this: you must first enable the government to control the governed; and in the next place oblige it to control itself.</p>
      <footer><a href="https://guides.loc.gov/federalist-papers/text-51-60">James Madison, Federalist No. 51, February 6, 1788</a></footer>
    </blockquote>
    <ul class="quote-points">
      <li>Government exists because people are flawed. Rules are how a community protects each person's rights.</li>
      <li>It has to stay limited, because the people in charge are not angels either.</li>
      <li>Elections are the main check, since the public can remove them. Separation of powers is the other check: each part of government has to restrain the rest.</li>
    </ul>`;
}

function rosterPhoto(base, width, height, alt) {
  return `<picture>
      <source srcset="/assets/images/people/${base}.webp" type="image/webp">
      <img src="/assets/images/people/${base}.jpg" width="${width}" height="${height}" alt="${esc(alt)}" loading="lazy" decoding="async">
    </picture>`;
}

function renderBios() {
  const nameOf = function (person) {
    return person.nameKey ? bios[person.nameKey] : person.name;
  };
  const cards = bios.profiles.map(function (person) {
    const name = nameOf(person);
    const text = esc(person.text).replace("FOR CHETWYND", "<strong>FOR CHETWYND</strong>");
    const sources = (person.sources || []).map(function (source) {
      return `<a href="${esc(source.href)}">${esc(source.label)}</a>`;
    }).join(" · ");
    const sourceLine = sources ? `<p class="roster-sources">${sources}</p>` : "";
    if (person.layout === "book") {
      return `<article class="roster-book" id="${esc(person.id)}">
        <figure class="roster-photo">${rosterPhoto(person.images[0].image, person.images[0].width, person.images[0].height, person.images[0].alt)}</figure>
        <div>
          <p class="roster-role">${esc(person.role)}</p>
          <h2>${esc(name)}</h2>
          <p class="roster-cred">${esc(person.cred)}</p>
          <p>${text}</p>
          ${sourceLine}
        </div>
        <figure class="roster-photo">${rosterPhoto(person.images[1].image, person.images[1].width, person.images[1].height, person.images[1].alt)}</figure>
      </article>`;
    }
    const alt = person.alt.replace("{name}", name);
    return `<article class="roster-card" id="${esc(person.id)}">
      <figure class="roster-photo">${rosterPhoto(person.image, person.width, person.height, alt)}</figure>
      <div>
        <p class="roster-role">${esc(person.role)}</p>
        <h2>${esc(name)}</h2>
        <p class="roster-cred">${esc(person.cred)}</p>
        <p>${text}</p>
        ${sourceLine}
      </div>
    </article>`;
  }).join("");
  const mentions = bios.mentions.map(function (person) {
    return `<article class="roster-mention">
      <p class="roster-role">${esc(person.role)}</p>
      <h3>${esc(person.name)}</h3>
      <p class="roster-cred">${esc(person.cred)}</p>
      <p>${esc(person.text)}</p>
      <p class="roster-from">${esc(person.from)}</p>
    </article>`;
  }).join("");
  return `<div class="roster">
    <p class="roster-intro">In our own words. The painted pictures are illustrations, not photos from a shift.</p>
    ${cards}
    <section class="roster-mentions" aria-labelledby="honourable-mentions">
      <h2 id="honourable-mentions">Honourable mentions</h2>
      ${mentions}
    </section>
  </div>`;
}

function monthGrid(year, month) {
  const firstDow = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const names = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  let cells = names.map(function (name) {
    return `<span class="dow" title="${name}">${name.slice(0, 1)}</span>`;
  }).join("");
  for (let i = 0; i < firstDow; i += 1) cells += `<span></span>`;
  for (let day = 1; day <= days; day += 1) {
    const iso = year + "-" + String(month).padStart(2, "0") + "-" + String(day).padStart(2, "0");
    const match = events.find(function (item) { return item.date === iso; });
    if (match) {
      const href = match.holiday ? `#event-${iso}` : `/calendar/${match.slug}/`;
      cells += `<a class="has" data-cal-day="${iso}" href="${href}">${day}</a>`;
    } else {
      cells += `<span>${day}</span>`;
    }
  }
  return `<div class="month"><h3>${MONTHS[month - 1]} ${year}</h3><div class="month-grid">${cells}</div></div>`;
}

function honeypot() {
  return `<p class="honeypot"><label>Leave this field empty <input name="bot-field" tabindex="-1" autocomplete="off"></label></p>`;
}

const pages = [];
const town = renderTown(esc);

function add(opts) {
  pages.push({
    path: opts.path,
    title: opts.title,
    description: opts.description,
    plain: opts.plain || opts.description,
    html: layout(opts),
  });
}

add({
  path: "/",
  title: "Home",
  description: "Public site for the Chetwynd Medical Staff Association in Chetwynd, British Columbia. News, a sample calendar, and a contact form. Care is through the Chetwynd Hospital and Health Centre.",
  plain: "Chetwynd Medical Staff Association home news calendar contact hospital",
  hero: heroHome(),
  lead: town.homeLead,
  main: `<h2 class="section-link"><a href="/news/">Recent News +</a></h2>
    <ul class="news-list">${currentNews.slice(0, 3).map(newsCard).join("")}</ul>
    <p class="see-more"><a class="more" href="/news/">See more news articles +</a></p>`,
  sidebar: `<h2 class="section-link"><a href="/calendar/">Upcoming Events +</a></h2>
    <div data-upcoming-list>${events.filter(function (item) { return item.date >= "2026-10-22"; }).slice(0, 6).map(eventRow).join("")}</div>
    <p class="see-more"><a class="more" href="/calendar/">See more upcoming events +</a></p>`,
  after: careCallout(),
});

add({
  path: "/about/",
  title: "About Us",
  description: "What the Chetwynd Medical Staff Association is for: mission, the people, the team, and healthcare careers.",
  eyebrow: "About Us",
  hero: heroPage("About Us", "", "townsite"),
  sidebar: aboutSidebar("/about/"),
  plain: "About the Chetwynd Medical Staff Association mission team healthcare careers",
  main: `<div class="card-grid two">
    <a class="info-card" href="/about/mission-and-goals/">
      <h2>Mission and Goals</h2>
      <p>A leaner health bureaucracy, and more say here in Chetwynd over how care is actually run.</p>
      <span class="more">More +</span>
    </a>
    <a class="info-card" href="/our-people/">
      <h2>Our People</h2>
      <p>The people who look after you here, in our own words.</p>
      <span class="more">More +</span>
    </a>
    <a class="info-card" href="/about/team/">
      <h2>Our Team</h2>
      <p>A short note on how we sit together. The faces are on Our People.</p>
      <span class="more">More +</span>
    </a>
    <a class="info-card" href="/about/healthcare-careers/">
      <h2>Healthcare Careers</h2>
      <p>Career information for doctors, nurses, and the other people who keep this hospital going.</p>
      <span class="more">More +</span>
    </a>
  </div>`,
});

add({
  path: "/about/mission-and-goals/",
  title: "Mission and Goals",
  description: "The Chetwynd Medical Staff Association pushes for a leaner B.C. health bureaucracy and more local say over care in Chetwynd.",
  eyebrow: "About Us",
  hero: heroPage("Mission and Goals", "About Us", "baldy"),
  sidebar: aboutSidebar("/about/mission-and-goals/"),
  plain: "Mission leaner bureaucracy local control Chetwynd hospital practical cost-effective governance Madison",
  main: `<div class="prose">
    <p>We use whatever influence we have to advocate for a leaner BC healthcare bureaucracy, and for more (or at least some) local control over how healthcare is run in our own hospitals and communities, rather than by central planners far away. We push for practical, cost-effective changes to BC healthcare, drawing on governance ideas that have worked for hundreds, even thousands, of years but seem to have been forgotten early in the 21st century.</p>
    <ol class="aims">
      <li>Push for a leaner B.C. health bureaucracy.</li>
      <li>Ask for more local say, or at least some, over how care is run in our own hospital and community.</li>
      <li>Argue for changes that are practical and cost-effective.</li>
      <li>Bring back ways of governing that have already worked for a very long time.</li>
      <li>Put forward views that might otherwise be missed, and meet health authority leaders often enough that the conversation is real.</li>
    </ol>
    <p>Our own written rules aren't on this page yet. When they are, we'll link them.</p>
    ${madisonQuote()}
  </div>`,
});

add({
  path: "/about/team/",
  title: "Our Team",
  description: "How the Chetwynd medical staff sit together. The people we can name are on Our People.",
  eyebrow: "About Us",
  hero: heroPage("Our Team", "About Us", "hall"),
  sidebar: aboutSidebar("/about/team/"),
  plain: "Our team Chetwynd hospital people named on Our People",
  main: `<div class="prose">
    <p>We're a small group at a small hospital. You may know us from the clinic, and also from the rink or the grocery line. We try to be worthy of that. The people we can name are on <a href="/our-people/">Our People</a>.</p>
    <p>A few seats aren't named here yet. We won't invent a person to fill a gap.</p>
    ${madisonQuote()}
  </div>`,
});

add({
  path: "/about/healthcare-careers/",
  title: "Healthcare Careers",
  description: "Career information for doctors, nurses, and other healthcare roles in Chetwynd. The association does not post the jobs.",
  eyebrow: "About Us",
  hero: heroPage("Healthcare Careers", "About Us", "powder"),
  sidebar: aboutSidebar("/about/healthcare-careers/"),
  plain: "Healthcare careers doctors nurses allied health training residency Northern Health Chetwynd",
  main: `<div class="prose">
    <p>This page gathers the public career information we could check, for doctors, nurses, and the other people who keep a small hospital going. Northern Health posts the jobs. We don't.</p>
    <p>If you are a patient, this is not how you book care. If you need us tonight, call 9-1-1 or come to the emergency department.</p>
    <ul>
      <li><a href="/careers/#physicians">Physicians</a>. The Chetwynd family-medicine posting, and the rural incentives behind it.</li>
      <li><a href="/careers/#nurses-and-others">Nurses, imaging, lab, allied health, and care aides</a>. Recruitment and retention offers, with the gaps marked.</li>
      <li><a href="/careers/#training">A path in for local people</a>. Paid health-care-assistant training, and the college routes in Dawson Creek and Fort St. John.</li>
      <li><a href="/careers/#residency">Family-medicine residency in this region</a>. Time in Chetwynd from Fort St. John, and a residency based here.</li>
    </ul>
    <p>The figures live on <a href="/careers/">Careers</a>, each one tied to the page we read. If a number was not on that page, it is marked there, not guessed here.</p>
  </div>`,
});

const newsTags = ["All", "News", "Onboarding", "Education"];
add({
  path: "/news/",
  title: "News",
  description: "Announcements for Chetwynd medical staff. Early posts are draft notes, and several details are still placeholders.",
  hero: heroPage("News", "", "entrance"),
  sidebar: newsSidebar(),
  plain: currentNews.map(function (item) { return item.title + " " + strip(item.html); }).join(" "),
  main: `<div class="chip-row" role="group" aria-label="Filter news">
      ${newsTags.map(function (tag, index) {
        const value = tag === "All" ? "all" : tag;
        return `<button class="chip${index === 0 ? " is-active" : ""}" type="button" data-news-filter="${esc(value)}">${esc(tag)}</button>`;
      }).join("")}
    </div>
    <ul class="news-list">${currentNews.map(newsCard).join("")}</ul>
    <p class="form-note">For more information, write to ${emailLink()} or use the <a href="/contact/">contact form</a>.</p>`,
});

currentNews.forEach(function (item) {
  const until = item.until ? ` data-until="${esc(item.until)}"` : "";
  add({
    path: "/news/" + item.slug + "/",
    title: item.title,
    description: teaser(item.html, 160),
    eyebrow: "News",
    hero: heroPage(item.title, "News", "entrance"),
    sidebar: newsSidebar(item.slug),
    plain: item.title + " " + strip(item.html),
    main: `<article class="prose"${until}>
      <p class="meta"><time datetime="${item.date}">${esc(longDate(item.date))}</time> · ${esc(item.tags.join(", "))}</p>
      ${item.html}
      <p><a class="more" href="/news/">All news</a></p>
    </article>`,
  });
});

const eventTags = ["All", "MSA", "Executive", "Education", "Holiday"];
add({
  path: "/calendar/",
  title: "Calendar",
  description: "Sample calendar for Chetwynd medical staff meetings. Dates marked placeholder are not confirmed notices.",
  hero: heroPage("Calendar", "", "falls"),
  sidebarFirst: true,
  plain: events.map(function (item) { return item.title + " " + item.date + " " + item.tag + " " + item.place; }).join(" "),
  sidebar: `<div class="side-card">
      <h2>Filter by date</h2>
      <div class="chip-row">
        <button class="chip is-active" type="button" data-range="all">All dates</button>
        <button class="chip" type="button" data-range="week">Next week</button>
        <button class="chip" type="button" data-range="month">Next month</button>
        <button class="chip" type="button" data-range="3">Next 3 months</button>
        <button class="chip" type="button" data-range="6">Next 6 months</button>
      </div>
    </div>
    <div class="side-card">
      <h2>Filter by tag</h2>
      <div class="chip-row">
        ${eventTags.map(function (tag, index) {
          const value = tag === "All" ? "all" : tag;
          return `<button class="chip${index === 0 ? " is-active" : ""}" type="button" data-tag-filter="${esc(value)}">${esc(tag)}</button>`;
        }).join("")}
      </div>
    </div>
    <div class="side-card">
      ${monthGrid(2026, 10)}${monthGrid(2026, 11)}${monthGrid(2026, 12)}${monthGrid(2027, 1)}
    </div>`,
  main: `<div class="prose"><p>We took the made-up meetings off this calendar. What's left are the statutory holidays, which are real. Local events we can actually point to live on <a href="/community/#local-calendar">About Our Community</a>.</p></div>
    <div data-event-list>${events.map(eventRow).join("")}</div>
    <p data-event-empty hidden>No sample events match those filters.</p>`,
});

events.filter(function (item) { return !item.holiday; }).forEach(function (item) {
  add({
    path: "/calendar/" + item.slug + "/",
    title: item.title,
    description: item.title + " on " + longDate(item.date) + ". " + item.time + " " + item.place,
    eyebrow: "Calendar",
    hero: heroPage(item.title, "Calendar", "falls"),
    plain: item.title + " " + item.date + " " + item.time + " " + item.place + " " + strip(item.html),
    sidebar: `<div class="side-card"><h2>Event</h2>
        <p><strong>${esc(longDate(item.date))}</strong><br>${esc(item.time)}<br>${esc(item.place)}</p>
        <p><a class="more" href="/calendar/">Back to calendar</a></p>
      </div>${contactCard()}`,
    main: `<article class="prose">
      <p class="meta">${esc(item.tag)} · <time datetime="${item.date}">${esc(longDate(item.date))}</time></p>
      ${item.html}
      <p>Questions can go through the <a href="/contact/">contact form</a>.</p>
    </article>`,
  });
});

add({
  path: "/contact/",
  title: "Contact",
  description: "Contact the Chetwynd Medical Staff Association at Admin@chetwyndmedical.ca. Phone and mailing address are still placeholders. Hospital details are Northern Health's published numbers.",
  hero: heroPage("Contact", "", "pine"),
  sidebar: `<div class="side-card">
      <h2>Association</h2>
      <p>Email: ${emailLink()}</p>
      <p>Phone: not listed here yet</p>
      <p>Mailing address: not listed here yet</p>
    </div>
    <div class="side-card">
      <h2>Health centre</h2>
      <p>Chetwynd Hospital and Health Centre<br>5500 Hospital Road<br>Chetwynd, BC V0C 1J0</p>
      <p>Hospital phone published by Northern Health: 250-788-2236</p>
      <p>Emergency department: 24 hours</p>
      <p><a href="https://www.northernhealth.ca/find-a-facility/hospitals/chetwynd-hospital-and-health-centre">Facility page</a></p>
    </div>`,
  plain: "Contact Admin@chetwyndmedical.ca form phone mailing address placeholder Chetwynd Hospital and Health Centre 5500 Hospital Road 250-788-2236",
  main: `<div class="prose">
      <p>Write to ${emailLink()}, or use the form. A star means we need that field. Please don't include a patient's private health details. We don't have a public phone or mailing address on this site yet.</p>
    </div>
    <form class="stack-form" name="contact" method="POST" action="/thank-you/" data-netlify="true" netlify-honeypot="bot-field">
      <input type="hidden" name="form-name" value="contact">
      ${honeypot()}
      <label for="contact-name">Name <span class="req">*</span></label>
      <input id="contact-name" name="name" required autocomplete="name">
      <label for="contact-email">Email <span class="req">*</span></label>
      <input id="contact-email" name="email" type="email" required autocomplete="email">
      <label for="contact-phone">Phone</label>
      <input id="contact-phone" name="phone" type="tel" autocomplete="tel">
      <label for="contact-topic">Topic</label>
      <select id="contact-topic" name="topic">
        <option>General question</option>
        <option>Membership</option>
        <option>Calendar</option>
        <option>Partnerships</option>
        <option>Something else</option>
      </select>
      <label for="contact-message">Message <span class="req">*</span></label>
      <textarea id="contact-message" name="message" required></textarea>
      <p class="form-note">Messages are collected with Netlify Forms for the site owner. Do not include information about a patient's health.</p>
      <button class="btn" type="submit">Send message</button>
    </form>
    ${careCallout()}`,
});

add({
  path: "/login/",
  title: "Member Sign In",
  description: "Passwordless sign-in for allow-listed Chetwynd Medical Staff Association members.",
  hero: heroPage("Member Sign In", "", "dam"),
  solo: true,
  plain: "Member sign in magic link email allow list",
  main: `<div class="narrow">
    <p>Members sign in with a one-time link sent to an allow-listed email address. There is no password. The link expires in 15 minutes and works once.</p>
    <form class="stack-form" id="login-form" method="POST" action="/api/auth/request">
      <label for="login-email">Email address</label>
      <input id="login-email" name="email" type="email" autocomplete="email" required>
      <p><button class="btn" type="submit">Email me a sign-in link</button></p>
      <p class="form-note">If this server has no email provider configured, the next screen shows the link instead of sending it. Do not upload or type patient information here.</p>
    </form>
  </div>`,
});

add({
  path: "/search/",
  title: "Search",
  description: "Search public pages on the Chetwynd Medical Staff Association website.",
  hero: heroPage("Search", "", "townsite"),
  solo: true,
  plain: "Search public pages of this website",
  main: `<form id="site-search" class="stack-form" role="search" action="/search/" method="get">
      <label for="q">Search this site</label>
      <input id="q" name="q" type="search" placeholder="Try calendar, Northern Health, or placeholder">
      <p><button class="btn" type="submit">Search</button></p>
    </form>
    <div id="search-results"><p>Enter a word to search the public pages.</p></div>
    <noscript><p>Search on this page uses JavaScript. You can also use the links in the footer.</p></noscript>`,
});

add({
  path: "/credits/",
  title: "Image credits",
  description: "Photograph credits for chetwyndmedical.ca. Local pictures are openly licensed. Role illustrations were supplied for the association.",
  hero: heroPage("Image credits", "", "baldy"),
  solo: true,
  plain: "Unsplash image credits Lato font SIL Open Font License",
  main: `<div class="prose">
      <p>The crest in the header and footer is the Chetwynd Medical Staff Association logo. Page-top photographs are of Chetwynd and the Peace country. They were resized for this site. The licence on each one is unchanged.</p>
      <h2>Page-top photographs</h2>
      <ul>${Object.keys(banners).map(function (key) {
        const photo = banners[key];
        return `<li>${esc(photo.alt)} <a href="${esc(photo.file)}">${esc(photo.author)}</a>, <a href="${esc(photo.license.href)}">${esc(photo.license.name)}</a>.</li>`;
      }).join("")}</ul>
      <h2>Community page photographs</h2>
      <p>These are the same kind of openly licensed pictures, shown in the body of the community page. They are not staff portraits.</p>
      <ul>${town.creditItems}</ul>
      <p>The pictures on Our People were supplied by us. Where the alt text says illustration, it is artwork, not a photo from a shift.</p>
      <p>The text is set in Lato, licensed under the SIL Open Font License. A copy of that license is stored with the font files in this project.</p>
    </div>`,
});

add({
  path: "/thank-you/",
  title: "Thank you",
  description: "Your message was sent to the Chetwynd Medical Staff Association site form.",
  hero: heroPage("Thank you", "", "highway"),
  solo: true,
  plain: "Thank you form submitted",
  main: `<div class="prose">
    <p>Your message is in the inbox for this website. If you left an address, someone will write back once we're watching that inbox. Don't count on a timeline yet.</p>
    <p>If you need medical care, this form is the wrong place. Use the Chetwynd Hospital and Health Centre or call 9-1-1.</p>
    <p><a class="btn" href="/">Back to the home page</a></p>
  </div>`,
});

town.pages.forEach(function (page) {
  if (page.path === "/our-people/") {
    page.main = page.main.replace("<!--BIOS-->", `<section class="town-section" aria-labelledby="the-people"><h2 id="the-people">The people</h2>${renderBios()}</section>`);
    page.plain += " " + bios.profiles.map(function (person) {
      return (person.name || bios[person.nameKey] || "") + " " + person.text;
    }).join(" ") + " " + bios.mentions.map(function (person) {
      return person.name + " " + person.text;
    }).join(" ");
    page.description = "The Chetwynd medical staff you can meet here, in our own words, with films and songs they chose to share.";
  }
  add(page);
});

const notFound = layout({
  path: "/404.html",
  title: "Page not found",
  description: "That page is not on the Chetwynd Medical Staff Association site.",
  hero: heroPage("Page not found", "", "entrance"),
  solo: true,
  main: `<div class="prose"><p>That address is not on this site. Try the <a href="/">home page</a> or <a href="/search/">search</a>.</p></div>`,
});

function writePage(urlPath, html) {
  const relative = urlPath === "/" ? "index.html" : urlPath.replace(/^\//, "").replace(/\/$/, "") + "/index.html";
  const file = path.join(dist, relative);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}

function copyDir(from, to) {
  fs.mkdirSync(to, { recursive: true });
  fs.readdirSync(from, { withFileTypes: true }).forEach(function (entry) {
    const src = path.join(from, entry.name);
    const dest = path.join(to, entry.name);
    if (entry.isDirectory()) copyDir(src, dest);
    else fs.copyFileSync(src, dest);
  });
}

function normalizeLink(href) {
  if (!href.startsWith("/")) return null;
  let value = href.split("#")[0].split("?")[0];
  if (value.startsWith("/assets/") || value === "/search-index.json" || value === "/sitemap.xml") return null;
  if (value === "") value = "/";
  if (value !== "/" && !value.endsWith("/")) value += "/";
  return value;
}

function loadPublicPages() {
  const dir = path.join(root, "content", "public");
  if (!fs.existsSync(dir)) return;
  for (const name of fs.readdirSync(dir)) {
    if (!name.endsWith(".md") || name.toLowerCase() === "readme.md") continue;
    const raw = fs.readFileSync(path.join(dir, name), "utf8");
    const slug = name.replace(/\.md$/, "");
    const title = (raw.match(/^#\s+(.+)$/m) || [, slug])[1];
    add({
      path: `/pages/${slug}/`,
      title,
      description: title,
      eyebrow: "Pages",
      hero: heroPage(title, "Pages", "townsite"),
      solo: true,
      plain: raw,
      main: `<article class="prose"><pre>${raw.replace(/[&<>]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[char]))}</pre></article>`,
    });
  }
}

function check() {
  const errors = [];
  const known = new Set(pages.map(function (page) { return page.path; }));
  known.add("/");
  // Place names such as Prince George are allowed. These patterns block a cloned medical-staff site.
  const banned = [/prince george medical staff/i, /pgmedstaff/i, /feuhnbc/i, /uhnbc/i, /lheidli/i, /oneaftereight/i, /richard the brave/i];
  const email = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
  pages.forEach(function (page) {
    banned.forEach(function (pattern) {
      if (pattern.test(page.html)) errors.push(page.path + " matched " + pattern);
    });
    const found = page.html.match(email) || [];
    found.forEach(function (addr) {
      if (addr.toLowerCase() !== CONTACT_EMAIL.toLowerCase()) {
        errors.push(page.path + " has unexpected email " + addr);
      }
    });
    const phones = page.html.match(/\d{3}-\d{3}-\d{4}/g) || [];
    phones.forEach(function (phone) {
      if (phone !== "250-788-2236") errors.push(page.path + " has unexpected phone " + phone);
    });
    const hrefs = page.html.match(/href="([^"]+)"/g) || [];
    hrefs.forEach(function (raw) {
      const href = raw.slice(6, -1);
      const local = normalizeLink(href);
      if (local && (local.startsWith("/members") || local.startsWith("/api"))) return;
      if (local && !known.has(local)) errors.push(page.path + " links to missing " + href);
    });
  });
  if (errors.length) {
    console.error(errors.join("\n"));
    process.exit(1);
  }
}

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });
copyDir(path.join(root, "src/assets"), path.join(dist, "assets"));
copyDir(path.join(root, "src/fonts"), path.join(dist, "assets/fonts"));
copyDir(path.join(root, "src/images"), path.join(dist, "assets/images"));
fs.copyFileSync(path.join(root, "src/styles.css"), path.join(dist, "assets/styles.css"));
fs.copyFileSync(path.join(root, "src/members.css"), path.join(dist, "assets/members.css"));
fs.copyFileSync(path.join(root, "src/site.js"), path.join(dist, "assets/site.js"));

loadPublicPages();
check();
pages.forEach(function (page) { writePage(page.path, page.html); });
fs.writeFileSync(path.join(dist, "404.html"), notFound);

const index = pages
  .filter(function (page) { return page.path !== "/thank-you/" && page.path !== "/search/"; })
  .map(function (page) {
    return { title: page.title, url: page.path, summary: page.description, text: page.plain };
  });
fs.writeFileSync(path.join(dist, "search-index.json"), JSON.stringify(index, null, 2));

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${
  pages.map(function (page) {
    return `  <url><loc>${SITE}${page.path}</loc></url>`;
  }).join("\n")
}\n</urlset>\n`;
fs.writeFileSync(path.join(dist, "sitemap.xml"), sitemap);
fs.writeFileSync(path.join(dist, "robots.txt"), "User-agent: *\nAllow: /\nSitemap: " + SITE + "/sitemap.xml\n");

console.log("Built " + pages.length + " pages into dist/");
pages.forEach(function (page) { console.log("  " + page.path); });
