"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { projects } from "@/lib/projects";
import { site } from "@/lib/site";
import { Icon, IconDefinitions } from "./Icons";
import Taskbar, { sections } from "./Taskbar";
import Views, { SocialLinks } from "./Views";
import styles from "./Aero.module.css";

const home = { view: "home", index: 0, last: 0 };

function readView() {
  const hash = window.location.hash.slice(1).toLowerCase();
  if (hash === "toolkit") return "skills";
  return sections.some(({ id }) => id === hash) ||
    projects.some(({ title }) => title === hash)
    ? hash
    : "home";
}

export default function AeroPortfolio({ resumeUrl }: { resumeUrl: string }) {
  const router = useRouter();
  const [location, setLocation] = useState(home);
  const [minimized, setMinimized] = useState(false);
  const [maximized, setMaximized] = useState(false);
  const main = useRef<HTMLElement>(null);
  const { view, index, last } = location;
  const project = projects.find(({ title }) => title === view);
  const section = sections.find(
    ({ id }) => id === (project ? "projects" : view),
  );

  useEffect(() => {
    function sync() {
      if (window.location.hash === "#bad-apple") {
        router.replace("/classic#bad-apple");
        return;
      }
      const view = readView();
      const index = window.history.state?.aeroIndex ?? 0;
      setLocation((previous) => ({
        view,
        index,
        last: Math.max(index, previous.last),
      }));
      setMinimized(false);
    }
    sync();
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
    };
  }, [router]);

  useEffect(() => {
    if (!minimized) window.scrollTo({ top: 0, behavior: "instant" });
  }, [view, minimized]);

  function navigate(next: string) {
    setMinimized(false);
    if (view !== next) {
      window.history.pushState({ aeroIndex: index + 1 }, "", `#${next}`);
      setLocation({ view: next, index: index + 1, last: index + 1 });
    }
    main.current?.focus({ preventScroll: true });
  }

  function close() {
    window.history.replaceState({ aeroIndex: 0 }, "", "#home");
    setLocation(home);
    setMinimized(true);
    setMaximized(false);
  }

  return (
    <div className={styles.aero}>
      <IconDefinitions />
      <div className={styles.desktop}>
        <div
          id="portfolio-window"
          hidden={minimized}
          className={`${styles.glass} ${maximized ? styles.maximized : ""}`}
        >
          <header className={styles.titlebar}>
            <Icon name="globe" />
            {site.name} — Portfolio
            <button aria-label="Minimize" onClick={() => setMinimized(true)}>
              −
            </button>
            <button
              aria-label={maximized ? "Restore size" : "Maximize"}
              onClick={() => setMaximized(!maximized)}
            >
              □
            </button>
            <button aria-label="Close" onClick={close}>
              ×
            </button>
          </header>
          <div className={styles.bar}>
            <button
              className={styles.round}
              aria-label="Back"
              disabled={index === 0}
              onClick={() => window.history.back()}
            >
              ←
            </button>
            <button
              className={styles.round}
              aria-label="Forward"
              disabled={index === last}
              onClick={() => window.history.forward()}
            >
              →
            </button>
            <div className={styles.path}>
              <Icon name="folder" />
              <button onClick={() => navigate("home")}>{site.name}</button>
              <span>▸</span>
              <b>{project?.title ?? section?.name}</b>
            </div>
          </div>
          <div className={styles.shell}>
            <nav className={styles.navigation} aria-label="Portfolio">
              <b>Portfolio</b>
              {sections.map(({ id, icon, name }) => (
                <button
                  key={id}
                  aria-current={section?.id === id ? "page" : undefined}
                  onClick={() => navigate(id)}
                >
                  <Icon name={icon} />
                  {name}
                </button>
              ))}
              <b>Connect</b>
              <div className={styles.links}>
                <SocialLinks />
              </div>
            </nav>
            <main
              ref={main}
              aria-live="polite"
              tabIndex={-1}
              className="outline-none"
            >
              <Views
                view={view}
                project={project}
                navigate={navigate}
                resumeUrl={resumeUrl}
              />
            </main>
          </div>
          <footer className={styles.statusbar}>
            <span>
              {site.name} &nbsp; • &nbsp; {site.role}
            </span>
            <span>{projects.length} projects</span>
          </footer>
        </div>
      </div>
      <Taskbar
        navigate={navigate}
        minimized={minimized}
        minimize={() => setMinimized(true)}
        toggleWindow={() => setMinimized(!minimized)}
      />
    </div>
  );
}
