"use client";

import Image from "next/image";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "framer-motion";
import {
  ArrowDown,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  ExternalLink,
  Github,
  Instagram,
  Send,
  type LucideIcon,
} from "lucide-react";
import { useRef, useState } from "react";
import { ContactForm } from "@/components/contact-form";
import { InteractiveSculpture } from "@/components/interactive-sculpture";
import { Navbar, scrollToSection } from "@/components/navbar";
import { CORE_FOCUSES, DEFAULT_SOCIAL_LINKS } from "@/lib/constants";
import type { PortfolioData, Project } from "@/lib/types";

function iconFor(platform: string): LucideIcon {
  const name = platform.toLowerCase();
  if (name.includes("telegram")) return Send;
  if (name.includes("instagram")) return Instagram;
  if (name.includes("github")) return Github;
  return ExternalLink;
}

function textValue(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function projectSummary(project: Project): string {
  return project.short_description || project.description || "";
}

export function Portfolio({ data }: { data: PortfolioData }) {
  const reducedMotion = useReducedMotion();
  const storyRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: storyRef,
    offset: ["start start", "end end"],
  });
  const horizontalOffset = useTransform(scrollYProgress, [0, 1], ["0%", "-80%"]);
  const [activePanel, setActivePanel] = useState(0);
  const profile = data.profile;
  const socials = (data.socialLinks?.length ? data.socialLinks : DEFAULT_SOCIAL_LINKS)
    .filter((item) => item.is_public !== false);
  const projects = data.projects.filter((item) => item.is_public !== false);
  const featuredProject = projects.find((project) => project.featured) || projects[0];
  const featuredProjectUrl = featuredProject?.live_url || featuredProject?.github_url;
  const otherProjects = projects.filter((project) => project.id !== featuredProject?.id);
  const skills = data.skills.filter((item) => item.is_public !== false);
  const creativeWorks = data.creativeWorks.filter((item) => item.is_public !== false);
  const journey = [...data.experiences, ...data.education].filter(
    (item) => item.is_public !== false,
  );
  const achievements = data.achievements.filter((item) => item.is_public !== false);

  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    const panel = Math.min(4, Math.max(0, Math.round(progress * 4)));
    setActivePanel((current) => current === panel ? current : panel);
  });

  const reveal = (delay = 0) => ({
    initial: reducedMotion ? false : { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.18 },
    transition: { duration: reducedMotion ? 0.01 : 0.65, delay, ease: [0.22, 1, 0.36, 1] as const },
  });

  return (
    <main className="experience-site" id="home">
      <Navbar />

      <section className="experience-hero" aria-labelledby="hero-title">
        <div className="experience-hero-grain" aria-hidden="true" />
        <div className="experience-hero-inner">
          <motion.div className="experience-hero-copy" {...reveal()}>
            <p className="experience-eyebrow">
              <span className="experience-status-dot" />
              {profile.availability_label || "Programming · AI · Web"}
            </p>
            <p className="experience-overline">Personal portfolio <span>— 01 / 05</span></p>
            <h1 id="hero-title">ABUBAKR<span className="hero-period">.</span><span className="hero-dev">DEV</span></h1>
            <p className="experience-name">{profile.name}</p>
            <p className="experience-role">{profile.title}</p>
            <p className="experience-intro">{profile.bio}</p>
            <div className="experience-actions">
              <a className="experience-button experience-button-dark" href="#work" onClick={(event) => {
                event.preventDefault();
                scrollToSection("work", Boolean(reducedMotion));
              }}>
                Explore selected work <ArrowDownRight size={16} />
              </a>
              <a className="experience-button experience-button-light" href="#contact">
                Start a conversation <ArrowUpRight size={15} />
              </a>
            </div>
            <a className="experience-scroll-cue" href="#story-intro">
              <span>Scroll to explore</span><ArrowDown size={14} />
            </a>
          </motion.div>

          <motion.div className="experience-hero-art" {...reveal(0.12)}>
            <div className="sculpture-frame">
              <div className="sculpture-index" aria-hidden="true">FIG. 01 <span>FORM / 3D</span></div>
              <InteractiveSculpture reducedMotion={Boolean(reducedMotion)} />
              <span className="sculpture-caption">Move your cursor to explore</span>
            </div>
            <span className="experience-art-note" aria-hidden="true">A study in digital matter</span>
          </motion.div>
        </div>
        <div className="experience-hero-footer" aria-hidden="true">
          <span>Creative technology</span>
          <span>Thoughtful by design</span>
          <span>Always in progress</span>
        </div>
      </section>

      <section
        ref={storyRef}
        id="story"
        className={`experience-story${reducedMotion ? " experience-story-static" : ""}`}
        aria-label="Portfolio stories"
      >
        <div className="experience-story-sticky">
          <motion.div
            className="experience-story-track"
            style={{ x: reducedMotion ? "0%" : horizontalOffset }}
          >
            <article className="story-panel story-introduction" data-story-index="0" id="story-intro">
              <div className="story-panel-inner">
                <div className="story-index"><span>01</span> A point of view</div>
                <div className="story-intro-layout">
                  <div>
                    <p className="story-kicker">ABUBAKR.DEV / NOTES</p>
                    <h2>Making room for <em>better ideas.</em></h2>
                  </div>
                  <div className="story-intro-aside">
                    <p>{profile.bio}</p>
                    <a className="story-text-link" href="#about" onClick={(event) => {
                      event.preventDefault();
                      scrollToSection("about", Boolean(reducedMotion));
                    }}>A little about me <ArrowRight size={15} /></a>
                  </div>
                </div>
                <div className="story-bottomline"><span>Digital craft, with curiosity.</span><span>Scroll to move through the story <ArrowDown size={13} /></span></div>
              </div>
            </article>

            <article className="story-panel story-about" data-story-index="1" id="about">
              <div className="story-panel-inner story-about-layout">
                <div className="story-index"><span>02</span> The person behind the pixels</div>
                <div className="story-about-copy">
                  <p className="story-kicker">A BRIEF INTRODUCTION</p>
                  <h2>Curiosity is a <em>way of working.</em></h2>
                  <p className="story-body">{profile.bio}</p>
                  {profile.location && <p className="story-location">{profile.location}</p>}
                  <a className="story-text-link" href="#contact">Let’s connect <ArrowUpRight size={15} /></a>
                </div>
                <div className="about-portrait" aria-label={profile.avatar_url ? `${profile.name} portrait` : "Abstract portrait placeholder"}>
                  {profile.avatar_url ? (
                    <Image src={profile.avatar_url} alt={profile.name} fill sizes="(max-width: 760px) 90vw, 35vw" unoptimized />
                  ) : (
                    <>
                      <span className="portrait-monogram">
                        {profile.name.split(/\s+/).map((part) => part[0] || "").join("").slice(0, 2).toUpperCase()}
                      </span>
                      <span className="portrait-caption">A portrait, in progress</span>
                    </>
                  )}
                  <span className="portrait-frame-label">AO — {profile.name}</span>
                </div>
              </div>
            </article>

            <article className="story-panel story-skills" data-story-index="2" id="skills">
              <div className="story-panel-inner">
                <div className="story-index"><span>03</span> What I keep exploring</div>
                <div className="story-skills-heading">
                  <p className="story-kicker">AREAS OF FOCUS</p>
                  <h2>Different tools.<br /><em>One curious mind.</em></h2>
                </div>
                <div className="focus-composition">
                  {CORE_FOCUSES.map((focus) => (
                    <article className="focus-line" key={focus.number}>
                      <span>{focus.number}</span>
                      <div><h3>{focus.title}</h3><p>{focus.detail}</p></div>
                      <ArrowUpRight size={17} aria-hidden="true" />
                    </article>
                  ))}
                  {skills.length > 0 && (
                    <div className="skill-index" aria-label="Published skills">
                      <span className="skill-index-label">CURRENT TOOLKIT</span>
                      <div className="skill-index-list">
                        {skills.map((skill) => (
                          <span className="skill-pill" key={skill.id}>
                            {skill.name}{skill.category ? <small>{skill.category}</small> : null}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                <span className="skills-watermark" aria-hidden="true">01—03</span>
              </div>
            </article>

            <article className="story-panel story-work" data-story-index="3" id="work">
              <div className="story-panel-inner">
                <div className="story-index"><span>04</span> Selected work</div>
                <div className="work-panel-heading">
                  <div><p className="story-kicker">PROJECTS / CASE STUDIES</p><h2>Ideas, brought <em>to life.</em></h2></div>
                  <span className="work-count">{String(projects.length).padStart(2, "0")} <small>public projects</small></span>
                </div>
                {featuredProject ? (
                  <div className="featured-project">
                    <div className="featured-project-image">
                      {featuredProject.image_url ? (
                        <Image src={featuredProject.image_url} alt={featuredProject.title} fill sizes="(max-width: 760px) 90vw, 54vw" unoptimized />
                      ) : (
                        <span className="project-preview-mark" aria-hidden="true"><span>{featuredProject.title.slice(0, 1)}</span></span>
                      )}
                      <span className="project-image-label">PROJECT / {featuredProject.category || "SELECTED WORK"}</span>
                      {featuredProjectUrl && (
                        <a className="project-image-arrow" href={featuredProjectUrl} target="_blank" rel="noreferrer" aria-label={`View ${featuredProject.title}`}>
                          <ArrowUpRight size={17} />
                        </a>
                      )}
                    </div>
                    <div className="featured-project-copy">
                      <p className="story-kicker">{featuredProject.category || "PROJECT"}{featuredProject.project_date ? ` — ${featuredProject.project_date}` : ""}</p>
                      <h3>{featuredProject.title}</h3>
                      <p>{projectSummary(featuredProject)}</p>
                      {!!featuredProject.technologies?.length && (
                        <div className="project-tech-list">
                          {featuredProject.technologies.map((technology) => <span key={technology}>{technology}</span>)}
                        </div>
                      )}
                      <div className="project-link-list">
                        {featuredProject.live_url && <a href={featuredProject.live_url} target="_blank" rel="noreferrer">Live project <ArrowUpRight size={14} /></a>}
                        {featuredProject.github_url && <a href={featuredProject.github_url} target="_blank" rel="noreferrer">Source code <Github size={14} /></a>}
                      </div>
                      {featuredProject.description && featuredProject.description !== projectSummary(featuredProject) && (
                        <details className="project-case-study">
                          <summary>Read the case study <ArrowDown size={13} /></summary>
                          <p>{featuredProject.description}</p>
                        </details>
                      )}
                      {otherProjects.length > 0 && (
                        <a className="project-index-link" href="#project-index">
                          Explore the complete project index <ArrowUpRight size={13} />
                        </a>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="projects-empty-state">
                    <span className="empty-index">NO PROJECTS PUBLISHED</span>
                    <p>New work will find its place here when it’s ready to share.</p>
                    <span className="empty-line" aria-hidden="true" />
                  </div>
                )}
              </div>
            </article>

            <article className="story-panel story-playground" data-story-index="4" id="playground">
              <div className="story-panel-inner playground-layout">
                <div className="story-index"><span>05</span> Beyond the brief</div>
                <div className="playground-copy">
                  <p className="story-kicker">CREATIVE PLAYGROUND</p>
                  <h2>Where code takes<br />a <em>different shape.</em></h2>
                  <p className="story-body">
                    A space for visual experiments and unexpected connections between technology and creativity.
                  </p>
                  {creativeWorks.length > 0 ? (
                    <div className="creative-work-list">
                      {creativeWorks.slice(0, 3).map((work, index) => (
                        <div className="creative-work-item" key={String(work.id || index)}>
                          <span>{String(index + 1).padStart(2, "0")}</span>
                          <strong>{textValue(work.title)}</strong>
                          {textValue(work.link) ? <a href={textValue(work.link)} target="_blank" rel="noreferrer" aria-label={`View ${textValue(work.title)}`}><ArrowUpRight size={14} /></a> : <span aria-hidden="true"><ArrowUpRight size={14} /></span>}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <span className="playground-empty">Creative work will appear here when published.</span>
                  )}
                </div>
                <div className="playground-art">
                  <InteractiveSculpture reducedMotion={Boolean(reducedMotion)} />
                  <span className="playground-art-caption">FORM STUDY / 01</span>
                </div>
                {creativeWorks.length > 0 && typeof creativeWorks[0]?.image_url === "string" && (
                  <div className="playground-work-image">
                    <Image src={String(creativeWorks[0].image_url)} alt={textValue(creativeWorks[0].title)} fill sizes="(max-width: 760px) 90vw, 28vw" unoptimized />
                  </div>
                )}
              </div>
            </article>
          </motion.div>

          <div className="story-progress" aria-label={`Story panel ${activePanel + 1} of 5`}>
            <div className="story-progress-track"><motion.span style={{ scaleX: scrollYProgress, transformOrigin: "left" }} /></div>
            <span>0{activePanel + 1} <i>/</i> 05</span>
          </div>
          <div className="story-edge-label" aria-hidden="true">ABUBAKR.DEV / PORTFOLIO</div>
        </div>
      </section>

      {otherProjects.length > 0 && (
        <motion.section id="project-index" className="experience-project-index" {...reveal()}>
          <div className="project-index-inner">
            <div className="project-index-heading">
              <div><p className="story-kicker">MORE SELECTED WORK</p><h2>The project index.</h2></div>
              <span>{String(projects.length).padStart(2, "0")}<small>published projects</small></span>
            </div>
            <div className="project-index-list">
              {otherProjects.map((project) => (
                <article className="project-index-row" key={project.id}>
                  <span className="project-index-number">{String(projects.findIndex((item) => item.id === project.id) + 1).padStart(2, "0")}</span>
                  <div className="project-index-visual">
                    {project.image_url ? (
                      <Image src={project.image_url} alt={project.title} fill sizes="160px" unoptimized />
                    ) : (
                      <span aria-hidden="true">{project.title.slice(0, 1)}</span>
                    )}
                  </div>
                  <div className="project-index-copy">
                    <p className="story-kicker">{project.category || "PROJECT"}{project.project_date ? ` — ${project.project_date}` : ""}</p>
                    <h3>{project.title}</h3>
                    {projectSummary(project) && <p>{projectSummary(project)}</p>}
                    {!!project.technologies?.length && (
                      <div className="project-tech-list">
                        {project.technologies.map((technology) => <span key={technology}>{technology}</span>)}
                      </div>
                    )}
                    {project.description && project.description !== projectSummary(project) && (
                      <details className="project-case-study">
                        <summary>Read the case study <ArrowDown size={13} /></summary>
                        <p>{project.description}</p>
                      </details>
                    )}
                    <div className="project-link-list">
                      {project.live_url && <a href={project.live_url} target="_blank" rel="noreferrer">Live project <ArrowUpRight size={14} /></a>}
                      {project.github_url && <a href={project.github_url} target="_blank" rel="noreferrer">Source code <Github size={14} /></a>}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </motion.section>
      )}

      {(journey.length > 0 || achievements.length > 0) && (
        <motion.section id="experience" className="experience-timeline-section" {...reveal()}>
          <div className="experience-section-inner">
            <div className="experience-section-heading">
              <p className="story-kicker">THE PATH SO FAR</p>
              <h2>Selected milestones.</h2>
            </div>
            <div className="experience-timeline">
              {journey.map((item, index) => {
                const startDate = textValue(item.start_date);
                const endDate = textValue(item.end_date);
                const title = textValue(item.role) || textValue(item.program) || textValue(item.title);
                const organization = textValue(item.company) || textValue(item.institution);
                return (
                  <article className="experience-timeline-row" key={String(item.id || index)}>
                    <span>{startDate}{endDate ? ` — ${endDate}` : item.is_current ? " — Present" : ""}</span>
                    <div><h3>{title}</h3><p>{organization}{textValue(item.description) ? ` / ${textValue(item.description)}` : ""}</p></div>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </article>
                );
              })}
              {achievements.map((item, index) => (
                <article className="experience-timeline-row" key={String(item.id || `achievement-${index}`)}>
                  <span>{textValue(item.date) || "Milestone"}</span>
                  <div><h3>{textValue(item.title)}</h3><p>{textValue(item.description)}</p></div>
                  {textValue(item.link) ? <a href={textValue(item.link)} target="_blank" rel="noreferrer" aria-label={`Read more about ${textValue(item.title)}`}><ArrowUpRight size={15} /></a> : <ArrowUpRight size={15} aria-hidden="true" />}
                </article>
              ))}
            </div>
          </div>
        </motion.section>
      )}

      <motion.section id="contact" className="experience-contact-section" {...reveal()}>
        <div className="experience-contact-inner">
          <div className="experience-contact-copy">
            <p className="story-kicker">HAVE SOMETHING IN MIND?</p>
            <h2>Let’s make<br /><em>it meaningful.</em></h2>
            <p className="experience-contact-intro">For a collaboration, a question, or simply to say hello — my inbox is open.</p>
            <div className="experience-social-list">
              {socials.map((social) => {
                const Icon = iconFor(social.platform);
                return (
                  <a href={social.url} key={`${social.platform}-${social.url}`} target="_blank" rel="noreferrer">
                    <span><Icon size={15} />{social.label || social.platform}</span><ArrowUpRight size={14} />
                  </a>
                );
              })}
              <a href="/admin/login"><span>Admin dashboard</span><ArrowUpRight size={14} /></a>
            </div>
          </div>
          <div className="experience-contact-form">
            <div className="contact-form-heading"><span>01 / MESSAGE</span><span>DIRECT CONTACT</span></div>
            <ContactForm />
          </div>
        </div>
      </motion.section>

      <footer className="experience-footer">
        <div className="experience-footer-inner">
          <a className="experience-footer-brand" href="#home">ABUBAKR<span>.</span>DEV</a>
          <span>{profile.name} <i>—</i> {profile.title}</span>
          <a href="#home">Back to the beginning <ArrowUpRight size={14} /></a>
          <small>© {new Date().getFullYear()} {profile.name}</small>
        </div>
      </footer>
    </main>
  );
}
