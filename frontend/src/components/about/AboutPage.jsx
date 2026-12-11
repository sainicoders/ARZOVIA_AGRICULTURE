import React from 'react';
import { ArrowRight, Sprout, Search, ClipboardList, MessageCircle, ShieldCheck, Target, Compass, Handshake, Smartphone } from 'lucide-react';
import { Link } from 'react-router-dom';
import brandConfig from '../../config/brand';
import { companyProfile } from '../../data/companyProfile';

const iconSet = [Target, Compass, Handshake, Smartphone];

export default function AboutPage() {
  return (
    <main className="aboutPage">
      <section className="aboutHero">
        <div className="wrap aboutHeroGrid">
          <div className="aboutHeroCopy">
            <span className="eyebrow">ABOUT {companyProfile.name}</span>
            <h1>Helping agriculture businesses <em>find and connect.</em></h1>
            <p>{companyProfile.overview}</p>
            <div className="aboutHeroActions">
              <Link className="btn" to="/products">Explore Catalogue <ArrowRight size={17}/></Link>
              <Link className="btn outline" to="/enquiry">Share a Requirement</Link>
            </div>
            <div className="aboutPositioning"><Sprout size={18}/><span>{companyProfile.positioning}</span></div>
          </div>
          <div className="aboutHeroVisual" aria-label="Agriculture field">
            <img src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=85" alt="Green agricultural fields" loading="lazy"/>
            <div className="aboutVisualNote"><b>Discover · Enquire · Connect</b><span>A simpler starting point for agriculture trade conversations.</span></div>
          </div>
        </div>
      </section>

      <section className="wrap aboutSection aboutIntroGrid">
        <div><span className="eyebrow">WHO WE ARE</span><h2>A practical digital platform for agriculture trade.</h2></div>
        <div><p>Finding the right product and the right business contact can take time. Arzovia Agriculture is being built to make that first step more organised: a place to discover agriculture-related offerings, describe a requirement and begin a supplier conversation.</p><p>The platform is focused on product discovery and B2B enquiries. Product availability, commercial terms, regulatory suitability, delivery and final transactions should always be confirmed directly with the concerned supplier.</p></div>
      </section>

      <section className="aboutDarkSection">
        <div className="wrap aboutPurposeGrid">
          <article><span className="aboutIcon"><Target/></span><span className="eyebrow">OUR MISSION</span><h2>Make connections simpler.</h2><p>{companyProfile.mission}</p></article>
          <article><span className="aboutIcon"><Compass/></span><span className="eyebrow">OUR VISION</span><h2>Build for the long term.</h2><p>{companyProfile.vision}</p></article>
        </div>
      </section>

      <section className="wrap aboutSection">
        <div className="aboutSectionHead"><span className="eyebrow">WHAT YOU CAN DISCOVER</span><h2>Agriculture product categories</h2><p>Explore the catalogue and send an enquiry for the products relevant to your business.</p></div>
        <div className="aboutCategoryGrid">{companyProfile.categories.map((item, index) => <article className="aboutCategory" key={item.title}><span>0{index + 1}</span><h3>{item.title}</h3><p>{item.description}</p></article>)}</div>
      </section>

      <section className="aboutSoftSection">
        <div className="wrap">
          <div className="aboutSectionHead"><span className="eyebrow">HOW THE PLATFORM WORKS</span><h2>From product discovery to enquiry</h2><p>A clear starting workflow for buyers.</p></div>
          <div className="aboutSteps">{companyProfile.buyerSteps.map((step, index) => { const Icon = [Search, ClipboardList, MessageCircle][index]; return <article key={step.title}><span className="aboutStepIcon"><Icon/></span><small>STEP 0{index + 1}</small><h3>{step.title}</h3><p>{step.description}</p></article>; })}</div>
          <p className="aboutDisclaimer"><ShieldCheck size={17}/> Arzovia is an enquiry and discovery platform; it does not replace supplier due diligence or independent verification of products, licences, prices and delivery commitments.</p>
        </div>
      </section>

      <section className="wrap aboutSection">
        <div className="aboutSectionHead"><span className="eyebrow">OUR PRINCIPLES</span><h2>How we want to build</h2></div>
        <div className="aboutPrinciples">{companyProfile.principles.map((item, index) => { const Icon = iconSet[index]; return <article key={item.title}><Icon/><h3>{item.title}</h3><p>{item.description}</p></article>; })}</div>
      </section>

      <section className="aboutLeadership">
        <div className="wrap">
          <div className="aboutSectionHead"><span className="eyebrow">LEADERSHIP & CONTACT</span><h2>The people behind the platform</h2><p>A small team working to make the platform useful and accessible.</p></div>
          <div className="aboutPeopleGrid">
            <article className="aboutPerson aboutFounderPerson">
              <img src={brandConfig.founderPhoto} alt="Ishvari Prasad Saini, Founder" loading="lazy"/>
              <div className="aboutPersonBody"><span className="aboutRole">FOUNDER</span><h3>Ishvari Prasad Saini</h3><p className="aboutPersonSummary">Leading the product vision and technology direction behind Arzovia Agriculture, with a focus on practical digital tools for business discovery and supplier connections.</p></div>
            </article>
            <article className="aboutPerson aboutManagerPerson">
              <img src={brandConfig.areaManagerPhoto} alt="Kuldeep Saini, Area Manager" loading="lazy"/>
              <div className="aboutPersonBody"><span className="aboutRole">AREA MANAGER</span><h3>Kuldeep Saini</h3><p className="aboutPersonSummary">Supporting business communication and coordination for agriculture product enquiries.</p><a className="aboutPersonPhone" href={`tel:${brandConfig.areaManagerPhone}`} aria-label={`Call Area Manager at ${brandConfig.areaManagerPhone}`}><Smartphone size={15} aria-hidden="true"/> {brandConfig.areaManagerPhone}</a></div>
            </article>
          </div>
        </div>
      </section>

      <section className="wrap aboutSection aboutRoadmapSection">
        <div className="aboutSectionHead"><span className="eyebrow">OUR FUTURE DIRECTION</span><h2>Where we want to go next</h2><p>These are growth priorities, not claims that every feature is already available.</p></div>
        <div className="aboutRoadmap">{companyProfile.roadmap.map((item, index) => <article key={item.title}><span>0{index + 1}</span><div><h3>{item.title}</h3><p>{item.description}</p></div></article>)}</div>
      </section>

      <section className="aboutContact"><div className="wrap aboutContactInner"><div><span className="eyebrow">LET’S START A CONVERSATION</span><h2>Looking for agriculture products or suppliers?</h2><p>Explore the catalogue or tell us what your business needs.</p></div><div className="aboutContactActions"><Link className="btn" to="/products">Browse Products <ArrowRight size={17}/></Link><Link className="btn outline lightOutline" to="/enquiry">Post Requirement</Link></div></div></section>
    </main>
  );
}
