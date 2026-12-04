/** Public pages: careers, our people, community, and the home announcements. */

const announcements = require("./data/announcements");
const peopleVideos = require("./data/people-videos");
const communityEvents = require("./data/community-events");

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const YT_ID = /^[A-Za-z0-9_-]{11}$/;
const CHECKED = "November 29, 2026";

function longDate(iso) {
  const bits = String(iso).split("-").map(Number);
  const day = bits[2];
  const teen = day % 100;
  let suffix = "th";
  if (!(teen >= 11 && teen <= 13)) {
    if (day % 10 === 1) suffix = "st";
    else if (day % 10 === 2) suffix = "nd";
    else if (day % 10 === 3) suffix = "rd";
  }
  return MONTHS[bits[1] - 1] + " " + day + suffix + ", " + bits[0];
}

function skySvg() {
  return `<svg class="town-sky" viewBox="0 0 1200 220" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <path fill="#143c2e" d="M0 150 L140 70 L250 130 L390 36 L520 120 L680 28 L820 110 L980 48 L1200 120 L1200 220 L0 220 Z"/>
    <path fill="#0d3348" d="M0 170 L160 100 L300 150 L460 78 L640 150 L800 90 L960 150 L1200 100 L1200 220 L0 220 Z"/>
    <path fill="#3d2415" d="M0 190 L120 150 L220 176 L340 140 L480 184 L640 148 L780 186 L940 150 L1080 180 L1200 156 L1200 220 L0 220 Z"/>
    <g fill="#c9842a">
      <path d="M40 196 h18 l6 10 h-30 z"/>
      <path d="M70 196 h18 l6 10 h-30 z"/>
      <path d="M100 196 h18 l6 10 h-30 z"/>
    </g>
  </svg>`;
}

function renderTown(esc) {
  function marks(text) {
    return esc(text)
      .replaceAll("[TO CONFIRM]", '<span class="town-mark">[TO CONFIRM]</span>')
      .replaceAll("[DRAFT - President to confirm]", '<span class="town-mark">[DRAFT - President to confirm]</span>');
  }

  function paragraphs(list) {
    return list.map(function (text) {
      return "<p>" + marks(text) + "</p>";
    }).join("");
  }

  function sourceList(items) {
    return `<ul class="town-sources">${items.map(function (item) {
      return `<li><a href="${esc(item.href)}">${esc(item.label)}</a></li>`;
    }).join("")}</ul>`;
  }

  function cta(href, label) {
    return `<a class="btn town-cta" href="${esc(href)}">${esc(label)}</a>`;
  }

  function heroTown(title, kicker) {
    return `<section class="hero hero-town">
      <div class="town-hero-art" aria-hidden="true">${skySvg()}</div>
      <div class="wrap hero-inner">
        <p class="eyebrow">Chetwynd</p>
        <h1>${esc(title)}</h1>
        <p class="hero-kicker">${esc(kicker)}</p>
      </div>
    </section>`;
  }

  function creditLine(item) {
    const title = esc(item.title);
    const performer = item.performer ? esc(item.performer) : "";
    if (!performer) return title;
    return title + ", " + performer;
  }

  function videoSlot(item, featured) {
    const title = esc(item.title);
    const credit = item.performer ? `<p class="town-card-kind">${creditLine(item)}</p>` : "";
    const id = YT_ID.test(item.youtubeId || "") ? item.youtubeId : "";
    const audio = item.audio && String(item.audio).startsWith("/assets/") ? esc(item.audio) : "";
    if (audio && item.kind === "audio") {
      const heading = featured ? "h2" : "h3";
      return `<article class="${featured ? "town-feature" : "town-card is-audio"}">
        <${heading}>${title}</${heading}>
        ${credit}
        <audio controls preload="none" src="${audio}">
          <a href="${audio}">Listen to ${title}</a>
        </audio>
        <p>${marks(item.caption)}</p>
      </article>`;
    }
    if (!id) return "";
    const src = "https://www.youtube-nocookie.com/embed/" + id;
    const playWord = item.kind === "audio" ? "Play audio" : "Play video";
    const heading = featured ? "h2" : "h3";
    const frame = item.frame === "portrait" ? " is-portrait" : item.frame === "square" ? " is-square" : "";
    return `<article class="${featured ? "town-feature" : "town-piece"}">
      <${heading}>${title}</${heading}>
      ${credit}
      <div class="yt-slot${frame}">
        <button type="button" class="yt-play" data-yt-src="${esc(src)}" data-yt-title="${title}">
          <span class="yt-play-face" aria-hidden="true">
            <svg viewBox="0 0 80 80" width="80" height="80"><circle cx="40" cy="40" r="38" fill="#3d2415"/><path d="M34 26 L58 40 L34 54 Z" fill="#fff"/></svg>
          </span>
          <span class="yt-play-label">${playWord}: ${title}</span>
        </button>
        <noscript>
          <iframe class="yt-frame" src="${src}" title="${title}" loading="lazy" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin"></iframe>
        </noscript>
      </div>
      <p>${marks(item.caption)}</p>
    </article>`;
  }

  const featured = peopleVideos.videos.find(function (item) { return item.featured; });
  const rest = peopleVideos.videos.filter(function (item) { return !item.featured; });

  const homeLead = `<section class="town-board" aria-labelledby="announcements-title">
    <div class="town-board-head">
      <h2 id="announcements-title">Announcements</h2>
      <p>Last reviewed ${esc(longDate(announcements.lastUpdated))}. Follow the source links for the latest details.</p>
    </div>
    <div class="town-notes">
      ${announcements.items.slice().sort(function (a, b) { return b.date.localeCompare(a.date); }).map(function (item) {
        return `<article class="town-note">
          <p class="news-date"><time datetime="${esc(item.date)}">${esc(longDate(item.date))}</time></p>
          <h3>${esc(item.title)}</h3>
          <p>${esc(item.paragraphs[0])}</p>
          <details class="announcement-details">
            <summary>Read full update &amp; sources</summary>
            ${paragraphs(item.paragraphs.slice(1))}
            <h4>Sources</h4>
            ${sourceList(item.sources)}
          </details>
        </article>`;
      }).join("")}
    </div>
  </section>`;

  const careersMain = `<div class="town">
    <div class="career-intro">
      <p class="cmsa-kicker">Work where your contribution matters</p>
      <h2>Practise broadly. Live fully.</h2>
      <p class="town-lead">Chetwynd brings together rural family practice, emergency care and a close-knit community. Explore opportunities for physicians, nurses, allied health professionals and learners, and get to know the people you could work alongside.</p>
      <nav class="career-jump" aria-label="Explore career pathways"><a href="#physicians">Physicians</a><a href="#nurses-and-others">Nursing &amp; allied health</a><a href="#training">Paid training</a><a href="#residency">Residency</a></nav>
    </div>
    <section class="career-highlights" aria-labelledby="career-highlights-title">
      <div class="cmsa-section-head"><p class="cmsa-kicker">Physician recruitment</p><h2 id="career-highlights-title">Incentives worth exploring</h2></div>
      <div class="career-stat-grid">
        <article class="career-stat"><strong>$20,000</strong><h3>Recruitment incentive</h3><p>One-time payment for eligible physicians; pro-rated for part-time work.</p></article>
        <article class="career-stat"><strong>$9–15k</strong><h3>Relocation support</h3><p>Depends on origin and eligibility; a two-year service commitment applies.</p></article>
        <article class="career-stat"><strong>$400k+</strong><h3>Advertised gross income</h3><p>Estimate in the Chetwynd physician posting recorded on ${CHECKED}.</p></article>
        <article class="career-stat"><strong>25.06%</strong><h3>Rural retention premium</h3><p>Plus a listed annual flat fee of $38,836 in the same dated posting.</p></article>
      </div>
      <p class="career-terms">All amounts are Canadian dollars. The job-specific figures are from the association's ${CHECKED} source record, not a guarantee of current terms or take-home income. Benefits depend on eligibility and contract arrangements and should not simply be added together. Confirm the latest offer with Northern Health.</p>
      <p class="career-source-links"><a href="https://physicians.northernhealth.ca/living-working-here/rural-programs-incentives">Northern Health incentive details</a> · <a href="https://physicianjobs.northernhealth.ca/ViewJobPosting/192">Chetwynd physician posting</a></p>
      <div class="career-contact"><div><h3>Considering a move to Chetwynd?</h3><p>Contact the association to learn about local practice and life in the community, or use Northern Health's official recruitment channels to apply.</p></div><a class="cmsa-action cmsa-action-dark" href="/contact/">Contact the MSA <span aria-hidden="true">→</span></a></div>
    </section>
    <div class="town-cta-row">
      ${cta("https://physicianjobs.northernhealth.ca/ViewJobPosting/192", "Chetwynd family-medicine posting")}
      ${cta("https://physicianjobs.northernhealth.ca/", "All Northern Health physician jobs")}
      ${cta("https://expectmore.northernhealth.ca/", "Northern Health careers")}
      ${cta("https://www.healthmatchbc.org/", "Health Match BC")}
    </div>

    <section class="town-section" id="physicians">
      <h2>Physicians</h2>
      <div class="career-practice-grid">
        <article><h3>Full-scope medicine</h3><p>Explore family medicine and emergency coverage in a rural setting.</p></article>
        <article><h3>Professional development</h3><p>Learn about rural education, continuing medical education and residency pathways.</p></article>
        <article><h3>Life in the North</h3><p>Explore housing, recreation and community events before making a move.</p><a href="/community/">Explore Chetwynd →</a></article>
      </div>
      <p>Northern Health's physician page lists a one-time recruitment incentive of $15,000 in Prince George and $20,000 in its other communities, pro-rated when the work is less than full time. Chetwynd is in the $20,000 group on that page.</p>
      <p>The same page lists a relocation stipend for physicians who agree to two years in a named rural community: $9,000 for a move inside B.C., $12,000 from elsewhere in Canada, and $15,000 from outside Canada. It is not available to someone moving from a B.C. community that already has a recruitment and retention agreement.</p>
      <div class="town-offer">
        <h3>The Chetwynd family-medicine posting, as it read on ${CHECKED}</h3>
        <p>The live posting asks for a family physician for primary care and emergency coverage. It says pay is an alternative payment plan, with estimated gross income of $400,000 or more. That estimate is the posting's, not a promise from this association.</p>
        <ul class="town-facts">
          <li>Recruitment incentive: $20,000</li>
          <li>Relocation: $9,000 to $15,000, with the same three distance bands as above</li>
          <li>Rural retention premium: 25.06 percent, added to billings and contracts</li>
          <li>Rural retention flat fee: $38,836 a year</li>
          <li>Rural Education Action Plan and rural continuing medical education: listed as available</li>
        </ul>
        <p>The posting says Rural Subsidiary Agreement funding can change without notice. The call-schedule field says "N/A" even though the work includes emergency coverage. Confirm the on-call commitment with Northern Health.</p>
        <p>It describes Chetwynd Hospital as having 7 long-term beds and 5 acute beds, with emergency, medical inpatient, palliative care, and respiratory therapy. It describes the primary care clinic as more than 6,000 square feet, with 12 exam rooms. The posting itself gives two different population figures, so neither is repeated here.</p>
      </div>
      <h3>How the provincial retention program works</h3>
      <p>The Ministry of Health's Rural Retention Program policy, revised June 2025, is the rule book behind those community amounts. The fee premium applies to fee-for-service and longitudinal family practice billings in an eligible community, up to 30 percent. Physicians on an alternative payment can receive an equivalent. The flat fee, which includes a rural business cost modifier, is for physicians who live in an eligible community year-round and practise there at least 9 months of the year, with at least $75,000 in eligible clinical billings the previous calendar year. New physicians have a separate startup rule in that policy. The 25.06 percent and $38,836 figures above are what the Chetwynd posting states, not a second calculation done for this website.</p>
      <h3>Other rural programs, without Chetwynd dollar amounts</h3>
      <ul>
        <li>Rural emergency enhancement fund: Northern Health lists this for fee-for-service physicians who share scheduled emergency coverage. The Chetwynd posting above is an alternative payment plan. Confirm eligibility for this fund directly with Northern Health.</li>
        <li>Isolation allowance: Northern Health lists this for communities with fewer than four physicians and no hospital. Chetwynd has a hospital; do not assume this allowance applies. Confirm eligibility with Northern Health.</li>
        <li>Rural GP, GP anesthesia, and specialist locum programs, the Northern and Isolation Travel Assistance Outreach Program, and the Medical On-Call Availability Program are named on the Northern Health physician page. Contact Northern Health for local eligibility and payment amounts.</li>
      </ul>
      <p class="town-cta-row">
        ${cta("https://physicianjobs.northernhealth.ca/ViewJobPosting/192", "Open the Chetwynd physician posting")}
        ${cta("https://physicians.northernhealth.ca/living-working-here/rural-programs-incentives", "Northern Health rural incentives")}
        ${cta("https://www2.gov.bc.ca/gov/content/health/practitioner-professional-resources/physician-compensation/rural-practice-programs", "B.C. rural practice programs")}
      </p>
    </section>

    <section class="town-section" id="nurses-and-others">
      <h2>Nurses, imaging, lab, allied health, and care aides</h2>
      <p>Staff jobs are posted by Northern Health, not by this association. The incentives page checked on ${CHECKED} is the source for the amounts below. A recruiter, not this website, confirms eligibility. The contact address is on that page and is not repeated here.</p>
      <div class="town-split">
        <article class="town-offer">
          <h3>Rural and Remote Recruitment Incentive</h3>
          <p>$30,000 for a two-year return of service in an eligible permanent job, pro-rated for part-time. The community's vacancy rate has to be above 10 percent, and the person has to be new to that rural or remote community from an urban centre, or new to B.C.'s public health sector. Start by March 31, 2027. The page says it may change.</p>
          <p>The eligible list includes emergency, long-term care, and (with geographic limits printed on the page) medical and surgical nursing for RNs, RPNs, and LPNs; medical radiation technologists, including X-ray, CT, and related titles; sonographers; medical laboratory technologists; medical laboratory assistants; pharmacy technicians; and other allied roles such as occupational therapy, physiotherapy, social work, dietetics, respiratory therapy, and pharmacy. Read the list before assuming a job qualifies. Confirm the applicable vacancy rate and eligibility for the specific position with Northern Health.</p>
        </article>
        <article class="town-offer">
          <h3>Provincial Rural Retention Incentive</h3>
          <p>Up to $2,000 a quarter, to a maximum of $8,000 a year, pro-rated to productive hours. It covers regular full-time and part-time staff in the nurses, health-science, facilities, and community bargaining associations, in Northern Health communities other than Prince George. Someone receiving the recruitment incentive is not eligible for this one during the two-year return of service.</p>
        </article>
      </div>
      <p>Moving help is listed separately. The amount depends on the job and the distance, for difficult-to-fill roles, and the person has to move into a Northern Health community. There is no single published dollar figure for a move to Chetwynd.</p>
      <p>GoHealth BC, the travel-nurse and lab program, is a different offer. Its own page still showed a hire-by date of September 30, 2026, while a union notice on October 6, 2026 said the GoHealth incentive had been extended to March 31, 2027, and the two pages do not match on the dollar amounts. Confirm the current deadline and amount with GoHealth BC before applying.</p>
      <p class="town-cta-row">
        ${cta("https://expectmore.northernhealth.ca/", "Search Northern Health jobs")}
        ${cta("https://careers.northernhealth.ca/living-working-here/financial-supports/incentives", "Read the incentives page")}
        ${cta("https://gohealthbc.ca/why-join-gohealth-bc/recruitment-incentives", "GoHealth BC incentives")}
      </p>
    </section>

    <section class="town-section" id="training">
      <h2>A path in for local people</h2>
      <p>The paid route that is clearly still published is for health care assistants, not for every profession.</p>
      <article class="town-offer">
        <h3>Health Career Access Program</h3>
        <p>The provincial page, publication date September 10, 2026, says applicants can be hired and trained, with post-secondary paid by the Province and a stipend, instead of paying for the certificate first.</p>
        <p>Northern Health's posting for the program, checked ${CHECKED}, states:</p>
        <ul class="town-facts">
          <li>Stipend of $24.80 an hour for 37.5 hours a week while in class. The posting says the stipend is non-pensionable and the hours are not Employment Insurance insurable.</li>
          <li>Tuition, mandatory fees, and required books paid to the college.</li>
          <li>A one-time $342 stipend toward prerequisite courses such as FoodSafe and first aid, if the person applies for it.</li>
          <li>Up to about 10.5 months, full time. The person has to live in the community they apply for.</li>
          <li>After registration with the B.C. Care Aide and Community Health Worker Registry, a 12-month return of service. The posting says only casual work is guaranteed, and a regular job has to be applied for.</li>
          <li>Canadian citizenship or permanent residence, a criminal record check, and the college's entrance requirements.</li>
        </ul>
        <p>Contact Northern Health to confirm whether Chetwynd has an open seat and apply through the relevant community posting.</p>
      </article>
      <h3>College programs next door</h3>
      <p>Northern Lights College's Health Care Assistant certificate is 31 to 34 weeks. The college says that after at least 600 hours of work as a health care assistant, a graduate can bridge into the Access to Practical Nursing diploma, about 16 more months. The college also says it partners with Northern Health on a Health Care Access Program for Northern Health employees, with course fees covered and pay while people study and work. That employee route is not the same thing as a seat for every resident.</p>
      <p>Practical nursing and the access bridge are offered in Dawson Creek and Fort St. John. Clinical time may be in Dawson Creek, Fort St. John, Chetwynd, or Fort Nelson. The college says travel, meals, and accommodation are the student's responsibility. Ask Northern Health whether funding is available for practical nursing training in Chetwynd.</p>
      <p>People who are already nurses have a separate door. Northern Health's specialty-education page says current employees can be sponsored for specialty training, with tuition, textbooks, required travel, and wages covered in those training positions. That includes the Emergency Care LPN Integration curriculum for licensed practical nurses moving into emergency. It is not a way to become an LPN from scratch.</p>
      <p class="town-cta-row">
        ${cta("https://www2.gov.bc.ca/gov/content/employment-business/job-seekers-employees/find-a-job/health-care", "Health Career Access Program")}
        ${cta("https://expectmore.northernhealth.ca/ViewJobPosting/5742608", "Northern Health training posting")}
        ${cta("https://www.nlc.bc.ca/programs/health-care-assistant-certificate/", "Northern Lights College: HCA")}
        ${cta("https://www.nlc.bc.ca/programs/access-to-practical-nursing-diploma/", "Access to Practical Nursing")}
        ${cta("https://www.northernhealth.ca/for-health-professionals/specialty-education", "Specialty education for current staff")}
      </p>
    </section>

    <section class="town-section" id="residency">
      <h2>Family-medicine residency in this region</h2>
      <p>Two different UBC family-practice paths mention Chetwynd. They are not the same posting.</p>
      <div class="town-split">
        <article class="town-offer">
          <h3>Based in Fort St. John, with time in Chetwynd</h3>
          <p>The CaRMS description for UBC Family Medicine, Rural Fort St. John, in the 2027 R-1 match, was last approved on September 17, 2026. It says the resident is based in Fort St. John for most of the two years, and that travel to Dawson Creek and Chetwynd is required for some clinical experience, so a vehicle is required. It also says winter travel is hard and that most learning stays in one community.</p>
        </article>
        <article class="town-offer">
          <h3>Based in Chetwynd</h3>
          <p>The CaRMS description for the Rural Immersion site in Chetwynd was last approved on September 11, 2025. It says the resident is based in Chetwynd for the residency, with extra family-practice, emergency, and specialty experience through Tumbler Ridge and Dawson Creek. It says there is typically one learner per service, and that anyone who wants a Rural Immersion site has to contact the co-site director named on that page before applying. The name and the email stay on the CaRMS page. They are not copied here.</p>
          <p>That 2025 page said the program was entering its third year and that an R1 and an R2 were based at the site then. A Northern Health story on December 5, 2025 called the same effort its second year. Consult the current CaRMS listing for program details and available positions.</p>
        </article>
      </div>
      <p>The Fort St. John CaRMS page says the international-medical-graduate stream comes with a return-of-service contract with the Ministry of Health. The contract is the ministry's. This page does not restate its terms.</p>
      <p class="town-cta-row">
        ${cta("https://postgrad.familypractice.ubc.ca/fort-st-john/", "UBC Fort St. John site")}
        ${cta("https://postgrad.familypractice.ubc.ca/", "UBC Family Practice postgraduate")}
        ${cta("https://phx.e-carms.ca/phoenix-web/pd/ajax/program/1563/35409?programLanguage=en", "CaRMS: Rural Fort St. John, 2027 R-1")}
        ${cta("https://phx.e-carms.ca/phoenix-web/pd/ajax/program/1543/29360?programLanguage=en", "CaRMS: Rural Immersion, Chetwynd")}
      </p>
    </section>

    <section class="town-section" id="careers-sources">
      <h2>Sources for this page</h2>
      <p>Checked ${CHECKED}, unless the source itself carries another date.</p>
      ${sourceList([
        { label: "Northern Health, rural programs and incentives for physicians", href: "https://physicians.northernhealth.ca/living-working-here/rural-programs-incentives" },
        { label: "Chetwynd family medicine posting, physician jobs", href: "https://physicianjobs.northernhealth.ca/ViewJobPosting/192" },
        { label: "Rural Retention Program policy, Ministry of Health, revised June 2025 (PDF)", href: "https://www2.gov.bc.ca/assets/gov/health/practitioner-pro/rrp_policy.pdf" },
        { label: "B.C. rural practice programs", href: "https://www2.gov.bc.ca/gov/content/health/practitioner-professional-resources/physician-compensation/rural-practice-programs" },
        { label: "Northern Health staff incentives", href: "https://careers.northernhealth.ca/living-working-here/financial-supports/incentives" },
        { label: "Health Sciences Association, incentives extended to March 31, 2027", href: "https://hsabc.org/news/hspba-recruitment-and-retention-incentives-extended-march-31-2027" },
        { label: "GoHealth BC recruitment incentives", href: "https://gohealthbc.ca/why-join-gohealth-bc/recruitment-incentives" },
        { label: "Health Career Access Program, publication date September 10, 2026", href: "https://www2.gov.bc.ca/gov/content/employment-business/job-seekers-employees/find-a-job/health-care" },
        { label: "Northern Health Health Career Access Program posting", href: "https://expectmore.northernhealth.ca/ViewJobPosting/5742608" },
        { label: "Northern Lights College, Health Care Assistant certificate", href: "https://www.nlc.bc.ca/programs/health-care-assistant-certificate/" },
        { label: "Northern Lights College, Access to Practical Nursing", href: "https://www.nlc.bc.ca/programs/access-to-practical-nursing-diploma/" },
        { label: "Northern Lights College, Practical Nursing diploma", href: "https://www.nlc.bc.ca/programs/practical-nursing-diploma/" },
        { label: "Northern Health specialty education", href: "https://www.northernhealth.ca/for-health-professionals/specialty-education" },
        { label: "CaRMS, UBC Family Medicine, Rural Fort St. John, last approved September 17, 2026", href: "https://phx.e-carms.ca/phoenix-web/pd/ajax/program/1563/35409?programLanguage=en" },
        { label: "CaRMS, UBC Family Medicine, Rural Immersion Chetwynd, last approved September 11, 2025", href: "https://phx.e-carms.ca/phoenix-web/pd/ajax/program/1543/29360?programLanguage=en" },
        { label: "Northern Health story, December 5, 2025, on rural immersion residency", href: "https://stories.northernhealth.ca/stories/north-north-residency-program-prepares-physicians-rural-practice" },
        { label: "Health Match BC", href: "https://www.healthmatchbc.org/" },
      ])}
    </section>
  </div>`;

  const eventItems = communityEvents.events.slice().sort(function (a, b) { return a.date.localeCompare(b.date); }).map(function (item) {
    return `<article class="town-event" data-date="${esc(item.date)}">
      <p class="town-event-date"><time datetime="${esc(item.date)}">${esc(longDate(item.date))}</time>${item.time ? `<span>${esc(item.time)}</span>` : ""}</p>
      <h3><a href="${esc(item.link)}">${esc(item.title)}</a></h3>
      <p>${esc(item.location)}</p>
      ${item.note ? `<p class="town-event-note">${marks(item.note)}</p>` : ""}
    </article>`;
  }).join("");

  const communityMain = `<div class="town">
    <p class="town-lead">This is the town we come home to. The highway bends here, under a hill of aspens, and a chainsaw carving holds up the welcome sign. Explore local attractions, annual celebrations and practical information for anyone considering a move north. Sources were last reviewed ${CHECKED}.</p>
    <figure class="town-photo town-photo-wide">
      <img src="/assets/images/town/welcome-sign.jpg" width="1400" height="1050" alt="A wooden Welcome to Chetwynd sign, with a chainsaw carving of a standing figure at the right-hand post and bare aspen trees behind." loading="lazy" decoding="async">
      <figcaption>Welcome sign and a roadside carving. Photo by Andybremner2012, <a href="https://commons.wikimedia.org/wiki/File:Chetwynd%27s_welcome_sign.JPG">Wikimedia Commons</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>. Resized for this site; the licence is unchanged.</figcaption>
    </figure>

    <section class="town-section" id="gatherings">
      <h2>Two gatherings that mark the year</h2>
      <div class="town-split">
        <article class="town-offer">
          <h3>Pemmican Days, Moberly Lake</h3>
          <p>Saulteau First Nations lists Pemmican Days 2026 for July 12 at the SFN Pemmican Grounds, Moberly Lake. That date has passed. The Nation's page is the place for what the gathering includes. Check the Nation’s events page for the next date.</p>
          <p><a href="https://www.saulteau.com/event/pemmican-days-2026/2026-07-12/">Saulteau First Nations: Pemmican Days 2026</a></p>
        </article>
        <article class="town-offer">
          <h3>International Chainsaw Carving Championship</h3>
          <p>The championship society says 2026 was the 20th year, held June 11 to 14 at 4512 North Access Road. It is free to watch. Twelve carvers (four Canadian, four from the United States, and four international) get a western red cedar log about 8 feet tall and 40 to 50 inches across. The society says they have 35 hours. A District of Chetwynd handout says 32 hours. Check the competition’s current rules for the official time limit. Sunday's quick carve is about 90 minutes, and those smaller pieces are auctioned.</p>
          <p>The society says the event has been the second weekend of June. The District handout says that is the usual weekend and that it has changed. Check the championship society’s website for confirmed 2027 dates.</p>
          <p><a href="https://www.chetwyndchainsawcarvings.com/">Championship society</a> · <a href="https://www.gochetwynd.com/visitors/chainsaw-carvings/">District of Chetwynd</a></p>
        </article>
      </div>
    </section>

    <section class="town-section" id="carvings">
      <h2>The carvings, and where some of them went</h2>
      <figure class="town-photo">
        <img src="/assets/images/town/ol-baldy.jpg" width="1400" height="611" alt="A broad, rounded hill covered in bare deciduous forest under a blue sky." loading="lazy" decoding="async">
        <figcaption>The hill in the Wikimedia file titled Old Baldy, near Chetwynd. Photo by Maclean25, <a href="https://commons.wikimedia.org/wiki/File:Chetwynd_Ol_Baldy.jpg">Wikimedia Commons</a>, <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>.</figcaption>
      </figure>
      <p>The District's chainsaw page says the public project started with three bears for the welcome sign, commissioned from carver Terry McKinnon around the 50th anniversary of the Alaska Highway, and that the invitational championship began in 2005. Carvers have come from as far as Japan, Wales, Germany, Scotland, and the United States. Their sculptures in town are still in Chetwynd. A carver's home country is not the same thing as the sculpture leaving town.</p>
      <p>How many carvings are in town depends on who is counting, and when. The District visitor page says more than 120. The championship society, writing about 2026, says nearly 200. Local coverage of the 2026 event also said about 200, and called Chetwynd the chainsaw carving capital of the world. That phrase is theirs. The counts do not match, so this page does not pick one.</p>
      <p>The District's Chainsaw Carving Tour Map, the PDF linked from gochetwynd.com, has a donated-carvings table. These are places outside Chetwynd named on that map, plus two later news reports. Years are the donation years on the map unless noted.</p>
      <ul class="town-places">
        <li>Fort St. John, including the airport, and Teamwork in 2017.</li>
        <li>Prince George: a grizzly at the airport, Entrapment in 2011, Turtles in 2014, and Black Pearl, carved in 2012 by Ken Packie and unveiled at Canada Games Plaza on May 21, 2026.</li>
        <li>Hudson's Hope Visitor Centre, a dinosaur, 2010.</li>
        <li>Tumbler Ridge Visitor Centre, Mother's Instinct, 2015.</li>
        <li>Peace River Regional District, Eagle Totem, 2016. The map does not name a street.</li>
        <li>Grande Prairie, Alberta, airport, The Swan Dance, 2016. That is the listing outside British Columbia.</li>
        <li>Dawson Creek, including Exhibition Park, the airport, and an MLA office, 2016 and 2017.</li>
        <li>Pouce Coupe, Fight in Flight, 2007.</li>
        <li>Victoria, Parliament Buildings, First Breath, 2017.</li>
        <li>Mackenzie, two pieces in 2017.</li>
        <li>Taylor, Climbing Lesson, 2017.</li>
        <li>Moberly Lake: Majesty and Grace to Saulteau First Nations in 2017 (the map spells the Nation "Sauteau"), and The Last Hunt to West Moberly First Nations in 2017.</li>
        <li>McLeod Lake Indian Band, 2018.</li>
        <li>Granisle Memorial Park, 2018.</li>
        <li>Williams Lake, The Goalie, a Carey Price figure. The map lists 2024. The Williams Lake Tribune reported the unveiling at the Cariboo Memorial Recreation Complex on August 14, 2025.</li>
        <li>Village of Fraser Lake, Friends of the Sea, 2024.</li>
        <li>Smithers, Lion Fish, 2024.</li>
        <li>Prince Rupert, Survival of the Fittest, 2024.</li>
      </ul>
      <p>Quick-carve pieces are auctioned, and the map does not identify their eventual destinations.</p>
      <p><a href="https://www.gochetwynd.com/wp-content/uploads/2025/09/65013-2.pdf">District tour map (PDF)</a> · <a href="https://www.cbc.ca/news/canada/british-columbia/chetwynd-chainsaw-carvings-1.7536412">CBC News, May 19, 2025</a> · <a href="https://wltribune.com/2025/08/14/carey-price-statue-unveiled-at-cariboo-memorial-recreation-complex/">Williams Lake Tribune, August 14, 2025</a> · <a href="https://www.princegeorgecitizen.com/local-news/chetwynd-chainsaw-sculpture-finds-new-home-in-prince-george-12314433">Prince George Citizen, May 22, 2026</a></p>
    </section>

    <section class="town-section" id="nearby">
      <h2>Out of town, not far</h2>
      <div class="town-split">
        <article class="town-offer">
          <figure class="town-photo">
            <img src="/assets/images/town/bennett-dam.jpg" width="1400" height="799" alt="Aerial view of the W.A.C. Bennett Dam, a long earth-fill dam holding back the blue water of Williston Lake." loading="lazy" decoding="async">
            <figcaption>W.A.C. Bennett Dam and Williston Lake, from the north. Photo by Andres M. Panti, <a href="https://commons.wikimedia.org/wiki/File:W._A._C._Bennett_Dam_and_Williston_Lake._View_from_the_north..JPG">Wikimedia Commons</a>, <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>.</figcaption>
          </figure>
          <h3>W.A.C. Bennett Dam</h3>
          <p>The dam is at Hudson's Hope, not in Chetwynd. The District's visitor page says it is about an hour and a half away: Highway 29 north about 65 kilometres to Hudson's Hope, then 21 kilometres west on Canyon Drive to the visitor centre.</p>
          <p><a href="https://www.gochetwynd.com/visitors/what-to-do-in-chetwynd/">District of Chetwynd: what to do</a></p>
        </article>
        <article class="town-offer">
          <figure class="town-photo">
            <img src="/assets/images/town/kinuseo-falls.jpg" width="1400" height="1050" alt="Kinuseo Falls, a wide waterfall dropping over a dark cliff into mist, with spruce along the top and a green river in front." loading="lazy" decoding="async">
            <figcaption>Kinuseo Falls. Photo by Urban Walnut, <a href="https://commons.wikimedia.org/wiki/File:Kinuseo_Falls.jpg">Wikimedia Commons</a>, public domain.</figcaption>
          </figure>
          <h3>Kinuseo Falls</h3>
          <p>BC Parks says the Murray River plunges 60 metres at Kinuseo Falls in Monkman Park, and describes that drop as higher than Niagara Falls. The falls are 60 kilometres south of Tumbler Ridge. From Chetwynd, Highway 29 runs south to Tumbler Ridge. We don't have one official distance for the whole drive, so we aren't guessing it.</p>
          <p><a href="https://bcparks.ca/monkman-park/">BC Parks: Monkman Park</a></p>
        </article>
      </div>
      <article class="town-offer">
        <h3>Powder King Mountain Resort</h3>
        <p>A District of Chetwynd brochure on the District website says Powder King is about 115 kilometres south of Chetwynd on Highway 97, with a lodge, on-hill lodging, and rentals. Northern Health's Chetwynd physician posting calls it about a one-hour drive. The brochure is the source for the distance. Check the resort directly for current season dates and snow conditions.</p>
        <p><a href="https://www.gochetwynd.com/wp-content/uploads/2021/05/Chetwynd-Brochure-2019.pdf">District brochure (PDF)</a> · <a href="https://www.powderking.com/">Powder King</a></p>
      </article>
    </section>

    <section class="town-section" id="livability">
      <h2>Winter, housing, and a straight note on crime</h2>
      <h3>A milder winter than Fort St. John, and still a northern winter</h3>
      <p>These are Environment and Climate Change Canada climate normals for 1981 to 2010, the set that has both airport stations. They are 30-year averages, not a forecast. Chetwynd A (climate ID 1181508) is the station table on the Environment Canada site. Fort St. John A (climate ID 1183000) is the same normals series, read from Environment Canada's GeoMet climate-normals service. Daily averages are rounded to one decimal, the way the Chetwynd station table is published.</p>
      <div class="town-table-wrap">
        <table class="town-table">
          <caption>Daily average temperature, December to February, 1981–2010 normals</caption>
          <thead>
            <tr>
              <th scope="col">Month</th>
              <th scope="col">Chetwynd A</th>
              <th scope="col">Fort St. John A</th>
            </tr>
          </thead>
          <tbody>
            <tr><th scope="row">December</th><td>−9.1°C</td><td>−11.4°C</td></tr>
            <tr><th scope="row">January</th><td>−10.2°C</td><td>−12.8°C</td></tr>
            <tr><th scope="row">February</th><td>−7.2°C</td><td>−9.6°C</td></tr>
          </tbody>
        </table>
      </div>
      <p>Each of those three months is milder at the Chetwynd airport station than at the Fort St. John airport station, by roughly two to two and a half degrees. January at Chetwynd A still averages a high of −5.0°C and a low of −15.3°C. The station's extreme minimum is −52.0°C, on January 25, 1997. Milder than the next airport is not the same thing as mild.</p>
      <p><a href="https://climate.weather.gc.ca/climate_normals/results_1981_2010_e.html?stnID=1400">Chetwynd A, 1981–2010 normals</a> · <a href="https://api.weather.gc.ca/collections/climate-normals/items?f=html&amp;CLIMATE_IDENTIFIER=1183000&amp;E_NORMAL_ELEMENT_NAME=Mean%20daily%20temperature%20deg%20C">Fort St. John A daily averages, GeoMet</a></p>
      <h3>Home prices from property-transfer records</h3>
      <p>Money Globe publishes averages from the Province of British Columbia's property-transfer tax data, under the Open Government Licence. The two towns are not on the identical 12-month window, and Chetwynd's count is small, so the average can jump.</p>
      <ul class="town-facts">
        <li>Chetwynd: average sale price $250,076 in the 12 months to September 2026, from 49 sales. The page was updated November 8, 2026.</li>
        <li>Fort St. John: average sale price $402,495 in the 12 months to October 2026, from 566 sales. That page was updated November 28, 2026.</li>
      </ul>
      <p>On those figures, homes that sold inside the District of Chetwynd had a lower average price than homes that sold in Fort St. John. The mix of houses changes the average. Sales outside the municipality are not in this dataset. Rents were not compared. This is not advice about buying a house.</p>
      <p><a href="https://moneyglobe.com/housing/bc/chetwynd/">Chetwynd sales summary</a> · <a href="https://moneyglobe.com/housing/bc/fort-st-john/">Fort St. John sales summary</a></p>
      <h3>Local crime statistics</h3>
      <p>Statistics Canada's July 22, 2026 release put British Columbia's 2025 Crime Severity Index at 92.4. Energeticcity's August 5, 2026 report of that release gave the Chetwynd rural index as 139.70, the Fort St. John municipal index as 182.62, and the Fort St. John rural index as 76.10.</p>
      <p>Those are different kinds of police area. Chetwynd's reported rural index sits above the provincial index and above Fort St. John's rural index, and below Fort St. John's municipal index. Small places move a lot from year to year when a few incidents change. Compare equivalent policing areas and several years of data where possible.</p>
      <p><a href="https://www150.statcan.gc.ca/n1/daily-quotidien/260722/t003a-eng.htm">Statistics Canada, Crime Severity Index by province, 2025</a> · <a href="https://energeticcity.ca/2026/08/05/peace-region-communities-see-fluctuating-numbers-in-crime-severity-index/">Energeticcity, August 5, 2026</a></p>
    </section>

    <section class="town-section" id="local-calendar">
      <h2>Coming up in Chetwynd</h2>
      <p>Last updated <time datetime="${esc(communityEvents.lastUpdated)}">${esc(longDate(communityEvents.lastUpdated))}</time>. Follow the event links for current details and any changes.</p>
      <div data-community-events>
        ${eventItems}
      </div>
      <p data-community-empty hidden>No upcoming events are currently listed. Check the community links above for more information.</p>
    </section>

    <section class="town-section" id="community-sources">
      <h2>Sources for this page</h2>
      <p>Checked ${CHECKED}, unless a source carries its own date above.</p>
      ${sourceList([
        { label: "Saulteau First Nations, Pemmican Days 2026", href: "https://www.saulteau.com/event/pemmican-days-2026/2026-07-12/" },
        { label: "Chetwynd International Chainsaw Carving Championship Society", href: "https://www.chetwyndchainsawcarvings.com/" },
        { label: "District of Chetwynd, chainsaw carvings", href: "https://www.gochetwynd.com/visitors/chainsaw-carvings/" },
        { label: "District handout on the competition (PDF)", href: "https://www.gochetwynd.com/wp-content/uploads/2025/10/Carver-Info-27.pdf" },
        { label: "District Chainsaw Carving Tour Map (PDF)", href: "https://www.gochetwynd.com/wp-content/uploads/2025/09/65013-2.pdf" },
        { label: "CBC News, May 19, 2025, on carvings given to other municipalities", href: "https://www.cbc.ca/news/canada/british-columbia/chetwynd-chainsaw-carvings-1.7536412" },
        { label: "Williams Lake Tribune, August 14, 2025", href: "https://wltribune.com/2025/08/14/carey-price-statue-unveiled-at-cariboo-memorial-recreation-complex/" },
        { label: "Prince George Citizen, May 22, 2026, on Black Pearl", href: "https://www.princegeorgecitizen.com/local-news/chetwynd-chainsaw-sculpture-finds-new-home-in-prince-george-12314433" },
        { label: "CHET TV, 2026 championship", href: "https://www.chettv.ca/index.php/chetwynds-20th-international-chainsaw-carving-championship-celebrates-another-successful-year-of-art-community-and-tradition" },
        { label: "District of Chetwynd, what to do, including the dam", href: "https://www.gochetwynd.com/visitors/what-to-do-in-chetwynd/" },
        { label: "BC Parks, Monkman Park and Kinuseo Falls", href: "https://bcparks.ca/monkman-park/" },
        { label: "District brochure, Powder King distance (PDF)", href: "https://www.gochetwynd.com/wp-content/uploads/2021/05/Chetwynd-Brochure-2019.pdf" },
        { label: "Environment Canada, Chetwynd A 1981–2010 normals", href: "https://climate.weather.gc.ca/climate_normals/results_1981_2010_e.html?stnID=1400" },
        { label: "Environment Canada GeoMet, Fort St. John A 1981–2010 daily average temperature", href: "https://api.weather.gc.ca/collections/climate-normals/items?f=html&CLIMATE_IDENTIFIER=1183000&E_NORMAL_ELEMENT_NAME=Mean%20daily%20temperature%20deg%20C" },
        { label: "Money Globe, Chetwynd home sales, from B.C. property-transfer data", href: "https://moneyglobe.com/housing/bc/chetwynd/" },
        { label: "Money Globe, Fort St. John home sales, from B.C. property-transfer data", href: "https://moneyglobe.com/housing/bc/fort-st-john/" },
        { label: "Statistics Canada daily, Crime Severity Index 2025", href: "https://www150.statcan.gc.ca/n1/daily-quotidien/260722/t003a-eng.htm" },
        { label: "Energeticcity, August 5, 2026, Peace Region crime severity", href: "https://energeticcity.ca/2026/08/05/peace-region-communities-see-fluctuating-numbers-in-crime-severity-index/" },
        { label: "District of Chetwynd events calendar", href: "https://www.gochetwynd.com/events-calendar/" },
      ])}
    </section>
  </div>`;

  const moreStories = rest.map(function (item) { return videoSlot(item, false); }).filter(Boolean);
  const peopleMain = `<div class="town">
    <p class="town-lead">We look after our neighbours, and then we see them in town. The words further down are ours. Everyone featured here chose to be part of this, and can ask us to take their piece down any time.</p>
    ${featured ? videoSlot(featured, true) : ""}
    ${moreStories.length ? `<section class="town-section" aria-labelledby="more-stories">
      <h2 id="more-stories">More from our people</h2>
      <ul class="town-card-grid town-people-grid">
        ${moreStories.map(function (html) { return `<li>${html}</li>`; }).join("")}
      </ul>
    </section>` : ""}
    <!--BIOS-->
    <p class="town-fine">The player uses YouTube's privacy-enhanced domain, youtube-nocookie.com, and it does not load until you press play. Caption controls, if the video has them, are inside the player.</p>
  </div>`;

  const creditItems = [
    `<li>Welcome to Chetwynd sign, used on the community page. <a href="https://commons.wikimedia.org/wiki/File:Chetwynd%27s_welcome_sign.JPG">Andybremner2012 on Wikimedia Commons</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>. The copy on this site is resized. The licence is unchanged.</li>`,
    `<li>Old Baldy, used on the community page. <a href="https://commons.wikimedia.org/wiki/File:Chetwynd_Ol_Baldy.jpg">Maclean25 on Wikimedia Commons</a>, <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>.</li>`,
    `<li>Kinuseo Falls, used on the community page. <a href="https://commons.wikimedia.org/wiki/File:Kinuseo_Falls.jpg">Urban Walnut on Wikimedia Commons</a>, public domain.</li>`,
    `<li>W.A.C. Bennett Dam and Williston Lake, used on the community page. <a href="https://commons.wikimedia.org/wiki/File:W._A._C._Bennett_Dam_and_Williston_Lake._View_from_the_north..JPG">Andres M. Panti on Wikimedia Commons</a>, <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>.</li>`,
  ].join("");

  return {
    homeLead,
    creditItems,
    pages: [
      {
        path: "/careers/",
        title: "Careers, Opportunities and Recruitment",
        description: "Northern Health and B.C. recruitment offers for Chetwynd, paid health-care-assistant training, and UBC family-practice residency paths that include Chetwynd. Figures are cited and dated.",
        kicker: "Meaningful work, broad clinical opportunities and a community to call home.",
        heroTitle: "Build your healthcare career in Chetwynd",
        main: careersMain,
        plain: "Careers physicians nurses LPN RN HCA imaging laboratory allied health Health Career Access Program Northern Health rural retention residency Fort St. John Chetwynd UBC",
      },
      {
        path: "/our-people/",
        title: "Our People",
        description: "Films and songs from our people in Chetwynd. Everyone featured here chose to be part of this.",
        kicker: "We look after our neighbours here.",
        heroTitle: "Our people",
        main: peopleMain,
        plain: peopleVideos.videos.map(function (item) { return item.title + " " + item.caption; }).join(" "),
      },
      {
        path: "/community/",
        title: "About Our Community",
        description: "Pemmican Days, the chainsaw carving championship, carvings given to other communities, nearby parks and the dam, winter temperatures, home prices, and a local events list.",
        kicker: "The valley, the river, and the carvings we drive past.",
        heroTitle: "The town we come home to",
        main: communityMain,
        plain: "Chetwynd community Pemmican Days chainsaw carving Powder King Bennett Dam Kinuseo Falls climate housing events",
      },
    ].map(function (page) {
      return {
        path: page.path,
        title: page.title,
        description: page.description,
        plain: page.plain,
        hero: heroTown(page.heroTitle, page.kicker),
        main: page.main,
        solo: true,
      };
    }),
  };
}

module.exports = { renderTown };
