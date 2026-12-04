import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const tl = gsap.timeline({ defaults: { duration: 0.5, ease: "power2.out" } });

        tl.from("h1", { y: 60, opacity: 0, duration: 1, ease: "bounce.out" })
            .from("nav a", { y: -20, opacity: 0, duration: 0.5, stagger: 0.2 }, "-=0.5")
            .from("main section", { y: 20, opacity: 0, duration: 0.5, stagger: 0.2 }, "-=0.3");

        // Dark Mode Toggle Script
        const togglebutton = document.querySelector('.toggledark');
        const html = document.querySelector('html');

        if (togglebutton) {
            togglebutton.addEventListener("click", () => {
                const isDark = document.documentElement.classList.toggle("dark");
                togglebutton.setAttribute("aria-pressed", String(isDark));

                gsap.to(togglebutton, {
                    rotation: "+=360",
                    duration: 0.8,
                    ease: "back.out(1.7)",
                    overwrite: "auto"
                });

                tl.restart();
            });
        }