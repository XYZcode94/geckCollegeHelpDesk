const recruiters = ["Nagarro", "Amazon", "Walmart", "Tata Consultancy Services"];

export default function RecruiterMarquee() {
  const names = [...recruiters, ...recruiters];

  return (
    <section className="recruiter-marquee" aria-labelledby="recruiter-marquee-title">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="recruiter-marquee-heading">
          <p className="eyebrow text-primary">CAREER CONNECTIONS</p>
          <h2 id="recruiter-marquee-title">Recruiters who have visited our campus.</h2>
        </div>
      </div>
      <div className="recruiter-marquee-window" aria-label="Companies that have visited the college">
        <div className="recruiter-marquee-track">
          {names.map((name, index) => (
            <span className="recruiter-marquee-name" key={`${name}-${index}`} aria-hidden={index >= recruiters.length}>
              {name}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
