import { FaGithub, FaInstagram, FaLinkedinIn } from "react-icons/fa6";
import "./styles/SocialIcons.css";
import { config } from "../config";
import { useEffect } from "react";

const SocialIcons = () => {
  useEffect(() => {
    const social = document.getElementById("social") as HTMLElement;
    if (!social) return;

    const cleanups: (() => void)[] = [];

    social.querySelectorAll<HTMLElement>("span").forEach((item) => {
      const link = item.querySelector("a") as HTMLElement;
      if (!link) return;

      const size = item.getBoundingClientRect();
      let mouseX = size.width / 2;
      let mouseY = size.height / 2;
      let currentX = 0;
      let currentY = 0;

      let rafId = 0;
      let running = true;
      const updatePosition = () => {
        currentX += (mouseX - currentX) * 0.1;
        currentY += (mouseY - currentY) * 0.1;
        link.style.setProperty("--siLeft", `${currentX}px`);
        link.style.setProperty("--siTop", `${currentY}px`);
        rafId = requestAnimationFrame(updatePosition);
      };

      const onMouseMove = (e: MouseEvent) => {
        // re-read on every move so scroll/resize never leave a stale rect
        const rect = item.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        if (x < 40 && x > 10 && y < 40 && y > 5) {
          mouseX = x;
          mouseY = y;
        } else {
          mouseX = rect.width / 2;
          mouseY = rect.height / 2;
        }
      };

      // Pause the loop while the icons are off screen
      const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting && !running) {
          running = true;
          rafId = requestAnimationFrame(updatePosition);
        } else if (!entry.isIntersecting && running) {
          running = false;
          cancelAnimationFrame(rafId);
        }
      });
      observer.observe(item);

      document.addEventListener("mousemove", onMouseMove);
      updatePosition();

      cleanups.push(() => {
        running = false;
        cancelAnimationFrame(rafId);
        observer.disconnect();
        document.removeEventListener("mousemove", onMouseMove);
      });
    });

    return () => cleanups.forEach((fn) => fn());
  }, []);

  return (
    <div className="icons-section" aria-hidden="false">
      <div className="social-icons" data-cursor="icons" id="social">
        <span>
          <a href={config.social.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
            <FaGithub />
          </a>
        </span>
        <span>
          <a href={config.social.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
            <FaLinkedinIn />
          </a>
        </span>
        <span>
          <a href={config.social.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
            <FaInstagram />
          </a>
        </span>
      </div>
    </div>
  );
};

export default SocialIcons;
