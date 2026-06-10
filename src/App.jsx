import { useState, useEffect, useRef } from "react";
import "./App.css";

// ─── Datos de contenido ───────────────────────────────────────────────────────
const concepts = [
  {
    id: "vdom",
    icon: "⬡",
    title: "Virtual DOM",
    color: "cyan",
    description:
      "Una copia ligera del DOM real que vive en memoria. React la compara con la versión anterior (diffing) para calcular los cambios mínimos necesarios antes de tocar el navegador.",
    code: `const element = React.createElement(
  'h1',
  { className: 'titulo' },
  'Hola, Virtual DOM'
);`,
  },
  {
    id: "reconciliation",
    icon: "⟳",
    title: "Reconciliación",
    color: "red",
    description:
      'React compara el árbol virtual nuevo con el anterior mediante el algoritmo de "diffing". Solo actualiza los nodos que realmente cambiaron, evitando re-renders costosos.',
    code: `// React detecta SOLO el cambio en el texto
<ul>
  <li key="a">Manzana</li>
  <li key="b">Banana</li>   {/* solo este cambia */}
</ul>`,
  },
  {
    id: "fiber",
    icon: "∿",
    title: "React Fiber",
    color: "purple",
    description:
      "El motor de reconciliación moderno de React. Divide el trabajo en unidades pequeñas (fibers) que pueden pausarse, priorizarse o cancelarse, habilitando Concurrent Mode.",
    code: `// Prioridad de actualizaciones
startTransition(() => {
  // baja prioridad: no bloquea la UI
  setListaFiltrada(filtrar(datos));
});`,
  },
  {
    id: "jsx",
    icon: "</>",
    title: "JSX → React.createElement",
    color: "green",
    description:
      "JSX es azúcar sintáctica. Babel lo transforma en llamadas a React.createElement(), que construyen objetos planos descritos como nodos del Virtual DOM.",
    code: `// JSX que escribes
const ui = <button onClick={fn}>Click</button>;

// Lo que Babel genera
const ui = React.createElement(
  'button', { onClick: fn }, 'Click'
);`,
  },
];

// ─── Componente: nodo del árbol virtual ──────────────────────────────────────
function TreeNode({ label, children, depth = 0, highlight = false, delay = 0 }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(t);
  }, [delay]);

  return (
    <div
      className={`tree-node ${visible ? "tree-node--visible" : ""} ${depth > 0 ? "tree-node--child" : ""}`}
      style={{ marginLeft: depth * 20 }}
    >
      <div className={`tree-tag ${highlight ? "tree-tag--highlight" : ""}`}>
        <span className="tree-tag__bracket">&lt;</span>
        <span>{label}</span>
        <span className="tree-tag__bracket">/&gt;</span>
        {highlight && <span className="tree-tag__badge">UPDATED</span>}
      </div>
      {children}
    </div>
  );
}

// ─── Demo interactiva del Virtual DOM ────────────────────────────────────────
function VDOMDemo() {
  const [count, setCount] = useState(0);
  const [lastUpdated, setLastUpdated] = useState(null);

  function handleClick() {
    setCount((c) => c + 1);
    setLastUpdated("Counter");
    setTimeout(() => setLastUpdated(null), 1200);
  }

  return (
    <div className="vdom-demo">
      <div className="vdom-demo__tree">
        <p className="section-label">Árbol Virtual DOM</p>
        <TreeNode label="App" depth={0} delay={0}>
          <TreeNode label="div" depth={1} delay={80}>
            <TreeNode label="h1" depth={2} delay={160} />
            <TreeNode label="MyButton" depth={2} delay={240} highlight={lastUpdated === "Counter"}>
              <TreeNode
                label={`button · count=${count}`}
                depth={3}
                delay={320}
                highlight={lastUpdated === "Counter"}
              />
            </TreeNode>
          </TreeNode>
        </TreeNode>
      </div>

      <div className="vdom-demo__preview">
        <p className="section-label">Vista renderizada</p>
        <div className="vdom-demo__render-box">
          <h2 className="vdom-demo__render-title">Contador</h2>
          <button
            onClick={handleClick}
            className={`vdom-demo__btn ${count > 0 ? "vdom-demo__btn--active" : ""}`}
          >
            Hiciste click {count} veces
          </button>
          {lastUpdated && (
            <p className="vdom-demo__hint">solo este nodo se actualizó</p>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Tarjeta de concepto ──────────────────────────────────────────────────────
function ConceptCard({ concept, index }) {
  const [expanded, setExpanded] = useState(false);
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.1 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      onClick={() => setExpanded(!expanded)}
      className={`concept-card concept-card--${concept.color} ${expanded ? "concept-card--expanded" : ""} ${visible ? "concept-card--visible" : ""}`}
      style={{ transitionDelay: `${index * 0.1}s` }}
    >
      <div className="concept-card__header">
        <div className={`concept-card__icon concept-card__icon--${concept.color}`}>
          {concept.icon}
        </div>
        <h3 className="concept-card__title">{concept.title}</h3>
        <span className={`concept-card__arrow ${expanded ? "concept-card__arrow--open" : ""}`}>↓</span>
      </div>

      {expanded && (
        <div className={`concept-card__body concept-card__body--${concept.color}`}>
          <p className="concept-card__desc">{concept.description}</p>
          <pre className="concept-card__code">
            <code>{concept.code}</code>
          </pre>
        </div>
      )}
    </div>
  );
}

// ─── App principal ────────────────────────────────────────────────────────────
function App() {
  const [headerVisible, setHeaderVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setHeaderVisible(true), 100);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="page">
      <div className="page__bg" />
      <div className="page__content">

        <header className={`hero-header ${headerVisible ? "hero-header--visible" : ""}`}>
          <div className="hero-header__badge">
            <img src="src/assets/dp-pd-logo.jpg" alt="React Logo"/>
          </div>
          <h1 className="hero-header__title">
            React
            <span className="hero-header__title-accent">Virtual DOM</span>
          </h1>
          <p className="hero-header__desc">
            Explora cómo React construye y actualiza la interfaz de usuario a través
            de su árbol virtual, reconciliación y el motor Fiber.
          </p>
        </header>

        <section className="page__section">
          <div className="why-card">
            <div>
              <span className="section-label section-label--cyan">¿Por qué existe?</span>
              <h2 className="why-card__title">El DOM real es lento</h2>
              <p className="why-card__text">
                Cada vez que el DOM real cambia, el navegador recalcula estilos,
                hace layout y repinta la pantalla. El Virtual DOM es una representación
                en memoria que permite a React{" "}
                <strong className="why-card__strong">
                  calcular el mínimo conjunto de cambios
                </strong>{" "}
                antes de aplicarlos al DOM verdadero.
              </p>
            </div>
            <div className="flow-box">
              <div className="flow-box__comment">// Flujo de actualización</div>
              <div><span className="flow-box__fn">setState</span><span className="flow-box__text">(nuevoValor)</span></div>
              <div className="flow-box__step">↓ render()</div>
              <div className="flow-box__step">↓ Virtual DOM nuevo</div>
              <div className="flow-box__step">↓ diff con anterior</div>
              <div className="flow-box__step flow-box__step--accent">↓ patch DOM real</div>
            </div>
          </div>
        </section>

        <section className="page__section">
          <div className="page__section-head">
            <span className="section-label section-label--purple">Demo interactiva</span>
            <h2 className="page__section-title">Observa el árbol en acción</h2>
          </div>
          <VDOMDemo />
          <p className="page__hint">
            * Haz click en el botón y observa qué nodo se marca como actualizado en el árbol virtual.
          </p>
        </section>

        <section className="page__section">
          <div className="page__section-head">
            <span className="section-label section-label--green">Conceptos clave</span>
            <h2 className="page__section-title">Haz click para explorar cada concepto</h2>
          </div>
          <div className="concepts-list">
            {concepts.map((c, i) => (
              <ConceptCard key={c.id} concept={c} index={i} />
            ))}
          </div>
        </section>

        <section className="page__section">
          <div className="page__section-head">
            <span className="section-label section-label--red">code.jsx</span>
            <h2 className="page__section-title">Estructura base del proyecto</h2>
          </div>
          <div className="editor">
            <div className="editor__bar">
              <div className="editor__dots">
                <div className="editor__dot editor__dot--red" />
                <div className="editor__dot editor__dot--yellow" />
                <div className="editor__dot editor__dot--green" />
              </div>
              <span className="editor__filename">code.jsx</span>
            </div>
            <pre className="editor__code">
              <code>{`function App() {
  return (
    <div>
      <header>
        <img src="src/assets/dp-pd-logo.jpg" alt="React Logo"/>
        <h1>React Fundamentos</h1>
        <p>
          Conceptos de React fundamentales que necesitas saber...
        </p>
      </header>
      <main>
        <h2>Comenzamos picando código con React</h2>
      </main>
    </div>
  )
}`}</code>
            </pre>
          </div>
          <div className="note-box">
            <p className="note-box__text">
              💡 <strong>Nota:</strong> Este componente es el punto de entrada del
              Virtual DOM. React convierte cada etiqueta JSX en un nodo del árbol
              virtual antes de renderizar en el DOM real.
            </p>
          </div>
        </section>

        <footer className="page__footer">
          <p className="page__footer-text">React Fundamentos · Actividad Virtual DOM</p>
        </footer>
      </div>
    </div>
  );
}

export default App;
