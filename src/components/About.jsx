// About component: a short introduction to Bangladesh Travel Guide.

function About() {
  return (
    <section id="about" className="about-section section-padding">
      <div className="container">
        <h2 className="section-title">About Us</h2>
        <p className="section-subtitle">Who we are and why we built this guide</p>

        <div className="row justify-content-center">
          <div className="col-lg-8 text-center">
            <p className="fs-5">
              Bangladesh Travel Guide is a website made to help travelers
              discover the natural beauty, culture and history of Bangladesh.
            </p>
            <p>
              Our goal is to help you <strong>discover destinations</strong>,{" "}
              <strong>learn about places</strong> and{" "}
              <strong>plan your trips more easily</strong>. Whether you love
              beaches, hills, forests or historic places, we want to make your
              journey simple and enjoyable.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default About;