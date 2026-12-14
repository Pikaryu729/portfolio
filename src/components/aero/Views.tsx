import ContactForm from "@/components/ContactForm";
import { projects, type Project } from "@/lib/projects";
import { site } from "@/lib/site";
import { Icon, Orb } from "./Icons";
import styles from "./Aero.module.css";

const projectBadges: Record<
  string,
  { label: string; color: string; mark: string }
> = {
  pandatrace: { label: "Data pipeline tracing", color: "#0a89df", mark: "▥" },
  sonix: { label: "Async web framework", color: "#78be03", mark: "≈" },
  typesafe: { label: "Terminal typing races", color: "#ef8a00", mark: "›_" },
  openrep: { label: "Strength training tracker", color: "#8d56db", mark: "↗" },
};

function badgeFor(project: Project) {
  return (
    projectBadges[project.title] ?? {
      label: project.category,
      color: project.accent[0],
      mark: project.monogram,
    }
  );
}

const socialBadges: Record<string, { color: string; mark: string }> = {
  GitHub: { color: "#303947", mark: "GH" },
  LinkedIn: { color: "#0576b4", mark: "in" },
  X: { color: "#122339", mark: "X" },
  Instagram: { color: "#db4888", mark: "◎" },
};

export function SocialLinks() {
  return site.socials.map(({ label, url }) => (
    <a key={url} className={styles.tile} href={url}>
      <Orb {...(socialBadges[label] ?? { color: "#0a89df", mark: label[0] })} />
      {label === "X" ? "X / Twitter" : label}
    </a>
  ));
}

function Toolkit() {
  const tools = [
    "Python",
    "TypeScript",
    "Go",
    "Node.js",
    "React",
    "Next.js",
    "FastAPI",
    "PostgreSQL",
    "Docker",
    "AWS",
    "Claude Code",
    "Codex",
  ];
  const colors = Object.values(projectBadges).map(({ color }) => color);
  return (
    <div className={styles.content}>
      <h2>My toolkit</h2>
      <p>
        I build products end to end, from backend systems to interfaces. These
        are the tools I use along the way.
      </p>
      <div className={styles.grid}>
        {tools.map((tool, index) => (
          <div className={styles.tile} key={tool}>
            <Orb color={colors[index % colors.length]} mark={tool[0]} />
            {tool}
          </div>
        ))}
      </div>
    </div>
  );
}

function Resume({ url }: { url: string }) {
  return (
    <a className={styles.action} href={url} download>
      <Icon name="paper" />
      Résumé
    </a>
  );
}

function Contact({ resumeUrl }: { resumeUrl: string }) {
  return (
    <div className={`${styles.content} ${styles.contact}`}>
      <h2>Get in touch</h2>
      <p>
        Have a project in mind or a role to fill? I’d love to hear about it.
      </p>
      <ContactForm />
      <h2>Find me online</h2>
      <div className={styles.grid}>
        <SocialLinks />
      </div>
      <div className={styles.row}>
        <Resume url={resumeUrl} />
      </div>
    </div>
  );
}

type ViewProps = {
  view: string;
  project?: Project;
  resumeUrl: string;
  navigate: (view: string) => void;
};

export default function Views({
  view,
  project,
  resumeUrl,
  navigate,
}: ViewProps) {
  if (view === "skills") return <Toolkit />;
  if (view === "contact") return <Contact resumeUrl={resumeUrl} />;
  if (project) {
    const badge = badgeFor(project);
    return (
      <div className={styles.content}>
        <h2>{project.title}</h2>
        <div className={styles.item}>
          <Orb {...badge} />
          <strong>
            {badge.label} · {project.technologies[0]}
          </strong>
        </div>
        <p>{project.description}</p>
        <div className={styles.row}>
          <a
            className={`${styles.action} ${styles.primary}`}
            href={project.githubUrl}
          >
            View on GitHub ↗
          </a>
          {project.liveUrl && (
            <a className={styles.action} href={project.liveUrl}>
              {project.liveLabel ?? "Open project"} ↗
            </a>
          )}
        </div>
        <p>
          <button
            className={styles.action}
            onClick={() => navigate("projects")}
          >
            ← All projects
          </button>
        </p>
      </div>
    );
  }

  const home = view === "home";
  return (
    <>
      {home && (
        <div className={styles.hero}>
          <Icon name="hero" className={styles.earth} />
          <h1>{site.name}</h1>
          <div className={styles.role}>{site.role}</div>
          <div className={styles.status}>Available for new opportunities</div>
          <div className={styles.row}>
            <button
              className={`${styles.action} ${styles.primary}`}
              onClick={() => navigate("contact")}
            >
              <Icon name="mail" />
              Contact me
            </button>
            <Resume url={resumeUrl} />
          </div>
        </div>
      )}
      <div className={styles.content}>
        <h2>My projects</h2>
        <div className={home ? styles.grid : undefined}>
          {projects.map((item) => {
            const badge = badgeFor(item);
            return (
              <button
                key={item.title}
                className={styles.item}
                onClick={() => navigate(item.title)}
              >
                <Orb {...badge} />
                <span>
                  <strong>{item.title}</strong>
                  <small>
                    {badge.label}
                    {!home && ` · ${item.technologies[0]}`}
                  </small>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
