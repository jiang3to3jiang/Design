import React from "react";
import ReactDOM from "react-dom/client";
import { ArrowUp } from "lucide-react";
import { slugOrder, detailData } from "./detail-data";
import EggHome from "./EggHome";
import "./styles.css";
import "./folder-home.css";
import "./detail.css";

function DetailSection({ slug, data }) {
  return (
    <section
      className="detail-page"
      id={slug}
      style={{ "--accent": data.accent }}
      aria-label={data.title}
    >
      <header className="detail-header">
        <span className="detail-index">{data.eyebrow}</span>
        <a className="detail-brand" href="#intro" aria-label="返回顶部">
          <span>Design</span>
        </a>
        <span className="detail-index">
          {String(slugOrder.indexOf(slug) + 1).padStart(2, "0")} / {String(slugOrder.length).padStart(2, "0")}
        </span>
      </header>

      <section className="detail-hero">
        <p className="detail-eyebrow">{data.eyebrow}</p>
        <h1>{data.title}</h1>
        <p className="detail-lead">{data.lead}</p>
        <div className="detail-hero-media">
          <img src={data.hero} alt={data.title} />
        </div>
      </section>

      <section className="detail-body">
        {data.blocks.map((block, i) =>
          block.type === "text" ? (
            <div className="detail-text" key={i}>
              <h2>{block.heading}</h2>
              <p>{block.body}</p>
            </div>
          ) : (
            <figure className="detail-figure" key={i}>
              <img src={block.image} alt={block.caption} />
              <figcaption>{block.caption}</figcaption>
            </figure>
          ),
        )}
      </section>

      <section className="detail-gallery" aria-label="相关作品">
        {data.gallery.map((g, i) => (
          <article className="detail-card" key={i}>
            <img src={g.image} alt="" />
            <div className="detail-card-caption">
              <strong>{g.label}</strong>
              <span>{g.meta}</span>
            </div>
          </article>
        ))}
      </section>
    </section>
  );
}

function BackToTop() {
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <button
      type="button"
      className={`back-to-top${visible ? " is-visible" : ""}`}
      onClick={scrollToTop}
      aria-label="回到顶部"
    >
      <ArrowUp size={22} strokeWidth={2.5} aria-hidden="true" />
      <span>TOP</span>
    </button>
  );
}

function App() {
  const scrollToSection = (slug) => {
    const element = document.getElementById(slug);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <main>
      <EggHome onViewDetail={scrollToSection} />
      {slugOrder.map((slug) => (
        <DetailSection key={slug} slug={slug} data={detailData[slug]} />
      ))}
      <BackToTop />
    </main>
  );
}

ReactDOM.createRoot(document.getElementById("folder-root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
