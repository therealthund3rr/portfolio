import { useEffect, useRef } from "react";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import { lenis } from "./Navbar";
import "./styles/WorkModal.css";

type WorkProject = {
  title: string;
  tech: string;
  desc: string;
  descLong: string;
  status: string;
  gradient: [string, string];
  screenshot?: string;
  screenshots?: string[];
  logo?: string;
  logoPosition?: string;
  logoSize?: string;
  code?: string;
  demo?: string;
};

type WorkModalProps = {
  project: WorkProject | null;
  onClose: () => void;
};

const statusLabel: Record<string, string> = {
  active: "Active",
  wip: "In Progress",
  shipped: "Shipped",
  completed: "Completed",
};

const WorkModal = ({ project, onClose }: WorkModalProps) => {
  const overlayRef = useRef<HTMLDivElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const scrollbarWidthRef = useRef(0);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const closingRef = useRef(false);

  useEffect(() => {
    if (!project || !overlayRef.current || !modalRef.current) return;

    // Remember the opener (the work card) so focus can return to it on close
    openerRef.current = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus({ preventScroll: true });

    // Lock page scroll without moving it: position:fixed on body would reset
    // window.scrollY to 0 and make every ScrollTrigger rewind behind the overlay.
    closingRef.current = false;
    scrollbarWidthRef.current = window.innerWidth - document.documentElement.clientWidth;
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    if (scrollbarWidthRef.current > 0) {
      document.body.style.paddingRight = `${scrollbarWidthRef.current}px`;
    }

    // Disable ScrollTrigger pin without resetting progress
    ScrollTrigger.getById("work-scroll")?.disable(false, false);

    // Animate in
    gsap.fromTo(overlayRef.current, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power2.out" });
    gsap.fromTo(modalRef.current, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.35, ease: "power3.out" });

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleClose();
        return;
      }
      if (e.key !== "Tab" || !modalRef.current) return;
      // Keep Tab focus inside the dialog
      const focusable = Array.from(
        modalRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), [tabindex]:not([tabindex='-1'])")
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (!modalRef.current.contains(active)) {
        e.preventDefault();
        first.focus();
      } else if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => {
      window.removeEventListener("keydown", handleEsc);
      // Safety net if the modal unmounts without handleClose: never leave the page locked
      unlockPage();
    };
  }, [project]);

  const unlockPage = () => {
    document.documentElement.style.overflow = "";
    document.body.style.paddingRight = "";
    lenis?.start();
  };

  const handleClose = () => {
    if (!overlayRef.current || !modalRef.current || closingRef.current) return;
    closingRef.current = true;

    gsap.to(modalRef.current, { opacity: 0, y: 10, duration: 0.18, ease: "power2.in" });
    gsap.to(overlayRef.current, {
      opacity: 0,
      duration: 0.22,
      ease: "power2.in",
      onComplete: () => {
        unlockPage();
        openerRef.current?.focus({ preventScroll: true });
        // Re-enable without resetting progress or refreshing
        ScrollTrigger.getById("work-scroll")?.enable(false, false);
        onClose();
      },
    });
  };

  if (!project) return null;

  return (
    <div className="work-modal-overlay" ref={overlayRef} onClick={handleClose}>
      <div
        className="work-modal"
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="work-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="work-modal-header"
          style={{ background: `linear-gradient(135deg, ${project.gradient[0]}, ${project.gradient[1]})` }}
        >
          {project.screenshots && project.screenshots.length > 1 ? (
            <div className="work-modal-screenshots-row">
              {project.screenshots.map((src, i) => (
                <img key={i} src={src} alt={`${project.title} ${i + 1}`} className="work-modal-screenshot-item" />
              ))}
            </div>
          ) : project.screenshots && project.screenshots.length === 1 ? (
            <img src={project.screenshots[0]} alt={project.title} className="work-modal-screenshot" />
          ) : project.screenshot ? (
            <img src={project.screenshot} alt={project.title} className="work-modal-screenshot" />
          ) : (
            <div className="work-modal-abbr">
              {project.title.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()}
            </div>
          )}
          <button ref={closeBtnRef} className="work-modal-close" onClick={handleClose} aria-label="Close">
            ×
          </button>
        </div>
        <div className="work-modal-body" data-lenis-prevent>
          <div className="work-modal-meta">
            <span className={`work-modal-status work-status-${project.status}`}>
              {statusLabel[project.status] ?? project.status}
            </span>
            <span className="work-modal-tech">{project.tech}</span>
          </div>
          <h2 className="work-modal-title" id="work-modal-title">{project.title}</h2>
          <p className="work-modal-desc">{project.descLong}</p>
          {(project.code || project.demo) && (
            <div className="work-modal-links">
              {project.code && (
                <a href={project.code} target="_blank" rel="noopener noreferrer" className="work-modal-link">
                  Code <span aria-hidden="true">↗</span>
                </a>
              )}
              {project.demo && (
                <a href={project.demo} target="_blank" rel="noopener noreferrer" className="work-modal-link">
                  Live demo <span aria-hidden="true">↗</span>
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WorkModal;
