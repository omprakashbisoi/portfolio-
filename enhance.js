"use strict";
// Source for enhance.js. Rebuild with: npx -p typescript tsc -p .
(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // ----- Hero background: serene soft mist (light) & cursor-lit fluid aurora (dark) -----
    const fragment = `
    precision mediump float;
    uniform vec2 size, mouse;
    uniform float time, dark;
    void main() {
      vec2 p = gl_FragCoord.xy;
      vec2 safeSize = max(size, vec2(1.0));
      float minDim = max(min(safeSize.x, safeSize.y), 1.0);
      vec2 uv = p / safeSize;
      vec2 st = (p - 0.5 * safeSize) / minDim;
      vec2 mNorm = (mouse - 0.5 * safeSize) / minDim;

      float dist = length(st - mNorm);
      float spot = exp(-dist * dist * 3.1);
      float aura = exp(-dist * dist * 1.05);
      float edge = smoothstep(0.0, 0.20, uv.x) * smoothstep(1.0, 0.80, uv.x)
                 * smoothstep(0.0, 0.22, uv.y) * smoothstep(1.0, 0.78, uv.y);

      float t = time * 0.32;
      vec2 q = st * 2.0 + 0.22 * (st - mNorm) * spot;
      float w1 = sin(q.x * 2.2 + t + 1.1 * sin(q.y * 1.8 - t * 0.7));
      float w2 = cos(q.y * 2.3 - t * 0.8 + 1.15 * cos(q.x * 1.7 + t * 0.6));
      float flow = 0.5 + 0.5 * sin(w1 * 1.35 + w2 * 1.35 + t * 0.45);

      if (dark > 0.5) {
        vec2 cell = abs(fract(p / 48.0) - 0.5) * 48.0;
        float grid = step(23.0, max(cell.x, cell.y));
        vec3 deepBg = vec3(0.015, 0.03, 0.075);
        vec3 cobalt = vec3(0.08, 0.28, 0.72);
        vec3 teal = vec3(0.03, 0.54, 0.58);
        vec3 cyanGlow = vec3(0.14, 0.78, 0.74);

        vec3 grad = mix(cobalt, teal, smoothstep(0.16, 0.84, flow));
        grad = mix(grad, cyanGlow, smoothstep(0.62, 1.0, flow) * 0.55);

        float lightMask = (0.20 + 0.45 * aura + 0.82 * spot) * edge;
        vec3 col = mix(deepBg, grad, clamp(lightMask * 0.76, 0.0, 1.0));
        col += cyanGlow * grid * spot * 0.08 * edge;
        float alpha = clamp(lightMask * 0.94, 0.0, 0.95);
        gl_FragColor = vec4(col * alpha, alpha);
        return;
      }

      // Light mode: delicate pastel-blue ambient wash with zero text interference
      vec3 softBlue = vec3(0.86, 0.92, 1.0);
      vec3 skyTint = vec3(0.82, 0.94, 0.98);
      vec3 lightCol = mix(softBlue, skyTint, flow);
      float lightAlpha = (0.14 + 0.16 * flow + 0.18 * spot) * edge;
      gl_FragColor = vec4(lightCol * lightAlpha, lightAlpha);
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
        let targetX = -999;
        let targetY = -999;
        let smx = -999;
        let smy = -999;
        let hasMoved = false;
        let visible = true;
        let frame = 0;
        const isDark = () => document.documentElement.getAttribute("data-theme") === "dark";
        const draw = (ms) => {
            const darkMode = isDark();
            const fallbackX = canvas.width * 0.5;
            const fallbackY = canvas.height * 0.52;
            const goalX = darkMode && !hasMoved ? fallbackX : targetX;
            const goalY = darkMode && !hasMoved ? fallbackY : targetY;
            if (smx < -500 || calm) {
                smx = goalX;
                smy = goalY;
            }
            else {
                smx += (goalX - smx) * 0.1;
                smy += (goalY - smy) * 0.1;
            }
            gl.uniform2f(uMouse, smx, smy);
            gl.uniform1f(uTime, ms / 1000);
            gl.uniform1f(uDark, darkMode ? 1.0 : 0.0);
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
            targetX = e.clientX - r.left;
            targetY = r.bottom - e.clientY;
            hasMoved = true;
            if (!frame)
                draw(performance.now());
        });
        hero.addEventListener("pointerleave", () => {
            hasMoved = false;
        });
        new MutationObserver(() => {
            if (!frame)
                draw(performance.now());
        }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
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
            exit: () => {
                dialog.close();
                return "";
            },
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
    const hero = document.querySelector(".hero-section");
    if (hero)
        startBackground(hero);
    startTerminal();
    startMagnets();
})();
