import { useEffect, useState, type FormEvent } from 'react'
import './App.css'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

const courses = [
  {
    title: 'Hindi',
    script: 'हिन्दी',
    description: 'Build confident everyday conversation and learn the Devanagari script step by step.',
    items: ['Speaking and listening', 'Reading and writing', 'Stories and festival words'],
  },
  {
    title: 'Gujarati',
    script: 'ગુજરાતી',
    description: 'Learn warm, practical Gujarati for family conversations, travel and cultural connection.',
    items: ['Family conversations', 'Gujarati script', 'Folk tales and garba songs'],
  },
]

const pricing = [
  { name: 'Free demo', price: '$0', detail: 'A 30-minute trial lesson', popular: false },
  { name: 'Monthly', price: '$49', detail: '4 live classes · USD per month', popular: true },
  { name: 'Quarterly', price: '$129', detail: '12 live classes · USD per 3 months', popular: false },
]

const testimonials = [
  {
    quote: 'My daughter now speaks naturally with her grandparents in Gujarati. The lessons feel personal, patient and engaging.',
    name: 'Anita M.',
    location: 'London, United Kingdom',
  },
  {
    quote: 'The class times fit perfectly around our work and school schedule in Toronto. The teacher makes every lesson practical.',
    name: 'Raj P.',
    location: 'Toronto, Canada',
  },
  {
    quote: 'I started as a complete beginner. Within weeks, I could greet the family and join simple conversations in Hindi.',
    name: 'Sophia R.',
    location: 'California, United States',
  },
]

function App() {
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let lenis: Lenis | undefined
    let animationFrame = 0
    let anchorLinks: NodeListOf<HTMLAnchorElement> = document.querySelectorAll('a[href^="#"]')

    const handleAnchor = (event: Event) => {
      const link = event.currentTarget as HTMLAnchorElement
      const hash = link.getAttribute('href')
      if (!hash?.startsWith('#')) return
      const target = document.querySelector(hash)
      if (!target) return
      event.preventDefault()
      if (reduceMotion) {
        target.scrollIntoView({ behavior: 'auto', block: 'start' })
      } else {
        lenis?.scrollTo(target, { offset: -68, duration: 1.12 })
      }
    }

    if (!reduceMotion) {
      lenis = new Lenis({
        duration: 1.12,
        easing: (time) => 1 - Math.pow(1 - time, 4),
        smoothWheel: true,
        syncTouch: true,
        touchMultiplier: 0.9,
        wheelMultiplier: 0.9,
      })

      const raf = (time: number) => {
        lenis?.raf(time)
        animationFrame = window.requestAnimationFrame(raf)
      }
      animationFrame = window.requestAnimationFrame(raf)
      document.documentElement.classList.add('lenis-ready')
      ;(window as Window & { __lenis?: Lenis }).__lenis = lenis
    }

    anchorLinks.forEach((link) => link.addEventListener('click', handleAnchor))

    const elements = document.querySelectorAll<HTMLElement>('[data-reveal]')
    elements.forEach((element, index) => {
      element.style.setProperty('--reveal-delay', `${Math.min(index % 4, 3) * 70}ms`)
      if (reduceMotion) element.classList.add('revealed')
    })

    const observer = reduceMotion
      ? undefined
      : new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('revealed')
              observer?.unobserve(entry.target)
            }
          })
        }, { threshold: 0.12 })

    if (!reduceMotion) elements.forEach((element) => observer?.observe(element))

    const heroArt = document.querySelector<HTMLElement>('.hero-art')
    const handlePointerMove = (event: PointerEvent) => {
      if (!heroArt || reduceMotion || event.pointerType === 'touch') return
      const rect = heroArt.getBoundingClientRect()
      const x = (event.clientX - rect.left) / rect.width - 0.5
      const y = (event.clientY - rect.top) / rect.height - 0.5
      heroArt.style.setProperty('--tilt-x', `${y * -4}deg`)
      heroArt.style.setProperty('--tilt-y', `${x * 5}deg`)
    }
    const resetTilt = () => {
      heroArt?.style.setProperty('--tilt-x', '0deg')
      heroArt?.style.setProperty('--tilt-y', '0deg')
    }

    heroArt?.addEventListener('pointermove', handlePointerMove)
    heroArt?.addEventListener('pointerleave', resetTilt)

    return () => {
      window.cancelAnimationFrame(animationFrame)
      anchorLinks.forEach((link) => link.removeEventListener('click', handleAnchor))
      observer?.disconnect()
      heroArt?.removeEventListener('pointermove', handlePointerMove)
      heroArt?.removeEventListener('pointerleave', resetTilt)
      document.documentElement.classList.remove('lenis-ready')
      delete (window as Window & { __lenis?: Lenis }).__lenis
      lenis?.destroy()
    }
  }, [])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    if (!form.checkValidity()) {
      form.reportValidity()
      return
    }
    const data: Record<string, FormDataEntryValue> = {}
    new FormData(form).forEach((value, key) => {
      data[key] = value
    })
    try {
      sessionStorage.setItem('bhashaDemoRequest', JSON.stringify(data))
    } catch {
      // Submission confirmation should still work in privacy-restricted browsers.
    }
    setSubmitted(true)
  }

  return (
    <div className="site">
      <header className="nav">
        <a className="brand" href="#top" aria-label="Bhasha home">
          <span className="brand-mark">भ</span>
          <span><strong>Bhasha</strong><small>Hindi &amp; Gujarati</small></span>
        </a>
        <nav aria-label="Main navigation">
          <a href="#courses">Courses</a>
          <a href="#how">How it works</a>
          <a href="#pricing">Pricing</a>
          <a href="#stories">Stories</a>
          <a href="#faq">FAQ</a>
          <a className="nav-button" href="#contact">Free demo <span>→</span></a>
        </nav>
      </header>

      <main>
        <section className="hero" id="top">
          <div className="hero-copy" data-reveal>
            <div className="trust-line"><span>●</span> Live online classes for every age</div>
            <h1>Speak the language of <em>home.</em></h1>
            <p>Friendly, live Hindi and Gujarati lessons that help children and adults connect with family, culture and roots.</p>
            <div className="hero-actions">
              <a className="button primary" href="#contact">Book a free demo <span>→</span></a>
            </div>
          </div>

          <div className="hero-art" data-reveal>
            <div className="art-top"><span>आज का पाठ</span><span>Lesson 01</span></div>
            <div className="word-card hindi"><span>Hindi</span><strong>नमस्ते</strong><small>namaste · hello</small></div>
            <div className="word-card gujarati"><span>Gujarati</span><strong>નમસ્તે</strong><small>namaste · hello</small></div>
          </div>
        </section>

        <div className="trust-strip" aria-label="Learning benefits">
          <div><strong>Live &amp; interactive</strong><span>Zoom or Google Meet</span></div>
          <div><strong>Flexible worldwide</strong><span>Classes in your local time</span></div>
          <div><strong>All starting levels</strong><span>Children, teens and adults</span></div>
          <div><strong>Personal progress</strong><span>Regular feedback for families</span></div>
        </div>

        <section className="course-section" id="courses">
          <div className="section-heading" data-reveal>
            <p>Choose a language</p>
            <h2>Learning plans built<br />around <em>real life.</em></h2>
          </div>
          <div className="course-grid">
            {courses.map((course, index) => (
              <article className={`course-card course-${index + 1}`} data-reveal key={course.title}>
                <div className="course-number">0{index + 1}</div>
                <div className="course-content">
                  <span className="course-script">{course.script}</span>
                  <h3>{course.title}</h3>
                  <p>{course.description}</p>
                  <ul>{course.items.map((item) => <li key={item}><span>✓</span>{item}</li>)}</ul>
                  <a href="#contact">View {course.title} course <span>→</span></a>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="process-section" id="how">
          <div className="process-intro" data-reveal>
            <p>How it works</p>
            <h2>From first hello to confident conversation.</h2>
          </div>
          <div className="process-grid">
            {[
              ['01', 'Meet your teacher', 'Join a free, relaxed demo class and see if the learning style feels right.'],
              ['02', 'Find your level', 'We assess speaking comfort and place every learner in the right starting point.'],
              ['03', 'Learn live', 'Join focused weekly classes on Zoom or Google Meet at a suitable time.'],
              ['04', 'See progress', 'Receive simple feedback and practice guidance after every learning stage.'],
            ].map(([number, title, text]) => (
              <article data-reveal key={number}><span>{number}</span><h3>{title}</h3><p>{text}</p></article>
            ))}
          </div>
        </section>

        <section className="culture-section">
          <div className="culture-copy" data-reveal>
            <p>More than vocabulary</p>
            <h2>Language comes alive through <em>culture.</em></h2>
          </div>
          <div className="culture-tags" data-reveal>
            {['Stories', 'Songs', 'Festivals', 'Family talk', 'Everyday life'].map((tag) => <span key={tag}>{tag}</span>)}
          </div>
        </section>

        <section className="pricing-section" id="pricing">
          <div className="section-heading" data-reveal>
            <p>Simple pricing</p>
            <h2>Choose what works<br />for your family.</h2>
          </div>
          <div className="pricing-grid">
            {pricing.map((plan) => (
              <article className={plan.popular ? 'popular' : ''} data-reveal key={plan.name}>
                {plan.popular && <span className="popular-label">Most popular</span>}
                <p>{plan.name}</p>
                <strong>{plan.price}</strong>
                <span className="plan-detail">{plan.detail}</span>
                <a className="button" href="#contact">Choose plan <span>→</span></a>
              </article>
            ))}
          </div>
        </section>

        <section className="stories-section" id="stories">
          <div className="section-heading" data-reveal>
            <p>International families</p>
            <h2>Words that bring<br />families <em>closer.</em></h2>
          </div>
          <div className="stories-grid">
            {testimonials.map((testimonial) => (
              <article data-reveal key={testimonial.name}>
                <div className="quote-mark">“</div>
                <blockquote>{testimonial.quote}</blockquote>
                <div className="story-person"><strong>{testimonial.name}</strong><span>{testimonial.location}</span></div>
              </article>
            ))}
          </div>
        </section>

        <section className="faq-section" id="faq">
          <div className="faq-heading" data-reveal><p>Common questions</p><h2>Everything you need to know.</h2></div>
          <div className="faq-list">
            {[
              ['What age can my child start?', 'We welcome children, teens and adults. The demo helps us place every learner correctly.'],
              ['Do I need to know Hindi or Gujarati already?', 'No. Complete beginners are welcome, and the teacher will build your foundation gently.'],
              ['What do we need for class?', 'A phone, tablet or laptop with internet access, plus Zoom or Google Meet.'],
              ['Can missed classes be rescheduled?', 'One reschedule is available with at least 24 hours notice. Contact the teacher before the class so a suitable time can be arranged.'],
            ].map(([question, answer]) => (
              <details data-reveal key={question}><summary>{question}<span>+</span></summary><p>{answer}</p></details>
            ))}
          </div>
        </section>

        <section className="contact-section" id="contact">
          <div className="contact-copy" data-reveal>
            <p>Book your free demo</p>
            <h2>Ready to find<br />your words?</h2>
            <div className="contact-details"><span>WhatsApp</span><strong>+91 98765 43210</strong><span>Email</span><strong>hello@bhashalanguages.com</strong></div>
          </div>
          <form className="demo-form" onSubmit={handleSubmit} data-reveal>
            {submitted ? (
              <div className="success" role="status"><span>✓</span><h3>Request received</h3><p>Thank you. We’ll contact you about available demo times.</p></div>
            ) : (
              <>
                <div className="form-row"><label>Your name<input name="name" required autoComplete="name" /></label></div>
                <div className="form-row two"><label>Email<input name="email" type="email" required autoComplete="email" /></label><label>WhatsApp<input name="phone" type="tel" required autoComplete="tel" /></label></div>
                <div className="form-row"><label>Country and city<input name="location" required /></label></div>
                <div className="form-row two"><label>Learning for<select name="learner"><option>My child</option><option>My teen</option><option>Myself</option></select></label><label>Language<select name="language"><option>Hindi</option><option>Gujarati</option><option>Both</option></select></label></div>
                <div className="form-row"><label>Anything we should know?<textarea name="message" rows={3} /></label></div>
                <div className="form-row two"><label>Time zone<select name="timezone" required><option value="">Choose your time zone</option><option>United Kingdom</option><option>United States — Eastern</option><option>United States — Central</option><option>United States — Pacific</option><option>Canada</option><option>Europe</option><option>UAE / Gulf</option><option>Australia</option><option>Singapore / Asia</option><option>Other</option></select></label><label>Preferred currency<select name="currency"><option>USD — US Dollar</option><option>GBP — British Pound</option><option>CAD — Canadian Dollar</option><option>AUD — Australian Dollar</option><option>EUR — Euro</option><option>INR — Indian Rupee</option></select></label></div>
                <button className="button submit-button" type="submit">Request free demo <span>→</span></button>
              </>
            )}
          </form>
        </section>

      </main>

      <footer><a className="footer-brand" href="#top">Bhasha</a><p>Hindi &amp; Gujarati classes for families everywhere.</p><div className="footer-meta"><p>© 2026 Bhasha Language Studio</p><nav aria-label="Policy links"><a href="#faq">Privacy</a><a href="#faq">Refunds</a><a href="#faq">Terms</a></nav></div></footer>
    </div>
  )
}

export default App
