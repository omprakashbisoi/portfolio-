"use strict";
// Source for enhance.js. Rebuild with: npx -p typescript tsc -p .
(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // ----- Hero background: flowing gradient that follows the site theme -----
    // Dark theme: deep purple with violet currents and faint scanlines.
    // Light theme: soft pastel sky/teal wash with no lines, so dark text stays readable.
    const fragment = `
    precision mediump float;
    uniform vec2 size, mouse;
    uniform float time, dark;
    void main() {
      vec2 uv = gl_FragCoord.xy / size;
      vec2 q = vec2(uv.x * size.x / size.y, uv.y) * 0.75;
      float t = time * 0.12;
      vec2 w = q + 0.28 * vec2(sin(q.y * 2.3 + t * 1.7) + sin(q.y * 4.1 - t),
                               cos(q.x * 1.9 - t * 1.3) + sin(q.x * 3.7 + t * 0.8));
      float a = 0.5 + 0.5 * sin(w.x * 1.6 + t * 2.0 + sin(w.y * 2.0 + t));
      float b = 0.5 + 0.5 * sin(w.y * 2.2 - t * 1.4 + cos(w.x * 1.4 - t));
      vec2 m = mouse / size.y * 0.75;
      float glow = exp(-distance(q, m) * 3.5);

      vec3 deep = vec3(0.035, 0.01, 0.075);
      vec3 navy = vec3(0.13, 0.03, 0.30);
      vec3 blue = vec3(0.26, 0.08, 0.54);
      vec3 teal = vec3(0.46, 0.18, 0.74);
      vec3 d = mix(deep, navy, b);
      d = mix(d, blue, smoothstep(0.35, 0.9, a) * 0.7);
      d = mix(d, teal, smoothstep(0.5, 1.0, a * b + 0.3 * (1.0 - uv.x)) * 0.65);
      d += teal * glow * 0.18;
      d *= mix(0.1, 1.0, smoothstep(1.1, 0.3, uv.x));
      d *= mix(0.6, 1.0, smoothstep(0.0, 0.4, uv.y));
      d *= 0.97 + 0.03 * sin(gl_FragCoord.x * 1.5708);

      vec3 paper = vec3(0.975, 0.985, 1.0);
      vec3 sky = vec3(0.86, 0.92, 1.0);
      vec3 lblue = vec3(0.74, 0.84, 0.99);
      vec3 lteal = vec3(0.76, 0.94, 0.95);
      vec3 l = mix(paper, sky, b * 0.8);
      l = mix(l, lblue, smoothstep(0.4, 0.95, a) * 0.55);
      l = mix(l, lteal, smoothstep(0.5, 1.0, a * b + 0.3 * (1.0 - uv.x)) * 0.6);
      l = mix(l, lteal, glow * 0.25);
      l = mix(l, paper, smoothstep(0.35, 1.1, uv.x) * 0.55);

      gl_FragColor = vec4(mix(l, d, dark), 1.0);
    }`;
    function startBackground(hero) {
        const canvas = document.createElement("canvas");
        canvas.className = "hero-canvas";
        canvas.setAttribute("aria-hidden", "true");
        const gl = canvas.getContext("webgl");
        if (!gl)
            return;
        const program = gl.createProgram();
        const sources = [
            [gl.VERTEX_SHADER, "attribute vec2 v; void main() { gl_Position = vec4(v, 0.0, 1.0); }"],
            [gl.FRAGMENT_SHADER, fragment],
        ];
        for (const [type, code] of sources) {
            const shader = gl.createShader(type);
            gl.shaderSource(shader, code);
            gl.compileShader(shader);
            gl.attachShader(program, shader);
        }
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS))
            return;
        gl.useProgram(program);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const v = gl.getAttribLocation(program, "v");
        gl.enableVertexAttribArray(v);
        gl.vertexAttribPointer(v, 2, gl.FLOAT, false, 0, 0);
        hero.prepend(canvas);
        const uSize = gl.getUniformLocation(program, "size");
        const uMouse = gl.getUniformLocation(program, "mouse");
        const uTime = gl.getUniformLocation(program, "time");
        const uDark = gl.getUniformLocation(program, "dark");
        const root = document.documentElement;
        const setTheme = () => {
            gl.uniform1f(uDark, root.getAttribute("data-theme") === "dark" ? 1 : 0);
            if (!frame)
                draw(performance.now());
        };
        let mx = -999, my = -999, visible = true, frame = 0;
        const draw = (ms) => {
            gl.uniform2f(uMouse, mx, my);
            gl.uniform1f(uTime, ms / 1000);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
            frame = visible && !calm ? requestAnimationFrame(draw) : 0;
        };
        const resize = () => {
            canvas.width = hero.clientWidth;
            canvas.height = hero.clientHeight;
            gl.viewport(0, 0, canvas.width, canvas.height);
            gl.uniform2f(uSize, canvas.width, canvas.height);
            if (!frame)
                draw(performance.now());
        };
        hero.addEventListener("pointermove", (e) => {
            const r = hero.getBoundingClientRect();
            mx = e.clientX - r.left;
            my = r.bottom - e.clientY;
        });
        window.addEventListener("resize", resize);
        new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            if (visible && !frame)
                frame = requestAnimationFrame(draw);
        }).observe(hero);
        new MutationObserver(setTheme).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
        resize();
        setTheme();
    }
    // ----- Terminal: visitors explore the portfolio by typing commands -----
    function startTerminal() {
        const open = document.createElement("button");
        open.type = "button";
        open.className = "term-open";
        open.textContent = ">_ Terminal";
        const dialog = document.createElement("dialog");
        dialog.className = "term";
        dialog.setAttribute("aria-label", "Portfolio terminal");
        dialog.innerHTML = `
      <div class="term-bar"><span>visitor@portfolio</span><button type="button">Close</button></div>
      <pre class="term-out" aria-live="polite">Type "help" and press Enter.\n</pre>
      <label class="term-line">$ <input autocomplete="off" spellcheck="false" aria-label="Command"></label>`;
        document.body.append(open, dialog);
        const out = dialog.querySelector("pre");
        const input = dialog.querySelector("input");
        const list = (selector) => Array.from(document.querySelectorAll(selector), (el) => "- " + el.textContent.trim().replace(/\s+/g, " ")).join("\n");
        const commands = {
            help: () => "about, experience, projects, facts, contact, clear, exit",
            about: () => document.querySelector(".hero-subtitle").textContent.trim().replace(/\s+/g, " "),
            experience: () => list(".exp-role, .exp-company, .exp-period"),
            projects: () => list(".project-title"),
            facts: () => list(".fact-row"),
            contact: () => {
                var _a;
                dialog.close();
                (_a = document.getElementById("contact")) === null || _a === void 0 ? void 0 : _a.scrollIntoView();
                return "";
            },
            clear: () => (out.textContent = ""),
            exit: () => (dialog.close(), ""),
        };
        const history = [];
        let index = 0;
        input.addEventListener("keydown", (e) => {
            var _a;
            if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                e.preventDefault();
                index = Math.max(0, Math.min(history.length, index + (e.key === "ArrowUp" ? -1 : 1)));
                input.value = (_a = history[index]) !== null && _a !== void 0 ? _a : "";
            }
            if (e.key !== "Enter")
                return;
            e.preventDefault();
            const name = input.value.trim().toLowerCase();
            input.value = "";
            if (!name)
                return;
            index = history.push(name);
            out.textContent += `$ ${name}\n`;
            const run = Object.prototype.hasOwnProperty.call(commands, name) ? commands[name] : undefined;
            const result = run ? run() : `Unknown command: ${name}. Type "help".`;
            if (result)
                out.textContent += result + "\n";
            out.scrollTop = out.scrollHeight;
        });
        open.addEventListener("click", () => { dialog.showModal(); input.focus(); });
        dialog.querySelector("button").addEventListener("click", () => dialog.close());
    }
    // ----- Magnetic buttons -----
    function startMagnets() {
        if (calm || !window.matchMedia("(pointer: fine)").matches)
            return;
        document.querySelectorAll(".hero-actions .btn").forEach((btn) => {
            btn.addEventListener("pointermove", (e) => {
                const r = btn.getBoundingClientRect();
                btn.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.15}px ${(e.clientY - r.top - r.height / 2) * 0.3}px`;
            });
            btn.addEventListener("pointerleave", () => (btn.style.translate = ""));
        });
    }
    // ----- Typing role line (shown in the dark theme) -----
    function startTyping(el) {
        const roles = (el.dataset.roles || "").split("|").filter(Boolean);
        if (roles.length < 2 || calm)
            return;
        let index = 0, length = roles[0].length, deleting = false;
        const tick = () => {
            const word = roles[index];
            if (!deleting && length === word.length) {
                deleting = true;
                setTimeout(tick, 1800);
                return;
            }
            if (deleting && length === 0) {
                deleting = false;
                index = (index + 1) % roles.length;
            }
            length += deleting ? -1 : 1;
            el.textContent = roles[index].slice(0, length);
            setTimeout(tick, deleting ? 45 : 95);
        };
        setTimeout(tick, 1800);
    }
    const typing = document.querySelector(".typing-text");
    if (typing)
        startTyping(typing);
    const hero = document.querySelector(".hero-section");
    if (hero)
        startBackground(hero);
    startTerminal();
    startMagnets();
})();
