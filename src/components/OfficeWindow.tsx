import { BookOpen, Calendar, FileText, Hourglass, Scale, UserCheck, Users } from "lucide-react";
import { DetailFacts, DetailSection, DetailWindow, PaySection } from "@/components/DetailWindow";
import { ARMS, asParagraph, headcountLine, holderLine, officeMembers, seatTags, type Office } from "@/lib/government";

interface OfficeWindowProps {
  office: Office;
  onClose: () => void;
}

/** Everything the data file says about one office of the tree */
const OfficeWindow = ({ office, onClose }: OfficeWindowProps) => {
  const members = officeMembers(office);
  // A group has no single day on which everyone in it took office
  const sinceTitle = office.holder_title ? `${office.holder_title} since` : office.headcount ? "Current term began" : "In office since";
  const facts = [
    { icon: Calendar, title: sinceTitle, text: office.since },
    { icon: Hourglass, title: "Term", text: office.term },
  ].filter(({ text }) => text);

  return (
    <DetailWindow
      title={office.position}
      subtitle={holderLine(office)}
      tags={[...seatTags(office), headcountLine(office)].filter(Boolean)}
      // The colour of the arm, darkened so that white text stands out on all seven
      background={`linear-gradient(rgba(0,0,0,.35), rgba(0,0,0,.35)), ${ARMS[office.arm].color}`}
      onClose={onClose}
    >
      {office.open_court_case && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-amber-950">
          <h3 className="flex items-center gap-2 text-[12px] font-semibold mb-1">
            <Scale size={14} />
            Open court case
          </h3>
          <p>{asParagraph(office.open_court_case)}</p>
        </div>
      )}

      {office.notes && (
        <DetailSection icon={BookOpen} title="About">
          <p>{asParagraph(office.notes)}</p>
        </DetailSection>
      )}

      <PaySection office={office} />

      {facts.length > 0 && <DetailFacts facts={facts} />}

      <DetailSection icon={UserCheck} title="How the office is filled">
        <p>{asParagraph(office.appointment_method)}</p>
      </DetailSection>

      {office.constitutional_basis && (
        <DetailSection icon={FileText} title="Legal basis">
          <p>{asParagraph(office.constitutional_basis)}</p>
        </DetailSection>
      )}

      {members.length > 0 && (
        <DetailSection icon={Users} title={members[0].state_department ? "State Departments" : "People"}>
          <dl className="divide-y divide-border border-y border-border">
            {members.map(({ name, role, state_department }) => (
              <div key={`${state_department ?? role} ${name}`} className="py-2">
                <dt className="text-[12px] text-fk-slate">{state_department ?? role}</dt>
                <dd className="font-medium">{name}</dd>
              </div>
            ))}
          </dl>
        </DetailSection>
      )}
    </DetailWindow>
  );
};

export default OfficeWindow;
