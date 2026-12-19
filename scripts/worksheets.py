"""Build editable field guides and public resource index."""
import json
from pathlib import Path
from docx import Document
from docx.shared import Pt, RGBColor

guides = {
 'Proposal': ['Which outcome will the buyer accept?', 'What is included and excluded?', 'List milestone prices, currency and payment dates.', 'Who signs off and how are changes priced?'],
 'Territory review': ['Define one addressable buyer segment.', 'Record the source, unit and date of the market estimate.', 'List language, time zone and delivery constraints.', 'Choose one test and its stopping rule.'],
 'Account prioritization': ['Score fit and evidence separately.', 'Which buyer has decision authority?', 'Which signal would reverse your ranking?', 'Choose the next contact and review date.'],
 'Negotiation preparation': ['Set a minimum acceptable contribution.', 'List direct costs including revisions.', 'What scope could you exchange for a discount?', 'Write a respectful walk-away response.'],
 'Success plan': ['Record the agreed launch outcome.', 'Set a baseline and measurement window.', 'Who owns adoption after handover?', 'Schedule the next review and escalation route.'],
 'Quarterly review': ['Compare collected revenue with the target.', 'Separate open deals from signed work.', 'Explain changes in margin and delivery load.', 'Choose one action for the next quarter.'],
 'Lost deal review': ['Capture the last confirmed stage.', 'Separate the stated reason from your inference.', 'Which earlier question could have exposed the risk?', 'Specify when to revisit or close the record.'],
 'Customer expansion': ['Which delivered outcome is already in use?', 'Identify a remaining friction point.', 'Estimate incremental effort with the buyer.', 'Define a small paid test and acceptance criteria.'],
 'Experiment brief': ['Specify the eligible account and randomization unit.', 'Define one message change and a primary outcome.', 'Set sample size, follow-up window and decision rule.', 'Record exclusions before inspecting results.'],
 'Campaign retrospective': ['Reconcile pitches, first meetings and repeat meetings.', 'Which observations have linked records?', 'Which assumptions failed?', 'Name one change and its measurable success condition.'],
 'Pilot agreement checklist': ['Define the single pilot deliverable.', 'Assign input and access responsibilities.', 'Agree the pilot fee and delivery window.', 'Set the conversion decision and exit terms.'],
 'Change request': ['Describe the requested change and reason.', 'Record scope removed or added.', 'Estimate extra hours and revised fee.', 'Capture acceptance owner and revised delivery date.']
}
index = Path("dist/resources.js")
items = json.loads(index.read_text().split('=',1)[1].strip().rstrip(';'))[:18]
for i,(title,questions) in enumerate(guides.items()):
    doc = Document()
    doc.add_paragraph("ZERO / PIPELINE      •      REUSABLE WORKSHEET")
    heading = doc.add_heading(title,0)
    heading.runs[0].font.color.rgb = RGBColor.from_string("176B52")
    doc.add_paragraph("Account or campaign ____________________     Review date ______________")
    for question in questions:
        doc.add_heading(question,2)
        doc.add_paragraph("Enter your response here.").paragraph_format.space_after=Pt(26)
    doc.add_paragraph("Decision ________________________     Owner ________________________")
    name = f"worksheet-{i+1}.docx"
    doc.save("dist/reports/"+name)
    items.append([title,name])
index.write_text("const resources="+json.dumps(items)+";\\n".replace("\\n","\n"))
