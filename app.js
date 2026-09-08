const SETS = [
  { id: 1, title: "Node app", kind: "Docker", blurb: "Small Node server in a Docker image, port 3000.", lab: "Write the app, add a Dockerfile, run it locally." },
  { id: 2, title: "CI", kind: "GitHub Actions", blurb: "On push: tests run, then the image builds.", lab: "Workflow that runs npm test and docker build." },
  { id: 3, title: "Compose", kind: "Compose + K8s", blurb: "Web app plus Redis, then the same idea on Kubernetes.", lab: "Compose file, then Kubernetes manifests." },
  { id: 4, title: "Deploy", kind: "CI/CD", blurb: "Build the image, push it, apply the deploy.", lab: "GitHub Actions: build → registry → kubectl apply." },
  { id: 5, title: "Regions", kind: "Multi-region", blurb: "Same app in three regions, scaled separately.", lab: "Independent per-region deploys." },
  { id: 6, title: "Scale", kind: "HPA", blurb: "CPU goes up, more pods start.", lab: "Horizontal pod autoscaler." },
  { id: 7, title: "Metrics", kind: "Monitoring", blurb: "Prometheus metrics and Jaeger traces.", lab: "Instrument the app." },
  { id: 8, title: "Secrets", kind: "Secure CI/CD", blurb: "Secrets in GitHub. Scan and sign the image.", lab: "GitHub Secrets, Trivy, image signing." },
  { id: 9, title: "Canary", kind: "Canary deploy", blurb: "Send a bit of traffic to the new version first.", lab: "Promote or roll back." },
  { id: 10, title: "ML model", kind: "Serve a model", blurb: "Iris classifier in Flask on Kubernetes.", lab: "Flask + scikit-learn in Docker and Kubernetes." }
];

const app = document.getElementById("app");
let view = "home";
let setId = 1;
const mem = {};

function goHome() {
  view = "home";
  location.hash = "";
  render();
}
function openSet(id) {
  setId = id;
  view = "set";
  location.hash = `#/set/${id}`;
  render();
}

window.addEventListener("hashchange", () => {
  const m = location.hash.match(/set\/(\d+)/);
  if (m) {
    const n = Number(m[1]);
    if (n >= 1 && n <= 10) {
      setId = n;
      view = "set";
      render();
      return;
    }
  }
  view = "home";
  render();
});

function topbar(s, extra = "") {
  return `
    <div class="topbar">
      <button class="back" data-back type="button">← All sets</button>
      <div class="crumb">SET ${String(s.id).padStart(2, "0")} · <b>${s.title}</b> · ${s.kind}</div>
      <div class="grow"></div>
      ${extra}
    </div>
    <p class="brief">${s.lab}</p>
  `;
}

function render() {
  if (view === "home") {
    app.innerHTML = `
      <div class="home">
        <header class="home-top">
          <div>
            <p class="eyebrow">Docker · Kubernetes · CI</p>
            <h1>DevOps<br><span>labs</span></h1>
          </div>
          <div class="home-meta">
            10 sets<br />
            Pick one, or press 1–0
          </div>
        </header>
        <div class="hazard"></div>
        <p class="home-lead">Each page is a fake product screen for that lab — the app plus the ops around it.</p>
        <div class="grid">
          ${SETS.map((s) => `
            <button class="set-card" data-set="${s.id}" type="button">
              <div class="num">${String(s.id).padStart(2, "0")}</div>
              <div class="kind">${s.kind}</div>
              <h2>${s.title}</h2>
              <p>${s.blurb}</p>
              <div class="go">Open lab →</div>
            </button>
          `).join("")}
        </div>
        <div class="home-foot">Local UI only. Not hooked up to a real cluster.</div>
      </div>
    `;
    app.querySelectorAll("[data-set]").forEach((btn) => {
      btn.addEventListener("click", () => openSet(Number(btn.dataset.set)));
    });
    return;
  }
  const s = SETS[setId - 1];
  const renderers = [null, r1, r2, r3, r4, r5, r6, r7, r8, r9, r10];
  renderers[setId](s);
  app.querySelectorAll("[data-back]").forEach((b) => b.addEventListener("click", goHome));
}

function r1(s) {
  const st = (mem.s1 ||= {
    tasks: [
      { t: "Write the Node server on port 3000", d: true },
      { t: "Add a health route at /healthz", d: true },
      { t: "Author a Dockerfile from node:20-alpine", d: false },
      { t: "Run: docker build -t demo-web .", d: false }
    ],
    draft: ""
  });
  app.innerHTML = `
    <div class="shell s1">
      ${topbar(s, `<span class="pill"><i class="dot"></i> container healthy</span>`)}
      <div class="stage">
        <div class="linen-hero">
          <h1>Demo app</h1>
          <p>A small Node.js app. Enough to put in a container and run.</p>
        </div>
        <div class="task-list">
          ${st.tasks.map((item, i) => `
            <button class="task ${item.d ? "done" : ""}" data-toggle="${i}" type="button">
              <i class="check"></i><span>${item.t}</span>
            </button>
          `).join("")}
        </div>
        <form class="add-row" id="add">
          <input name="item" placeholder="Add a ship item…" value="${st.draft}" />
          <button class="btn" type="submit">Add</button>
        </form>
        <div class="docker-chip">docker run -p 3000:3000 demo-web:1.0 &nbsp;·&nbsp; node:20-alpine &nbsp;·&nbsp; ${st.tasks.filter(x=>x.d).length}/${st.tasks.length} checks</div>
      </div>
    </div>
  `;
  app.querySelectorAll("[data-toggle]").forEach((el) => {
    el.addEventListener("click", () => {
      const i = Number(el.dataset.toggle);
      st.tasks[i].d = !st.tasks[i].d;
      r1(s);
      app.querySelectorAll("[data-back]").forEach((b) => b.addEventListener("click", goHome));
    });
  });
  app.querySelector("#add").addEventListener("submit", (e) => {
    e.preventDefault();
    const v = e.target.item.value.trim();
    if (!v) return;
    st.tasks.push({ t: v, d: false });
    r1(s);
    app.querySelectorAll("[data-back]").forEach((b) => b.addEventListener("click", goHome));
  });
}

function r2(s) {
  const st = (mem.s2 ||= { running: false, logs: ["Waiting for workflow_dispatch…"], steps: ["wait", "wait", "wait"] });
  const labels = [
    { n: "Checkout repository", k: "actions/checkout@v4" },
    { n: "Run npm test", k: "14 passed, 0 failed" },
    { n: "Build Docker image", k: "forge-web:sha-8f21" }
  ];
  const badge = (x) => x === "ok" ? "ok" : x === "run" ? "run" : "wait";
  const word = (x) => x === "ok" ? "Success" : x === "run" ? "In progress" : "Queued";
  app.innerHTML = `
    <div class="shell s2">
      ${topbar(s, `<span class="pill">${st.steps.every(x=>x==="ok") ? "All jobs green" : "main · GitHub Actions"}</span>`)}
      <div class="stage">
        <div class="panel">
          <h3>App preview · forge-web</h3>
          <p style="margin-top:0">A tiny Node service. CI must prove tests pass before the image is tagged.</p>
          <div class="kpis" style="grid-template-columns:1fr 1fr">
            <div class="kpi"><b>/healthz</b><span>200 OK</span></div>
            <div class="kpi"><b>14</b><span>unit tests</span></div>
          </div>
          <div style="margin-top:14px;padding:14px;border-radius:12px;background:#161b22;border:1px solid #21262d">
            <div style="font-family:Fraunces,Georgia,serif;font-size:28px">Forge</div>
            <p class="muted">uptime 4h 12m · v0.3.1 · node 20</p>
            <div class="muted">GET / &nbsp;&nbsp;&nbsp; 200</div>
            <div class="muted">GET /healthz &nbsp; 200 · 3ms</div>
            <div class="muted">GET /api/items &nbsp; 200 · 11ms</div>
          </div>
        </div>
        <div class="panel gh-run">
          <h3>Workflow · test-and-build.yml</h3>
          <p class="muted" style="margin-top:-6px">on: [push, pull_request] · branch: main</p>
          ${labels.map((l, i) => `
            <div class="step">
              <span class="badge ${badge(st.steps[i])}">${word(st.steps[i])}</span>
              <div>
                <div>${l.n}</div>
                <div class="muted">${l.k}</div>
              </div>
            </div>
          `).join("")}
          <button class="btn" ${st.running ? "disabled" : ""} data-run type="button">${st.running ? "Running…" : "Run workflow"}</button>
          <div class="log" style="margin-top:12px">${st.logs.join("\n")}</div>
        </div>
      </div>
    </div>
  `;
  const runBtn = app.querySelector("[data-run]");
  if (runBtn) runBtn.addEventListener("click", () => runCI(s));
}

function runCI(s) {
  const st = mem.s2;
  if (st.running) return;
  st.running = true;
  st.steps = ["run", "wait", "wait"];
  st.logs = ["$ git checkout main", "HEAD is now at 8f21c1 chore: add tests"];
  r2(s);
  app.querySelectorAll("[data-back]").forEach((b) => b.addEventListener("click", goHome));
  const beats = [
    [800, () => { st.steps = ["ok", "run", "wait"]; st.logs.push("$ npm test\n  ✓ health returns 200\n  ✓ list renders 3 items"); }],
    [1600, () => { st.steps = ["ok", "ok", "run"]; st.logs.push("$ docker build -t forge-web:sha-8f21 .\n  exporting to image  done"); }],
    [2400, () => { st.steps = ["ok", "ok", "ok"]; st.logs.push("Image forge-web:sha-8f21 ready\nWorkflow completed in 24s"); st.running = false; }]
  ];
  beats.forEach(([t, fn]) => setTimeout(() => {
    if (view !== "set" || setId !== 2) return;
    fn();
    r2(s);
    app.querySelectorAll("[data-back]").forEach((b) => b.addEventListener("click", goHome));
  }, t));
}

function r3(s) {
  const catalog = [
    { id: "a", n: "Night Shift LP", a: "K. Rao", p: 22 },
    { id: "b", n: "Harbour 86", a: "East Dock", p: 18 },
    { id: "c", n: "Rain LP", a: "Rao", p: 25 }
  ];
  const st = (mem.s3 ||= { cart: [], hits: 3, misses: 1, keys: { "session:u-12": "TTL 840s", "cart:u-12": "[]" } });
  const total = st.cart.reduce((n, id) => n + catalog.find((c) => c.id === id).p, 0);
  st.keys["cart:u-12"] = JSON.stringify(st.cart);
  app.innerHTML = `
    <div class="shell s3">
      ${topbar(s, `<span class="pill">compose · web + redis</span>`)}
      <div class="stage shop">
        <div>
          <h2 style="margin:0 0 12px;font-family:Fraunces,Georgia,serif">Record shop</h2>
          <p class="muted">Catalog is cached in Redis. Add to cart writes key cart:u-12.</p>
          <div style="display:flex;flex-direction:column;gap:10px">
            ${catalog.map((c) => `
              <div class="album">
                <div class="cover"></div>
                <div><b>${c.n}</b><div class="muted">${c.a}</div></div>
                <button class="btn" data-add="${c.id}" type="button">$${c.p}</button>
              </div>
            `).join("")}
          </div>
        </div>
        <div class="redis">
          <h3>REDIS 6379</h3>
          <div>INFO hits ${st.hits} · misses ${st.misses}</div>
          <div style="margin:10px 0;opacity:.7">docker compose ps</div>
          <div>web        Up   0.0.0.0:3000</div>
          <div>redis      Up   6379/tcp</div>
          <div style="margin-top:14px;opacity:.7">KEYS *</div>
          ${Object.entries(st.keys).map(([k, v]) => `<div>${k}  →  ${v}</div>`).join("")}
          <div style="margin-top:14px">CART $${total} · ${st.cart.length} item(s)</div>
          <button class="btn ghost" style="margin-top:12px" data-clear type="button">Flush cart</button>
        </div>
      </div>
    </div>
  `;
  app.querySelectorAll("[data-add]").forEach((b) => b.addEventListener("click", () => {
    st.cart.push(b.dataset.add);
    st.hits += 1;
    r3(s);
    app.querySelectorAll("[data-back]").forEach((x) => x.addEventListener("click", goHome));
  }));
  app.querySelector("[data-clear]").addEventListener("click", () => {
    st.cart = [];
    r3(s);
    app.querySelectorAll("[data-back]").forEach((x) => x.addEventListener("click", goHome));
  });
}

function r4(s) {
  const st = (mem.s4 ||= { phase: 0, logs: ["Idle. Waiting for workflow."], ready: false });
  const names = ["Build", "Push GHCR", "kubectl apply"];
  const detail = [
    "docker build -t ghcr.io/woxsen/relay-web:v1.2",
    "docker push ghcr.io/woxsen/relay-web:v1.2",
    "kubectl apply -f deploy.yaml · rollout status"
  ];
  app.innerHTML = `
    <div class="shell s4">
      ${topbar(s, `<span class="pill"><i class="dot"></i> cluster: minikube</span>`)}
      <div class="stage">
        <div class="pipe">
          ${names.map((n, i) => `
            <div class="node ${st.phase === i + 1 ? "active" : ""} ${st.phase > i + 1 || st.ready ? "done" : ""}">
              <div class="muted">0${i + 1}</div>
              <b>${n}</b>
              <div class="muted">${detail[i]}</div>
            </div>
          `).join("")}
        </div>
        <div class="row row-2">
          <div class="panel">
            <h3>Release</h3>
            <button class="btn" ${st.phase && !st.ready ? "disabled" : ""} data-ship type="button">${st.ready ? "Redeploy v1.2" : st.phase ? "Shipping…" : "Ship to Kubernetes"}</button>
            <div class="log" style="margin-top:12px">${st.logs.join("\n")}</div>
          </div>
          <div class="panel">
            <h3>Workload · relay-web</h3>
            <div class="kpis" style="grid-template-columns:1fr 1fr;margin-bottom:12px">
              <div class="kpi"><b>${st.ready ? "3/3" : "0/3"}</b><span>Ready</span></div>
              <div class="kpi"><b>v1.2</b><span>Image tag</span></div>
            </div>
            <div class="pods">
              ${[1,2,3].map((n) => `<div class="pod ${st.ready ? "" : "off"}">p${n}</div>`).join("")}
            </div>
            <p class="muted">${st.ready ? "Service relay-web ClusterIP 10.96.12.40:80" : "No endpoints yet."}</p>
          </div>
        </div>
      </div>
    </div>
  `;
  app.querySelector("[data-ship]").addEventListener("click", () => ship(s));
}

function ship(s) {
  const st = mem.s4;
  if (st.phase && !st.ready) return;
  st.ready = false;
  st.phase = 1;
  st.logs = ["# github actions", "Building ghcr.io/woxsen/relay-web:v1.2"];
  r4(s); bindBack();
  setTimeout(() => { if (bad(4)) return; st.phase = 2; st.logs.push("Pushed digest sha256:9aa1…"); r4(s); bindBack(); }, 900);
  setTimeout(() => { if (bad(4)) return; st.phase = 3; st.logs.push("kubectl apply -f k8s/\ndeployment.apps/relay-web configured"); r4(s); bindBack(); }, 1700);
  setTimeout(() => { if (bad(4)) return; st.phase = 4; st.ready = true; st.logs.push("deployment \"relay-web\" successfully rolled out"); r4(s); bindBack(); }, 2600);
}

function r5(s) {
  const st = (mem.s5 ||= {
    sel: "us-east-1",
    regions: {
      "us-east-1": { r: 4, cpu: 41, lag: 38 },
      "eu-west-1": { r: 2, cpu: 22, lag: 61 },
      "ap-south-1": { r: 6, cpu: 73, lag: 29 }
    }
  });
  const rows = Object.entries(st.regions);
  app.innerHTML = `
    <div class="shell s5">
      ${topbar(s, `<span class="pill">3 regions independent</span>`)}
      <div class="stage">
        <div class="world">
          <span class="a">us-east-1</span>
          <span class="b">eu-west-1</span>
          <span class="c">ap-south-1</span>
        </div>
        <div class="regions">
          ${rows.map(([name, x]) => `
            <button class="region ${st.sel === name ? "on" : ""}" data-reg="${name}" type="button">
              <b>${name}</b>
              <div class="muted">${x.r} replicas · ${x.cpu}% CPU · ${x.lag}ms</div>
              <div class="pods" style="margin-top:10px">${Array.from({length: 8}, (_, i) => `<div class="pod ${i < x.r ? "" : "off"}"></div>`).join("")}</div>
            </button>
          `).join("")}
        </div>
        <div class="panel" style="margin-top:14px">
          <h3>Scale ${st.sel} only</h3>
          <p class="muted">Other regions stay put — this is the whole point of the lab question.</p>
          <input type="range" min="1" max="8" value="${st.regions[st.sel].r}" data-scale />
        </div>
      </div>
    </div>
  `;
  app.querySelectorAll("[data-reg]").forEach((b) => b.addEventListener("click", () => {
    st.sel = b.dataset.reg;
    r5(s); bindBack();
  }));
  app.querySelector("[data-scale]").addEventListener("input", (e) => {
    st.regions[st.sel].r = Number(e.target.value);
    st.regions[st.sel].cpu = Math.max(12, Math.round(st.regions[st.sel].r * 11));
    const card = app.querySelector(`[data-reg="${st.sel}"]`);
    const x = st.regions[st.sel];
    card.querySelector(".muted").textContent = `${x.r} replicas · ${x.cpu}% CPU · ${x.lag}ms`;
    card.querySelector(".pods").innerHTML = Array.from({ length: 8 }, (_, i) => `<div class="pod ${i < x.r ? "" : "off"}"></div>`).join("");
  });
}

function r6(s) {
  const st = (mem.s6 ||= { traffic: 35 });
  const pods = Math.max(2, Math.min(12, Math.round(2 + st.traffic / 10)));
  const cpu = Math.min(98, Math.round(18 + st.traffic * 0.75));
  const nodes = pods > 8 ? 3 : pods > 4 ? 2 : 1;
  const bars = Array.from({ length: 24 }, (_, i) => {
    const h = 20 + ((Math.sin((i + st.traffic) / 3) + 1) * 35) + st.traffic * 0.25;
    return Math.min(100, h);
  });
  app.innerHTML = `
    <div class="shell s6">
      ${topbar(s, `<span class="pill">metrics-server on</span>`)}
      <div class="stage">
        <div class="kpis">
          <div class="kpi"><b>${st.traffic}%</b><span>Synthetic traffic</span></div>
          <div class="kpi"><b>${cpu}%</b><span>Avg CPU</span></div>
          <div class="kpi"><b>${pods}</b><span>HPA replicas</span></div>
          <div class="kpi"><b>${nodes}</b><span>Cluster nodes</span></div>
        </div>
        <div class="row row-2" style="margin-top:16px">
          <div class="panel">
            <h3>CPU (last 2m)</h3>
            <div class="cpu">${bars.map((h) => `<i style="height:${h}%"></i>`).join("")}</div>
            <label class="muted" style="display:block;margin:12px 0 6px">Load generator</label>
            <input type="range" min="0" max="100" value="${st.traffic}" data-tr />
            <p class="muted">HPA target: 50% CPU · min 2 · max 12. Cluster autoscaler adds a node after 8 pods.</p>
          </div>
          <div class="panel">
            <h3>Replica set</h3>
            <div class="pods">${Array.from({ length: 12 }, (_, i) => `<div class="pod ${i < pods ? "" : "off"}">${i + 1}</div>`).join("")}</div>
            <p class="muted" style="margin-top:12px" id="hpa-line">kubectl get hpa throttle-web<br/>TARGETS  ${cpu}%/50%  REPLICAS ${pods}</p>
          </div>
        </div>
      </div>
    </div>
  `;
  app.querySelector("[data-tr]").addEventListener("input", (e) => {
    st.traffic = Number(e.target.value);
    const pods = Math.max(2, Math.min(12, Math.round(2 + st.traffic / 10)));
    const cpu = Math.min(98, Math.round(18 + st.traffic * 0.75));
    const nodes = pods > 8 ? 3 : pods > 4 ? 2 : 1;
    const k = app.querySelectorAll(".kpi b");
    k[0].textContent = `${st.traffic}%`;
    k[1].textContent = `${cpu}%`;
    k[2].textContent = `${pods}`;
    k[3].textContent = `${nodes}`;
    app.querySelector(".cpu").innerHTML = Array.from({ length: 24 }, (_, i) => {
      const h = Math.min(100, 20 + ((Math.sin((i + st.traffic) / 3) + 1) * 35) + st.traffic * 0.25);
      return `<i style="height:${h}%"></i>`;
    }).join("");
    app.querySelector(".pods").innerHTML = Array.from({ length: 12 }, (_, i) => `<div class="pod ${i < pods ? "" : "off"}">${i + 1}</div>`).join("");
    app.querySelector("#hpa-line").innerHTML = `kubectl get hpa throttle-web<br/>TARGETS  ${cpu}%/50%  REPLICAS ${pods}`;
  });
}

function r7(s) {
  const st = (mem.s7 ||= { reqs: 128, p95: 41, traces: [] });
  app.innerHTML = `
    <div class="shell s7">
      ${topbar(s, `<span class="pill">Prometheus · Jaeger</span>`)}
      <div class="stage">
        <div class="kpis">
          <div class="kpi"><b>${st.reqs}</b><span>http_requests_total</span></div>
          <div class="kpi"><b>${st.p95}ms</b><span>histogram p95</span></div>
          <div class="kpi"><b>${st.traces.length}</b><span>traces in window</span></div>
          <div class="kpi"><b>prom-client</b><span>Node instrumentation</span></div>
        </div>
        <div class="row row-3" style="margin-top:16px">
          <div class="panel">
            <h3>App · /api/order</h3>
            <p class="muted">Each click is a traced request: handler → redis → db.</p>
            <button class="btn" data-hit type="button">Send request</button>
          </div>
          <div class="panel">
            <h3>Prometheus</h3>
            <div class="bar"><i style="width:${Math.min(100, 20 + st.reqs / 4)}%"></i></div>
            <p class="muted">rate(http_requests_total[1m])</p>
            <div class="bar" style="margin-top:10px"><i style="width:${Math.min(100, st.p95)}%;background:#ff6b2c"></i></div>
            <p class="muted">http_request_duration_seconds</p>
          </div>
          <div class="panel">
            <h3>Jaeger trace</h3>
            <div class="trace">
              ${st.traces[0] ? st.traces[0] : `<div class="muted">No trace yet. Send a request.</div>`}
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
  app.querySelector("[data-hit]").addEventListener("click", () => {
    st.reqs += 1;
    st.p95 = 28 + Math.round(Math.random() * 40);
    const id = Math.random().toString(16).slice(2, 8);
    st.traces.unshift(`
      <div class="span">POST /api/order  ${st.p95}ms  ${id}</div>
      <div class="span b">GET redis cart  4ms</div>
      <div class="span c">SQL insert orders  ${Math.max(8, st.p95 - 18)}ms</div>
    `);
    r7(s); bindBack();
  });
}

function r8(s) {
  const st = (mem.s8 ||= { scanned: false });
  const rows = [
    ["CVE-2024-21626", "runc", "CRIT", "Upgrade base to distroless"],
    ["CVE-2023-38545", "curl", "HIGH", "Drop curl from runtime image"],
    ["CVE-2024-24790", "stdlib", "MED", "node:20.11-alpine"]
  ];
  app.innerHTML = `
    <div class="shell s8">
      ${topbar(s, `<span class="pill">${st.scanned ? "gate passed after patch" : "unsigned image"}</span>`)}
      <div class="stage">
        <div class="lock">
          <div class="panel">
            <h3>GitHub Secrets</h3>
            <div class="secret">DOCKER_TOKEN  •••• •••• 7f2a</div>
            <div class="secret" style="margin-top:8px">COSIGN_KEY  •••• •••• k8s</div>
            <div class="secret" style="margin-top:8px">KUBECONFIG  stored as secret</div>
            <p class="muted">Never echoed in logs. Masked by Actions.</p>
          </div>
          <div class="panel">
            <h3>Image · vault-web:1.4</h3>
            <p>digest sha256:c0ffee… · user: nonroot</p>
            <p class="muted">${st.scanned ? "cosign verify  OK  ·  signed by ia3@woxsen" : "Not signed yet."}</p>
            <button class="btn" data-scan type="button">${st.scanned ? "Re-scan with Trivy" : "Scan with Trivy + sign"}</button>
          </div>
        </div>
        <div class="panel" style="margin-top:16px">
          <h3>Trivy report</h3>
          ${st.scanned ? `
            <table class="data">
              <thead><tr><th>CVE</th><th>Pkg</th><th>Sev</th><th>Fix</th></tr></thead>
              <tbody>
                ${rows.map((r) => `<tr><td>${r[0]}</td><td>${r[1]}</td><td><span class="sev ${r[2] === "CRIT" ? "crit" : r[2] === "HIGH" ? "high" : "med"}">${r[2]}</span></td><td>${r[3]}</td></tr>`).join("")}
              </tbody>
            </table>
            <p class="ok-t">Pipeline fails on CRIT. Rebuild from distroless, then cosign sign.</p>
          ` : `<p class="muted">Run the scan to attach findings to this image.</p>`}
        </div>
      </div>
    </div>
  `;
  app.querySelector("[data-scan]").addEventListener("click", () => {
    st.scanned = true;
    r8(s); bindBack();
  });
}

function r9(s) {
  const st = (mem.s9 ||= { canary: 10, promoted: false, rolled: false });
  const errS = 0.2;
  const errC = st.promoted ? 0.2 : 0.8;
  app.innerHTML = `
    <div class="shell s9">
      ${topbar(s, `<span class="pill">${st.promoted ? "v1.5 stable" : st.rolled ? "rolled back to v1.4" : "canary live"}</span>`)}
      <div class="stage">
        <div class="split">
          <div class="ver stable">
            <div class="muted">STABLE</div>
            <h2>v1.4</h2>
            <p>Checkout is the old flow. ${100 - st.canary}% of Service traffic.</p>
            <div class="kpis" style="grid-template-columns:1fr 1fr">
              <div class="kpi" style="background:#fff"><b>${100 - st.canary}%</b><span>weight</span></div>
              <div class="kpi" style="background:#fff"><b>${errS}%</b><span>errors</span></div>
            </div>
          </div>
          <div class="ver canary">
            <div class="muted">CANARY</div>
            <h2>v1.5</h2>
            <p>New pay-later banner. Watch the error rate, then promote.</p>
            <div class="kpis" style="grid-template-columns:1fr 1fr">
              <div class="kpi" style="background:#fff"><b>${st.canary}%</b><span>weight</span></div>
              <div class="kpi" style="background:#fff"><b>${errC}%</b><span>errors</span></div>
            </div>
          </div>
        </div>
        <div class="panel" style="margin-top:16px;background:#fff;border:1px solid #d7d2c6;color:#161616">
          <h3>Traffic split</h3>
          <input type="range" min="0" max="50" value="${st.canary}" data-c ${st.promoted || st.rolled ? "disabled" : ""} />
          <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">
            <button class="btn good" data-pro type="button">Promote v1.5</button>
            <button class="btn warn" data-rb type="button">Rollback</button>
          </div>
          <p class="muted">kubectl set selector svc/splitlight-web version=v1.5 — after the canary holds.</p>
        </div>
      </div>
    </div>
  `;
  const c = app.querySelector("[data-c]");
  if (c) c.addEventListener("input", (e) => {
    st.canary = Number(e.target.value);
    const weights = app.querySelectorAll(".kpi b");
    weights[0].textContent = `${100 - st.canary}%`;
    weights[2].textContent = `${st.canary}%`;
    app.querySelector(".ver.stable p").textContent = `Checkout is the old flow. ${100 - st.canary}% of Service traffic.`;
  });
  app.querySelector("[data-pro]").addEventListener("click", () => { st.promoted = true; st.rolled = false; st.canary = 100; r9(s); bindBack(); });
  app.querySelector("[data-rb]").addEventListener("click", () => { st.rolled = true; st.promoted = false; st.canary = 0; r9(s); bindBack(); });
}

function iris(sl, sw, pl, pw) {
  if (pl < 2.5) return { name: "Iris setosa", color: "#c45c6a", note: "Short petals. Linearly separable." };
  if (pw < 1.75 && pl < 5) return { name: "Iris versicolor", color: "#6b8f71", note: "Mid petals. Border with virginica." };
  return { name: "Iris virginica", color: "#4c5d8a", note: "Long, wide petals." };
}

function r10(s) {
  const st = (mem.s10 ||= { sl: 5.1, sw: 3.5, pl: 1.4, pw: 0.2, pred: null });
  const pred = st.pred;
  app.innerHTML = `
    <div class="shell s10">
      ${topbar(s, `<span class="pill">flask · sklearn · k8s</span>`)}
      <div class="stage petal-grid">
        <div>
          <h1>Iris classifier</h1>
          <p class="muted">POST /predict  ·  model iris-logreg.pkl  ·  requests cpu 100m memory 128Mi</p>
          <div class="panel" style="background:#fff;border:1px solid #d7d0c0;color:#243028;margin-top:12px">
            <h3>Measurements (cm)</h3>
            ${[
              ["sl", "Sepal length", 4, 8],
              ["sw", "Sepal width", 2, 4.5],
              ["pl", "Petal length", 1, 7],
              ["pw", "Petal width", 0.1, 2.5]
            ].map(([k, lab, a, b]) => `
              <div class="field">
                <label>${lab} · ${st[k]}</label>
                <input type="range" min="${a}" max="${b}" step="0.1" value="${st[k]}" data-k="${k}" />
              </div>
            `).join("")}
            <button class="btn" data-go type="button">Predict</button>
          </div>
        </div>
        <div class="result-card">
          <div class="flower" style="--petal:${pred ? pred.color : "#c9b8a6"}"></div>
          <h2 style="font-family:Cormorant Garamond,Georgia,serif;font-size:32px;margin:0">
            ${pred ? pred.name : "Waiting for inference"}
          </h2>
          <p class="muted">${pred ? pred.note : "Four floats in. Species out."}</p>
          <div class="kpis" style="grid-template-columns:1fr 1fr;margin-top:12px">
            <div class="kpi" style="background:#f3efe4;color:#243028"><b>1</b><span>replica</span></div>
            <div class="kpi" style="background:#f3efe4;color:#243028"><b>HPA</b><span>cpu 60%</span></div>
          </div>
        </div>
      </div>
    </div>
  `;
  app.querySelectorAll("[data-k]").forEach((el) => {
    el.addEventListener("input", (e) => {
      st[e.target.dataset.k] = Number(e.target.value);
      const lab = e.target.previousElementSibling;
      const names = { sl: "Sepal length", sw: "Sepal width", pl: "Petal length", pw: "Petal width" };
      lab.textContent = `${names[e.target.dataset.k]} · ${st[e.target.dataset.k]}`;
    });
  });
  app.querySelector("[data-go]").addEventListener("click", () => {
    st.pred = iris(st.sl, st.sw, st.pl, st.pw);
    r10(s); bindBack();
  });
}

function bindBack() {
  app.querySelectorAll("[data-back]").forEach((b) => b.addEventListener("click", goHome));
}
function bad(id) { return view !== "set" || setId !== id; }

window.addEventListener("keydown", (e) => {
  if (view !== "home") return;
  if (e.key >= "1" && e.key <= "9") openSet(Number(e.key));
  if (e.key === "0") openSet(10);
});

if (location.hash.match(/set\/(\d+)/)) {
  const n = Number(location.hash.match(/set\/(\d+)/)[1]);
  if (n >= 1 && n <= 10) { setId = n; view = "set"; }
}
render();
