const features = [
  {
    title: "Transparency",
    desc: "Every public servant's salary is paid by taxpayers. Knowing how much they earn — from the President's KSh 1.4M a month to a Village Elder's KSh 3,000 stipend — is your constitutional right.",
  },
  {
    title: "Accountability",
    desc: "Understanding the chain of command helps you know exactly who to petition when things go wrong — from your MCA all the way up to the Cabinet Secretary.",
  },
  {
    title: "Participation",
    desc: "Devolution gave power to 47 counties. But real power belongs to citizens who understand the system well enough to demand their rights and services.",
  },
];

const Features = () => (
  <section className="py-[100px] px-8 max-md:py-16 max-md:px-5" id="why">
    <div className="max-w-[1100px] mx-auto">
      <div className="mb-10 max-w-[700px]">
        <div className="text-[14px] font-medium text-kenya-green mb-4">Why It Matters</div>
        <h2 className="font-display leading-[1.1] mb-5" style={{ fontSize: "clamp(26px, 3.4vw, 40px)" }}>
          Democracy Starts With<br />Knowing
        </h2>
        <p className="text-[17px] text-fk-slate leading-relaxed">
          You can't hold leaders accountable if you don't know who they are, what they earn, or what they're mandated to do.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-x-10 gap-y-8">
        {features.map((f) => (
          <div key={f.title} className="border-t-2 border-fk-black pt-4">
            <h3 className="font-display text-[20px] mb-2">{f.title}</h3>
            <p className="text-fk-slate leading-relaxed">{f.desc}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default Features;
