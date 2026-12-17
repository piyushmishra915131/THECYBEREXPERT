import Image from "next/image";
import ScrollProgress from "./scroll-progress";
import BinaryRain from "./binary-rain";
import GitHubProjects from "./github-projects";
import ProblemIntake from "./problem-intake";

type SocialPlatform = "phone" | "whatsapp" | "github" | "instagram" | "youtube" | "linkedin" | "email";

const socialLinks: { name: string; href: string | null; platform: SocialPlatform }[] = [
  { name: "Phone", href: "tel:+919151310765", platform: "phone" },
  { name: "WhatsApp", href: "https://wa.me/918853882765", platform: "whatsapp" },
  { name: "Follow GitHub", href: "https://github.com/piyushmishra915131", platform: "github" },
  { name: "Follow Instagram", href: "https://www.instagram.com/cyber_piyush01/", platform: "instagram" },
  { name: "Subscribe YouTube", href: "https://www.youtube.com/@TECH_EDITOR9.1?sub_confirmation=1", platform: "youtube" },
  { name: "LinkedIn", href: null, platform: "linkedin" },
  { name: "Email", href: "mailto:piyushmishra915131@gmail.com", platform: "email" },
];

function SocialIcon({ platform }: { platform: SocialPlatform }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {platform === "phone" && <path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 11.2 19a19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.2-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.8 2.1Z" />}
      {platform === "whatsapp" && <><path d="M20.2 11.7a8.2 8.2 0 0 1-12.1 7.2L3 20l1.2-4.9a8.2 8.2 0 1 1 16-3.4Z" /><path d="M8.5 8.2c.2-.5.4-.5.7-.5h.5c.2 0 .4.1.5.4l.7 1.7c.1.2.1.4 0 .6l-.5.7c-.2.2-.2.4 0 .6.4.7 1.1 1.3 1.8 1.7.2.1.4.1.6-.1l.7-.8c.2-.2.4-.2.7-.1l1.6.8c.2.1.4.3.4.5 0 .3-.2 1.1-.7 1.5-.5.4-1.1.6-1.8.4-1.1-.3-2.3-.9-3.4-1.9-1-.9-1.7-2.1-2-3.1-.2-.9.1-1.5.4-2Z" /></>}
      {platform === "github" && <path d="M12 .9a11.1 11.1 0 0 0-3.5 21.6c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-.8-4-.8-.5-1.3-1.3-1.6-1.3-1.6-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.6-.3-5.3-1.3-5.3-5.8 0-1.3.5-2.3 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.9 4.7 19 5 19 5c.6 1.7.2 2.9.1 3.2.8.9 1.2 1.9 1.2 3.2 0 4.5-2.7 5.5-5.3 5.8.4.3.8 1 .8 2V22c0 .3.2.7.8.6A11.1 11.1 0 0 0 12 .9Z" fill="currentColor" stroke="none" />}
      {platform === "instagram" && <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".7" fill="currentColor" stroke="none" /></>}
      {platform === "youtube" && <><rect x="3" y="5.5" width="18" height="13" rx="4" /><path d="m10 9 5 3.2-5 3.1Z" fill="currentColor" stroke="none" /></>}
      {platform === "linkedin" && <><path d="M5 9v10M5 5.5v.1M10 19v-6c0-2.3 5-2.5 5 0v6M10 10v9" /><circle cx="5" cy="5.5" r="1" fill="currentColor" stroke="none" /></>}
      {platform === "email" && <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></>}
    </svg>
  );
}

const skillCategories = [
  {
    name: "Programming Languages",
    code: "01",
    skills: [
      { name: "HTML5", detail: "Semantic web markup", icon: "HT" },
      { name: "CSS3", detail: "Responsive styling", icon: "CS" },
      { name: "JavaScript", detail: "Web application development", icon: "JS" },
      { name: "TypeScript", detail: "Typed JavaScript", icon: "TS" },
      { name: "Python", detail: "Programming & automation", icon: "Py" },
      { name: "Java", detail: "Object-oriented programming", icon: "JV" },
      { name: "C", detail: "Programming fundamentals", icon: "C" },
      { name: "C++", detail: "Systems & OOP", icon: "C+" },
      { name: "SQL", detail: "Database querying", icon: "SQL" },
    ],
  },
  {
    name: "Frontend Development",
    code: "02",
    skills: [
      { name: "React", detail: "Component-based UI", icon: "R" },
      { name: "Next.js", detail: "Full-stack React apps", icon: "NX" },
      { name: "Responsive Design", detail: "Mobile-first layouts", icon: "RD" },
      { name: "UI / UX", detail: "Clean user experiences", icon: "UX" },
    ],
  },
  {
    name: "Backend Development",
    code: "03",
    skills: [
      { name: "Node.js", detail: "JavaScript runtime", icon: "N" },
      { name: "REST APIs", detail: "API integration & development", icon: "API" },
      { name: "Database", detail: "Structured data management", icon: "DB" },
      { name: "Git & GitHub", detail: "Version control", icon: "GH" },
    ],
  },
  {
    name: "Cybersecurity & Recovery",
    code: "04",
    skills: [
      { name: "Data Recovery", detail: "Lost file & storage recovery", icon: "DR" },
      { name: "Networking", detail: "Networking fundamentals", icon: "◎" },
      { name: "Security Basics", detail: "Cybersecurity fundamentals", icon: "SEC" },
      { name: "Linux", detail: "System & terminal usage", icon: "Lx" },
    ],
  },
];

const journey = [
  "Started learning programming and computer fundamentals.",
  "Explored programming languages and web development.",
  "Built foundational knowledge of frontend and backend development.",
  "Began learning networking and cybersecurity fundamentals.",
  "Currently pursuing B.Tech in Computer Science & Engineering.",
];

const trainingTracks = [
  {
    number: "01",
    title: "Web Development",
    description: "Learn the building blocks of the web and create responsive pages.",
    topics: ["HTML, CSS & JavaScript", "Responsive design", "Build and publish a portfolio project"],
  },
  {
    number: "02",
    title: "Programming Basics",
    description: "Build confidence with programming fundamentals and practical exercises.",
    topics: ["Python or JavaScript fundamentals", "Problem-solving and logic", "Small guided projects"],
  },
  {
    number: "03",
    title: "Cybersecurity Fundamentals",
    description: "Understand core security concepts through safe, defensive learning.",
    topics: ["Networking and Linux basics", "Online safety practices", "Introduction to defensive security"],
  },
];

export default function Home() {
  return (
    <main>
      <BinaryRain />
      <ScrollProgress />
      <header className="site-header">
        <a className="brand" href="#home" aria-label="The Cyber Expert home">
          <span className="brand-mark">⌘</span>
          <span><small>THE</small><strong>CYBER <i>EXPERT</i></strong></span>
        </a>
        <nav aria-label="Main navigation">
          <a href="#about">About</a>
          <a href="#education">Education</a>
          <a href="#skills">Skills</a>
          <a href="#journey">Journey</a>
          <a href="#training">Training</a>
          <a href="#projects">Projects</a>
          <a href="#help">Get help</a>
          <a href="#contact">Contact</a>
        </nav>
        <a className="header-cta" href="#contact">Let&apos;s connect <span>↗</span></a>
      </header>

      <section className="hero section-wrap" id="home">
        <div className="hero-grid">
          <div className="hero-copy">
            <p className="eyebrow"><span /> BUILD <b>•</b> DEVELOP <b>•</b> SECURE</p>
            <div className="hero-system-tag"><span className="status-dot" /> PORTFOLIO SYSTEM <strong>ONLINE</strong></div>
            <h1>THE <em>CYBER</em><br />EXPERT<span className="period">.</span></h1>
            <h2>PIYUSH MISHRA</h2>
            <p className="role">Full Stack Developer <span>|</span> Cybersecurity Enthusiast <span>|</span> Data Recovery</p>
            <p className="intro">
              I build digital experiences, explore cybersecurity, and keep learning
              how technology can solve real-world problems.
            </p>
            <div className="hero-meta">
              <span>⌖ &nbsp;Varanasi, India</span>
              <span>▤ &nbsp;B.Tech (C.S.E.)</span>
            </div>
            <div className="hero-actions">
              <a className="button button-primary" href="#journey">Explore my journey <span>→</span></a>
              <a className="button button-ghost" href="#projects">View projects <span>↗</span></a>
            </div>
          </div>
          <div className="portrait-wrap">
            <div className="portrait-glow" />
            <div className="portrait-frame">
              <Image className="portrait-single-image" src="/piyush-profile-new.png" alt="Piyush Mishra" fill sizes="(max-width: 680px) 310px, 390px" />
              <Image className="portrait-dragon-image" src="/cyber-dragon.jpg" alt="" aria-hidden="true" fill sizes="(max-width: 680px) 310px, 390px" />
            </div>
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="floating-chip chip-top">{"<"} DEVELOPER {"/>"}</div>
            <div className="floating-chip chip-bottom"><span className="status-dot" /> LEARNING • BUILDING</div>
          </div>
        </div>
        <div className="hero-bottomline"><span>01 / 07</span><span>SCROLL TO EXPLORE ↓</span><span>INNOVATE WITH PURPOSE</span></div>
      </section>

      <section className="section-wrap about-section" id="about">
        <div className="section-heading">
          <p className="eyebrow">01 — WHO I AM</p>
          <h2>Curious mind. <em>Builder’s mindset.</em></h2>
        </div>
        <div className="about-grid">
          <article className="glass-card about-card">
            <div className="card-icon">✳</div>
            <h3>About Me</h3>
            <p>
              I&apos;m Piyush Mishra, a B.Tech Computer Science &amp; Engineering student
              and aspiring Full Stack Developer. I enjoy understanding how software
              works, creating useful web experiences, and exploring the fundamentals
              of cybersecurity.
            </p>
            <p>
              My focus is to strengthen my development skills and build secure,
              reliable, and meaningful technology projects.
            </p>
          </article>
          <article className="glass-card education-card" id="education">
            <div className="card-icon">⌑</div>
            <h3>Education</h3>
            <div className="timeline compact">
              <div className="timeline-item"><span className="timeline-dot" /><div><strong>Class 10th</strong><small>2021</small></div></div>
              <div className="timeline-item"><span className="timeline-dot" /><div><strong>Class 12th</strong><small>2023</small></div></div>
              <div className="timeline-item"><span className="timeline-dot" /><div><strong>B.Tech — C.S.E.</strong><small>Currently pursuing</small></div></div>
            </div>
          </article>
        </div>
      </section>

      <section className="section-wrap" id="skills">
        <div className="section-heading">
          <p className="eyebrow">02 — WHAT I WORK WITH</p>
          <h2>My <em>skills & interests.</em></h2>
          <p className="section-subtitle">A growing toolkit built through study, practice, and projects.</p>
        </div>
        <div className="skill-categories">
          {skillCategories.map((category) => (
            <article className="skill-category" key={category.name}>
              <div className="skill-category-heading">
                <span>{category.code}</span>
                <h3>{category.name}</h3>
              </div>
              <div className="skills-grid">
                {category.skills.map((skill) => (
                  <article className="skill-card" key={skill.name}>
                    <span className="skill-icon">{skill.icon}</span>
                    <div><h3>{skill.name}</h3><p>{skill.detail}</p></div>
                    <span className="skill-arrow">↗</span>
                  </article>
                ))}
              </div>
            </article>
          ))}
        </div>
        <p className="note">Skill areas reflect my current learning and practice; I’m continuously improving them.</p>
      </section>

      <section className="section-wrap journey-section" id="journey">
        <div className="section-heading">
          <p className="eyebrow">03 — THE PROCESS</p>
          <h2>My <em>journey so far.</em></h2>
        </div>
        <div className="journey-layout">
          <div className="journey-lead glass-card">
            <span className="big-number">∞</span>
            <h3>Always learning.<br /><em>Always building.</em></h3>
            <p>Every step is part of a longer journey in software engineering and cybersecurity.</p>
          </div>
          <div className="timeline journey-timeline">
            {journey.map((item, index) => (
              <div className="timeline-item" key={item}>
                <span className="timeline-dot" />
                <div><small>STEP 0{index + 1}</small><p>{item}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-wrap training-section" id="training">
        <div className="section-heading">
          <p className="eyebrow">04 — LEARN WITH ME</p>
          <h2>Practical training for <em>curious students.</em></h2>
          <p className="section-subtitle">Beginner-friendly topics focused on learning by building and practising.</p>
        </div>
        <div className="training-grid">
          {trainingTracks.map((track) => (
            <article className="training-card" key={track.number}>
              <span className="training-card-number">{track.number}</span>
              <h3>{track.title}</h3>
              <p>{track.description}</p>
              <ul>
                {track.topics.map((topic) => <li key={topic}>{topic}</li>)}
              </ul>
            </article>
          ))}
        </div>
        <div className="training-cta">
          <p>Interested in learning? Message me to discuss training topics and format.</p>
          <a className="button button-primary" href="https://wa.me/918853882765?text=Hi%20Piyush%2C%20I%27m%20interested%20in%20student%20training." target="_blank" rel="noreferrer">
            Ask about training <span>↗</span>
          </a>
        </div>
      </section>

      <GitHubProjects />

      <section className="contact-section" id="contact">
        <div className="section-wrap contact-inner">
          <div>
            <p className="eyebrow">06 — GET IN TOUCH</p>
            <h2>Let&apos;s build something<br /><em>meaningful.</em></h2>
            <p className="contact-copy">Need help with a tech problem? Describe it below and I&apos;ll review your request. You can also reach me through the contact links.</p>
            <ProblemIntake />
          </div>
          <div className="contact-details">
            <div className="contact-list">
              <a href="tel:+919151310765"><span>PHONE</span><strong>+91 91513 10765</strong><b>↗</b></a>
              <a href="https://wa.me/918853882765" target="_blank" rel="noreferrer"><span>WHATSAPP</span><strong>+91 88538 82765</strong><b>↗</b></a>
              <a href="https://www.instagram.com/cyber_piyush01/" target="_blank" rel="noreferrer"><span>INSTAGRAM</span><strong>@cyber_piyush01</strong><b>↗</b></a>
              <a href="https://www.youtube.com/@TECH_EDITOR9.1" target="_blank" rel="noreferrer"><span>YOUTUBE</span><strong>@TECH_EDITOR9.1</strong><b>↗</b></a>
              <a href="mailto:piyushmishra915131@gmail.com"><span>EMAIL</span><strong>piyushmishra915131@gmail.com</strong><b>↗</b></a>
              <div className="contact-location"><span>LOCATION</span><strong>Varanasi, India</strong></div>
            </div>
            <div className="social-icons" aria-label="Social and contact links">
              {socialLinks.map((social) => {
                const content = <><SocialIcon platform={social.platform} /><span>{social.name}</span></>;
                return social.href ? (
                  <a className="social-icon-link" href={social.href} key={social.name} target={social.href.startsWith("https://") ? "_blank" : undefined} rel={social.href.startsWith("https://") ? "noreferrer" : undefined} aria-label={social.name}>
                    {content}
                  </a>
                ) : (
                  <span className="social-icon-link social-icon-disabled" key={social.name} aria-disabled="true" title="LinkedIn profile link not provided">
                    {content}
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <footer className="site-footer section-wrap">
        <a className="brand footer-brand" href="#home"><span className="brand-mark">⌘</span><span><small>THE</small><strong>CYBER <i>EXPERT</i></strong></span></a>
        <p>Code. Learn. Build. Secure.</p>
        <small>© {new Date().getFullYear()} Piyush Mishra. All rights reserved.</small>
      </footer>
    </main>
  );
}
