"use strict";
// Source for enhance.js. Rebuild with: npx -p typescript tsc -p .
(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // ----- Hero background: GLSL grid with pulses travelling like requests -----
    const fragment = `
    precision mediump float;
    uniform vec2 size, mouse;
    uniform float time;
    float hash(float n) { return fract(sin(n) * 43758.5453); }
    void main() {
      vec2 p = gl_FragCoord.xy;
      vec2 cell = abs(fract(p / 48.0) - 0.5) * 48.0;
      float grid = step(23.0, max(cell.x, cell.y));
      float row = floor(p.y / 48.0);
      float head = fract(time * (0.04 + 0.08 * hash(row)) + hash(row + 7.0)) * (size.x + 200.0);
      float d = head - p.x;
      float pulse = step(23.0, cell.y) * step(0.0, d) * exp(-d / 60.0) * step(0.55, hash(row + 3.0));
      float col = floor(p.x / 48.0);
      float vhead = fract(time * (0.03 + 0.06 * hash(col + 11.0)) + hash(col + 5.0)) * (size.y + 200.0);
      float vd = vhead - (size.y - p.y);
      float vpulse = step(23.0, cell.x) * step(0.0, vd) * exp(-vd / 50.0) * step(0.75, hash(col + 9.0));
      float glow = exp(-distance(p, mouse) / 170.0);
      float alpha = grid * (0.09 + glow * 0.5) + (pulse + vpulse) * 0.7;
      gl_FragColor = vec4(vec3(0.145, 0.388, 0.922) * alpha, alpha);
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
        resize();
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
    const hero = document.querySelector(".hero-section");
    if (hero)
        startBackground(hero);
    startTerminal();
    startMagnets();
})();
